#!/usr/bin/env python3
"""
ARTEX Ops Slack CLI helper.
Uses SLACK_OPS_BOT_TOKEN from Vault (env var) to:
  - list channels & bot users
  - invite one or more users/bots to a channel (conversations.invite)
  - post messages (chat.postMessage)
Never prints the token.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request


def slack_api(method: str, payload: dict | None = None, http_method: str = "POST") -> dict:
    token = os.environ.get("SLACK_OPS_BOT_TOKEN", "").strip()
    if not token:
        print("ERROR: SLACK_OPS_BOT_TOKEN is not set in environment (add it in Vault).", file=sys.stderr)
        sys.exit(2)
    url = f"https://slack.com/api/{method}"
    headers = {"Authorization": f"Bearer {token}"}
    data = None
    if http_method == "GET" and payload:
        url = f"{url}?{urllib.parse.urlencode(payload)}"
    elif payload is not None:
        headers["Content-Type"] = "application/json; charset=utf-8"
        data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=http_method)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    parser = argparse.ArgumentParser(description="ARTEX Ops Slack helper")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("auth", help="Check auth.test and bot identity")
    sub.add_parser("bots", help="List bot users in workspace")
    sub.add_parser("channels", help="List public and private channels")

    p_inv = sub.add_parser("invite", help="Invite user/bot IDs to a channel (auto-joins public channel first)")
    p_inv.add_argument("--channel", required=True, help="Channel ID, e.g. C0D0X5TP4BA")
    p_inv.add_argument("--users", required=True, help="Comma-separated user IDs, e.g. U0D1AN6EF9N,U0D0G5T9GCA")

    p_post = sub.add_parser("post", help="Post a message to a channel or thread")
    p_post.add_argument("--channel", required=True, help="Channel ID")
    p_post.add_argument("--text", required=True, help="Message text")
    p_post.add_argument("--thread-ts", default=None, help="Optional thread_ts")

    args = parser.parse_args()

    if args.cmd == "auth":
        res = slack_api("auth.test", {})
        print(json.dumps({k: v for k, v in res.items() if k != "token"}, indent=2))
    elif args.cmd == "bots":
        res = slack_api("users.list", {"limit": 200}, http_method="GET")
        if not res.get("ok"):
            print(json.dumps(res, indent=2))
            sys.exit(1)
        bots = [
            {"id": m["id"], "name": m.get("name"), "real_name": m.get("real_name"), "is_bot": m.get("is_bot")}
            for m in res.get("members", [])
            if m.get("is_bot") and not m.get("deleted")
        ]
        print(json.dumps(bots, indent=2))
    elif args.cmd == "channels":
        res = slack_api("conversations.list", {"types": "public_channel,private_channel", "limit": 200}, http_method="GET")
        if not res.get("ok"):
            print(json.dumps(res, indent=2))
            sys.exit(1)
        chans = [
            {"id": c["id"], "name": c.get("name"), "is_private": c.get("is_private"), "is_member": c.get("is_member")}
            for c in res.get("channels", [])
            if not c.get("is_archived")
        ]
        print(json.dumps(chans, indent=2))
    elif args.cmd == "invite":
        # Join public channel first if needed
        slack_api("conversations.join", {"channel": args.channel})
        res = slack_api("conversations.invite", {"channel": args.channel, "users": args.users})
        print(json.dumps(res, indent=2))
        if not res.get("ok") and res.get("error") != "already_in_channel":
            sys.exit(1)
    elif args.cmd == "post":
        payload = {"channel": args.channel, "text": args.text}
        if args.thread_ts:
            payload["thread_ts"] = args.thread_ts
        res = slack_api("chat.postMessage", payload)
        print(json.dumps(res, indent=2))
        if not res.get("ok"):
            sys.exit(1)


if __name__ == "__main__":
    main()
