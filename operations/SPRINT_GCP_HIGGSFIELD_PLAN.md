# Sprint Playbook: $300 Google Cloud Credits + Higgsfield for Happel Digital

**Prepared:** Thursday, Dec 24, 2026, ~10:45 PM ET
**Scope:** 100% of the $300 Google Cloud free-trial credit is dedicated to Happel Digital (early cash engine).
**Status:** Research only. No APIs were enabled, no budgets were created, and nothing was purchased.

---

## 0. Read this first: the $300 credit does not automatically cover Vertex AI

Google's current Free Trial page says:

> "The $300 credit can't pay for Gemini platform (formerly known as Gemini Enterprise Agent Platform, Vertex AI) services if you sign up for a free trial or upgrade to a paid account on or after November 16, 2026."

It also says the credit can't pay for Gemini API costs in AI Studio, and can't be used for partner models offered as a managed API.

Source: https://cloud.google.com/free/docs/free-cloud-features

**What this means for the sprint brief:** the idea that Imagen and Veo demos are "free under the $300 GCP credits" is only true if Wade's trial billing account was created **before November 16, 2026** and has not been upgraded to paid on or after that date. The start date of `artex-data-crm` was not visible from the workspace, so treat Vertex image and video generation as **not covered** until Wade checks the billing account.

**Google Maps Platform is covered.** The Maps billing overview says that when the first Cloud Billing account is a trial account, usage is applied first to each SKU's monthly free cap, and usage above that cap is applied to the $300 trial until the $300 is exhausted. During the trial, the payment method is not charged.

Source: https://developers.google.com/maps/billing-and-pricing/billing-overview

**Check (Wade, about 1 minute):** Google Cloud Console → Billing → the trial billing account linked to `artex-data-crm`. Note the trial start date and whether the account is still a Free Trial account or has been upgraded. If the start date is before Nov 16, 2026 and the account was not upgraded on or after that date, Imagen/Veo can draw on the credit. Otherwise they cannot.

---

## 1. Places API (New): verified pricing

Source for prices and free caps: https://developers.google.com/maps/billing-and-pricing/pricing (global list)
Source for field masks and caps: https://developers.google.com/maps/documentation/places/web-service/usage-and-billing
Source for which field triggers which SKU: https://developers.google.com/maps/documentation/places/web-service/data-fields

Prices below are USD per 1,000 requests, first paid tier (from the free cap up to 100,000 monthly events). Billing is **per request**, not per place returned. The request is billed at the **highest** SKU of any field in the field mask. A wildcard (`*`) mask bills at Enterprise + Atmosphere.

| SKU | Monthly free cap | Price per 1,000 after the cap |
| --- | ---: | ---: |
| Text Search Essentials (IDs Only) | Unlimited | $0 |
| Place Details Essentials (IDs Only) | Unlimited | $0 |
| Place Details Essentials | 10,000 | $5.00 |
| Place Details Pro | 5,000 | $17.00 |
| Place Details Enterprise | 1,000 | $20.00 |
| Place Details Enterprise + Atmosphere | 1,000 | $25.00 |
| Text Search Pro | 5,000 | $32.00 |
| Text Search Enterprise | 1,000 | $35.00 |
| Text Search Enterprise + Atmosphere | 1,000 | $40.00 |
| Nearby Search Pro | 5,000 | $32.00 |
| Nearby Search Enterprise | 1,000 | $35.00 |
| Place Details Photos | 1,000 | $7.00 |

The old $200 monthly Maps credit ended February 28, 2025. The monthly free caps above replaced it.

### Field → SKU map (the fields Wade asked about)

| Field | Text Search (New) | Place Details (New) |
| --- | --- | --- |
| `id` | Essentials (IDs Only), unlimited free | Essentials (IDs Only), unlimited free |
| `displayName` | Pro | Pro |
| `formattedAddress` | **Pro** | Essentials |
| `businessStatus` | Pro | Pro |
| `googleMapsUri` | Pro | Pro |
| `primaryType` | Pro | Pro |
| `websiteUri` | **Enterprise** | **Enterprise** |
| `nationalPhoneNumber` | **Enterprise** | **Enterprise** |
| `rating` | **Enterprise** | **Enterprise** |
| `userRatingCount` | **Enterprise** | **Enterprise** |
| `regularOpeningHours` | **Enterprise** | **Enterprise** |
| `reviews` | Enterprise + Atmosphere | Enterprise + Atmosphere |

So a lead record with website, phone, rating, review count, and hours is an **Enterprise** request either way. `formattedAddress` is Pro on Text Search, but that does not matter once any Enterprise field is present.

### How many places one Text Search request returns

Text Search (New) returns up to **20 places per page** (`pageSize` 1–20, default 20) and a maximum of **60 results across all pages** for one query. Each page is a separate billed request.

Source: https://developers.google.com/maps/documentation/places/web-service/text-search

---

## 2. How many verified local-business leads $300 buys

Assumptions, stated so the numbers can be recomputed:

- Trial lasts 90 days, which covers **3 monthly free-cap resets**. A trial that crosses a fourth calendar month could get one more reset. The math below uses 3, which is conservative.
- "Enriched" means the Enterprise fields Happel Digital uses for Stage 1: name, address, phone, hours, rating, review count, website, Maps link, business status.
- $0 out of pocket assumes the account stays a Free Trial account. The trial ends at 90 days or when the $300 is used, whichever comes first. If nobody upgrades, the trial billing account closes and Maps calls stop, because Maps requires an active billing account even for free-cap usage.

### Recommended path: Text Search Enterprise, 20 results per request

One request returns up to 20 fully enriched places and is billed once, at Text Search Enterprise.

| Results per request | Free requests over 3 months (1,000 × 3) | Free leads | Paid requests from $300 ($35 / 1,000 = $0.035 each) | Paid leads | **Total enriched leads** | Credit used on leads |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 20 (full pages) | 3,000 | 60,000 | 8,571 | 171,428 | **~231,400** | $300 |
| 10 (typical mixed query) | 3,000 | 30,000 | 8,571 | 85,714 | **~115,700** | $300 |
| 5 (narrow neighborhood query) | 3,000 | 15,000 | 8,571 | 42,857 | **~57,900** | $300 |

Even the narrow case is far more leads than Happel Digital can work by hand. **Lead volume is not the constraint. Outreach capacity and reply handling are.**

### More expensive path: Place Details Enterprise, one call per place

Use this only to refresh a single known place.

| Item | Count |
| --- | ---: |
| Free Place Details Enterprise calls, 3 months (1,000 × 3) | 3,000 |
| Paid calls from $300 at $20 / 1,000 ($0.020 each) | 15,000 |
| **Total** | **18,000 enriched leads** |

That is about 13× fewer leads than full-page Text Search Enterprise for the same $300. Prefer Text Search Enterprise for discovery and enrichment in one pass. Use Place Details only for refreshes.

### Discovery-only path: Text Search Essentials (IDs Only)

Unlimited and free, but it returns only place IDs. It cannot tell you which businesses lack a website, because `websiteUri` is an Enterprise field. Useful for building an ID list and deduplicating, not for qualifying leads.

### What to reserve

Do not plan to spend the full $300 on leads. A working reserve:

| Bucket | Amount | Purpose |
| --- | ---: | --- |
| Lead discovery + enrichment (Text Search Enterprise) | up to $150 | Tens of thousands of enriched leads, far beyond manual capacity |
| Place Details refreshes | up to $20 | Re-check a shortlist before outreach |
| Reserve / other eligible Google Cloud services (storage, Cloud Run) if needed | $130 | Buffer so the credit is not exhausted early and the trial account does not close |
| Imagen / Veo / Gemini on Vertex | $0 unless the pre-Nov 16 check passes | See section 0 |

At 10 results per request, $150 of paid Text Search Enterprise is about 4,286 requests, or about 42,850 leads, plus the free caps.

---

## 3. Places API storage rules (compliance gate)

Google's Places policies say you must not pre-fetch, cache, or store Places API content beyond the allowed exceptions, and they specifically say not to copy and save business names, addresses, or user reviews. **Place IDs are exempt and may be stored indefinitely.** Latitude and longitude may be cached for up to 30 days.

Source: https://developers.google.com/maps/documentation/places/web-service/policies

**Operating rule for `pipeline/leads.csv`:** store the `place_id` as the durable key. Before treating Google-sourced name, address, phone, hours, rating, or website as a permanent CRM record, confirm the intended storage fits the Places terms, or re-fetch those fields when a lead is worked. Facts confirmed from the business's own website, Facebook, or Instagram are not Places content. This is a terms issue, not legal advice.

Also: do not create extra Maps billing accounts to get more free caps. Google says multiple Maps-related billing accounts violate the Maps Platform Terms of Service.

---

## 4. PageSpeed Insights API

- Google publishes **no per-call price**. Calls use a free API key, and the limit is the project's quota, not a bill.
- Commonly cited default quota: **25,000 queries per day** and **240 queries per minute** per project (about 400 per 100 seconds). These figures come from third-party guides. Confirm the live quota in Cloud Console → APIs & Services → PageSpeed Insights API → Quotas.
- The API works without a key, but a key is recommended for automated runs.
- Endpoint: `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=URL&strategy=mobile&key=KEY`
- Use `strategy=mobile` and read `lighthouseResult.categories.performance.score` (0–1). Google says Chrome UX Report field data in this API is planned for discontinuation; Lighthouse lab data is the stable score to log.
- PageSpeed Insights is not a Maps SKU and is not a Gemini platform service, so it does not consume the $300.

Sources:
- https://developers.google.com/speed/docs/insights/v5/get-started
- https://www.pulldata.io/blog/pagespeed-insights-api-pricing/
- https://unlighthouse.dev/learn-lighthouse/pagespeed-insights-api/rate-limits

**Use:** score the existing website of each prospect that has one. A low mobile score is a concrete, verified hook for Touch 1. Prospects with no `websiteUri` are the stronger lead and do not need a speed score.

At a few hundred prospects a day, this stays inside the free quota.

---

## 5. Vertex AI / Gemini platform pricing (current list)

Source: https://cloud.google.com/vertex-ai/generative-ai/pricing

These prices apply whether or not the $300 credit can pay them. **Eligibility is the issue in section 0, not the unit price.**

### Images

| Model | Price per image |
| --- | ---: |
| Imagen 4 Fast | $0.02 |
| Imagen 4 | $0.04 |
| Imagen 4 Ultra | $0.06 |
| Imagen 3 | $0.04 |
| Imagen 3 Fast | $0.02 |

### Video

The official table lists Veo prices as "$X / 1 count". Google's table does not spell out the unit on that row. December 2026 pricing write-ups treat one count as **one second of generated video** (for example, Veo 3.1 with audio at $0.40/second, or $3.20 for 8 seconds). The clip costs below use that per-second reading.

| Model | Output | Listed price | 8-second clip (if per second) |
| --- | --- | ---: | ---: |
| Veo 3.1, video only | 720p / 1080p | $0.20 / count | $1.60 |
| Veo 3.1, video + audio | 720p / 1080p | $0.40 / count | $3.20 |
| Veo 3.1 Fast, video only | 720p | $0.08 / count | $0.64 |
| Veo 3.1 Fast, video only | 1080p | $0.10 / count | $0.80 |
| Veo 3.1 Lite, video only | 720p | $0.03 / count | $0.24 |
| Veo 3.1 Lite, video only | 1080p | $0.05 / count | $0.40 |
| Veo 3, video only | 720p / 1080p | $0.20 / count | $1.60 |
| Veo 2 | 720p | $0.50 / count | $4.00 |
| Veo 2 Advanced Controls (camera controls, extend, interpolation) | 720p | $0.50 / count | $4.00 |

For a muted looping hero on a local-business demo, use **video only**, not video + audio. Audio doubles the Veo 3.1 price and a looping hero is usually muted anyway.

### Gemini text (lead scoring and Stage 1 copy)

| Model | Input / 1M tokens | Output / 1M tokens |
| --- | ---: | ---: |
| Gemini 2.5 Flash-Lite | $0.10 | $0.40 |
| Gemini 2.5 Flash | $0.30 | $2.50 |
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 |

A scoring pass over one lead is a few thousand tokens at most, well under a cent. If the $300 cannot pay for Gemini platform, the Gemini Developer API in AI Studio has a free tier for some Flash models, and the trial page points to that free tier. Check the model before relying on it: https://ai.google.dev/gemini-api/docs/pricing

**Stage 1 rule still applies:** copy and scoring may use only verified public Google basics (name, address, phone, hours, rating/review count, category). Do not invent menu items, prices, or photos.

---

## 6. Highest-ROI uses of the $300, ranked by revenue impact

1. **Places Text Search Enterprise lead engine (highest).** This is the only use that is clearly covered by the credit and that directly creates sellable pipeline. Pull category + city queries (restaurants, nail salons, bars, auto shops) in Grand Rapids and Dallas, keep businesses with no website or a weak one, and hand the shortlist to Sales & Outreach. Cost per enriched lead is a fraction of a cent when pages are full. Cap it so it cannot drain the credit.
2. **PageSpeed mobile scores on prospects that already have a site (high, and free).** Does not use the $300. Gives Touch 1 a specific, checkable problem ("your mobile speed score is X") instead of a generic pitch.
3. **Refresh and qualify the Monday shortlist with Place Details Enterprise (medium).** Small volume, inside the 1,000 free Enterprise calls per month if kept tight. Use it to confirm hours, phone, and website right before a send.
4. **Demo visuals with Imagen / Veo (conditional, lower for Stage 1).** Only if the billing-date check shows Vertex is covered. Stage 1 demos are previews built from public basics, and unpaid prospects do not justify paid video. If Vertex is not covered, do not spend cash on generated video for outreach previews. Use designed stills, CSS motion, and real layout craft instead.

Do **not** spend the credit on Higgsfield. Higgsfield is a separate paid product.

---

## 7. Setup for `artex-data-crm` with no surprise billing

Do these only with Wade's go-ahead. Nothing below has been executed.

1. **Confirm the billing account.** Console → Billing. Record whether it is still a Free Trial account, the start date, and the remaining credit. If the start date is on or after Nov 16, 2026, mark Vertex/Imagen/Veo/Gemini platform as not covered.
2. **Select project `artex-data-crm`.**
3. **Enable APIs:**
   - Places API (New): `places.googleapis.com`
   - PageSpeed Insights API: `pagespeedonline.googleapis.com`
   - Vertex AI API (`aiplatform.googleapis.com`) only if the date check says the credit covers it, or if Wade accepts paying for it later.
4. **Create a restricted API key** (APIs & Services → Credentials). Restrict it to Places API (New) and PageSpeed Insights API. Prefer a server-side key, not a browser key. Store it as an environment secret. Do not commit it.
5. **Set daily quota ceilings. This is the real hard stop.** Google states that Cloud Billing budgets and budget alerts **notify only; they do not cap usage or stop requests.** Daily quotas do stop requests.
   - Places API (New) → Quotas.
   - Text Search Enterprise free cap is 1,000 per month. 1,000 / 31, rounded down, is **32 requests per day** if the goal is to stay inside the free cap.
   - If Wade wants to spend credit on leads, set a higher daily cap on purpose, for example 200 Text Search requests per day, and track the running total.
   - Place Details Enterprise: 32 per day to stay inside its 1,000 monthly free cap, unless refreshes need more.
   - Note: Google says a quota **increase** on a Free Trial account requires upgrading to paid. Lowering a quota is the control we want. If Edit is unavailable, use an application-side daily counter in the lead script instead.
6. **Create one budget on the billing account** with alert thresholds at **$50, $150, and $250** of credit consumption (about 17%, 50%, and 83% of $300). Email Wade at each threshold. Remember these are alerts, not a cutoff.
7. **Optional hard cap, Vertex only:** spend-cap budgets can pause eligible services, and the eligible list includes Gemini Enterprise Agent Platform (formerly Vertex AI), Gemini API, Cloud Run, and Cloud Run functions. **Google Maps Platform is not on that list**, so a spend cap will not stop Places. Spend caps are calculated on gross estimated cost and do not subtract credits, so a cap can pause a service even while credit remains. Use them only if Vertex is enabled.
8. **Field-mask discipline in code:**
   - Discovery IDs: `X-Goog-FieldMask: places.id,nextPageToken`
   - Enrichment: `places.id,places.displayName,places.formattedAddress,places.businessStatus,places.googleMapsUri,places.primaryType,places.websiteUri,places.nationalPhoneNumber,places.rating,places.userRatingCount,places.regularOpeningHours`
   - Never send `*`.
   - Set `pageSize` to 20.
9. **Before the trial ends (90 days or $300):** decide whether to upgrade. If the trial account closes without an upgrade, billing is disabled and Maps requests fail, including free-cap requests. Upgrading keeps remaining credit until the original 90-day expiry, but usage beyond the credit is then billed to the card. Do not upgrade just to unlock quota without Wade deciding that.

Sources:
- Quotas vs budget alerts: https://developers.google.com/maps/documentation/places/web-service/usage-and-billing
- Budgets: https://docs.cloud.google.com/billing/docs/how-to/budgets
- Spend caps and eligible services: https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- Trial end behavior: https://cloud.google.com/free/docs/free-cloud-features

---

## 8. Higgsfield AI: what it offers now

Higgsfield is a separate paid product. It is not covered by Google Cloud credits.

### Product

- Web app at higgsfield.ai for image and video generation, including image-to-video.
- **DoP (Director of Photography)** is Higgsfield's own image-to-video model. It starts from one keyframe, then applies a camera preset: basic camera control, epic camera control, effects, or a mix. Clip duration is 3 or 5 seconds. It needs a keyframe; it is not text-only.
  Source: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-dop
- **Cinema Studio** is a filmmaking workspace: camera moves as tags (static, handheld, zoom, pan), stacked moves, color grading, era/stock looks, multi-shot scenes, and multiple video engines per shot.
  Source: https://higgsfield.ai/cinematic-video-generator
- The model catalog on the pricing page includes Higgsfield DoP, Soul, Kling, Seedance, Wan, Hailuo, and Google Veo 3.1, among others.

### Web plans (US, pricing page updated Dec 25, 2026)

Source: https://higgsfield.ai/pricing and https://higgsfield.ai/pricing.md

| Plan | Credits / month | Monthly billing | Annual billing |
| --- | ---: | --- | --- |
| Free | 0 | Free | Free |
| Starter | 270 | $19/mo | $19/mo, billed yearly |
| Plus | 1,200 | $47 first month, then $59/mo | $30/mo, billed $360/year |
| Ultra | 3,000 | $79 first month, then $129/mo | $45/mo, billed $540/year |
| Ultra | 6,000 | $150 first month, then $250/mo | $80/mo, billed $960/year |
| Ultra | 9,000 | $225 first month, then $375/mo | $115/mo, billed $1,380/year |

Business: Team is $55/seat/month monthly (2–9 seats, 1,000 credits per seat). Scale is $119.99/seat/month monthly. A Christmas sale is running through early January; sale prices are temporary.

Unlimited and free generations work only on higgsfield.ai, not in MCP/CLI, Canvas, or Supercomputer.

### Credit cost per clip (from the plan comparison)

| Model | Credits | Clip length |
| --- | ---: | --- |
| Higgsfield DoP Lite 720p | ~3 | 3s |
| Higgsfield DoP Turbo 720p | ~5 | 3s |
| Higgsfield DoP Standard 720p | ~7 | 3s |
| Kling 3.0 720p | ~7 | 5s |
| Google Veo 3.1 Fast 720p | ~16 | 4s |
| Google Veo 3.1 720p / 1080p | ~40 | 4s |
| Higgsfield Soul 2.0 image | 0.12 | per image |
| Nano Banana 3 image | 0.5 | per image |

Rough dollar cost on Plus annual ($30 / 1,200 credits = $0.025 per credit):

- DoP Standard 3s 720p, ~7 credits: **about $0.18**
- Veo 3.1 on Higgsfield, ~40 credits per 4s: **about $1.00 per 4s**, or about $2.00 per 8s

On Plus monthly at $59, a credit is about $0.049, so those clips cost roughly twice as much.

### API

- Yes, there is a separate developer API at https://open.higgsfield.ai, pay-as-you-go in USD, no subscription. A higgsfield.ai plan does not include API usage, and API usage is billed separately.
- Published regular API prices (sale prices through Jan 1, 2027 are lower): Happy Wan from $0.050/s, Kling 4.5 Preview from $0.049/s, Genjutsu Light from $0.074/s, Seedance 2.0 from $0.080/s, Seedance 2.5 from $0.118/s.
- New API accounts include 2 concurrent generations.
- The API catalog includes Soul 2, Soul Cinema, and DoP.

Sources: https://open.higgsfield.ai/pricing and https://higgsfield.ai/blog/higgsfield-api

### Commercial rights

Higgsfield's help center says users own their outputs, Higgsfield does not restrict commercial use, and client work is included. Rights survive cancellation. Paid plans include watermark-free downloads; watermarked free-plan output is a poor fit for client sites. Outputs are not guaranteed exclusive. Do not upload a person's face or voice without consent. Do not use outputs to train other models.

Source: https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially

### Speed

Higgsfield's own July 24, 2026 benchmark, median for an 8-second clip: Kling and WAN about 1.5 minutes, Veo about 2 minutes, Seedance about 3.5–4 minutes, including queue time. Evening US hours queue longer.

Source: https://higgsfield.ai/blog/how-long-ai-video-generation-takes

---

## 9. Higgsfield vs Google image/video for Happel Digital demos

| | Google Imagen + Veo | Higgsfield |
| --- | --- | --- |
| Cost to Wade today | List price applies. Covered by the $300 **only if** the trial predates Nov 16, 2026 | Paid plan or prepaid API. Not covered by Google credits |
| Cheapest useful still | Imagen 4 Fast, $0.02 | Soul 2.0, 0.12 credits, a few cents on a paid plan |
| Cheapest useful motion | Veo 3.1 Lite video-only 720p, $0.03/second, about $0.24 per 8s | DoP Lite, ~3 credits per 3s, well under $0.20 on Plus annual |
| Camera direction | Veo 2 Advanced Controls, $0.50/second | DoP presets and Cinema Studio camera tags are the stronger directing UI |
| Automation | Vertex API, if enabled and paid or covered | Separate API, prepaid |
| Client commercial use | Google Cloud terms for generated output; confirm before client delivery | Explicitly allowed, including client work; use a paid plan to avoid watermarks |
| Fit for unpaid Stage 1 previews | Only if credit-covered, and even then keep it to stills | Poor fit: a subscription for prospects who have not paid |

### Recommendation

**Stage 1 outreach demos (unpaid previews):** do not buy Higgsfield, and do not spend out-of-pocket on Veo. Build the preview from layout, type, color, and a small number of stills. If the billing check shows Vertex is covered by the $300, allow **Imagen 4 Fast stills** ($0.02 each) for bespoke hero images, and skip looping video unless a specific demo needs it. If Vertex is not covered, use non-Google stills already in the brand workflow, or CSS/motion design, at $0.

**Stage 2, after a client signs and pays a deposit:** this is where Higgsfield earns its cost. Use DoP or Cinema Studio for a short cinematic hero loop made from the client's real photos, then deliver it on the paid site. Start with **Plus** only when there is a paying client or a flagship vertical template that will be reused across many demos. Prefer the web app for a handful of hero clips. Use the Higgsfield API only if generation needs to be automated.

**Flagship vertical templates** (one restaurant, one nail salon, one bar, one auto shop): one well-directed Higgsfield loop per vertical can be reused, which spreads a single Plus month across many later demos. Do that after Stage 1 outreach is sending, not before.

**Do not** generate fake photos of a real business's food, staff, or storefront and present them as the business. Stage 1 visuals should read as design previews, not as the client's actual photography.

---

## 10. Actions

| Who | Action | Needs Wade? |
| --- | --- | --- |
| Wade | Check trial start date and remaining credit on the billing account for `artex-data-crm` | Yes, his console |
| Wade | Approve enabling Places API (New) and PageSpeed Insights API, quota caps, and the $50 / $150 / $250 budget alerts | Yes |
| Systems Manager / Builder | After approval, implement Text Search Enterprise with the Enterprise field mask, `pageSize=20`, a daily request counter, and mobile PageSpeed scoring | After approval |
| Sales & Outreach | Work the qualified shortlist. Do not wait for tens of thousands of leads | No |
| Marketing Bot / Builder | Stage 1 demo visuals without a Higgsfield subscription | No |

---

## Sources

- Places usage and billing: https://developers.google.com/maps/documentation/places/web-service/usage-and-billing
- Maps pricing list: https://developers.google.com/maps/billing-and-pricing/pricing
- Maps billing overview and $300 trial interaction: https://developers.google.com/maps/billing-and-pricing/billing-overview
- Place data fields and SKUs: https://developers.google.com/maps/documentation/places/web-service/data-fields
- Text Search paging: https://developers.google.com/maps/documentation/places/web-service/text-search
- Places storage policy: https://developers.google.com/maps/documentation/places/web-service/policies
- Google Cloud Free Trial, including the Nov 16, 2026 Gemini platform exclusion: https://cloud.google.com/free/docs/free-cloud-features
- Gemini platform pricing (Imagen, Veo, Gemini): https://cloud.google.com/vertex-ai/generative-ai/pricing
- PageSpeed Insights API: https://developers.google.com/speed/docs/insights/v5/get-started
- Budgets: https://docs.cloud.google.com/billing/docs/how-to/budgets
- Spend caps: https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- Higgsfield plans: https://higgsfield.ai/pricing.md
- Higgsfield API pricing: https://open.higgsfield.ai/pricing
- Higgsfield API overview: https://higgsfield.ai/blog/higgsfield-api
- Higgsfield commercial use: https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially
- Higgsfield DoP: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-dop
- Higgsfield generation times: https://higgsfield.ai/blog/how-long-ai-video-generation-takes
