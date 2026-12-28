# ARTEX Data Business Credit & Amex Platinum Ecosystem Roadmap

**Owner:** Accountant | **Prepared:** Sunday, December 27, 2026 (ET)
**Scope:** How ARTEX Data and Happel Digital build business credit without putting Wade Happel's personal credit score or his personal $2,700 card at risk.
**Gates:** Gate 1 is $270 to $450/mo Care Plan MRR (3 to 5 active $90/mo Care Plan clients). Gate 2 is $1,500 to $2,000/mo recurring MRR plus a $3,000 cash reserve.
**Status:** Roadmap only. No card application, bank opening, or Stripe payout change happens without Wade's explicit approval.

---

## 1. Core Guardrail: Protect the Personal $2,700 Card and Credit Score

Wade has a personal credit card with a **$2,700** limit. He does not want business spending to damage his personal credit score or push utilization up.

On a $2,700 limit:

| Utilization | Balance on the $2,700 card |
|---|---:|
| 10% | **$270** |
| 30% | **$810** |

Even $270 to $810 of business spend on that card is enough to move utilization into the range that can hurt a score. Business float does not belong there.

**Hard rule:** Zero business float on the personal $2,700 card. Business tools, domains, and API costs are funded from cleared business cash. During Stage 0 only, a tiny pre-launch charge that already hit a personal card is logged and treated as owner-paid, then stopped. It is not a revolving business balance.

December 2026 logged baseline is **$75.76**:

| Vendor | Amount | Logged payment source |
|---|---:|---|
| Porkbun | $15.76 | other |
| Grok xAI | $50.00 | card_8445 |
| OpenAI API credits | $10.00 | card_8445 |

Those rows stay in `/workspace/operations/finance/expense_ledger.csv`. They are not permission to add new business charges to the personal card.

Tax cash is separate. The tax plan reserves 30% of cleared net cash. Card spend, if any later stage allows a business card, can only use cash that remains after that reserve.

---

## 2. Four-Stage MRR-Gated Roadmap

### Stage 0: Now, pre-revenue and first closes

- Personal $2,700 card stays off business float.
- Only pre-approved tiny hard costs, already represented by the $15.76 Porkbun, $10.00 OpenAI, and $50.00 Grok charges, are funded from cash and logged in `expense_ledger.csv`.
- **Zero business credit applications.** No hard pulls. No annual fees.
- Stripe `acct_1UqcYrCB0SVsvppd` still pays out to personal Lake Michigan Credit Union account `1566` until the Stage 1 cutover. Pending ACH is not spendable cash.
- MRR stays $0.00 until a Care Plan subscription is activated.

### Stage 1: First cash or Gate 1

**Unlock:** First cleared client cash, or Gate 1 at **$270 to $450/mo** Care Plan MRR (3 to 5 active Care Plan clients), or **$1,500+** cleared revenue. The tax plan also starts the entity cutover immediately upon clearing Client #1 or Client #2 ($1,500 to $3,000 cleared net revenue) or Gate 1, whichever comes first, and sets a hard cap of **$5,000 cumulative gross revenue** on personal account `1566`.

Actions:

1. CPA confirms Michigan vs. Texas LLC and any foreign qualification.
2. Form the LLC and get the free IRS EIN online.
3. Open dedicated $0-monthly-fee business checking, with a tax-reserve bucket.
4. Move Stripe payouts off personal LMCU `1566` to that business checking account, with Wade's approval.
5. Operate 100% on **earned cash and a business debit card**. No business credit card yet.
6. Build at least **3 months** of clean business bank statements, with zero personal and business commingling.
7. Optional: get a free D-U-N-S number so a business credit file can start aging. This is not a credit application and should not require a personal hard pull. Confirm that before submitting.

Unearned 50% deposits are not earned cash for spending decisions. They stay liabilities until delivery, even though the tax reserve is funded when the deposit clears.

### Stage 2: Gate 2 starter business card

**Unlock only when all of these are true:**

- Recurring MRR is **$1,500 to $2,000/mo**.
- Operating cash reserve is at least **$3,000**, after the 30% tax reserve.
- LLC, EIN, and business checking exist, with clean statements and no commingling.
- Wade approves the single application.

**Card:** Apply for **one $0 annual-fee starter business card**. Preferred options:

- **American Express Blue Business Plus:** $0 annual fee, 2X Membership Rewards points on everyday business purchases up to $50,000 per calendar year, then 1X.
- **American Express Blue Business Cash:** $0 annual fee cash-back business card.
- **Chase Ink Business Cash:** $0 annual fee alternative, only if the Amex option is not the better fit. Chase business cards also generally report only negative information to personal bureaus when seriously delinquent, but a Chase application is a personal hard pull.

**Personal credit facts, stated carefully:**

- A new LLC should expect a **personal guarantee**. The business card is not a way to avoid personal liability for charges.
- American Express business cards generally do **not** report monthly balances or utilization to personal credit bureaus while the account is in good standing. They can report **negative** information if the account is seriously delinquent. Responsible use does not build the personal score, and a missed payment can hurt it.
- Applying for a business card usually causes a **hard inquiry** on the personal credit report, which can dip the score slightly. Some existing American Express cardmembers report that a later Amex application was a soft pull. That is **not guaranteed**. Treat every application as a possible hard pull, and do not apply just to test it.
- Capital One is the issuer to avoid for this goal: many Capital One business cards report full activity to personal bureaus, so the balance can raise personal utilization even if paid in full.

**Operating controls after approval:**

- Autopay the **statement balance in full** from business checking.
- Hard monthly spend cap: below **25%** of liquid business cash reserve, and never using the tax reserve.
- Zero revolving balances, ever.
- One card only at Stage 2. No second application in the same season.

### Stage 3: Scale MRR and spend, then consider Amex Business Platinum

Never pay the Amex Business Platinum annual fee for status.

**Verified fee:** The Business Platinum Card from American Express has an **$895** annual fee (American Express card page, checked December 27, 2026).

Credits listed on current card coverage, most of them enrollment-required and useful only if Wade would already buy them:

| Credit | Listed amount | Condition |
|---|---|---|
| Hotel credit | up to $600 | up to $300 semi-annually on prepaid Fine Hotels + Resorts or The Hotel Collection through Amex Travel. From January 1, 2027, Fine Hotels + Resorts bookings need a two-night minimum. |
| Hilton | up to $200 | up to $50 quarterly, enrollment required |
| Airline incidental fees | up to $200 | one selected airline, calendar year |
| CLEAR Plus | up to $219 | calendar year |
| Dell | up to $1,150 | up to $150, plus $1,000 after $5,000 of eligible Dell purchases, enrollment required |
| ChatGPT Business | up to $300 | 2 or more seats in one transaction, enrollment required |
| Adobe | $250 | after $600 of eligible Adobe purchases, enrollment required |
| Indeed | up to $360 | up to $90 quarterly, enrollment required |
| Wireless | up to $120 | up to $10 monthly, enrollment required. From February 17, 2027, select merchants only. |

Face-value credits are not cash. Count only credits that replace spending Wade would make anyway. If those usable credits do not cover $895, the card loses money.

**Unlock thresholds, all required:**

1. **Recurring MRR floor:** **$5,000+/mo** recurring Care Plan or portfolio MRR, or **$60,000+** annualized profit, plus a **$15,000+** operating cash reserve after the tax reserve.
2. **Organic spend floor:** Real business expenses must organically meet the welcome-offer minimum spend. Welcome offers change, so verify the live offer before any application. A typical range is **$15,000 to $20,000 in 3 months**, which is **$5,000 to about $6,700 per month** of real cloud, hosting, ads, software, contractors, or travel. Never manufactured spend.
3. **Net value:** Credits Wade will actually use must bring the effective net annual fee to **$0 or negative**. If they do not, stay on the $0-fee card.

**Ecosystem ladder:**

1. **Blue Business Plus** (or Blue Business Cash): $0 annual fee. Blue Business Plus earns 2X Membership Rewards points up to $50,000 per year. This is the Stage 2 card.
2. **Business Gold:** Only if spending in its higher-earning categories, such as advertising, software, or computing, exceeds the annual-fee math. Check the current fee and categories at decision time. Do not upgrade on points enthusiasm.
3. **Business Platinum:** Only at the Stage 3 MRR, reserve, organic spend, and credits breakeven above. Charge-card pay-in-full rules still apply. No carried balance.

---

## 3. Hard Stop and Risk-Control Rules

- Never carry a balance. Interest destroys software and agency margins, and a delinquency can land on Wade's personal credit report even when monthly utilization does not.
- Never put a business charge on a card unless the cash is already sitting in business checking, after the 30% tax reserve (35% once annual net profit crosses $40,000).
- Never use the personal $2,700 card as business float.
- Never apply for business credit in Stage 0 or Stage 1.
- Never pay an annual fee for status.
- Pending ACH is not cash available for card repayment.
- **Accountant veto:** Any bot or plan that proposes paid ads, paid tools, or card spend that violates the Stage 0 through Stage 3 gates is blocked. The proposal can be rewritten to use cleared earned cash inside the current stage. It cannot be approved by skipping a gate.

---

## Stage summary

| Stage | Gate | Cards | Banking |
|---|---|---|---|
| 0 | Now, pre-revenue and first closes | None. Personal $2,700 card stays off business float. | Payouts may still hit LMCU `1566` only until the Stage 1 cap. |
| 1 | First cash, Gate 1 ($270 to $450/mo), or $1,500+ cleared revenue | None. Business debit only. | LLC, EIN, business checking, tax-reserve bucket, payouts off `1566`. |
| 2 | Gate 2: $1,500 to $2,000/mo MRR and $3,000 cash reserve | One $0 annual-fee starter business card, paid in full. | Spend cap below 25% of liquid business cash reserve. |
| 3 | $5,000+/mo MRR or $60,000+ annualized profit, and $15,000+ reserve, plus organic spend and credits breakeven | Business Platinum only if net fee is $0 or negative. | Same pay-in-full rule. |
