# ARTEX inbox sorter

Low-cost sorter for every new incoming email in wadehapp10@gmail.com, spam included.

## Status (Dec 28, 2026, about 3:10 PM ET)

- Worker: https://artex-inbox-sorter.artex-data.workers.dev
- /health shows openai true, slack true, alerts_enabled false, paired false, pairing_open true.
- OPENAI_API_KEY and SLACK_OPS_BOT_TOKEN are stored AES-GCM encrypted in KV (enc:OPENAI_API_KEY, enc:SLACK_OPS_BOT_TOKEN). The AES key is the Worker secret KEY_ENCRYPTION_KEY.
- ADMIN_SECRET is a Worker secret. It protects /log, /queue, and /queue/ack. Its value was generated inside Cloudflare and never returned.
- The one-time upload endpoint has been removed. POST /upload-keys returns 404.
- Pairing window for Wade's Apps Script is open until Jan 11, 2027, 2:58 PM ET. The first verified request from his script pins that script and closes the window.
- Apps Script is written but not installed. Only Wade can authorize it.
- ALERTS_ENABLED is false. No Slack posts and no email were sent. Command Center and routines were not touched.

## How it works

1. Apps Script (apps-script/Code.gs) runs every 5 minutes in Wade's Google account.
   - Regular mail: GmailApp.search('-in:sent -in:drafts -in:chats -in:spam after:<epoch>').
   - Spam: GmailApp.search does not return Spam, so the script also scans GmailApp.getSpamThreads and marks those messages SPAM.
   - It skips drafts and anything from wadehapp10@gmail.com.
   - Processed ids are stored in chunks of 150 (PROCESSED_0, PROCESSED_1, PROCESSED_2), at most 450 ids, so each Script Properties value stays around 2.4 KB, well under 9 KB. The Worker also dedupes by message id.
   - The Worker URL is hardcoded. The script sends ScriptApp.getIdentityToken() as a Bearer token and ScriptApp.getOAuthToken() as X-Google-Access-Token.
2. Worker authentication:
   - The ID token is checked for Google RS256 signature, issuer accounts.google.com, expiry, email_verified, and email wadehapp10@gmail.com.
   - Apps Script only puts the email claim in the ID token when the userinfo.email scope is granted, and that normally needs a manifest edit. To keep the install to one file, if the ID token is missing or has no usable email claim, the Worker checks the OAuth access token by calling the Gmail profile endpoint. Only a token that opens wadehapp10@gmail.com is accepted. The access token is not stored or logged.
   - The first accepted request during the pairing window pins the script's OAuth client id (the token audience). Later requests with a different audience are rejected.
3. Classification (worker/src/classifier.js), model gpt-5.4-nano:
   - customer_reply, bounce, personal, noise, uncertain.
   - Bounces by rule. Surveys and automated echoes of Wade's own replies are noise by rule.
   - Lead sender guardrails only move mail toward being seen. Any classifier failure becomes uncertain, which is treated like personal.
4. Storage in KV:
   - log:<received_at>:<message_id> for every message.
   - queue:<received_at>:<message_id> for customer_reply and bounce, with lead_id and imported=false, for the later Command Center import.
5. Alerts, once enabled: customer_reply, bounce, personal, and uncertain post to Slack #ops-daily (C0D0X5TP4BA) prefixed *[Executive Assistant]*. Noise stays quiet. Codes and passwords are redacted. No email is sent.

## Endpoints

- GET /health: public status.
- POST /ingest: Wade's Apps Script only, Google identity as described above.
- GET /log, GET /queue: header X-Admin-Secret. Query: since=<ISO>, limit=<n>, unimported=1.
- POST /queue/ack: header X-Admin-Secret, body {"message_ids":[...]}.

## What Wade does

1. Open https://script.google.com while signed in as wadehapp10@gmail.com.
2. Click New project.
3. Delete the sample code in Code.gs and paste the contents of apps-script/Code.gs. Do not edit the manifest.
4. In the function dropdown, choose setup and click Run.
5. Approve the Google permission prompt.
6. Open the execution log and confirm it says the trigger was installed. If the Worker says unauthorized, tell the Executive Assistant.

Do this before Jan 11, 2027, 2:58 PM ET, while the pairing window is open. If it closes first, the Executive Assistant can reopen it.

## Tests

- node test/run_local_test.mjs: real recent emails, identity checks, dedupe, alerts stubbed.
- node test/customer_reply_path_test.mjs: synthetic customer replies and classifier failure.
- node test/gmail_fallback_test.mjs: Gmail access token fallback.

## Update Dec 28, 2026, 3:10 PM ET
The Gmail access token fallback was removed. Only the Google identity token is used. setup calls Session.getEffectiveUser().getEmail() so the email scope is granted, and pings /ingest to pair immediately. If pairing fails, setup removes the trigger and throws. ADMIN_SECRET is unknown to anyone; read KV through the Cloudflare connector until a usable admin credential is set for the Command Center. tools/deploy_call.js is a one-off deploy payload.

Live Dec 28, 2026 3:15 PM ET. Apps Script project https://script.google.com/home/projects/1oQSsS4D66WTp2FQK3eBlQav8vMJRyJtwbmuJgzAfHCRUjqj8o3LOjwtP/edit. Alerts on.

## Update Dec 31, 2026, 3:41 PM CT
Command Center connection live. Worker accepts Ed25519-signed requests from the Command Center (binding CC_PUBLIC_KEY, key id artex-command-center) on GET /queue and POST /queue/ack only; /log and /ingest unchanged. Test: test/cc_signature_test.mjs. Command Center imports on CRM load, or via POST https://artex-command-center.apps.grok.bot/api/bot/inbox-import with X-API-Key (BOT_API_KEY). First run: fetched 1, imported 1, unmatched 1 (Vonder support), acked 1. Redeploy with tools/deploy_call.js through the Cloudflare connector, which keeps secret bindings.
