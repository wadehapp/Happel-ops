#!/usr/bin/env python3
"""Unified hardened CLI for OpenAI GPT-6.3 Astra (text, image, video, audio).

Features:
  - Stdlib-only Python 3; reads OPENAI_API_KEY from environment only.
  - Append-only flock-locked JSONL usage ledger at
    /workspace/operations/finance/astra_usage_log.jsonl
  - Pre-flight spend circuit breaker protecting the $2.51 reserve floor
    (default daily cap $5.00, default cumulative cap $6.00).
  - Prompt caching support (--prompt-cache-key) for $0.40/1M cached input.
  - Safe defaults: --reasoning low, --max-output-tokens 1024, 60s/25MB media cap.
  - --dry-run mode for $0.00 pre-flight token & budget verification.
  - Auto-deletes uploaded video/audio files in finally block; flags delete_failed.
"""

import argparse
import base64
import fcntl
import json
import mimetypes
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

API_BASE = os.environ.get("OPENAI_API_BASE", "https://api.openai.com/v1").rstrip("/")
DEFAULT_MODEL = "gpt-6.3-astra"
LEDGER_PATH = Path("/workspace/operations/finance/astra_usage_log.jsonl")
LOCK_PATH = Path("/tmp/artex_astra_usage.lock")

PRICE_INPUT_PER_M = Decimal("8.0")
PRICE_CACHED_INPUT_PER_M = Decimal("0.4")
PRICE_OUTPUT_PER_M = Decimal("40.0")

DEFAULT_DAILY_CAP_USD = Decimal("5.00")
DEFAULT_TOTAL_CAP_USD = Decimal("6.00")  # Protects $2.51 floor out of $8.51 remaining
DEFAULT_MAX_VIDEO_SEC = 60.0
DEFAULT_MAX_MEDIA_BYTES = 25 * 1024 * 1024

VIDEO_MIME = {
    ".mp4": "video/mp4",
    ".m4v": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".avi": "video/x-msvideo",
}
AUDIO_MIME = {
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".webm": "audio/webm",
    ".ogg": "audio/ogg",
}
IMAGE_MIME = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


class ApiError(Exception):
    def __init__(self, status, message, body=None, code=None, err_type=None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.body = body
        self.code = code
        self.err_type = err_type


def _api_key():
    key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not key:
        raise ApiError(None, "OPENAI_API_KEY is not set in the environment.")
    return key


def _parse_error(status, raw):
    text = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else str(raw)
    try:
        data = json.loads(text)
    except ValueError:
        return ApiError(status, text.strip() or f"HTTP {status}", text)
    err = data.get("error") if isinstance(data, dict) else None
    if isinstance(err, dict):
        return ApiError(status, err.get("message") or text, data, err.get("code"), err.get("type"))
    return ApiError(status, text.strip(), data)


def _request(method, path, body=None, content_type=None, timeout=600):
    headers = {"Authorization": f"Bearer {_api_key()}"}
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(API_BASE + path, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
            status = resp.status
    except urllib.error.HTTPError as e:
        raise _parse_error(e.code, e.read()) from None
    except urllib.error.URLError as e:
        raise ApiError(None, f"Network error: {e.reason}") from None
    try:
        return status, json.loads(raw.decode("utf-8")) if raw else {}
    except ValueError:
        return status, {"raw": raw.decode("utf-8", "replace")}


def read_spend_totals():
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    daily = Decimal("0.0000")
    total = Decimal("0.0000")
    if not LEDGER_PATH.exists():
        return daily, total
    for line in LEDGER_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            row = json.loads(line)
            c = Decimal(str(row.get("estimated_cost_usd", "0")))
            total += c
            if str(row.get("timestamp_utc", "")).startswith(today):
                daily += c
        except Exception:
            continue
    return daily, total


def append_ledger(row):
    LEDGER_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(LOCK_PATH, "w", encoding="utf-8") as lf:
        fcntl.flock(lf, fcntl.LOCK_EX)
        with open(LEDGER_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(row) + "\n")
            f.flush()
            os.fsync(f.fileno())
        fcntl.flock(lf, fcntl.LOCK_UN)


def estimate_cost(usage):
    inp = Decimal(str(usage.get("input_tokens") or 0))
    cached = Decimal(str((usage.get("input_tokens_details") or {}).get("cached_tokens") or 0))
    out = Decimal(str(usage.get("output_tokens") or 0))
    uncached = max(Decimal("0"), inp - cached)
    cost = (
        (uncached * PRICE_INPUT_PER_M / Decimal("1000000"))
        + (cached * PRICE_CACHED_INPUT_PER_M / Decimal("1000000"))
        + (out * PRICE_OUTPUT_PER_M / Decimal("1000000"))
    )
    return cost.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def probe_duration_seconds(path):
    try:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", path],
            capture_output=True, text=True, timeout=15,
        )
        if r.returncode == 0 and r.stdout.strip():
            return float(r.stdout.strip())
    except Exception:
        pass
    return None


def upload_file(path, mime, timeout=600):
    boundary = f"----AstraBoundary{uuid.uuid4().hex}"
    filename = os.path.basename(path)
    with open(path, "rb") as f:
        data = f.read()
    parts = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nuser_data\r\n".encode(),
        (
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{filename}\"\r\n"
            f"Content-Type: {mime}\r\n\r\n"
        ).encode(),
        data,
        f"\r\n--{boundary}--\r\n".encode(),
    ]
    body = b"".join(parts)
    _, resp = _request("POST", "/files", body=body, content_type=f"multipart/form-data; boundary={boundary}", timeout=timeout)
    fid = resp.get("id")
    if not fid:
        raise ApiError(None, f"Upload missing file id: {resp}")
    return fid, resp


def delete_file(file_id):
    _, resp = _request("DELETE", f"/files/{file_id}", timeout=60)
    return bool(resp.get("deleted"))


def extract_text(resp):
    if isinstance(resp.get("output_text"), str) and resp["output_text"]:
        return resp["output_text"]
    chunks = []
    for item in resp.get("output") or []:
        if item.get("type") == "message":
            for c in item.get("content") or []:
                if c.get("type") in ("output_text", "text") and c.get("text"):
                    chunks.append(c["text"])
    return "\n".join(chunks).strip()


def parse_args(argv):
    p = argparse.ArgumentParser(description="Hardened GPT-6.3 Astra CLI (text, image, video, audio).")
    p.add_argument("--prompt", help="Prompt text.")
    p.add_argument("--prompt-file", help="Read prompt text from a file.")
    p.add_argument("--system", help="Optional system/developer instructions.")
    p.add_argument("--file", action="append", default=[], metavar="PATH", help="Text/code file to attach.")
    p.add_argument("--image", action="append", default=[], metavar="PATH", help="Local image (.png/.jpg/.webp).")
    p.add_argument("--video", action="append", default=[], metavar="PATH", help="Local video (.mp4/.mov/.webm).")
    p.add_argument("--audio", action="append", default=[], metavar="PATH", help="Local audio (.mp3/.wav/.m4a).")
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.add_argument("--reasoning", choices=["low", "medium", "high"], default="low")
    p.add_argument("--max-output-tokens", type=int, default=1024)
    p.add_argument("--prompt-cache-key", default=None, help="Optional prompt cache key for $0.40/1M cached reads.")
    p.add_argument("--bot", default="systems_manager", help="Bot name for usage ledger.")
    p.add_argument("--venture", default="shared_ops", help="Venture tag for usage ledger.")
    p.add_argument("--daily-cap-usd", type=Decimal, default=DEFAULT_DAILY_CAP_USD)
    p.add_argument("--total-cap-usd", type=Decimal, default=DEFAULT_TOTAL_CAP_USD)
    p.add_argument("--override-cap", action="store_true", help="Override spend circuit breaker (Wade approval only).")
    p.add_argument("--allow-large-media", action="store_true", help="Bypass 60s / 25MB media pre-check.")
    p.add_argument("--keep-file", action="store_true")
    p.add_argument("--dry-run", action="store_true", help="Run pre-flight checks and estimate cost without calling API.")
    p.add_argument("--out", help="Write text output to file.")
    p.add_argument("--json", action="store_true", help="Print JSON result.")
    p.add_argument("--timeout", type=int, default=600)
    args = p.parse_args(argv)
    if not args.prompt and not args.prompt_file:
        p.error("provide --prompt or --prompt-file")
    for path in args.file + args.image + args.video + args.audio:
        if not os.path.isfile(path):
            p.error(f"file not found: {path}")
    return args


def main(argv=None):
    args = parse_args(argv)
    prompt_text = Path(args.prompt_file).read_text(encoding="utf-8") if args.prompt_file else args.prompt

    # 1. Spend circuit breaker
    daily_spend, total_spend = read_spend_totals()
    if not args.override_cap:
        if daily_spend >= args.daily_cap_usd:
            print(f"CIRCUIT BREAKER TRIPPED: daily spend ${daily_spend:.4f} >= cap ${args.daily_cap_usd:.2f}", file=sys.stderr)
            return 3
        if total_spend >= args.total_cap_usd:
            print(f"CIRCUIT BREAKER TRIPPED: total spend ${total_spend:.4f} >= cap ${args.total_cap_usd:.2f} (protecting $2.51 reserve)", file=sys.stderr)
            return 3

    # 2. Media pre-flight size & duration checks
    for path in args.video + args.audio:
        sz = os.path.getsize(path)
        dur = probe_duration_seconds(path)
        if not args.allow_large_media:
            if sz > DEFAULT_MAX_MEDIA_BYTES:
                print(f"MEDIA CAP BLOCKED: {path} is {sz} bytes > {DEFAULT_MAX_MEDIA_BYTES} bytes", file=sys.stderr)
                return 4
            if dur is not None and dur > DEFAULT_MAX_VIDEO_SEC:
                print(f"MEDIA CAP BLOCKED: {path} duration {dur:.1f}s > {DEFAULT_MAX_VIDEO_SEC:.0f}s", file=sys.stderr)
                return 4

    # 3. Assemble text blocks
    combined_parts = [prompt_text]
    for fp in args.file:
        content = Path(fp).read_text(encoding="utf-8", errors="replace")
        combined_parts.append(f"\n\n=== FILE: {fp} ===\n{content}")
    full_text = "".join(combined_parts)
    est_in_tokens = max(1, len(full_text) // 4)
    est_max_cost = (
        Decimal(est_in_tokens) * PRICE_INPUT_PER_M / Decimal("1000000")
        + Decimal(args.max_output_tokens) * PRICE_OUTPUT_PER_M / Decimal("1000000")
    ).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)

    if args.dry_run:
        info = {
            "dry_run": True,
            "model": args.model,
            "reasoning": args.reasoning,
            "max_output_tokens": args.max_output_tokens,
            "bot": args.bot,
            "venture": args.venture,
            "attached_files": len(args.file),
            "attached_images": len(args.image),
            "attached_videos": len(args.video),
            "est_text_input_tokens": est_in_tokens,
            "est_worst_case_cost_usd": str(est_max_cost),
            "ledger_daily_spend_usd": str(daily_spend),
            "ledger_total_spend_usd": str(total_spend),
            "daily_cap_usd": str(args.daily_cap_usd),
            "total_cap_usd": str(args.total_cap_usd),
        }
        print(json.dumps(info, indent=2))
        return 0

    uploaded = []
    cleanup = []
    started = time.time()
    result = None
    error = None
    try:
        user_content = [{"type": "input_text", "text": full_text}]
        for img in args.image:
            ext = os.path.splitext(img)[1].lower()
            mime = IMAGE_MIME.get(ext) or mimetypes.guess_type(img)[0] or "image/png"
            b64 = base64.b64encode(Path(img).read_bytes()).decode("ascii")
            user_content.append({"type": "input_image", "image_url": f"data:{mime};base64,{b64}"})
        for path in args.video:
            ext = os.path.splitext(path)[1].lower()
            mime = VIDEO_MIME.get(ext) or "video/mp4"
            fid, meta = upload_file(path, mime, timeout=args.timeout)
            uploaded.append({"path": path, "kind": "video", "file_id": fid, "bytes": meta.get("bytes")})
            user_content.append({"type": "input_video_reference", "execution": "server", "file_id": fid})
        for path in args.audio:
            ext = os.path.splitext(path)[1].lower()
            mime = AUDIO_MIME.get(ext) or "audio/mpeg"
            fid, meta = upload_file(path, mime, timeout=args.timeout)
            uploaded.append({"path": path, "kind": "audio", "file_id": fid, "bytes": meta.get("bytes")})
            user_content.append({"type": "input_audio", "file_id": fid})

        messages = []
        if args.system:
            messages.append({"role": "developer", "content": args.system})
        messages.append({"role": "user", "content": user_content})

        payload = {
            "model": args.model,
            "input": messages,
            "reasoning": {"effort": args.reasoning},
            "max_output_tokens": args.max_output_tokens,
        }
        if args.video:
            payload["tools"] = [{"type": "video_read", "execution": "server"}]
        if args.prompt_cache_key:
            payload["prompt_cache_key"] = args.prompt_cache_key

        _, resp = _request("POST", "/responses", json.dumps(payload).encode("utf-8"), "application/json", timeout=args.timeout)
        result = resp
        if resp.get("status") == "failed":
            err = resp.get("error") or {}
            raise ApiError(200, err.get("message") or "Response failed", resp, err.get("code"))
    except ApiError as e:
        error = e
    finally:
        for u in uploaded:
            if args.keep_file:
                cleanup.append({"file_id": u["file_id"], "action": "kept"})
                continue
            try:
                ok = delete_file(u["file_id"])
                cleanup.append({"file_id": u["file_id"], "action": "deleted" if ok else "delete_not_confirmed"})
            except ApiError as e:
                cleanup.append({"file_id": u["file_id"], "action": "delete_failed", "error": e.message})

    if error is not None:
        print(f"ASTRA ERROR: {error.status} {error.message}", file=sys.stderr)
        return 1

    usage = result.get("usage") or {}
    cost = estimate_cost(usage)
    cleanup_failed = any(c["action"] != "deleted" for c in cleanup if not args.keep_file)
    ledger_row = {
        "timestamp_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "bot": args.bot,
        "venture": args.venture,
        "model": result.get("model") or args.model,
        "response_id": result.get("id"),
        "status": result.get("status"),
        "reasoning": args.reasoning,
        "input_tokens": usage.get("input_tokens") or 0,
        "cached_tokens": (usage.get("input_tokens_details") or {}).get("cached_tokens") or 0,
        "output_tokens": usage.get("output_tokens") or 0,
        "reasoning_tokens": (usage.get("output_tokens_details") or {}).get("reasoning_tokens") or 0,
        "estimated_cost_usd": str(cost),
        "file_cleanup_failed": cleanup_failed,
    }
    append_ledger(ledger_row)

    text = extract_text(result)
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(text, encoding="utf-8")

    if args.json:
        print(json.dumps({"ok": True, "text": text, "ledger": ledger_row, "elapsed_seconds": round(time.time() - started, 2)}, indent=2))
    else:
        print(text)
        print(
            f"[astra model={ledger_row['model']} status={ledger_row['status']} "
            f"in={ledger_row['input_tokens']} cached={ledger_row['cached_tokens']} "
            f"out={ledger_row['output_tokens']} reasoning={ledger_row['reasoning_tokens']} "
            f"cost=${ledger_row['estimated_cost_usd']} elapsed={round(time.time() - started, 1)}s]",
            file=sys.stderr,
        )
    return 0 if result.get("status") != "incomplete" else 2


if __name__ == "__main__":
    sys.exit(main())
