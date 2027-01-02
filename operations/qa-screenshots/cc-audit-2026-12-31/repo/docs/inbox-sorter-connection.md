# Inbox sorter connection

The Command Center cannot read the sorter `ADMIN_SECRET`. It signs requests with an Ed25519 key pair that it generates and stores privately. Only the public key is shared.

## Public key

`GET /api/inbox-sorter/public-key` returns only:

```json
{
  "alg": "Ed25519",
  "key_id": "artex-command-center",
  "public_key": "<base64 raw 32-byte Ed25519 public key>"
}
```

Add that `public_key` to the Worker. Limit the new check to `GET /queue` and `POST /queue/ack`. Keep the existing `X-Admin-Secret` check if you still use it for `/log`.

## Request headers

- `X-Artex-Key-Id`: `artex-command-center`
- `X-Artex-Timestamp`: Unix seconds, decimal string
- `X-Artex-Signature`: base64url Ed25519 signature, no padding

## Canonical payload

UTF-8 bytes of these four lines, separated by `\n`, with no trailing newline:

```text
<timestamp>
<METHOD>
<path and query exactly as requested>
<sha256 hex of the raw request body, or of the empty string>
```

Example for `GET /queue?unimported=1&limit=500`:

```text
1790000000
GET
/queue?unimported=1&limit=500
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
```

The empty-body hash is SHA-256 of zero bytes.

## Worker verification

1. Reject the request if any of the three headers is missing.
2. Reject the request if `X-Artex-Key-Id` is not `artex-command-center`.
3. Reject the request if the timestamp is not an integer, or if it differs from the Worker clock by more than 300 seconds.
4. Read the raw body bytes. For GET, the body is empty.
5. Rebuild the canonical payload and verify the Ed25519 signature with the stored public key.
6. Only then run the existing `/queue` or `/queue/ack` handler.
7. Do not accept a signature on `/log` or `/ingest`.

Replay protection is the 300 second timestamp window. The Command Center persists each `message_id` before it calls `/queue/ack`.

## Optional record fields

The sorter may add these fields on a queue record. The Command Center reads them when present and ignores them when absent.

- `call_time`: ISO-8601 timestamp for a booked call
- `intent`: `booked`, `declined`, or empty

A matched `customer_reply` with `intent` `booked` or a `call_time` moves that lead to Deal in progress. A matched `customer_reply` with `intent` `declined` stores a follow-up draft and does not send a message. An unmatched record, or a record whose `lead_id` does not match a lead, stays in the unmatched list and does not change any lead.

## Local leads.csv sync

The Command Center now stores `demo_status` from `POST /api/bot/leads` and `PATCH /api/bot/leads/<lead_id>`. The local sync should keep sending `demo_status`.

Legacy `stage` values are still accepted. They are mapped to the five new stages and they do not overwrite a lead that has already moved forward. A sync that sends `stage=contacted` without a built demo and sent outreach leaves the current stage in place. The sync should not drop a lead because its stage name changed.
