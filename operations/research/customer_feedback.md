# ARTEX Data / Happel Digital: Customer Feedback & Objection Intelligence

**Owner:** `Customer Research Bot` (reports to Wade & `@Executive assistant`)
**Strict Activation Rule:** Log and analyze **only prospects who actually respond** (rejections, objections, questions, or any non-converting reply). **Never** trigger on non-responders, silence, or closed-won clients. Every external follow-up must be drafted for Wade's approval first.

## Status
- Initialized Dec 25, 2026 ahead of Monday, Dec 28, 2026 outreach launch.
- Updated Dec 25, 2026 at `$0.00` incremental cost: folded Section 2 of `/workspace/operations/notes/2026-12-25-astra-company-workflow-sweep.md` and pre-launch objection watch signals from `/workspace/operations/notes/2026-12-25-astra-sales-redteam.md`.
- Structured raw log: `/workspace/operations/research/objections.csv` (`0` rows logged; awaiting live replies).

## Standard Objection Taxonomy
1. **Price / Budget** (`$1,500`, `$2,000`, or `$2,500` setup, or `$90/mo` Care Plan / domain lock-in fear)
2. **Timing / Bandwidth** (busy season, between clients/orders, "check back later")
3. **Existing Site / Vendor** (already paying someone, happy with Facebook/Google/Booksy, or switching costs)
4. **Trust / Outreach Friction** (cold DM/email skepticism, `.apps.grok.bot` link hesitation, 3-brand Wade / Happel Digital / ARTEX Data confusion, or unverified broken-site claims)
5. **Perceived Value / ROI** (does not believe a website brings booked chairs, calls, or orders)
6. **Other / Specific Feature Gap** (partner/spouse approval, language preference, or specific integration need)

## Active Findings (Observed Customer Data)
- *None yet. Awaiting first real prospect responses starting Monday, Dec 28, 2026.*

---

## Pre-Launch Discovery & Objection Framework (Hypotheses Only)

**Evidence Status:** This file currently contains zero real prospect responses. Everything below is a pre-launch discovery framework sourced from the Dec 25, 2026 Astra Company Workflow Sweep (Section 2) and Sales Red-Team, **not** observed Grand Rapids or Dallas customer behavior.

### A. Separate Surface Stalls from Actual Blockers
Pick **one** discovery question matching the prospect's exact reply. Never stack questions or send a list.

| Surface stall | Possible underlying blocker | First zero-pressure discovery question (draft for Wade) |
|---|---|---|
| "Too busy." | Timing, low priority, insufficient value | "No worries. Is it mostly a busy week, or is a website just not something you're looking for?" |
| "Send me info." | Trust, price screening, another decision-maker | "Sure. Would the price, what's included, or an example be most helpful?" |
| "I'll think about it." | Price, uncertainty, approval | "Of course. Is there anything specific you're still unsure about?" |
| "Maybe later." | Cash flow, timing, polite decline | "Would another month be better, or should I leave it with you?" |
| "We're good." | Existing solution, insufficient value, polite decline | "Understood. Thanks for getting back to me." |
| "Who is this?" | Cold outreach skepticism | "I'm Wade Happel with Happel Digital. Would you like a little more about me before opening anything?" |
| "We already have someone." | Existing vendor, satisfaction, switching costs | "Got it. Are you happy with what they're doing for you?" |
| "Not interested" or "Stop." | Explicit refusal | **No discovery question. Suppress further outreach immediately.** |

### B. Vertical-Specific Discovery Questions (Grand Rapids & Dallas)
Choose **one** question matching the prospect's actual response. Never send the entire list. *(Note: Auto shops rows were truncated in the sweep output and are intentionally omitted rather than fabricated.)*

#### 1. Nail Salons
| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is it the setup cost itself, or are you unsure whether it would bring in enough appointments?" |
| `$90/mo` lock-in | "Is it the monthly cost, or are you more concerned about being tied to it?" |
| Cold Facebook DM trust | "Would you rather see a screenshot of the salon page here before opening a link?" |
| Existing Facebook, Google, or booking app | "Are new clients already finding your services and booking easily through what you use now?" |
| Partner or spouse approval | "Would a short breakdown of the price and what's included make it easier to look over together?" |
| Timing | "Would it be easier to revisit this after the holiday appointments settle down?" |

#### 2. Taquerias
| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is the upfront cost the main issue, or would you need to see how it could help with orders first?" |
| `$90/mo` lock-in | "Is it paying every month that gives you pause, or wondering what you'd actually get for it?" |
| Cold Facebook DM trust | "Would it help if I sent a picture of the sample here instead of asking you to open a link?" |
| Existing Facebook, Google, or ordering app | "Can customers already find your current menu and the right number to order from without messaging you?" |
| Partner or spouse approval | "Would it help to have everything in one short message you can show whoever helps run the restaurant?" |
| Timing | "Is there a quieter time between lunch and dinner you'd prefer, or should I leave it for now?" |

#### 3. Barbershops
| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is the price more than you had in mind, or are you already getting as many bookings as you want?" |
| `$90/mo` lock-in | "Are you concerned about another monthly bill or having to depend on someone to change the site?" |
| Cold Facebook DM trust | "Would you rather I show you the sample right here in Messenger first?" |
| Existing Facebook, Google, or Booksy | "Does your current setup already make it easy for someone new to find the right barber and book?" |
| Partner or spouse approval | "Is this something you decide yourself, or would someone else at the shop want to see it too?" |
| Timing | "Would another day work better when you're not between cuts?" |

#### 4. Grills, Bars, and Neighborhood Restaurants
| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is it more than you'd want to spend, or are you unsure what it would add beyond your regular customers?" |
| `$90/mo` lock-in | "Is the concern the monthly bill or whether menu and hours changes would actually get handled?" |
| Cold Facebook DM trust | "Would you feel better seeing a screenshot here before clicking anything?" |
| Existing Facebook or Google | "Do people still call asking about hours, specials, or the menu, or does Facebook cover that pretty well?" |
| Partner or spouse approval | "Would a short note with the sample and exact costs help you run it by the other owner?" |
| Timing | "Would a quieter weekday be better, or is this just not a priority right now?" |

### C. High-Priority Monday Objection Watchlist (From Sales Red-Team)
Tag and escalate immediately if real Monday replies confirm any of these five predicted leaks:
1. **Phishing / link skepticism:** Hesitation around unsolicited `.apps.grok.bot` URLs or a 38-friend Facebook profile.
2. **"Free sample" to `$1,500` bait-and-switch reaction:** Confusion over why a finished-looking sample costs `$1,500` to `$2,500` to launch.
3. **`$90/mo` lock-in and ownership fear:** Questions about domain ownership, cancellation terms, portability, or Year-1 total cost (`$2,580` to `$3,580`).
4. **3-brand identity friction:** Checkout or trust drop-off between Wade Happel, Happel Digital, and ARTEX Data on Stripe.
5. **False-positive "broken site" pushback:** Any owner replying that their existing site works fine (watch for `198.18.0.0/15` proxy DNS false positives).
