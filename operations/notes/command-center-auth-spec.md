# ARTEX Command Center: Password Login Gate & Live Stripe Webhook Spec

**Date:** Dec 25, 2026
**Owner:** Builder (`artex-command-center.apps.grok.bot`)
**Directive:** Switch `artex-command-center.apps.grok.bot` to **Public** so live Stripe webhooks and bot sync APIs bypass Grok Build's Private edge gate (`401 sign_in_required`), while protecting the entire web UI and browser APIs behind a hardened, single-owner password login screen.

---

## 1. Password Login Screen UI & UX (Midnight Cobalt)

- **Visual Surface:** Centered, minimal single-card login screen on Obsidian Navy (`#0A101C`) featuring the canonical Faceted Prism A icon (`/icons/icon-512x512.png`), clear heading (`Sign in to ARTEX Command Center`), and Deep Cobalt (`#1B4FBF`) primary `Sign in` button. Zero dashboard chrome, navigation, or data rendered before authentication.
- **Password Manager & Apple Passwords Support (WCAG 2.2):**
  - Standard `<form method="POST">` with a hidden/readonly `username` input (`autocomplete="username"`, value `wade@artexdata.co`) paired with a labeled `Password` input (`type="password"`, `name="password"`, `autocomplete="current-password"`).
  - Never block paste or autofill.
- **Usability & Accessibility:**
  - Accessible show/hide password toggle (`type="button"`, `aria-label`, keyboard reachable).
  - Explicit `<label for="...">` bindings, visible focus rings, disabled loading state on submit, and inline error banner (`role="alert"`, `aria-live="polite"`) with generic copy (`"Incorrect password. Please try again."`) that never leaks hints.
  - Preserve relative same-origin return path (`?next=/portfolio`) after login; reject external URLs to prevent open redirects.
  - Add a visible **Sign out** button in the authenticated top bar / Account menu calling `POST /api/auth/logout`.

## 2. Backend Authentication & Session Security (OWASP ASVS)

- **Credential Verification:** Compare submitted password against `DASHBOARD_PASSWORD` (or `DASHBOARD_PASSWORD_HASH`) using constant-time `crypto.timingSafeEqual` (hash both sides with SHA-256 or verify `scrypt`/`argon2id` hash). Fail closed with `503` if the secret is unset.
- **Server-Side Sessions:** On successful login, issue a fresh 256-bit CSPRNG token (`crypto.randomBytes(32).toString("hex")`), store its SHA-256 hash in a Postgres `auth_sessions` table (`token_hash`, `created_at`, `last_seen_at`, `expires_at`), and rotate/create a brand-new session on every login (no session fixation).
- **Hardened Cookie Flags:**
  - `Set-Cookie: __Host-artex_sid=<token>; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
  - Omit `Domain` attribute so `__Host-` locks the cookie to the exact host.
  - Enforce 7-day absolute lifetime and 24-hour idle timeout; delete the DB row on `POST /api/auth/logout` so logout truly invalidates server-side.
- **Brute-Force Throttling:** Rate-limit `POST /api/auth/login` by IP (e.g., max 5 failed attempts per 15-minute window, returning `429 Too Many Requests` with `Retry-After`) rather than permanent lockout so an attacker cannot DoS the owner.
- **Zero Pre-Auth Data Leakage:** Guard EVERY page route and browser API route server-side. Unauthenticated HTML requests redirect `302 /login`; unauthenticated JSON/API requests return `401`. Add `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`, and `X-Frame-Options: DENY`. Never serialize leads, revenue, or client data into unauthenticated HTML or RSC payloads.

## 3. Public Route Separation & Live Stripe Webhooks

Once deployed as **Public**, only these routes bypass the browser session cookie gate:
1. `GET /login`, `POST /api/auth/login`, `POST /api/auth/logout`, and public static assets (`/icons/icon-512x512.png`, login CSS/JS).
2. `POST /api/bot/finance-sync` (`GET`/`POST`/`DELETE`) and `/api/v1/*`: strictly protected by `X-API-Key` verified with `crypto.timingSafeEqual` against `BOT_API_KEY` (fail closed `503`/`401`).
3. `POST /api/webhooks/stripe`:
   - **Raw Body Only:** Read exact unmodified request bytes (`request.text()` or `express.raw({ type: "application/json" })`) BEFORE any JSON middleware. Never verify against re-serialized `JSON.stringify(req.body)`.
   - **Cryptographic Verification:** Verify `Stripe-Signature` against `STRIPE_WEBHOOK_SECRET` with standard 5-minute replay tolerance (`stripe.webhooks.constructEvent`). Fail closed (`400` on invalid signature, `503` if secret unset). Never return `200` on failed verification.
   - **Transactional Idempotency:** Persist `event.id` with a unique DB constraint inside the same Postgres transaction as the finance UPSERT (keyed on `invoice_id || payment_intent_id` per Section 5 of `/workspace/operations/finance/command_center_finance_contract.md`). Return `200` on duplicate deliveries without re-applying side effects, and acknowledge fast (<500ms).
   - **Events Handled:** `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `payment_intent.succeeded`, `invoice.paid`, `charge.dispute.created`, and `charge.dispute.closed` (exact mapping and canonical price IDs in Section 5 of `command_center_finance_contract.md`; ignore `metadata.dry_run = "true"` and `$0.00` test checkouts from live books).
