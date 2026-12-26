#!/usr/bin/env python3
"""Shared stdlib file-locking + atomic-write helper for ARTEX shared indexes.

Used by pipeline.py (leads.csv), close_client_handoff.py (handoff_queue.jsonl +
leads.csv), audit_demo_qa.py (shared markdown report), and any other writer of a
shared .csv / .jsonl / .md index.

Guarantees:
  - Exclusive advisory lock via fcntl.flock on a sidecar lock file, with timeout.
  - Read-modify-write happens entirely while the lock is held (no lost updates).
  - Writes go to a temp file in the same directory, fsync, then os.replace
    (atomic rename), then fsync the directory.
  - Stdlib only. Lock files are never deleted (deleting a lock file races).
"""
from __future__ import annotations

import contextlib
import csv
import fcntl
import io
import json
import os
import tempfile
import time
from pathlib import Path
from typing import Callable, Iterable, Iterator

DEFAULT_TIMEOUT_S = 30.0


class LockTimeout(RuntimeError):
    """Raised when the exclusive lock could not be acquired within the timeout."""


def default_lock_path(target: Path | str) -> Path:
    """Sidecar lock path. leads.csv keeps the historical .leads.lock name so
    pipeline.py and close_client_handoff.py serialize on the same lock."""
    target = Path(target)
    if target.name == "leads.csv":
        return target.parent / ".leads.lock"
    return target.parent / f".{target.name}.lock"


@contextlib.contextmanager
def exclusive_lock(target: Path | str, lock_path: Path | str | None = None,
                   timeout: float = DEFAULT_TIMEOUT_S) -> Iterator[Path]:
    target = Path(target)
    lp = Path(lock_path) if lock_path else default_lock_path(target)
    lp.parent.mkdir(parents=True, exist_ok=True)
    fh = open(lp, "a+", encoding="utf-8")
    deadline = time.monotonic() + timeout
    try:
        while True:
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() >= deadline:
                    raise LockTimeout(f"timed out after {timeout}s waiting for lock {lp}")
                time.sleep(0.02)
        yield lp
    finally:
        try:
            fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        finally:
            fh.close()


def _fsync_dir(directory: Path) -> None:
    try:
        dfd = os.open(str(directory), os.O_RDONLY)
    except OSError:
        return
    try:
        os.fsync(dfd)
    except OSError:
        pass
    finally:
        os.close(dfd)


def atomic_write_bytes(path: Path | str, data: bytes, mode: int | None = None) -> None:
    """Temp file in same dir + flush + fsync + os.replace + dir fsync."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    if mode is None:
        mode = (path.stat().st_mode & 0o777) if path.exists() else 0o644
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tmp_name, mode)
        os.replace(tmp_name, path)
        _fsync_dir(path.parent)
    except BaseException:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def atomic_write_text(path: Path | str, text: str, mode: int | None = None) -> None:
    atomic_write_bytes(path, text.encode("utf-8"), mode=mode)


def locked_update_text(path: Path | str, transform: Callable[[str], str],
                       lock_path: Path | str | None = None,
                       timeout: float = DEFAULT_TIMEOUT_S) -> str:
    """Read current text ('' if missing), apply transform, atomically write back, all under lock."""
    path = Path(path)
    with exclusive_lock(path, lock_path, timeout):
        current = path.read_text(encoding="utf-8") if path.exists() else ""
        new = transform(current)
        atomic_write_text(path, new)
        return new


def locked_write_text(path: Path | str, text: str, lock_path: Path | str | None = None,
                      timeout: float = DEFAULT_TIMEOUT_S) -> None:
    with exclusive_lock(path, lock_path, timeout):
        atomic_write_text(path, text)


def read_jsonl(path: Path | str) -> list[dict]:
    path = Path(path)
    if not path.exists():
        return []
    out = []
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if line.strip():
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError as exc:
                raise ValueError(f"{path}:{n}: corrupt JSONL line: {exc}") from exc
    return out


def locked_append_jsonl(path: Path | str, record: dict,
                        key_fields: Iterable[str] | None = None,
                        lock_path: Path | str | None = None,
                        timeout: float = DEFAULT_TIMEOUT_S) -> tuple[bool, int]:
    """Append one JSON object as a line. If key_fields is given and an existing
    record has the same values for those fields, nothing is appended.
    Returns (appended, total_records_after)."""
    path = Path(path)
    with exclusive_lock(path, lock_path, timeout):
        records = read_jsonl(path)
        if key_fields:
            keys = tuple(key_fields)
            want = tuple(str(record.get(k, "")) for k in keys)
            for r in records:
                if tuple(str(r.get(k, "")) for k in keys) == want:
                    return False, len(records)
        records.append(record)
        text = "".join(json.dumps(r, sort_keys=True, ensure_ascii=False) + "\n" for r in records)
        atomic_write_text(path, text)
        return True, len(records)


def locked_append_csv_row(path: Path | str, fieldnames: list[str], row: dict,
                          lock_path: Path | str | None = None,
                          timeout: float = DEFAULT_TIMEOUT_S) -> int:
    """Append one CSV row (writing header if file is new). Returns data row count after."""
    path = Path(path)
    with exclusive_lock(path, lock_path, timeout):
        rows: list[dict] = []
        if path.exists():
            with path.open(newline="", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                if reader.fieldnames and list(reader.fieldnames) != list(fieldnames):
                    raise ValueError(f"{path}: header mismatch {reader.fieldnames} != {fieldnames}")
                rows = list(reader)
        rows.append(row)
        buf = io.StringIO()
        w = csv.DictWriter(buf, fieldnames=fieldnames, lineterminator="\n")
        w.writeheader()
        for r in rows:
            w.writerow({c: r.get(c, "") for c in fieldnames})
        atomic_write_text(path, buf.getvalue())
        return len(rows)


def locked_append_markdown_line(path: Path | str, line: str,
                                lock_path: Path | str | None = None,
                                timeout: float = DEFAULT_TIMEOUT_S) -> None:
    def _t(current: str) -> str:
        if current and not current.endswith("\n"):
            current += "\n"
        return current + line.rstrip("\n") + "\n"
    locked_update_text(path, _t, lock_path, timeout)
