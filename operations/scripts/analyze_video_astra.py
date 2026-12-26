#!/usr/bin/env python3
"""Analyze local video (and optional audio) files with OpenAI GPT-6.3 Astra.

Uses only the Python 3 standard library. Reads the API key from the
OPENAI_API_KEY environment variable and never prints it.

Flow (per OpenAI docs, "Video understanding" and "Audio understanding"):
  1. Upload each file with POST /v1/files, purpose=user_data.
  2. POST /v1/responses with model gpt-6.3-astra,
     tools=[{"type": "video_read", "execution": "server"}], and user content
     blocks {"type": "input_video_reference", "execution": "server", "file_id": ...}
     for videos and {"type": "input_audio", "file_id": ...} for audio.
  3. Delete every uploaded file in a finally block unless --keep-file is set.

Examples:
  analyze_video_astra.py --video clip.mp4 --prompt "Summarize this clip."
  analyze_video_astra.py --video a.mp4 --video b.mov --audio note.mp3 \
      --prompt "Compare these." --reasoning high --json
"""

import argparse
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request
import uuid

API_BASE = os.environ.get("OPENAI_API_BASE", "https://api.openai.com/v1").rstrip("/")
DEFAULT_MODEL = "gpt-6.3-astra"

# Standard short-context rates for gpt-6.3-astra, USD per 1M tokens.
PRICE_INPUT_PER_M = 8.0
PRICE_CACHED_INPUT_PER_M = 0.4
PRICE_CACHE_WRITE_PER_M = 10.0
PRICE_OUTPUT_PER_M = 40.0

VIDEO_MIME = {
    ".mp4": "video/mp4",
    ".m4v": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".avi": "video/x-msvideo",
    ".mpeg": "video/mpeg",
    ".mpg": "video/mpeg",
}
AUDIO_MIME = {
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".webm": "audio/webm",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".pcm": "audio/pcm",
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
    if isinstance(err, str):
        return ApiError(status, err, data)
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
        raise ApiError(None, f"Network error calling {path}: {e.reason}") from None
    except TimeoutError:
        raise ApiError(None, f"Timed out after {timeout}s calling {path}.") from None
    try:
        return status, json.loads(raw.decode("utf-8"))
    except ValueError:
        raise ApiError(status, "Non-JSON response from API: " + raw[:500].decode("utf-8", "replace")) from None


def _multipart(fields, file_field, filename, file_bytes, file_mime):
    boundary = "----astra" + uuid.uuid4().hex
    parts = []
    for name, value in fields.items():
        parts.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode()
        )
    safe_name = filename.replace('"', "_").replace("\r", "_").replace("\n", "_")
    parts.append(
        (
            f'--{boundary}\r\nContent-Disposition: form-data; name="{file_field}"; '
            f'filename="{safe_name}"\r\nContent-Type: {file_mime}\r\n\r\n'
        ).encode()
    )
    parts.append(file_bytes)
    parts.append(f"\r\n--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def guess_mime(path, table):
    ext = os.path.splitext(path)[1].lower()
    return table.get(ext) or mimetypes.guess_type(path)[0] or "application/octet-stream"


def upload_file(path, mime, timeout):
    with open(path, "rb") as fh:
        data = fh.read()
    body, ctype = _multipart({"purpose": "user_data"}, "file", os.path.basename(path), data, mime)
    _, resp = _request("POST", "/files", body, ctype, timeout=timeout)
    file_id = resp.get("id")
    if not file_id:
        raise ApiError(None, "Files API upload returned no file id: " + json.dumps(resp)[:500])
    return file_id, resp


def delete_file(file_id, timeout=60):
    _, resp = _request("DELETE", f"/files/{file_id}", timeout=timeout)
    return bool(resp.get("deleted"))


def build_payload(model, effort, prompt, video_ids, audio_ids, max_output_tokens=None):
    content = []
    for fid in video_ids:
        content.append({"type": "input_video_reference", "execution": "server", "file_id": fid})
    for fid in audio_ids:
        content.append({"type": "input_audio", "file_id": fid})
    content.append({"type": "input_text", "text": prompt})
    payload = {
        "model": model,
        "reasoning": {"effort": effort},
        "input": [{"role": "user", "content": content}],
    }
    if video_ids:
        payload["tools"] = [{"type": "video_read", "execution": "server"}]
    if max_output_tokens:
        payload["max_output_tokens"] = max_output_tokens
    return payload


def extract_text(resp):
    if isinstance(resp.get("output_text"), str) and resp["output_text"]:
        return resp["output_text"]
    chunks = []
    for item in resp.get("output") or []:
        if item.get("type") == "message":
            for part in item.get("content") or []:
                if part.get("type") == "output_text" and part.get("text"):
                    chunks.append(part["text"])
                elif part.get("type") == "refusal" and part.get("refusal"):
                    chunks.append("[refusal] " + part["refusal"])
    return "\n".join(chunks)


def summarize_video_reads(resp):
    reads = []
    for item in resp.get("output") or []:
        if item.get("type") == "video_read_call":
            reads.append({
                k: item.get(k)
                for k in ("call_id", "video_id", "start_seconds", "end_seconds", "modalities", "status")
                if k in item
            })
    return reads


def estimate_cost(usage):
    usage = usage or {}
    inp = int(usage.get("input_tokens") or 0)
    out = int(usage.get("output_tokens") or 0)
    details = usage.get("input_tokens_details") or {}
    cached = int(details.get("cached_tokens") or 0)
    written = int(details.get("cache_write_tokens") or 0)
    uncached = max(inp - cached - written, 0)
    flat = inp * PRICE_INPUT_PER_M / 1e6 + out * PRICE_OUTPUT_PER_M / 1e6
    adjusted = (
        uncached * PRICE_INPUT_PER_M
        + cached * PRICE_CACHED_INPUT_PER_M
        + written * PRICE_CACHE_WRITE_PER_M
        + out * PRICE_OUTPUT_PER_M
    ) / 1e6
    return {
        "estimated_cost_usd": round(flat, 6),
        "cache_adjusted_cost_usd": round(adjusted, 6),
        "pricing_note": (
            "estimated_cost_usd bills all input at $8/1M and output at $40/1M (standard short-context). "
            "cache_adjusted_cost_usd applies $0.40/1M cached input and $10/1M cache writes. "
            "Long-context rates (above 272,000 input tokens) are not applied."
        ),
    }


def parse_args(argv):
    p = argparse.ArgumentParser(
        description="Analyze local video and audio files with OpenAI GPT-6.3 Astra (Responses API + video_read).",
    )
    p.add_argument("--video", action="append", default=[], metavar="PATH",
                   help="Local video file (.mp4, .mov, .webm, ...). Repeat for multiple videos.")
    p.add_argument("--audio", action="append", default=[], metavar="PATH",
                   help="Local audio file (.mp3, .wav, .m4a, .webm, .ogg). Repeat for multiple files.")
    p.add_argument("--prompt", required=True, help="Question or instructions for the model.")
    p.add_argument("--model", default=DEFAULT_MODEL, help=f"Model id (default {DEFAULT_MODEL}).")
    p.add_argument("--reasoning", choices=["low", "medium", "high"], default="medium",
                   help="Reasoning effort (default medium).")
    p.add_argument("--json", action="store_true", help="Print JSON with text, usage, cost, and model id.")
    p.add_argument("--keep-file", action="store_true",
                   help="Keep uploaded files in the OpenAI Files API (default: delete them afterwards).")
    p.add_argument("--max-output-tokens", type=int, default=None, help="Optional max_output_tokens.")
    p.add_argument("--timeout", type=int, default=900, help="HTTP timeout in seconds (default 900).")
    args = p.parse_args(argv)
    if not args.video and not args.audio:
        p.error("provide at least one --video or --audio file")
    for path in args.video + args.audio:
        if not os.path.isfile(path):
            p.error(f"file not found: {path}")
    return args


def emit_error(err, as_json, cleanup):
    info = {
        "ok": False,
        "http_status": err.status,
        "error_type": err.err_type,
        "error_code": err.code,
        "error_message": err.message,
        "file_cleanup": cleanup,
    }
    if as_json:
        print(json.dumps(info, indent=2))
    else:
        status = f"HTTP {err.status}" if err.status is not None else "error"
        extra = f" (type={err.err_type}, code={err.code})" if (err.err_type or err.code) else ""
        print(f"OpenAI API {status}{extra}: {err.message}", file=sys.stderr)


def main(argv=None):
    args = parse_args(argv)
    uploaded = []  # list of dicts: path, kind, file_id
    cleanup = []
    result = None
    error = None
    started = time.time()
    try:
        for kind, paths, table in (("video", args.video, VIDEO_MIME), ("audio", args.audio, AUDIO_MIME)):
            for path in paths:
                fid, meta = upload_file(path, guess_mime(path, table), timeout=args.timeout)
                uploaded.append({"path": path, "kind": kind, "file_id": fid, "bytes": meta.get("bytes")})
        payload = build_payload(
            args.model,
            args.reasoning,
            args.prompt,
            [u["file_id"] for u in uploaded if u["kind"] == "video"],
            [u["file_id"] for u in uploaded if u["kind"] == "audio"],
            args.max_output_tokens,
        )
        _, resp = _request(
            "POST", "/responses", json.dumps(payload).encode(), "application/json", timeout=args.timeout
        )
        result = resp
        if resp.get("status") == "failed":
            err = resp.get("error") or {}
            raise ApiError(200, err.get("message") or "Response status failed", resp, err.get("code"))
    except ApiError as e:
        error = e
    except OSError as e:
        error = ApiError(None, f"File error: {e}")
    finally:
        for u in uploaded:
            if args.keep_file:
                cleanup.append({"file_id": u["file_id"], "path": u["path"], "action": "kept"})
                continue
            try:
                deleted = delete_file(u["file_id"])
                cleanup.append({"file_id": u["file_id"], "path": u["path"],
                                "action": "deleted" if deleted else "delete_not_confirmed"})
            except ApiError as e:
                cleanup.append({"file_id": u["file_id"], "path": u["path"], "action": "delete_failed",
                                "http_status": e.status, "error_message": e.message})

    if error is not None:
        emit_error(error, args.json, cleanup)
        return 1

    text = extract_text(result)
    usage = result.get("usage") or {}
    cost = estimate_cost(usage)
    if args.json:
        out = {
            "ok": True,
            "text": text,
            "model": result.get("model"),
            "response_id": result.get("id"),
            "status": result.get("status"),
            "incomplete_details": result.get("incomplete_details"),
            "reasoning_effort": args.reasoning,
            "usage": usage,
            **cost,
            "video_reads": summarize_video_reads(result),
            "uploaded_files": uploaded,
            "file_cleanup": cleanup,
            "elapsed_seconds": round(time.time() - started, 2),
        }
        print(json.dumps(out, indent=2))
    else:
        print(text)
        det = usage.get("input_tokens_details") or {}
        print(
            f"[model={result.get('model')} status={result.get('status')} "
            f"input_tokens={usage.get('input_tokens')} output_tokens={usage.get('output_tokens')} "
            f"reasoning_tokens={(usage.get('output_tokens_details') or {}).get('reasoning_tokens')} "
            f"cached_tokens={det.get('cached_tokens')} "
            f"estimated_cost_usd={cost['estimated_cost_usd']} "
            f"files={'kept' if args.keep_file else ','.join(c['action'] for c in cleanup) or 'none'}]",
            file=sys.stderr,
        )
    if result.get("status") == "incomplete":
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
