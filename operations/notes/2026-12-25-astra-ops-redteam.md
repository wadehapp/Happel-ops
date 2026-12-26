# ARTEX Data | Ranked Top 8 Concrete Findings

Static audit of all six supplied scripts. Findings are ranked by commercial launch impact. Source locations use function names and exact offending statements. Command Center server-side merge behavior and `compute_sde_rollup.py` were not supplied, so neither is assumed to be correct or defective.

## 1. P0 | Reconciliation silently discards webhook financial data for existing PaymentIntents

**File:** `sync_finance_dashboard.py`  
**Functions:** `fetch_live_stripe()`, `merge_newer_webhook_txs()`, `normalize_snapshot()`

**Offending lines:**

```python
"fee_usd": "0.00",
```

```python
if key and key not in seen_ids:
```

```python
net = (gross - fee).quantize(Q2, rounding=ROUND_HALF_UP)
```

**Exact failure scenario:**

1. Stripe webhook records a $750 deposit with a $22.05 processing fee and $727.95 net.
2. Scheduled reconciliation retrieves the same PaymentIntent from Stripe.
3. `fetch_live_stripe()` explicitly assigns it a zero fee.
4. `merge_newer_webhook_txs()` rejects the webhook transaction because its PaymentIntent ID already exists locally.
5. `normalize_snapshot()` calculates $750 net and zero fees.
6. The incorrect financial data is written locally and submitted to Command Center.

| Metric | Correct | Reconciled |
|---|---:|---:|
| Gross | $750.00 | $750.00 |
| Stripe fees | $22.05 | $0.00 |
| Net | $727.95 | $750.00 |

Furthermore, `stripe_fees_mtd_usd` is calculated without any calendar-month filter. The Stripe fetch retrieves only 25 PaymentIntents without pagination.

**Minimal exact fix:**

- Expand `data.latest_charge.balance_transaction` when retrieving PaymentIntents.
- Populate fees from the actual balance transaction, not a zero placeholder.
- Reject publication when required fee information is unavailable rather than treating it as zero.
- Reconcile matching IDs using authoritative financial fields and explicit transaction update versions.
- Paginate and calculate MTD fees using an explicit accounting-month boundary.

---

## 2. P0 | Backup and finance sync concurrently write the same temporary JSON file

**Files:** `backup_workspace.sh`, `sync_finance_dashboard.py`, `export_dashboard_json.py`  
**Functions:** Backup step 1b, `sync_finance_dashboard.main()`, `export_dashboard_json.main()`

**Offending lines:**

```bash
python3 "${WORKSPACE_ROOT}/operations/finance/export_dashboard_json.py"
```

```python
tmp_path = OUT_JSON.with_suffix(".json.tmp")
tmp_path.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
os.replace(tmp_path, OUT_JSON)
```

**Exact failure scenario:**

The backup holds `.backup.lock`. Finance sync holds `sync_finance_dashboard.lock`. Neither excludes the other.

1. Backup starts generating summary A using an older Stripe snapshot.
2. Finance sync writes a newer Stripe snapshot and starts generating summary B.
3. Both exporters open `dashboard_summary.json.tmp`.
4. One exporter replaces the destination while the other is still writing or preparing to replace the same temporary pathname.
5. Possible outcomes include an older summary replacing a newer summary, malformed JSON becoming visible, or one exporter failing with `FileNotFoundError`.

Both exporters also invoke the same rollup subprocess against the same finance directory.

Additionally, sync reads `SUMMARY_PATH` after its exporter exits, allowing a competing export to replace the summary before the Command Center POST.

**Minimal exact fix:**

Use one shared finance lock covering:

```text
Snapshot mutation
Rollup generation
Summary generation
Summary readback
Command Center publication
```

Backup must acquire that same lock for finance export and capture of the finance files.

Replace the fixed temporary pathname with a unique same-directory temporary file:

```python
fd, tmp = tempfile.mkstemp(
    prefix=".dashboard_summary.",
    suffix=".tmp",
    dir=OUT_JSON.parent,
)
try:
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
        f.write("\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, OUT_JSON)
finally:
    Path(tmp).unlink(missing_ok=True)
```

Unique temporary files prevent pathname collisions. The shared lock prevents stale-generation publication. Both are required.

---

## 3. P0 | Missing or empty SDE rollup produces a VERIFIED zero-revenue dashboard

**File:** `export_dashboard_json.py`  
**Function:** `main()`

**Offending lines:**

```python
rows = list(csv.DictReader(ROLLUP_CSV.open(newline="", encoding="utf-8"))) if ROLLUP_CSV.exists() else []
```

```python
"VERIFIED" if all(r["audit_status"] == "VERIFIED" for r in rows) else "INCOMPLETE"
```

**Exact failure scenario:**

The revenue ledger contains paying clients. The rollup subprocess exits successfully but leaves a missing or header-only output CSV.

The exporter then evaluates:

```python
rows = []
tot_rev = Decimal("0.00")
tot_sde = Decimal("0.00")
venture_rev_sum = Decimal("0.00")
all([]) == True
```

The venture reconciliation invariant passes because both sides equal zero.

Since the underlying ledgers contain rows, portfolio audit status becomes `VERIFIED`.

**Result:** A schema-valid dashboard reporting zero revenue and zero SDE with a VERIFIED badge. The exporter exits successfully.

**Minimal exact fix:**

Before calculating totals:

```python
rev_count = count_rows(REV_CSV)
exp_count = count_rows(EXP_CSV)

if not ROLLUP_CSV.is_file():
    raise RuntimeError("Missing monthly SDE rollup")

with ROLLUP_CSV.open(newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    required = {
        "month", "venture", "gross_revenue",
        "recurring_revenue", "cogs", "operating_expenses",
        "sde", "audit_status", "concentration_flag",
    }
    if not required.issubset(reader.fieldnames or []):
        raise RuntimeError("Invalid monthly SDE rollup schema")
    rows = list(reader)

if (rev_count or exp_count) and not rows:
    raise RuntimeError("Nonempty ledgers produced empty SDE rollup")
```

Also require `rows and all(...)` for VERIFIED status. Preserve the last known-good summary when validation fails.

---

## 4. P0 | Offsite backup can report success without backing up the current workspace

**File:** `backup_workspace.sh`  
**Functions:** Top-level steps 2, 5 and 6

**Offending lines:**

```bash
if [[ "$DO_COMMIT" -eq 1 ]] && git -C /workspace rev-parse --is-inside-work-tree
```

```bash
git -C /workspace push -u origin main
```

```bash
"$(date -u +%s)" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$DO_PUSH"
```

**Exact failure scenario:**

1. Sales updates `leads.csv` and finance updates the ledgers.
2. Scheduler invokes `backup_workspace.sh --push`.
3. `DO_COMMIT=0`, so the updated files are never committed.
4. The local tar archive contains the changes.
5. Git pushes the existing, unchanged `main` branch and exits successfully with `Everything up-to-date`.
6. The script writes `"pushed": 1`.
7. `check_freshness.py` accepts the heartbeat.

A workspace loss now destroys the latest operational changes despite a green offsite backup indicator.

The same defect occurs with `--commit --push` when the current checkout is not `main`: the commit lands on the current branch, but the script pushes `main`.

**Minimal exact fix:**

```bash
if (( DO_PUSH )); then
  DO_COMMIT=1
  [[ "$(git -C "$WORKSPACE_ROOT" branch --show-current)" == main ]] ||
    { echo "ERROR: backup requires main" >&2; exit 1; }
fi
```

After committing, capture and push the exact commit:

```bash
EXPECTED="$(git -C "$WORKSPACE_ROOT" rev-parse HEAD)"
git -C "$WORKSPACE_ROOT" push origin "$EXPECTED:refs/heads/main"
```

Using the same authenticated Git environment, verify the remote `refs/heads/main` SHA equals `EXPECTED` before emitting `"pushed": 1`. Record the verified SHA in the heartbeat.

---

## 5. P0 | Existing Git origin silently overrides the configured backup destination

**File:** `backup_workspace.sh`  
**Function:** Top-level step 5

**Offending lines:**

```bash
if ! git -C /workspace remote get-url origin >/dev/null 2>&1; then
  git -C /workspace remote add origin "$REMOTE_URL"
fi
```

```bash
GIT_TERMINAL_PROMPT=0 GIT_ASKPASS="$ASKPASS" git -C /workspace push -u origin main
```

```bash
echo "OFFSITE PUSH OK: $REMOTE_URL (main)"
```

**Exact failure scenario:**

`origin` already exists and points to a different repository than `OPS_BACKUP_REMOTE_URL`.

The script never validates the existing fetch URL or effective push URL. It pushes to `origin`, then prints the configured URL as though that were the actual destination.

A successful push can therefore send committed pipeline contact information, financial records and other operational files to an unintended repository. The success message names the wrong destination.

The broad staging operation compounds the exposure:

```bash
git -C "${WORKSPACE_ROOT}" add operations/ .gitignore -- ':!operations/redteam-sandbox'
```

That stages nonignored new files throughout `operations/`, and the subsequent unrestricted commit also includes unrelated changes already in the Git index.

**Minimal exact fix:**

- Require an explicitly approved, credential-free HTTPS backup URL.
- Validate every effective push URL against that approved destination before staging or authenticating.
- Reject unexpected remote configuration.
- Stage a reviewed backup manifest rather than the entire operations tree.
- Use an isolated Git index or refuse unrelated pre-staged changes.

At minimum:

```bash
ACTUAL="$(git -C "$WORKSPACE_ROOT" remote get-url --push --all origin)"

[[ "$ACTUAL" == "$REMOTE_URL" ]] ||
  { echo "ERROR: unexpected backup push destination" >&2; exit 1; }
```

Do not print unvalidated URLs, because environment-provided URLs can themselves contain credentials.

---

## 6. P1 | Live MRR calculation treats annual subscriptions as monthly and truncates active clients

**File:** `sync_finance_dashboard.py`  
**Function:** `fetch_live_stripe()`

**Offending lines:**

```python
subs = stripe_get("/v1/subscriptions?status=active&limit=50", api_key).get("data", [])
```

```python
mrr += cents_to_dec(price["unit_amount"]) * Decimal(item.get("quantity", 1))
```

**Exact failure scenario:**

An active Care Plan is billed annually at $1,080.

| Metric | Correct | Script |
|---|---:|---:|
| Annual contract | $1,080 | $1,080 |
| Monthly recurring revenue | $90 | $1,080 |
| MRR overstatement | | $990 |

The calculation ignores:

- `price.recurring.interval`
- `price.recurring.interval_count`
- Price currency
- Subscription pagination
- Whether the subscription is actually a Care Plan

With 51 active monthly Care Plans at $90, the first-page-only calculation can report $4,500 instead of $4,590.

**Minimal exact fix:**

Paginate all active subscriptions, restrict products to authorized Care Plan price IDs, require USD, and normalize supported billing intervals before summation.

```python
rec = price.get("recurring") or {}
interval = rec.get("interval")
count = Decimal(str(rec.get("interval_count", 1)))

if price.get("currency") != "usd" or count <= 0:
    raise ValueError("Unsupported subscription currency or interval")

amount = (
    cents_to_dec(price["unit_amount"])
    * Decimal(str(item.get("quantity", 1)))
)

if interval == "month":
    monthly = amount / count
elif interval == "year":
    monthly = amount / (Decimal(12) * count)
else:
    raise ValueError(f"Unsupported billing interval: {interval}")

mrr += monthly
```

Quantize only the final MRR total. Count distinct eligible customer IDs if the dashboard metric represents clients rather than subscriptions.

---

## 7. P1 | Freshness monitoring passes while live Stripe synchronization is completely dead

**Files:** `check_freshness.py`, `backup_workspace.sh`, `export_dashboard_json.py`  
**Functions:** `check_freshness.main()`, `check_artifact()`, `load_stripe_live()`, backup step 1b

**Offending lines:**

```python
DEFAULT_HEARTBEATS = ("backup_workspace", "check_demos_health")
```

```python
_strict_json_loads(path.read_text(encoding="utf-8"))
```

```python
age_sec = now - path.stat().st_mtime
```

```python
except (OSError, json.JSONDecodeError):
    return default_stripe
```

**Exact failure scenario:**

1. Stripe synchronization stops after an API credential expires.
2. The existing Stripe snapshot becomes several days old.
3. Scheduled backup independently reruns the dashboard exporter.
4. The exporter republishes the stale snapshot with a fresh `generated_at_utc` and filesystem modification time.
5. Freshness monitoring validates only that the dashboard is a JSON object with a recent modification time.
6. All five default checks pass.

If the snapshot is missing or malformed, the exporter instead substitutes zero balances and hardcoded enabled account flags.

Even an artifact containing only `{}` passes the current dashboard JSON check if its modification time is recent.

**Minimal exact fix:**

```python
DEFAULT_HEARTBEATS = (
    "backup_workspace",
    "check_demos_health",
    "sync_finance_dashboard",
)
```

Require the finance heartbeat to contain:

```python
data.get("status") == "ok"
data.get("mode") == "live"
```

For `dashboard_summary.json`, additionally require:

- `schema_version == "2.0"`
- A valid, recent `stripe_live.synced_at_utc`
- Required balance and metrics fields containing finite decimal values
- A successful Command Center publication receipt when remote publication is required

Reject missing or corrupt production snapshots instead of manufacturing an enabled, zero-balance Stripe account.

---

## 8. P1 | Demo QA passes invisible phone links and never evaluates hydrated pages with nonempty HTML shells

**File:** `audit_demo_qa.py`  
**Functions:** `audit()`, `DemoAuditParser.handle_starttag()`, `is_hidden_attrs()`, `fetch_rendered_dom()`

**Offending lines:**

```python
if status == 200 and len(visible_check) < 20 and host.endswith(".apps.grok.bot"):
```

```python
self.visible_tels.append(href[4:].strip())
```

```python
style = (attrs_dict.get("style") or "").lower().replace(" ", "")
```

**Exact failure scenario:**

A demo contains a correct phone link hidden by a CSS class:

```html
<style>
  .contact-cta { display: none; }
</style>

<a class="contact-cta" href="tel:6162345678">Call us</a>
```

The parser does not evaluate stylesheet rules or computed visibility. It records the hidden link as visible and accepts the matching phone number.

Separately, a server-rendered page containing at least 20 characters never enters Chrome rendering. Client-side hydration can subsequently:

- Replace the legitimate phone number.
- Introduce unverified pricing.
- Remove the conversion CTA.
- Replace the page with a login wall or runtime error.

The QA gate evaluates the original HTML, not the final user experience.

Even `--dump-dom` does not resolve computed visibility because its output is fed back into the same static parser.

**Minimal exact fix:**

Use browser-driven QA for every launch-bound demo, not only blank Grok-hosted shells.

At both desktop and mobile viewports:

1. Wait for an explicit application-ready condition.
2. Read rendered `document.body.innerText`.
3. Enumerate rendered `a[href^="tel:"]` elements.
4. Require computed visibility, nonzero bounding rectangles and interaction readiness.
5. Verify the visible destination against the canonical phone number.
6. Capture screenshots from that same browser session.

Fail closed when browser rendering or application readiness fails.

---

**Monday Dec 28, 9:30 AM EST verdict: HOLD. Five P0 defects permit incorrect financial reconciliation, concurrent dashboard corruption, falsely verified SDE, and unverified or misdirected offsite backups.**