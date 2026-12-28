# ARTEX Data & Happel Digital Tax Compliance Plan

**Owner:** Accountant | **Prepared:** Sunday, December 27, 2026 (ET)
**Scope:** Federal and state tax discipline for ARTEX Data and Happel Digital while the business is a sole proprietorship on Wade Happel's personal Stripe account, and the cutover to an LLC, EIN, and dedicated business checking.
**Status:** Operating plan, not a filed tax return and not legal advice. Items marked CPA must be confirmed with a licensed CPA before filing or forming an entity.
**Launch context:** Happel Digital launches Monday, December 28, 2026. Stripe account `acct_1UqcYrCB0SVsvppd` currently pays out to Wade's personal Lake Michigan Credit Union account ending `1566`.

This plan is built for zero tax-evasion risk: reserve tax cash when money actually clears, keep unearned deposits off earned profit, keep receipts, and pay estimates on the IRS calendar.

---

## 1. Tax-Reserve Withholding Rules on Every Cleared Dollar

### What counts as a cleared dollar

Move money into the tax reserve only when all of these are true:

1. Stripe shows the payment as succeeded and settled to the balance. Card charges that have succeeded count. ACH Direct Debit does **not** count while it is `processing` or while Checkout shows `payment_status: unpaid`.
2. The amount used is **cleared net cash**: gross collected minus the actual Stripe `balance_transaction` fee. Do not use a hardcoded 2.9% + $0.30 estimate for the reserve once the balance transaction is available.
3. Pending ACH, failed ACH, refunds, and disputes are excluded. If a cleared payment is later refunded, reverse the matching reserve transfer.

**Unearned 50% deposits are still reserved when the cash clears.** Management books keep those deposits in `deposit_unearned` and out of SDE until delivery. Cash-basis tax can still attach to cash received in the year it is received (see Section 3). So the reserve is funded on cleared cash, including cleared deposits, even though SDE does not treat that cash as earned profit yet. Track the deposit liability separately from the tax reserve. They are two different buckets.

### The 30% rule

Set aside **30% of cleared net cash** into a dedicated tax-reserve bucket. Do not spend it on tools, ads, owner draws, or card payments.

Why 30% is the clean operating rate for an early-stage sole proprietor:

| Component | Math | Effective rate on net profit |
|---|---|---:|
| Self-employment tax | 15.3% applied to 92.35% of net earnings from self-employment | 15.3% x 92.35% = **14.13%** |
| Federal income tax | Early-stage single filer. 2026 standard deduction is $16,100 (single). 2027 standard deduction is $16,600 (single). Taxable income in the 10% bracket is $0 to $12,400 (2026) or $0 to $12,800 (2027). If Wade can be claimed as a dependent, the standard deduction can be much smaller, so federal income tax can start earlier. | Often **0% to about 10%** of net profit at launch-scale profit, higher if other income or dependent status applies |
| Michigan income tax | Flat **4.25%** for the 2026 tax year (Michigan Treasury notice, April 15, 2026). Use 4.25% for 2027 planning until Treasury publishes a different 2027 rate. Applies if Wade remains a Michigan domiciliary. Texas has no personal income tax. | **up to 4.25%** |
| Planning buffer | Covers dependent-status deduction limits, city income tax if any, and profit that lands above the 10% bracket | remainder inside the 30% |

Combined planning load at modest profit is roughly 14% to 28% before buffer. **30% is the reserve rate**, not a computed tax bill. The CPA computes the actual tax.

**Scale-up:** Once year-to-date net profit crosses **$40,000**, raise the reserve transfer to **35%** of cleared net cash from that point forward, and top up the bucket so the balance equals 35% of year-to-date net profit.

### Monthly true-up

At each month end:

1. Compute year-to-date net profit as cleared receipts minus deductible business expenses logged in `expense_ledger.csv`. Cleared unearned deposits are included in cleared receipts for this tax-reserve true-up, and remain excluded from earned SDE.
2. Target reserve = 30% of that net profit (35% after $40,000).
3. If the bucket is short, transfer the difference from operating cash.
4. If the bucket is over the target, leave the excess in the tax reserve until the CPA confirms the year's estimate. Do not sweep it back to spendable cash on a bot's initiative.

### Concrete dollar examples (Happel Digital tiers)

Card-fee figures below are the planning estimates from `happel_digital_pricing_tiers.md` (2.9% + $0.30 per card charge). Replace them with the actual Stripe balance-transaction fee when the payment clears. ACH is cheaper (0.8%, capped at $5), so the reserve on an ACH payment is slightly higher because net cash is higher. Reserve on net, not on the estimate, once the fee is known.

**50% deposits, reserved when the deposit clears, still booked as `deposit_unearned`:**

| Tier | Deposit gross | Est. card fee | Est. net cash | 30% tax reserve |
|---|---:|---:|---:|---:|
| Starter 50% | $750.00 | $22.05 | $727.95 | **$218.39** |
| Growth 50% | $1,000.00 | $29.30 | $970.70 | **$291.21** |
| Flagship 50% | $1,250.00 | $36.55 | $1,213.45 | **$364.04** |

**Full setup, after both 50% payments clear:**

| Tier | Setup gross | Est. card fees (both payments) | Est. net cash | 30% tax reserve |
|---|---:|---:|---:|---:|
| Starter | $1,500.00 | $44.10 | $1,455.90 | **$436.77** |
| Growth | $2,000.00 | $58.60 | $1,941.40 | **$582.42** |
| Flagship | $2,500.00 | $73.10 | $2,426.90 | **$728.07** |

**Care Plan, $90/mo, only after the subscription is active and the charge has cleared:**

| Item | Gross | Est. card fee (2.9% + $0.30) | Est. net cash | 30% tax reserve |
|---|---:|---:|---:|---:|
| One Care Plan month | $90.00 | $2.91 | $87.09 | **$26.13** |

MRR stays $0.00 until the Care Plan subscription is actually activated on launch day. Do not reserve against a contracted but unbilled Care Plan.

**December 2026 expense baseline:** logged OpEx is **$75.76** ($15.76 Porkbun, $50.00 Grok xAI, $10.00 OpenAI API credits). Those expenses reduce net profit. They do not reduce the reserve on a deposit below zero, and they are not paid out of the tax reserve.

Example: one Starter client fully paid by card, estimated net $1,455.90, minus $75.76 December OpEx, leaves about $1,380.14 of net profit if no other costs. 30% of that profit is about $414.04. Funding 30% of each cleared net receipt first, then truing up to 30% of profit, keeps the bucket slightly conservative. That is intentional.

---

## 2. Michigan Home vs. Texas SMU Student Nexus (CPA Verification Checklist)

Wade is an SMU student in Dallas, Texas, expected graduation 2030, with home and banking ties to Michigan, including Lake Michigan Credit Union account `1566`. Two different questions get mixed together if they are not separated.

### State income tax domicile

A student who is temporarily away at college generally remains domiciled in the home state unless the facts show a new domicile. If Wade remains a Michigan domiciliary, Michigan individual income tax at 4.25% can apply to his income, including sole-proprietor profit, even while he lives in Dallas for school. Texas has no personal income tax. Domicile is a facts-and-intent question (home, voter registration, driver's license, where he returns, intent to stay). Do not assume Texas residency just because the work is done from Dallas.

### Business and sales tax nexus

Where the work is physically performed, and where the customer is, can create sales-tax or business-registration duties that are separate from income-tax domicile.

- **Texas:** The Comptroller's publication on data processing lists "Internet services: creating web (home) page and providing server space" as taxable data processing. Texas Tax Code Section 151.351 exempts **20% of the value** of information services and data processing services, so tax applies to 80% of a taxable charge. Texas combined state and local sales tax can be up to 8.25%. Whether Happel Digital must collect depends on nexus and on how the charge is structured.
- **Late-2026 Texas change, CPA must confirm scope:** On December 22, 2026, the Comptroller filed adopted amendments. Reporting on December 23, 2026 says amended Rule 3.308 confirms that cloud computing, internet hosting, software-as-a-service, and similar hosted technology services are not taxable data processing, effective **January 11, 2027**. A November 18, 2026 Comptroller release specifically mentioned website hosting. That change is about hosting and hosted technology. It does **not**, on the sources reviewed, clearly exempt custom website creation. Treat website build fees and the $90/mo Care Plan as items the CPA must classify separately, especially the Care Plan if it is mostly hosting.
- **Michigan:** Michigan generally taxes tangible personal property and some digital goods, not pure services. Custom web design is generally not a Michigan sales-tax service. Confirm with the CPA before relying on that for a mixed hosting-plus-design Care Plan.

Physical presence in Dallas while building sites, and customers in Texas or Michigan, are the nexus facts to put in front of the CPA. Economic nexus thresholds are aimed at remote sellers and are far above launch revenue, but physical presence can create nexus without those thresholds.

### Five questions for a licensed CPA

1. For 2026 and 2027, is Wade a Michigan domiciliary, a Texas resident, or a part-year resident, and does Michigan (or a Michigan city) income tax apply to Happel Digital profit earned while he is at SMU?
2. Does performing website work from Dallas create Texas sales-tax nexus, and are the setup fee and the $90/mo Care Plan taxable Texas data processing (with the 20% exemption), nontaxable professional services, or hosting that the January 11, 2027 Rule 3.308 change removes from tax?
3. If any Michigan customer is served, is any part of the setup or Care Plan subject to Michigan sales or use tax, or is it a nontaxable service?
4. Should the LLC be formed in Michigan ($50 Articles of Organization, $25 annual statement due February 15) or in Texas ($300 Certificate of Formation, plus Texas franchise tax filings)? If formed in one state while operating in the other, what foreign-qualification filing and fees apply?
5. For Texas franchise tax, confirm that a Texas LLC or a foreign LLC doing business in Texas at launch-scale revenue is under the **$2,650,000** no-tax-due threshold for 2027 reports (due Monday, May 17, 2027), and which information report is still required even when no tax is owed.

Do not form the LLC, register for a sales-tax permit, or change Stripe tax settings until these answers are written down.

---

## 3. Unearned Deposits vs. Earned Revenue and Cash-Basis Reality

Two views are both required. They answer different questions.

### Management / SDE books (accrual-disciplined)

Keep each 50% deposit in `deposit_unearned` until the site is delivered and the balance is earned. Do not count an unearned deposit as earned SDE or as profit. `compute_sde_rollup.py` already enforces this split. MRR stays $0.00 until the Care Plan subscription is activated.

Live deposit links are tagged `payment_stage: deposit_50pct` and `revenue_type: deposit_unearned`:

| Tier | Deposit | Payment Link | Price |
|---|---:|---|---|
| Starter 50% | $750.00 | `plink_1Uqd06CB0SVsvppdto99dVwb` | `price_1UqczgCB0SVsvppdXs6t7mQ7` |
| Growth 50% | $1,000.00 | `plink_1Uqd0ACB0SVsvppdU3Q228xn` | `price_1UqcziCB0SVsvppdw0aMuGxc` |
| Flagship 50% | $1,250.00 | `plink_1Uqd0SCB0SVsvppdv9YzQs4k` | `price_1UqczjCB0SVsvppdn4FKgagq` |
| Care Plan | $90.00/mo | `plink_1Uqd0ECB0SVsvppdgamo7qt3` | `price_1UqczlCB0SVsvppdFdkBiWiP` |

### IRS Schedule C tax basis (cash method)

A sole proprietor defaults to the cash method unless a different method is elected and allowed. Under the cash method, income is generally reported in the year the cash is received. A deposit collected in December 2026 is generally 2026 income even if the site is delivered in January 2027. The one-year deferral for advance payments is an accrual-method rule, not the default cash-method rule. CPA confirms this before the 2026 return is filed.

So a December deposit can be:

- **Unearned** on the SDE books, and
- **Taxable in 2026** on the cash-method return, if it cleared in 2026.

That is why the tax reserve is funded when deposit cash clears, not when SDE recognizes the revenue.

### Year-end flag: December 28 to 31, 2026

Launch is Monday, December 28, 2026. Any payment that **clears** from December 28 through December 31, 2026 is a candidate for **tax year 2026**. Any payment that clears on or after January 1, 2027 is tax year 2027. ACH that is still processing on December 31 does not count as 2026 cash until it succeeds. Record the Stripe success timestamp, converted to America/Detroit, on each of those rows.

The final 2026 federal estimated payment, if one is required, is due **Friday, January 15, 2027**. The 2026 Form 1040 filing deadline is **Thursday, April 15, 2027**.

---

## 4. Schedule C Expense and Receipt Retention System

### Workflow

1. Log every business expense in `/workspace/operations/finance/expense_ledger.csv` on the day it is paid.
2. Save the receipt or processor record under `/workspace/operations/finance/receipts/`, and put that path in `receipt_ref`.
3. Each row needs: date, vendor, business purpose (category plus venture), amount, payment source, and archived receipt.
4. Mark `bank_reconciled` only after the charge is matched to the bank or card statement. Current December rows are `bank_reconciled: false`.

### Current December 2026 baseline

| ID | Date | Vendor | Amount | Payment source |
|---|---|---|---:|---|
| EXP-202612-001 | 2026-12-24 | Porkbun | $15.76 | other |
| EXP-202612-002 | 2026-12-24 | Grok xAI | $50.00 | card_8445 |
| EXP-202612-003 | 2026-12-25 | OpenAI | $10.00 | card_8445 |
| **Total** | | | **$75.76** | |

All three are `shared_ops`. Revenue ledger has no live client payments yet.

### Strict rules

- Once business checking is open, **zero personal and business commingling**. Business expenses are paid from business checking or the business debit card. Personal spending stays on personal accounts.
- No expense is deductible in the books without date, vendor, business purpose, amount, and receipt.
- Keep records for **7 years**. The IRS baseline is generally 3 years from filing, 6 years if more than 25% of gross income is omitted, and longer in fraud or unfiled-return cases. Seven years covers those windows and employment-tax records.
- Do not pay business expenses from the tax-reserve bucket.
- Personal-card charges that were legitimate pre-launch business costs stay logged, and they stop as soon as business checking exists.

---

## 5. Quarterly Estimated Tax Calendar (IRS Form 1040-ES)

Verified 2027 individual estimated-tax dates, from the standard IRS schedule including the weekend and holiday shift of the January date:

| Payment | Income period | Due date |
|---|---|---|
| Q4 2026 (final 2026 estimate, if required) | September 1 to December 31, 2026 | **Friday, January 15, 2027** |
| 2026 Form 1040 filing deadline | Tax year 2026 | **Thursday, April 15, 2027** |
| Q1 2027 | January 1 to March 31, 2027 | **Thursday, April 15, 2027** |
| Q2 2027 | April 1 to May 31, 2027 | **Tuesday, June 15, 2027** |
| Q3 2027 | June 1 to August 31, 2027 | **Wednesday, September 15, 2027** |
| Q4 2027 | September 1 to December 31, 2027 | **Tuesday, January 18, 2028** |

January 15, 2028 is a Saturday, and Monday, January 17, 2028 is Martin Luther King Jr. Day, so the Q4 2027 payment moves to Tuesday, January 18, 2028.

Michigan estimated payments (MI-1040ES) are generally due April 15, June 15, September 15, and January 15 of the next year, if Wade is required to pay Michigan estimates. Confirm the 2028 January holiday shift with Michigan Treasury or the CPA.

### Who must pay, and the safe harbor

You generally must pay federal estimated tax if you expect to owe **at least $1,000** after withholding and refundable credits.

You can generally avoid the underpayment penalty if total withholding and estimated payments equal at least the smaller of:

- **90%** of the tax for the current year, or
- **100%** of the tax shown on the prior-year return (**110%** if prior-year adjusted gross income was more than $150,000, or $75,000 if married filing separately).

If 2026 tax is under $1,000, a 2026 estimate may not be required. That does not remove the duty to file the 2026 return and pay any balance by April 15, 2027. If 2026 tax is small, the 100% prior-year safe harbor can make 2027 estimates easier, but only after the 2026 return exists. Until then, keep the 30% reserve and let the CPA set the voucher amounts.

Pay from the tax-reserve bucket, not from operating cash that is needed for delivery costs. Use IRS Direct Pay, an IRS Online Account, or EFTPS. Do not put estimated taxes on a credit card unless Wade explicitly approves the processor fee.

---

## 6. Exact Milestone for LLC + EIN + Dedicated Business Checking (Off LMCU 1566)

### Current state

Stripe `acct_1UqcYrCB0SVsvppd` pays out to Wade's personal Lake Michigan Credit Union account ending `1566`. That is acceptable only for the first cleared client cash, and only with the reserve and liability tracking in this plan.

### Trigger milestone

Start the cutover **immediately upon clearing Client #1 or Client #2**, defined as **$1,500 to $3,000 in cleared net revenue**, or upon hitting **Gate 1 at $270 to $450/mo Care Plan MRR**, whichever comes first.

**Hard cap:** do not cross **$5,000 cumulative gross revenue** while payouts still land in personal account `1566`.

"Clearing" means settled cash, not pending ACH, and not a signed contract that has not paid.

### Cutover sequence

1. **Confirm Michigan vs. Texas LLC with the CPA**, including foreign qualification if the formation state and the operating state differ. Use the five questions in Section 2.
2. **File Articles of Organization** (Michigan: $50) or **Certificate of Formation** (Texas: $300), and adopt a written Operating Agreement. Calendar the Michigan annual statement ($25, due February 15) or the Texas May franchise-tax information report.
3. **Get the EIN from the IRS online, free, same day.** Do not pay a third party for an EIN.
4. **Open $0-monthly-fee business checking** (Mercury, Relay, or a local credit union business checking account, after confirming the fee is actually $0) in the LLC's name and EIN. Open a separate **tax-reserve** sub-account or bucket in that bank.
5. **Swap the Stripe payout bank** from `1566` to the new business checking account. Update `/workspace/operations/finance/stripe_payment_links.md` and the payout-bank reference used by the finance sync. Do this only with Wade's approval, because it changes where live money lands.
6. **Stop all personal-card business charges immediately.** Move recurring tools to the business debit card or business checking. Reconcile any remaining personal-card business charges as owner-paid expenses, with receipts, and do not leave them floating.

After cutover, personal account `1566` is no longer a business operating account. Owner draws, if any, are transfers from business checking after the tax reserve is funded.

---

## Operating checklist before Monday launch and through the first closes

- Pending ACH stays out of settled cash, SDE, and the tax reserve until it succeeds.
- Cleared 50% deposits stay `deposit_unearned` for SDE, and still fund the 30% tax reserve.
- Tag any December 28 to 31, 2026 cleared payment for 2026 vs. 2027 tax-year review.
- December OpEx baseline remains $75.76 until new receipts are logged.
- No LLC filing and no bank swap until the CPA answers the domicile, sales-tax, and formation-state questions, except that the $5,000 gross cap on account `1566` still forces the conversation before that cap is crossed.
