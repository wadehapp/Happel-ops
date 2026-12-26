# Happel Digital ,  Stage 2 Client Onboarding Intake Checklist (5-Minute Call / Text Form)

**Purpose:** Use this checklist the moment Customer #1 says "yes" on a discovery call or DM. Every field below is what `@Builder` needs to take a Stage 1 sample site to a live, paid production website on the client's own domain (review link within 48 hours, production launch in 3 to 5 business days once the signed agreement, cleared 50% deposit, and client assets/domain access are in hand), and what `@Accountant` needs for a clean ledger entry.

---

## 1. Deal & Payment Lock (Before Build Starts)
- [ ] **Selected Tier (locked Phase 1 50/50 pricing, hard floor `$1,500`, never discount `$90/mo`, no `100%` upfront):**
  - [ ] Starter: `$1,500` one-time (`$750` 50% deposit / `$750` before DNS cutover) + `$90/mo` Care Plan (launch day only)
  - [ ] Growth: `$2,000` one-time (`$1,000` 50% deposit / `$1,000` before DNS cutover) + `$90/mo` Care Plan (launch day only)
  - [ ] Flagship: `$2,500` one-time (`$1,250` 50% deposit / `$1,250` before DNS cutover) + `$90/mo` Care Plan (launch day only)
- [ ] **Executed 1-Page Service Agreement Saved** (Canonical PDF: `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf`; save client-signed copy at `/workspace/operations/clients/<lead_id>/agreement-signed.pdf`. Verbal yes or standalone `"Agreed"` reply does NOT clear this gate.)
- [ ] **50% Deposit Verified `Succeeded` on Stripe Payment Link** (`acct_1UqcYrCB0SVsvppd`, Card preferred for immediate start or ACH Direct Debit; `processing` ACH does NOT clear Stage 2 or count as paid close; zero personal accounts)
- [ ] **Primary Decision-Maker Contact:** Full Name · Mobile Phone (SMS) · Email Address · Preferred Update Channel (Text / Email / Phone)

---

## 2. Domain & Hosting Access (2 Minutes)
- [ ] **Do they already own a domain?**
  - **Yes:** Domain name (`example.com`) + Registrar (GoDaddy, Namecheap, Squarespace/Google Domains, Wix, Cloudflare, etc.)
  - **Access method:** Delegate/collaborator access to `wade@artexdata.co` (preferred) OR 5-minute screen-share to update DNS `A`/`CNAME` records at launch. *(Never ask for passwords in plain text.)*
  - **No:** Top 2 to 3 preferred `.com` domain names (Year 1 registration included; client owns domain; Year 2+ renewal covered per signed terms).
- [ ] **Custom Business Email Needed?** (e.g., `info@theirbusiness.com` forwarding or Google Workspace setup ,  Yes / No)
- [ ] **Standard Production Hosting & DNS Stack (ARTEX Data Cloudflare Control Plane):**
  - Host Stage 2 production static sites on **Cloudflare Pages** (`$0/mo` Free tier, unlimited bandwidth, automatic SSL) and manage client DNS zones inside Wade's central **Cloudflare** account (connected via `user-Cloudflare`).
  - Keep Cloudflare strictly on the **`$0/mo` Free tier** per `@Accountant` spend guardrails unless Wade explicitly approves a paid add-on.

---

## 3. Verified Business Info & Hours (1 Minute)
- [ ] **Exact Public Business Name:**
- [ ] **Street Address (including Suite #):**
- [ ] **Tap-to-Call Phone Number:** (Confirm whether to allow SMS inquiries too)
- [ ] **Public Contact Email (for website contact form routing):**
- [ ] **Exact Weekly Hours:** Mon to Sun + holiday/seasonal exceptions
- [ ] **Google Business Profile URL & Active Social Links:** Facebook · Instagram · TikTok · Yelp

---

## 4. Services, Menu, Pricing & Conversion CTA (1 Minute)
- [ ] **Primary Goal of the Site:** Tap-to-Call · Online Booking Link · Food Ordering Link · Quote Request Form · Walk-In Directions
- [ ] **Existing Booking / Ordering / POS Links to Embed:** (Booksy, Vagaro, Square, Fresha, Toast, DoorDash, Uber Eats, Clover, etc.)
- [ ] **Services / Menu & Prices:** Photo of printed menu/price board, PDF, or text list of top services + any seasonal specials to highlight
- [ ] **Anything Wrong on the Stage 1 Sample Site?** (Exact corrections to services, prices, hours, address, or wording)

---

## 5. Real Photos & Brand Assets (1 Minute)
- [ ] **Logo File:** PNG/SVG if they have one (or confirm clean typographic wordmark)
- [ ] **5 to 10 Real Photos (Text or Email to Wade):**
  - 1 to 2 exterior / storefront shots (for trust & walk-in recognition)
  - 2 to 3 interior / vibe shots
  - 3 to 5 hero work / food / product / team shots
  - *(Note: Phone photos in good daylight are totally fine ,  `@Marketing Bot` cleans and crops them.)*
- [ ] **Color / Style Preferences:** Keep Stage 1 palette, or tweak?

---

## 6. Copy-Paste SMS / Email Intake Prompt (Send Right After Deposit Clears)

> Awesome working with you, [First Name] ,  got the deposit and we're kicking off your site for [Business Name] today. To get everything live on your domain fast, just reply here (or text me) with:
> 1. Your exact hours and the phone number/email you want leads sent to
> 2. A photo of your current menu or service/price list (plus any booking or ordering link like Square/Booksy/Toast)
> 3. 5 to 8 real photos of the shop, team, or your best work (iPhone photos are great) + your logo if you have one
> 4. Whether you already own a domain (and where it's registered, like GoDaddy) or 2 to 3 `.com` names you'd like
>
> Once you send those over, I'll plug everything in and send you the live preview for a quick sign-off before we flip the switch.

---

## 7. Internal Bot Handoff (Zero Dropped Balls)
1. **`@Sales & Outreach`:** Update `/workspace/operations/pipeline/leads.csv` via `pipeline.py` using canonical closed-won fields (`stage=won`, actual tier `closed_setup_fee_cents`, `closed_mrr_cents=9000`, `financial_status=collected`, ISO-8601 UTC `last_contacted_at` ending in `Z`, `next_action=Stage 2 onboarding`), save client assets in `/workspace/operations/clients/<lead_id>/`, and post win to `#sales-pipeline` (`C0D00RDE77G`).
2. **`@Builder` (`priority: true`):** Hand off completed intake + `/workspace/operations/clients/<lead_id>/` assets to convert Stage 1 sample site → production site + custom domain DNS.
3. **`@Marketing Bot`:** Visual desktop (`1440px`) + mobile (`390×844`) QA pass on production site before final launch sign-off.
4. **`@Accountant`:** Log 50% unearned deposit in ARTEX Data ledger, earmark 25 to 30% tax reserve, and schedule final 50% invoice + `$90/mo` Stripe Care Plan subscription upon launch sign-off.
