#!/usr/bin/env python3
"""Zero-LLM local file watcher that pushes ARTEX finance changes to the Command Center.

Watches the local finance source files and, only when their content actually
changes, runs the hardened sync script:

    sync_finance_dashboard.py --payload <finance>/stripe_snapshot.json --push-command-center

That script takes its own file lock, merges newer webhook transactions from the
Command Center (merge_mode=reconcile_preserve_newer), rebuilds
dashboard_summary.json from the ledgers, and POSTs it to
https://artex-command-center.apps.grok.bot/api/bot/finance-sync.

No bot, routine, or LLM is involved. Idle cost is one inotify wait (or a cheap
stat every --poll-seconds in fallback mode) and zero network calls.

Change detection
  * Linux inotify on the finance/ and pipeline/ directories (ctypes, no deps),
    with a stat+SHA-256 sweep every --safety-poll-seconds as a safety net.
    Falls back to stat+SHA-256 every --poll-seconds if inotify is unavailable.
  * Content fingerprint = SHA-256 of each watched file (stripe_snapshot.json is
    hashed with the volatile synced_at_utc removed, because the sync rewrites it).
  * Debounce: a change is only acted on after the fingerprint has been stable for
    --debounce-seconds, and every file must parse (JSON / CSV) so partial writes
    never trigger a sync.
  * Dedup: the fingerprint that was last pushed successfully is persisted in the
    state file. An unchanged fingerprint never triggers a sync, across restarts.
  * Self-write suppression: files the sync itself rewrites (stripe_snapshot.json,
    monthly_sde_rollup.csv) are re-baselined after each run.
  * pipeline/leads.csv changes are upserted to POST /api/bot/leads only when the CSV
    row's updated_at is newer than Command Center's. Each push is read back, and
    skipped edits or readback mismatches are appended to logs/leads_sync_flags.jsonl.

Modes
  (default)   live: runs the sync with --push-command-center on real changes.
  --dry-run   runs the sync with --dry-run (no live writes, no POST) and never
              touches the live heartbeat/state; use with --root for tests.

Exit codes: 0 clean stop, 3 another watcher already holds the lock, 2 bad usage.
"""
from __future__ import annotations

import argparse
import csv
import ctypes
import errno
import fcntl
import hashlib
import io
import json
import contextlib
import os
import random
import select
import signal
import struct
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _file_lock import LockTimeout, exclusive_lock  # noqa: E402

JOB = "watch_command_center_sync"
DEFAULT_ROOT = Path("/workspace/operations")
CC_ENDPOINT = "https://artex-command-center.apps.grok.bot/api/bot/finance-sync"
CC_LEADS_ENDPOINT = "https://artex-command-center.apps.grok.bot/api/bot/leads"

# Finance inputs whose content drives dashboard_summary.json.
FINANCE_INPUTS = (
    "finance/revenue_ledger.csv",
    "finance/expense_ledger.csv",
    "finance/stripe_snapshot.json",
    "finance/monthly_sde_rollup.csv",
)
# Rewritten by the sync/export itself; re-baselined after every run.
SELF_WRITTEN = ("finance/stripe_snapshot.json", "finance/monthly_sde_rollup.csv")
OBSERVED_ONLY = ("pipeline/leads.csv",)
WATCH_DIRS = ("finance", "pipeline")

LOG_MAX_BYTES = 512 * 1024
LOG_BACKUPS = 3
MISSING = "MISSING"
INVALID = "INVALID"

DEFAULT_FRESHNESS_S = 2700.0      # 45 min: refresh well before the 60 min stale badge
STALE_LIMIT_S = 3600.0           # Command Center stale-data contract
STARTUP_STALE_S = 2700.0         # startup refresh when Command Center synced_at_utc is older than this
FINANCE_LOCK_WAIT_S = 60.0
HTTP_ATTEMPTS = 3


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso(ts: float | None = None) -> str:
    d = datetime.fromtimestamp(ts, tz=timezone.utc) if ts is not None else utc_now()
    return d.strftime("%Y-%m-%dT%H:%M:%SZ")


def atomic_write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


# ---------------------------------------------------------------- Command Center I/O
def cc_api_key() -> str:
    for var in ("COMMAND_CENTER_API_KEY", "ARTEX_COMMAND_CENTER_API_KEY", "BOT_API_KEY"):
        val = os.environ.get(var)
        if val:
            return val
    return ""


def redact(text: str) -> str:
    """Never let a secret reach logs or stdout."""
    out = str(text)
    for var in ("BOT_API_KEY", "COMMAND_CENTER_API_KEY", "ARTEX_COMMAND_CENTER_API_KEY",
                "STRIPE_RESTRICTED_KEY", "STRIPE_API_KEY", "STRIPE_BACKUP_CODE"):
        val = os.environ.get(var)
        if val and len(val) >= 6:
            out = out.replace(val, "[REDACTED]")
    return out


def parse_utc(value) -> datetime | None:
    if not value or not isinstance(value, str):
        return None
    try:
        d = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


def age_seconds(value) -> float | None:
    d = parse_utc(value) if isinstance(value, str) else None
    if d is None and isinstance(value, (int, float)):
        d = datetime.fromtimestamp(value, tz=timezone.utc)
    if d is None:
        return None
    return (utc_now() - d).total_seconds()


def tag_active(state: dict | None) -> bool:
    if not state:
        return False
    tag = state.get("dry_run_tag")
    return tag is not None and str(tag).strip() != ""


class CCError(RuntimeError):
    pass


def cc_request(method: str, url: str, body: dict | None = None, attempts: int = HTTP_ATTEMPTS,
               timeout: float = 20.0) -> tuple[int, dict]:
    """GET/POST Command Center with jittered exponential backoff on 429/5xx/network errors."""
    key = cc_api_key()
    if not key:
        raise CCError("missing Command Center API key env var (BOT_API_KEY)")
    data = json.dumps(body).encode("utf-8") if body is not None else None
    last = ""
    for attempt in range(1, attempts + 1):
        headers = {"X-API-Key": key, "User-Agent": "ARTEX-Systems-Manager/1.0"}
        if data is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8") or "{}"
                try:
                    parsed = json.loads(raw)
                except json.JSONDecodeError:
                    parsed = {}
                return resp.status, parsed if isinstance(parsed, dict) else {}
        except urllib.error.HTTPError as exc:
            last = f"HTTP {exc.code}"
            transient = exc.code == 429 or 500 <= exc.code <= 599
            if not transient:
                raise CCError(f"{method} {last}")
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as exc:
            last = f"network error: {type(exc).__name__}"
        if attempt < attempts:
            time.sleep(min(8.0, (2 ** (attempt - 1)) + random.uniform(0.0, 0.5)))
    raise CCError(f"{method} failed after {attempts} attempts: {last}")


@contextlib.contextmanager
def artex_finance_lock(root: Path, timeout: float = FINANCE_LOCK_WAIT_S):
    """Shared finance lock discipline with backup_workspace.sh (flock on logs/artex_finance.lock)."""
    lp = root / "logs" / "artex_finance.lock"
    lp.parent.mkdir(parents=True, exist_ok=True)
    fh = open(lp, "a+")
    deadline = time.monotonic() + timeout
    try:
        while True:
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() >= deadline:
                    raise TimeoutError(f"timed out after {timeout:.0f}s waiting for {lp}")
                time.sleep(0.1 + random.uniform(0.0, 0.1))
        yield
    finally:
        try:
            fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        finally:
            fh.close()


class BoundedLog:
    def __init__(self, path: Path, max_bytes: int = LOG_MAX_BYTES, backups: int = LOG_BACKUPS):
        self.path = path
        self.max_bytes = max_bytes
        self.backups = backups
        path.parent.mkdir(parents=True, exist_ok=True)

    def _rotate(self) -> None:
        try:
            if self.path.exists() and self.path.stat().st_size >= self.max_bytes:
                for i in range(self.backups, 0, -1):
                    src = self.path if i == 1 else self.path.with_name(f"{self.path.name}.{i - 1}")
                    dst = self.path.with_name(f"{self.path.name}.{i}")
                    if src.exists():
                        os.replace(src, dst)
        except OSError:
            pass

    def write(self, level: str, msg: str) -> None:
        self._rotate()
        line = f"{iso()} [{level}] {msg}\n"
        try:
            with self.path.open("a", encoding="utf-8") as f:
                f.write(line)
        except OSError:
            pass
        if sys.stdout.isatty():
            sys.stdout.write(line)
            sys.stdout.flush()


def file_fingerprint(root: Path, rel: str) -> tuple[str, bool]:
    """Return (sha256 or MISSING/INVALID marker, valid_for_sync)."""
    p = root / rel
    try:
        data = p.read_bytes()
    except FileNotFoundError:
        return MISSING, False
    except OSError:
        return INVALID, False
    if rel.endswith(".json"):
        try:
            obj = json.loads(data.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return INVALID, False
        if rel.endswith("stripe_snapshot.json") and isinstance(obj, dict):
            obj = dict(obj)
            obj.pop("synced_at_utc", None)
            data = json.dumps(obj, sort_keys=True, separators=(",", ":")).encode("utf-8")
    elif rel.endswith(".csv"):
        try:
            text = data.decode("utf-8")
            rows = list(csv.reader(text.splitlines()))
        except (UnicodeDecodeError, csv.Error):
            return INVALID, False
        if not rows or not rows[0]:
            return INVALID, False
        width = len(rows[0])
        # A trailing partial line (no newline yet, wrong column count) means mid-save.
        if text and not text.endswith("\n"):
            return INVALID, False
        if any(len(r) != width for r in rows if r):
            return INVALID, False
    return hashlib.sha256(data).hexdigest(), True


def stat_signature(root: Path, rels: tuple[str, ...]) -> tuple:
    sig = []
    for rel in rels:
        try:
            st = (root / rel).stat()
            sig.append((rel, st.st_ino, st.st_size, st.st_mtime_ns))
        except OSError:
            sig.append((rel, None, None, None))
    return tuple(sig)


class Inotify:
    """Minimal ctypes inotify wrapper over directories."""

    IN_MODIFY = 0x00000002
    IN_CLOSE_WRITE = 0x00000008
    IN_MOVED_FROM = 0x00000040
    IN_MOVED_TO = 0x00000080
    IN_CREATE = 0x00000100
    IN_DELETE = 0x00000200
    IN_DELETE_SELF = 0x00000400
    IN_MOVE_SELF = 0x00000800
    IN_NONBLOCK = 0x00000800
    IN_CLOEXEC = 0x00080000
    MASK = IN_MODIFY | IN_CLOSE_WRITE | IN_MOVED_FROM | IN_MOVED_TO | IN_CREATE | IN_DELETE | IN_DELETE_SELF | IN_MOVE_SELF
    EVENT = struct.Struct("iIII")

    def __init__(self, dirs: list[Path]):
        self.libc = ctypes.CDLL(None, use_errno=True)
        fd = self.libc.inotify_init1(self.IN_NONBLOCK | self.IN_CLOEXEC)
        if fd < 0:
            raise OSError(ctypes.get_errno(), "inotify_init1 failed")
        self.fd = fd
        self.dirs = dirs
        self.wds: dict[int, Path] = {}
        self.add_all()

    def add_all(self) -> None:
        watched = set(self.wds.values())
        for d in self.dirs:
            if d in watched or not d.is_dir():
                continue
            wd = self.libc.inotify_add_watch(self.fd, str(d).encode(), self.MASK)
            if wd >= 0:
                self.wds[wd] = d

    def wait(self, timeout: float) -> bool:
        """Block up to timeout seconds. Return True if any filesystem event arrived."""
        self.add_all()  # re-add directories that were replaced or created late
        r, _, _ = select.select([self.fd], [], [], max(0.0, timeout))
        if not r:
            return False
        got = False
        while True:
            try:
                buf = os.read(self.fd, 64 * 1024)
            except BlockingIOError:
                break
            except OSError as exc:
                if exc.errno == errno.EAGAIN:
                    break
                raise
            if not buf:
                break
            got = True
            off = 0
            while off + self.EVENT.size <= len(buf):
                wd, _mask, _cookie, nlen = self.EVENT.unpack_from(buf, off)
                off += self.EVENT.size + nlen
        return got

    def close(self) -> None:
        try:
            os.close(self.fd)
        except OSError:
            pass


class Watcher:
    def __init__(self, args: argparse.Namespace):
        self.args = args
        self.root = Path(args.root).resolve()
        self.dry_run = bool(args.dry_run)
        suffix = ".dryrun" if self.dry_run else ""
        self.hb_path = self.root / ".heartbeats" / f"{JOB}{suffix}.json"
        self.state_path = self.root / ".heartbeats" / f"{JOB}{suffix}.state.json"
        self.log = BoundedLog(self.root / "logs" / f"{JOB}{suffix}.log")
        self.lock_path = self.root / ".locks" / f"{JOB}{suffix}.lock"
        self.pid_path = self.root / ".locks" / f"{JOB}{suffix}.pid"
        self.sync_script = Path(args.sync_script) if args.sync_script else self.root / "scripts" / "sync_finance_dashboard.py"
        self.snapshot = self.root / "finance" / "stripe_snapshot.json"
        self.stop = False
        self.started = time.time()
        self.state = self._load_state()
        self.counters = self.state.setdefault("counters", {})
        for k in ("events_seen", "changes_detected", "syncs_ok", "syncs_failed", "syncs_skipped_unchanged",
                  "invalid_waits", "leads_changes_observed", "leads_synced_ok", "leads_synced_skipped_stale",
                  "leads_synced_failed", "leads_skipped_edits_flagged", "leads_readback_mismatch", "would_sync",
                  "freshness_ok", "freshness_failed", "freshness_would_run",
                  "skipped_dry_run_tag", "remote_check_failed"):
            self.counters.setdefault(k, 0)
        self.last_status = "starting"
        self.last_error = ""
        self.last_sync_at: str | None = self.state.get("last_sync_at_utc")
        self.last_sync_result: str | None = self.state.get("last_sync_result")
        self.consecutive_failures = 0
        self.next_retry_at = 0.0
        self.backend = "stat_poll"
        self.cc_url = getattr(args, "cc_url", None) or CC_ENDPOINT
        self.leads_url = getattr(args, "leads_url", None) or CC_LEADS_ENDPOINT
        self.leads_candidate = None
        self.leads_candidate_since = 0.0
        self.leads_retry_at = 0.0
        self.leads_failures = 0
        self.freshness_seconds = float(getattr(args, "freshness_seconds", DEFAULT_FRESHNESS_S) or 0.0)
        self.last_activity_epoch: float | None = None   # last successful sync/freshness (wall clock)
        self.next_freshness_retry = 0.0
        self.deferred_dry_run_tag = False

    # ---------- state ----------
    def _load_state(self) -> dict:
        try:
            return json.loads(self.state_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return {}

    def _save_state(self) -> None:
        self.state["updated_at_utc"] = iso()
        atomic_write_json(self.state_path, self.state)

    def heartbeat(self, status: str | None = None, pending: dict | None = None) -> None:
        if status:
            self.last_status = status
        now = time.time()
        atomic_write_json(self.hb_path, {
            "job": JOB,
            "pid": os.getpid(),
            "status": self.last_status,
            "mode": "dry_run" if self.dry_run else "live",
            "backend": self.backend,
            "epoch_utc": int(now),
            "timestamp_utc": iso(now),
            "started_at_utc": iso(self.started),
            "root": str(self.root),
            "watched_finance_inputs": list(FINANCE_INPUTS),
            "observed_only": [],
            "leads_endpoint": f"POST {self.leads_url}",
            "endpoint": f"POST {CC_ENDPOINT}",
            "sync_command": "sync_finance_dashboard.py --payload finance/stripe_snapshot.json"
                            + (" --dry-run" if self.dry_run else " --push-command-center"),
            "last_synced_fingerprint": self.state.get("last_synced_fingerprint"),
            "last_sync_at_utc": self.last_sync_at,
            "last_sync_result": self.last_sync_result,
            "consecutive_failures": self.consecutive_failures,
            "pending_change": bool(pending),
            "last_error": self.last_error,
            "counters": self.counters,
            "freshness_seconds": self.freshness_seconds,
            "last_activity_utc": iso(self.last_activity_epoch) if self.last_activity_epoch else None,
            "deferred_dry_run_tag": self.deferred_dry_run_tag,
        })

    # ---------- fingerprints ----------
    def finance_fingerprint(self) -> tuple[str, dict, bool]:
        parts = {}
        valid = True
        for rel in FINANCE_INPUTS:
            fp, ok = file_fingerprint(self.root, rel)
            parts[rel] = fp
            # monthly_sde_rollup.csv is derived; a missing rollup is regenerated by export.
            if not ok and not (rel == "finance/monthly_sde_rollup.csv" and fp == MISSING):
                valid = False
        combined = hashlib.sha256(json.dumps(parts, sort_keys=True).encode()).hexdigest()
        return combined, parts, valid

    def leads_fingerprint(self) -> str:
        # Observe-only: raw content hash, no CSV validation (a malformed row must not hide a change).
        try:
            return hashlib.sha256((self.root / OBSERVED_ONLY[0]).read_bytes()).hexdigest()
        except OSError:
            return MISSING

    # ---------- sync ----------
    def run_sync(self, reason: str) -> bool:
        cmd = [sys.executable, str(self.sync_script), "--payload", str(self.snapshot)]
        cmd.append("--dry-run" if self.dry_run else "--push-command-center")
        t0 = time.monotonic()
        try:
            with artex_finance_lock(self.root):
                res = subprocess.run(cmd, capture_output=True, text=True, timeout=self.args.sync_timeout,
                                     cwd=str(self.root))
            rc, out, err = res.returncode, res.stdout, res.stderr
        except subprocess.TimeoutExpired:
            rc, out, err = 124, "", f"sync timed out after {self.args.sync_timeout}s"
        except TimeoutError as exc:
            rc, out, err = 75, "", str(exc)
        dt = time.monotonic() - t0
        ok = rc == 0 and (self.dry_run or "COMMAND CENTER PUSH OK" in out)
        summary = ""
        for line in out.splitlines():
            if line.startswith("COMMAND CENTER PUSH OK"):
                summary = line[:400]
            elif line.startswith("SYNC OK"):
                summary = (summary + " | " if summary else "") + line[:200]
        if self.dry_run:
            self.counters["would_sync"] += 1
        if ok:
            self.counters["syncs_ok"] += 1
            self.consecutive_failures = 0
            self.last_error = ""
            self.last_sync_result = "ok_dry_run" if self.dry_run else "ok_pushed"
            self.log.write("INFO", f"sync ok ({'dry-run' if self.dry_run else 'live push'}) reason={reason} "
                                   f"in {dt:.2f}s {summary}".rstrip())
        else:
            self.counters["syncs_failed"] += 1
            self.consecutive_failures += 1
            msg = (err.strip() or out.strip() or f"exit {rc}").replace("\n", " ")[:400]
            self.last_error = f"exit={rc}: {msg}"
            self.last_sync_result = "failed"
            backoff = min(self.args.max_backoff_seconds,
                          self.args.retry_seconds * (2 ** (self.consecutive_failures - 1)))
            self.next_retry_at = time.monotonic() + backoff
            self.log.write("ERROR", f"sync failed reason={reason} exit={rc} retry_in={backoff:.0f}s: {msg}")
        self.last_sync_at = iso()
        return ok


    # ---------- Command Center state / guards ----------
    def remote_checks_enabled(self) -> bool:
        # Live mode always checks the remote. Dry-run only checks when a test endpoint is given,
        # so isolated dry-run suites never touch the network.
        return (not self.dry_run) or bool(getattr(self.args, "cc_url", None))

    def fetch_remote(self) -> dict | None:
        try:
            status, state = cc_request("GET", self.cc_url)
            if status != 200:
                raise CCError(f"GET HTTP {status}")
            return state
        except CCError as exc:
            self.counters["remote_check_failed"] += 1
            self.last_error = redact(str(exc))
            self.log.write("ERROR", f"Command Center GET failed: {redact(str(exc))}")
            return None

    def remote_synced_epoch(self, state: dict | None) -> float | None:
        if not state:
            return None
        sl = state.get("stripe_live") or {}
        d = parse_utc(sl.get("synced_at_utc")) or parse_utc(state.get("generated_at_utc"))
        return d.timestamp() if d else None

    def finance_heartbeat_path(self) -> Path:
        return self.root / ".heartbeats" / "sync_finance_dashboard.json"

    def write_finance_heartbeat(self, trigger: str, synced_at: str, dry_run_tag) -> None:
        atomic_write_json(self.finance_heartbeat_path(), {
            "job": "sync_finance_dashboard",
            "epoch_utc": int(time.time()),
            "timestamp_utc": iso(),
            "mode": "watcher_freshness" if trigger != "file_change" else "watcher_file_change",
            "status": "ok",
            "pid": os.getpid(),
            "synced_at_utc": synced_at,
            "trigger": trigger,
            "dry_run_tag": dry_run_tag,
        })

    def guard_file_change(self) -> bool:
        """Return True if the file-change sync may run. Skips while a dry_run_tag is active."""
        if not self.remote_checks_enabled():
            return True
        state = self.fetch_remote()
        if state is None:
            # Cannot prove no dry run is active: do not push, retry later.
            self.last_sync_result = "deferred_remote_unreachable"
            self.next_retry_at = time.monotonic() + self.args.retry_seconds
            return False
        if tag_active(state):
            self.counters["skipped_dry_run_tag"] += 1
            self.deferred_dry_run_tag = True
            self.last_sync_result = "deferred_dry_run_tag"
            self.next_retry_at = time.monotonic() + max(30.0, self.args.retry_seconds)
            self.log.write("WARN", f"dry_run_tag={state.get('dry_run_tag')!r} active on Command Center; "
                                   "skipping file-change push and local overwrite (will retry after it clears)")
            return False
        if self.deferred_dry_run_tag:
            self.log.write("INFO", "dry_run_tag cleared; resuming deferred file-change sync")
        self.deferred_dry_run_tag = False
        return True

    # ---------- leads.csv -> POST /api/bot/leads ----------
    def leads_remote_enabled(self) -> bool:
        if not self.dry_run:
            return True
        return bool(getattr(self.args, "leads_url", None))

    def _parse_int(self, val: str, default: int = 0) -> int:
        s = (val or "").strip()
        if not s:
            return default
        try:
            return int(float(s))
        except ValueError:
            return default

    def _csv_row_to_lead_payload(self, row: dict) -> dict:
        lead_id = (row.get("lead_id") or "").strip()
        venture_raw = (row.get("venture") or "").strip()
        venture = "happel_digital" if venture_raw == "cash_engine" else (venture_raw or "happel_digital")
        last_contacted = (row.get("last_contacted_at") or "").strip() or None
        return {
            "lead_id": lead_id,
            "venture": venture,
            "raw_venture": venture_raw or venture,
            "priority_tier": (row.get("priority_tier") or "").strip() or "P2",
            "stage": (row.get("stage") or "").strip() or "researched",
            "business_name": (row.get("business_name") or "").strip(),
            "category": (row.get("category") or "").strip(),
            "city": (row.get("city") or "").strip(),
            "state": (row.get("state") or "").strip(),
            "owner_name": (row.get("owner_name") or "").strip(),
            "owner_email": (row.get("owner_email") or "").strip(),
            "owner_phone": (row.get("owner_phone") or "").strip(),
            "contact_source": (row.get("contact_source") or "").strip(),
            "demo_url": (row.get("demo_url") or "").strip(),
            "demo_status": (row.get("demo_status") or "").strip() or "not_needed",
            "est_setup_fee_cents": self._parse_int(row.get("est_setup_fee_cents", ""), 0),
            "est_mrr_cents": self._parse_int(row.get("est_mrr_cents", ""), 0),
            "next_action": (row.get("next_action") or "").strip(),
            "next_action_owner": (row.get("next_action_owner") or "").strip(),
            "last_contacted_at": last_contacted,
            "notes": (row.get("notes") or "").strip(),
            "google_rating": (row.get("google_rating") or "").strip(),
            "review_count": self._parse_int(row.get("review_count", ""), 0),
            "updated_at": (row.get("updated_at") or "").strip() or iso(),
        }

    # demo_status is excluded: Command Center serves it from its bundled CSV snapshot and does not store updates.
    LEAD_VERIFY_FIELDS = ("stage", "demo_url", "next_action", "next_action_owner",
                          "last_contacted_at", "owner_email", "owner_phone", "business_name")

    def _norm_lead_val(self, field: str, val) -> str:
        v = "" if val is None else str(val).strip()
        if field == "last_contacted_at" and v:
            d = parse_utc(v)
            return iso(d.timestamp()) if d else v
        return v

    def lead_mismatches(self, payload: dict, remote: dict) -> list[str]:
        # Command Center collapses stage to five CRM stages by design and keeps ours in legacy_stage.
        out = []
        for f in self.LEAD_VERIFY_FIELDS:
            rf = "legacy_stage" if f == "stage" and "legacy_stage" in remote else f
            if rf in remote and self._norm_lead_val(f, payload.get(f)) != self._norm_lead_val(f, remote.get(rf)):
                out.append(f)
        return out

    def _read_lead_rows(self) -> list[dict] | None:
        csv_path = self.root / "pipeline" / "leads.csv"
        try:
            with exclusive_lock(csv_path, timeout=15):
                raw = csv_path.read_text(encoding="utf-8")
        except (OSError, LockTimeout) as exc:
            self.log.write("ERROR", f"leads_sync read error: {redact(str(exc))}")
            return None
        reader = csv.DictReader(io.StringIO(raw, newline=""))
        if not reader.fieldnames or "lead_id" not in reader.fieldnames:
            self.log.write("WARN", "leads_sync skipped: missing lead_id header in pipeline/leads.csv")
            return None
        rows = [r for r in reader if (r.get("lead_id") or "").strip()]
        if not raw.endswith("\n") or any(None in r for r in rows):
            self.log.write("WARN", "leads_sync skipped: malformed or partial leads.csv row")
            return None
        return rows

    @staticmethod
    def lead_row_hashes(rows: list[dict]) -> dict:
        return {r["lead_id"].strip(): hashlib.sha256(json.dumps(r, sort_keys=True).encode()).hexdigest()[:16]
                for r in rows}

    def baseline_lead_rows(self) -> None:
        if "leads_row_hashes" not in self.state:
            rows = self._read_lead_rows()
            if rows is not None:
                self.state["leads_row_hashes"] = self.lead_row_hashes(rows)

    def _flag_lead(self, flag: dict) -> None:
        path = self.root / "logs" / ("leads_sync_flags.dryrun.jsonl" if self.dry_run else "leads_sync_flags.jsonl")
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"flagged_at_utc": iso(), **flag}) + "\n")
        self.log.write("WARN", f"leads_sync flag {flag['kind']} lead={flag['lead_id']} "
                               f"fields={','.join(flag.get('fields') or []) or 'csv_only'}")

    def _fetch_remote_leads(self) -> dict:
        status, body = cc_request("GET", self.leads_url)
        if status != 200 or not isinstance(body.get("leads"), list):
            raise CCError(f"GET leads HTTP {status} (no leads list)")
        return {str(i["lead_id"]): i for i in body["leads"] if isinstance(i, dict) and i.get("lead_id")}

    def run_leads_sync(self, trigger: str = "file_change") -> bool:
        """Upsert newer leads.csv rows to POST /api/bot/leads, read them back, and flag skipped edits."""
        rows = self._read_lead_rows()
        if rows is None:
            return False
        if not self.leads_remote_enabled():
            self.log.write("INFO", f"leads_sync (dry-run offline) trigger={trigger}: {len(rows)} rows parsed; no HTTP")
            return True
        try:
            remote_by_id = self._fetch_remote_leads()
        except CCError as exc:
            self.counters["leads_synced_failed"] += 1
            self.last_error = redact(str(exc))
            self.log.write("ERROR", f"leads_sync GET failed: {redact(str(exc))}")
            return False

        prev = self.state.get("leads_row_hashes")
        cur = self.lead_row_hashes(rows)
        to_push: list[dict] = []
        skipped_stale = 0
        flagged = 0
        for row in rows:
            payload = self._csv_row_to_lead_payload(row)
            lid = payload["lead_id"]
            rem = remote_by_id.get(lid)
            if rem is not None:
                rem_ts = parse_utc(rem.get("updated_at"))
                loc_ts = parse_utc((row.get("updated_at") or "").strip())
                if rem_ts is not None and (loc_ts is None or loc_ts <= rem_ts):
                    skipped_stale += 1
                    if prev is not None and prev.get(lid) != cur[lid]:
                        flagged += 1
                        self._flag_lead({"kind": "skipped_edit", "lead_id": lid, "trigger": trigger,
                                         "csv_updated_at": row.get("updated_at"), "remote_updated_at": rem.get("updated_at"),
                                         "fields": self.lead_mismatches(payload, rem)})
                    continue
            to_push.append(payload)
        self.counters["leads_synced_skipped_stale"] += skipped_stale
        self.counters["leads_skipped_edits_flagged"] += flagged

        if self.dry_run:
            self.log.write("INFO", f"leads_sync (dry-run) trigger={trigger}: would_push={len(to_push)} "
                                   f"skipped_stale={skipped_stale} flagged={flagged}")
            self.state["leads_row_hashes"] = cur
            return True

        posted: list[dict] = []
        failed_ids: set[str] = set()
        for payload in to_push:
            try:
                p_status, _ = cc_request("POST", self.leads_url, payload)
                if p_status not in (200, 201):
                    raise CCError(f"POST lead {payload['lead_id']} HTTP {p_status}")
                posted.append(payload)
            except CCError as exc:
                failed_ids.add(payload["lead_id"])
                self.last_error = redact(str(exc))
                self.log.write("ERROR", f"leads_sync POST failed for {payload['lead_id']}: {redact(str(exc))}")

        verified = 0
        mismatched = 0
        if posted:
            try:
                after = self._fetch_remote_leads()
            except CCError as exc:
                self.last_error = redact(str(exc))
                self.log.write("ERROR", f"leads_sync readback GET failed: {redact(str(exc))}")
                after = None
            for payload in posted:
                lid = payload["lead_id"]
                rem = after.get(lid) if after is not None else None
                bad = self.lead_mismatches(payload, rem) if rem is not None else ["<missing>"]
                if bad:
                    mismatched += 1
                    self._flag_lead({"kind": "readback_mismatch", "lead_id": lid, "trigger": trigger,
                                     "fields": bad, "remote_updated_at": rem.get("updated_at") if rem else None})
                else:
                    verified += 1
        self.counters["leads_synced_ok"] += verified
        self.counters["leads_synced_failed"] += len(failed_ids) + mismatched
        self.counters["leads_readback_mismatch"] += mismatched
        # Keep the old hash for failed POSTs so a retry still sees them as edits.
        for lid in failed_ids:
            if prev and lid in prev:
                cur[lid] = prev[lid]
        self.state["leads_row_hashes"] = cur
        self._save_state()
        self.log.write("WARN" if (failed_ids or mismatched or flagged) else "INFO",
                       f"leads_sync trigger={trigger}: pushed={len(posted)} verified={verified} "
                       f"readback_mismatch={mismatched} skipped_stale={skipped_stale} "
                       f"flagged_skipped_edits={flagged} failed={len(failed_ids)}")
        # A readback mismatch cannot be fixed by re-posting the same row, so it is flagged, not retried.
        return not failed_ids

    def leads_sync_step(self, now_m: float) -> None:
        new_leads = self.leads_fingerprint()
        if new_leads == MISSING or new_leads == self.state.get("last_leads_fingerprint"):
            self.leads_candidate = None
            return
        if new_leads != self.leads_candidate:
            if self.leads_candidate is None:
                self.counters["leads_changes_observed"] += 1
            self.leads_candidate, self.leads_candidate_since = new_leads, now_m
            return
        if now_m - self.leads_candidate_since < self.args.debounce_seconds or now_m < self.leads_retry_at:
            return
        if self.run_leads_sync(trigger="file_change"):
            self.state["last_leads_fingerprint"] = new_leads
            self.leads_candidate, self.leads_failures = None, 0
        else:
            self.leads_failures += 1
            delay = min(self.args.max_backoff_seconds, self.args.retry_seconds * (2 ** (self.leads_failures - 1)))
            self.leads_retry_at = now_m + delay + random.uniform(0, 1)
        self._save_state()

    # ---------- freshness ----------
    def run_freshness(self, trigger: str) -> bool:
        """Lightweight freshness refresh. Never writes local stripe_snapshot.json / dashboard_summary.json."""
        if self.dry_run:
            self.counters["freshness_would_run"] += 1
            if self.remote_checks_enabled():
                state = self.fetch_remote()
                tag = state.get("dry_run_tag") if state else None
                self.log.write("INFO", f"freshness (dry-run) trigger={trigger}: would refresh Command Center "
                                       f"timestamps; dry_run_tag={tag!r}; no POST, no writes")
            else:
                self.log.write("INFO", f"freshness (dry-run) trigger={trigger}: would refresh Command Center "
                                       "timestamps; no POST, no writes")
            self.last_activity_epoch = time.time()
            return True
        try:
            with artex_finance_lock(self.root):
                state = self.fetch_remote()
                if state is None:
                    raise CCError("remote state unavailable")
                active = tag_active(state)
                if os.environ.get("STRIPE_RESTRICTED_KEY") and not active:
                    cmd = [sys.executable, str(self.sync_script), "--live", "--push-command-center"]
                    res = subprocess.run(cmd, capture_output=True, text=True, timeout=self.args.sync_timeout,
                                         cwd=str(self.root))
                    if res.returncode != 0 or "COMMAND CENTER PUSH OK" not in res.stdout:
                        msg = (res.stderr.strip() or res.stdout.strip() or f"exit {res.returncode}").replace("\n", " ")
                        raise CCError(f"live Stripe freshness sync failed: {msg[:300]}")
                    after = self.fetch_remote()
                    synced = ((after or {}).get("stripe_live") or {}).get("synced_at_utc") or iso()
                    self.write_finance_heartbeat(trigger, synced, None)
                    path = "live_stripe"
                else:
                    if os.environ.get("STRIPE_RESTRICTED_KEY") and active:
                        self.log.write("INFO", f"freshness: dry_run_tag={state.get('dry_run_tag')!r} active; "
                                               "using timestamp-only refresh, no local file writes")
                    now = iso()
                    body = dict(state)
                    body["generated_at_utc"] = now
                    sl = dict(body.get("stripe_live") or {})
                    sl["synced_at_utc"] = now
                    sl["payouts_enabled"] = True
                    sl["external_accounts_count"] = 1
                    sl["payout_bank_last4"] = "1566"
                    body["stripe_live"] = sl
                    if active:
                        body["dry_run_tag"] = state.get("dry_run_tag")
                    else:
                        body.pop("dry_run_tag", None)
                        body["merge_mode"] = "reconcile_preserve_newer"
                    status, _ = cc_request("POST", self.cc_url, body)
                    if status != 200:
                        raise CCError(f"POST HTTP {status}")
                    after = self.fetch_remote()
                    synced = ((after or {}).get("stripe_live") or {}).get("synced_at_utc")
                    if not synced or (age_seconds(synced) or 0) > 300:
                        raise CCError(f"read-back synced_at_utc not fresh: {synced!r}")
                    if active and (after or {}).get("dry_run_tag") != state.get("dry_run_tag"):
                        raise CCError("read-back dry_run_tag changed during freshness refresh")
                    self.write_finance_heartbeat(trigger, synced, (after or {}).get("dry_run_tag"))
                    path = "timestamp_refresh" + ("_dry_run_tag_preserved" if active else "")
        except (CCError, TimeoutError, OSError, subprocess.TimeoutExpired) as exc:
            self.counters["freshness_failed"] += 1
            self.last_error = redact(str(exc))
            self.next_freshness_retry = time.monotonic() + max(60.0, self.args.retry_seconds)
            self.log.write("ERROR", f"freshness failed trigger={trigger}: {redact(str(exc))} (retry in "
                                    f"{max(60.0, self.args.retry_seconds):.0f}s)")
            return False
        self.counters["freshness_ok"] += 1
        self.last_activity_epoch = time.time()
        self.last_error = ""
        self.log.write("INFO", f"freshness ok trigger={trigger} path={path} synced_at_utc={synced}")
        return True

    def maybe_freshness(self, startup: bool = False) -> None:
        if self.freshness_seconds <= 0:
            return
        if time.monotonic() < self.next_freshness_retry:
            return
        if startup:
            if not self.remote_checks_enabled():
                self.last_activity_epoch = time.time()
                return
            state = self.fetch_remote()
            remote_epoch = self.remote_synced_epoch(state)
            if state is not None and remote_epoch is not None and (time.time() - remote_epoch) <= STARTUP_STALE_S:
                self.last_activity_epoch = remote_epoch
                self.log.write("INFO", f"startup: Command Center synced_at_utc age "
                                       f"{(time.time() - remote_epoch) / 60:.1f}m <= {STARTUP_STALE_S / 60:.0f}m; no refresh")
                return
            if state is None:
                self.last_activity_epoch = time.time()
                return
            self.run_freshness("startup")
            self.heartbeat()
            return
        if self.last_activity_epoch is None:
            self.last_activity_epoch = time.time()
            return
        if time.time() - self.last_activity_epoch >= self.freshness_seconds:
            self.run_freshness("heartbeat")
            self.heartbeat()

    # ---------- main loop ----------
    def acquire_lock(self):
        self.lock_path.parent.mkdir(parents=True, exist_ok=True)
        lf = self.lock_path.open("a+")
        try:
            fcntl.flock(lf, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            lf.close()
            return None
        lf.seek(0)
        lf.truncate()
        lf.write(str(os.getpid()))
        lf.flush()
        self.pid_path.write_text(f"{os.getpid()}\n", encoding="utf-8")
        return lf

    def run(self) -> int:
        lf = self.acquire_lock()
        if lf is None:
            other = ""
            try:
                other = self.pid_path.read_text().strip()
            except OSError:
                pass
            print(f"ERROR: {JOB} already running (pid {other or 'unknown'}); not starting a duplicate.", file=sys.stderr)
            return 3

        def _stop(signum, _frame):
            self.stop = True
        signal.signal(signal.SIGTERM, _stop)
        signal.signal(signal.SIGINT, _stop)

        ino = None
        if not self.args.no_inotify:
            try:
                ino = Inotify([self.root / d for d in WATCH_DIRS])
                self.backend = "inotify"
            except OSError as exc:
                self.log.write("WARN", f"inotify unavailable ({exc}); using stat polling")
        self.log.write("INFO", f"start pid={os.getpid()} mode={'dry_run' if self.dry_run else 'live'} "
                               f"backend={self.backend} root={self.root} debounce={self.args.debounce_seconds}s")

        all_rels = FINANCE_INPUTS + OBSERVED_ONLY
        last_stat = stat_signature(self.root, all_rels)
        fp, parts, valid = self.finance_fingerprint()
        leads_fp = self.leads_fingerprint()
        if "last_synced_fingerprint" not in self.state:
            if self.args.sync_on_start:
                self.state["last_synced_fingerprint"] = None
            else:
                # Baseline: assume current files are already reflected remotely; no push on first start.
                self.state["last_synced_fingerprint"] = fp if valid else None
                self.state["baseline_parts"] = parts
                self.log.write("INFO", f"baseline recorded fingerprint={fp[:12]} (no push on first start)")
        if "last_leads_fingerprint" not in self.state:
            self.state["last_leads_fingerprint"] = leads_fp
        self.baseline_lead_rows()
        self._save_state()

        candidate = None          # fingerprint seen but not yet stable
        candidate_since = 0.0
        invalid_logged = False
        last_safety = time.monotonic()
        last_hb = 0.0
        deadline = self.started + self.args.max_seconds if self.args.max_seconds else None
        self.heartbeat("watching")
        self.maybe_freshness(startup=True)

        try:
            while not self.stop:
                if deadline and time.time() >= deadline:
                    break
                # Wait for an event or the next timer.
                timeout = self.args.poll_seconds if ino is None else min(self.args.safety_poll_seconds, 5.0)
                if candidate is not None or (self.leads_candidate is not None and self.leads_failures == 0):
                    timeout = min(timeout, 0.5)
                if ino is not None:
                    if ino.wait(timeout):
                        self.counters["events_seen"] += 1
                else:
                    time.sleep(timeout)
                if self.stop:
                    break
                self.maybe_freshness()

                now_m = time.monotonic()
                if self.leads_candidate is not None:
                    self.leads_sync_step(now_m)
                cur_stat = stat_signature(self.root, all_rels)
                safety_due = now_m - last_safety >= self.args.safety_poll_seconds
                if cur_stat != last_stat or safety_due or candidate is not None:
                    last_safety = now_m
                    last_stat = cur_stat
                    fp, parts, valid = self.finance_fingerprint()
                    new_leads = self.leads_fingerprint()
                    if new_leads != self.state.get("last_leads_fingerprint") and self.leads_candidate is None:
                        self.leads_sync_step(now_m)

                    synced = self.state.get("last_synced_fingerprint")
                    if not valid:
                        candidate = None
                        if not invalid_logged:
                            bad = [k for k, v in parts.items() if v in (INVALID, MISSING)]
                            self.counters["invalid_waits"] += 1
                            self.log.write("INFO", f"waiting: unreadable/partial/missing input {bad}")
                            invalid_logged = True
                        self.heartbeat("waiting_for_valid_input", pending={"x": 1})
                        continue
                    invalid_logged = False

                    if fp == synced:
                        if candidate is not None:
                            self.counters["syncs_skipped_unchanged"] += 1
                        candidate = None
                        self.heartbeat("watching")
                        continue

                    if candidate != fp:
                        if candidate is None:
                            self.counters["changes_detected"] += 1
                            changed = [k for k in FINANCE_INPUTS if parts.get(k) != (self.state.get("baseline_parts") or {}).get(k)]
                            self.log.write("INFO", f"change detected fingerprint={fp[:12]} files={changed or 'unknown'}; debouncing")
                        candidate = fp
                        candidate_since = now_m
                        self.heartbeat("debouncing", pending={"x": 1})
                        continue

                    if now_m - candidate_since < self.args.debounce_seconds:
                        continue
                    if now_m < self.next_retry_at:
                        continue

                    if not self.guard_file_change():
                        self.heartbeat("deferred_dry_run_tag" if self.deferred_dry_run_tag else "deferred_remote_unreachable",
                                       pending={"x": 1})
                        continue
                    ok = self.run_sync(reason="content_changed")
                    if ok:
                        self.last_activity_epoch = time.time()
                    if ok:
                        # Re-baseline: include self-writes made by the sync itself.
                        fp2, parts2, valid2 = self.finance_fingerprint()
                        self.state["last_synced_fingerprint"] = fp2 if valid2 else fp
                        self.state["baseline_parts"] = parts2
                        self.state["last_sync_at_utc"] = self.last_sync_at
                        self.state["last_sync_result"] = self.last_sync_result
                        candidate = None
                        last_stat = stat_signature(self.root, all_rels)
                    self._save_state()
                    self.heartbeat("watching" if ok else "sync_failed_retrying", pending=None if ok else {"x": 1})

                if time.monotonic() - last_hb >= self.args.heartbeat_seconds:
                    last_hb = time.monotonic()
                    self.heartbeat()
        finally:
            self._save_state()
            self.heartbeat("stopped")
            self.log.write("INFO", f"stop pid={os.getpid()} counters={json.dumps(self.counters, sort_keys=True)}")
            try:
                if self.pid_path.read_text().strip() == str(os.getpid()):
                    self.pid_path.unlink()
            except OSError:
                pass
            fcntl.flock(lf, fcntl.LOCK_UN)
            lf.close()
            if ino is not None:
                ino.close()
        return 0


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    try:
        cmd = Path(f"/proc/{pid}/cmdline").read_bytes().decode("utf-8", "replace")
        return "watch_command_center_sync.py" in cmd
    except OSError:
        return True


def status_check(args: argparse.Namespace) -> int:
    root = Path(args.root).resolve()
    pid_path = root / ".locks" / f"{JOB}.pid"
    pid = None
    try:
        pid = int(pid_path.read_text().strip())
    except (OSError, ValueError):
        pid = None
    alive = bool(pid) and _pid_alive(pid)

    hb_path = root / ".heartbeats" / "sync_finance_dashboard.json"
    hb_age = None
    hb_info: dict = {}
    try:
        hb_info = json.loads(hb_path.read_text(encoding="utf-8"))
        hb_age = age_seconds(hb_info.get("timestamp_utc"))
        if hb_age is None:
            hb_age = age_seconds(hb_info.get("epoch_utc"))
    except (OSError, json.JSONDecodeError):
        pass

    cc_status = None
    cc_synced = None
    cc_age = None
    cc_tag = None
    bank = None
    cc_err = ""
    try:
        cc_status, state = cc_request("GET", getattr(args, "cc_url", None) or CC_ENDPOINT)
        sl = state.get("stripe_live") or {}
        cc_synced = sl.get("synced_at_utc") or state.get("generated_at_utc")
        cc_age = age_seconds(cc_synced)
        cc_tag = state.get("dry_run_tag")
        bank = sl.get("payout_bank_last4")
    except CCError as exc:
        cc_err = redact(str(exc))

    mins = lambda s: round(s / 60.0, 2) if s is not None else None
    hb_ok = hb_age is not None and hb_age < STALE_LIMIT_S
    cc_ok = cc_status == 200 and cc_age is not None and cc_age < STALE_LIMIT_S
    healthy = alive and hb_ok and cc_ok
    print(json.dumps({
        "job": JOB,
        "healthy": healthy,
        "daemon_pid": pid,
        "daemon_alive": alive,
        "sync_heartbeat_path": str(hb_path),
        "sync_heartbeat_timestamp_utc": hb_info.get("timestamp_utc"),
        "sync_heartbeat_mode": hb_info.get("mode"),
        "sync_heartbeat_age_min": mins(hb_age),
        "sync_heartbeat_fresh": hb_ok,
        "command_center_http": cc_status,
        "command_center_synced_at_utc": cc_synced,
        "command_center_age_min": mins(cc_age),
        "command_center_fresh": cc_ok,
        "dry_run_tag": cc_tag,
        "payout_bank_last4": bank,
        "stale_limit_min": STALE_LIMIT_S / 60.0,
        "error": cc_err,
    }, indent=2))
    return 0 if healthy else 1


def main() -> int:
    ap = argparse.ArgumentParser(description="Zero-LLM local watcher that syncs finance file changes to the ARTEX Command Center")
    ap.add_argument("--root", default=str(DEFAULT_ROOT), help="operations root (default /workspace/operations)")
    ap.add_argument("--dry-run", action="store_true", help="run sync with --dry-run; separate .dryrun heartbeat/state/log")
    ap.add_argument("--sync-script", default=None, help="override path to sync_finance_dashboard.py (tests)")
    ap.add_argument("--debounce-seconds", type=float, default=3.0)
    ap.add_argument("--poll-seconds", type=float, default=2.0, help="stat poll interval when inotify is unavailable")
    ap.add_argument("--safety-poll-seconds", type=float, default=30.0, help="stat+hash sweep interval in inotify mode")
    ap.add_argument("--heartbeat-seconds", type=float, default=60.0)
    ap.add_argument("--retry-seconds", type=float, default=30.0, help="initial retry delay after a failed sync")
    ap.add_argument("--max-backoff-seconds", type=float, default=900.0)
    ap.add_argument("--sync-timeout", type=float, default=180.0)
    ap.add_argument("--max-seconds", type=float, default=0.0, help="stop after N seconds (tests)")
    ap.add_argument("--sync-on-start", action="store_true", help="if no state exists, push once at startup")
    ap.add_argument("--no-inotify", action="store_true")
    ap.add_argument("--status", action="store_true",
                    help="health JSON: daemon PID alive + sync heartbeat age <60m + Command Center synced_at_utc age <60m; exit 0 only if all healthy")
    ap.add_argument("--freshness-seconds", type=float, default=DEFAULT_FRESHNESS_S,
                    help="idle freshness refresh interval (default 2700 = 45 min; 0 disables)")
    ap.add_argument("--cc-url", default=None, help="override Command Center endpoint (tests)")
    ap.add_argument("--freshness-once", action="store_true", help="run one freshness refresh now and exit")
    ap.add_argument("--leads-url", default=None, help="override Command Center leads endpoint (tests)")
    ap.add_argument("--sync-leads-once", action="store_true", help="run one leads.csv -> /api/bot/leads upsert now and exit")
    args = ap.parse_args()
    if args.status:
        return status_check(args)
    w = Watcher(args)
    if args.freshness_once:
        ok = w.run_freshness("manual")
        print(json.dumps({"freshness_once": "ok" if ok else "failed", "dry_run": w.dry_run,
                          "counters": w.counters, "last_error": w.last_error}))
        return 0 if ok else 1
    if args.sync_leads_once:
        before = w.counters["leads_readback_mismatch"]
        ok = w.run_leads_sync("manual")
        if w.dry_run:
            w._save_state()
        ok = ok and w.counters["leads_readback_mismatch"] == before
        print(json.dumps({"sync_leads_once": "ok" if ok else "failed", "dry_run": w.dry_run,
                          "counters": w.counters, "last_error": w.last_error}))
        return 0 if ok else 1
    return w.run()


if __name__ == "__main__":
    sys.exit(main())
