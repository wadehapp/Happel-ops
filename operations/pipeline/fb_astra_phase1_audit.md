# Facebook Agent: Phase 1 Astra Audit (Profile Trust + Monday FB DM Anti-Spam)

**Date:** Friday, Dec 25, 2026 (ET)
**Model:** gpt-6.3-astra via `/workspace/operations/scripts/ask_astra.py`, reasoning low
**Scope:** Wade's Facebook profile screenshot, the 8 Monday Dec 28 FB DM drafts, and the Touch 1 anti-spam playbook
**Status:** Advisory only. Zero sends. Wade approves and personally sends every message.

## Astra usage (verbatim from /workspace/operations/finance/astra_usage_log.jsonl)

Call 1, profile and DM audit (status incomplete: hit the 1,200 max-output-tokens limit at the start of section (c)):
```
{"timestamp_utc": "2026-12-25T21:25:58Z", "bot": "facebook_agent", "venture": "happel_digital", "model": "gpt-6.3-astra", "response_id": "resp_0ae494de419d4a03006b2edf4fd5f887d2ae119a6cdcd0fff3", "status": "incomplete", "reasoning": "low", "input_tokens": 4863, "cached_tokens": 0, "output_tokens": 1200, "reasoning_tokens": 0, "estimated_cost_usd": "0.0869", "file_cleanup_failed": false}
```

Call 1b, continuation that produced section (c) only (text only, no image):
```
{"timestamp_utc": "2026-12-25T21:26:18Z", "bot": "facebook_agent", "venture": "happel_digital", "model": "gpt-6.3-astra", "response_id": "resp_0f648657f16aa3ee006b2edf6f0c4c87d2855cef2db2806403", "status": "completed", "reasoning": "low", "input_tokens": 3503, "cached_tokens": 0, "output_tokens": 661, "reasoning_tokens": 0, "estimated_cost_usd": "0.0545", "file_cleanup_failed": false}
```

Call 2, Messenger reply cheat sheet:
```
{"timestamp_utc": "2026-12-25T21:26:38Z", "bot": "facebook_agent", "venture": "happel_digital", "model": "gpt-6.3-astra", "response_id": "resp_043b903abd892247006b2edf8344a887d28b30f7430761d9a7", "status": "completed", "reasoning": "low", "input_tokens": 535, "cached_tokens": 0, "output_tokens": 742, "reasoning_tokens": 0, "estimated_cost_usd": "0.0340", "file_cleanup_failed": false}
```

| Call | Input | Cached | Output | Cost USD |
|---|---|---|---|---|
| Call 1 (audit, incomplete) | 4863 | 0 | 1200 | 0.0869 |
| Call 1b (catches continuation) | 3503 | 0 | 661 | 0.0545 |
| Call 2 (cheat sheet) | 535 | 0 | 742 | 0.0340 |
| Combined | 8901 | 0 | 2603 | 0.1754 |

Combined $0.1754 is within the $0.35 Phase 1 cap. Timestamps above are UTC (4:25 PM to 4:26 PM ET).


## Facebook Agent notes on the Astra findings (not model output)

- Inputs: the verified profile screenshot `/cursor/stores/user/grok-bot/agents/d7f2ab91-86db-4db3-936f-902f4141394c/assets/d07e49dc64fb1c0572850da269aeec8da03950be4f26fb207be1046f2efcf6a3.png` (1920x1072, Wade's logged-in view, Dec 24), all 8 Monday FB DM drafts copied verbatim from `monday_dec28_launch_queue.md` (checked by script, 8/8 exact match), and the key rules from `fb_touch1_playbook.md`.
- Screenshot check: name "Wade Happel", 38 friends, bio "Founder & CEO of ARTEX Data", work "ARTEX Data", cover banner "ARTEX DATA", suited headshot. No location, school, or website-services line is visible.
- Catch 1 proposes adding "SMU student | Building websites for small businesses" to the bio. Wade asked on Dec 25 that the bio say "Founder & CEO of ARTEX Data", so any bio change needs Wade's explicit approval first. Nothing was changed.
- Catch 4 opener rewrites are optional suggestions to reduce the shared-opener fingerprint. They change locked, lint-passed copy, so Sales & Outreach and Wade decide. Drafts 4 and 8 openers repeat facts that the next paragraph also states, so the follow-on paragraph would need trimming as Astra notes.
- Catch 3 ("using your existing domain") is a reasonable narrow fix for Broadway Bar & Grill, UniqueCutz, and Serenity Nails & Spa, whose listed sites failed to load. Needs Wade approval.
- Catch 2 permission-first opener is the playbook's existing fallback if Meta flags a link preview, not a replacement for the locked drafts.
- No Facebook message, profile edit, comment, or post was made. Nothing was sent to anyone.


---

## Astra output: Call 1, sections (a) and (b)

# (a) PROFILE TRUST AUDIT

**Verdict: 6/10 for cold outreach trust.** Professional appearance, but the profile does not immediately substantiate the service Wade is selling.

| Element | Assessment | Prospect reaction |
|---|---|---|
| Headshot | PASS | Clear face, professional attire, neutral background. Looks like a real person. Slightly formal for neighborhood businesses, but keep it. |
| Wade Happel name | PASS | Real, straightforward personal identity consistent with the DM signature. |
| ARTEX DATA cover | FLAG | Polished and professional, but looks like a corporate data or technology company rather than a local website builder. |
| Founder & CEO bio | FLAG | Establishes entrepreneurship, but says nothing about websites or small businesses. Combined with 38 friends, the executive title may feel inflated to a skeptical owner. |
| ARTEX Data workplace | PASS | Consistent with the banner and bio. Does not establish the connection to Happel Digital. |
| 38 friends | FLAG | Limited visible social proof. A recipient may wonder whether this is a recently created sales account. Not evidence of fraud by itself. |
| Local credibility | FLAG | No visible Grand Rapids, Dallas, SMU, or local business connection in the screenshot. |
| Portfolio and activity | UNVERIFIED | No public posts, completed websites, testimonials, or portfolio links are visible in this screenshot. |

**Dallas positioning:** Being an SMU student and a founder is entirely plausible. The problem is the missing connection between those identities. A Dallas restaurant owner reading draft 7 may wonder why a student offering websites has a corporate data-company profile.

There is also a three-brand disconnect: Wade Happel, ARTEX Data, and Happel Digital. The sample links introduce a fourth identity through `apps.grok.bot`.

**What prospects can see:** The public-facing name, profile picture, cover and any publicly visible profile details. Friend information, workplace, posts and other details depend on privacy settings.

**What prospects cannot see:** Wade's People You May Know row, Edit profile, Add to story, editing controls, private notifications, or browser-session history. The screenshot is Wade's logged-in view, not a verified public view. Check Facebook's View As before Monday.

# (b) META ANTI-SPAM AND DELIVERY AUDIT

**Overall: 8/8 Version B passes, 8/8 delivery-risk flags.** The copy lint passed, but that does not establish delivery readiness.

### Shared risks across all eight

- **Opening fingerprint:** All eight begin with `Hi [business] team, I'm Wade.` Seven continue with the identical Grand Rapids introduction. Business-name substitution is not meaningful variation in writing style.
- **Body fingerprint:** All eight follow the same sequence: location, Google reputation, website gap, free sample website, feature inventory, URL.
- **Closing fingerprint:** All eight use the exact same two-sentence close and Wade signature. This complies with the locked-close rule but increases overall similarity.
- **Cold URLs:** All eight contain one unique HTTPS URL, placed after the feature description and before the closing question. All use `apps.grok.bot`. The unfamiliar shared hosting domain can create recipient hesitation.
- **Promotional language:** "Free sample website," an unsolicited external link, and "I have five minutes today" collectively read like a sales solicitation. None is independently proof of spam.
- **Length:** Approximately 85 to 100 words each, including signature and URL. Reasonable for email, somewhat heavy for a first Messenger interaction.
- **Classifier uncertainty:** Meta's exact fingerprinting methods, account sensitivity and enforcement thresholds are not publicly established here. Treat the supplied playbook as internal risk guidance, not verified platform behavior.

### Individual draft checks

| # | Business | Version B | Delivery | Specific finding |
|---|---|---|---|---|
| 1 | Taqueria San Jose | PASS | FLAG | Longest-feeling sales bridge. "So you can see what one could look like" is redundant. |
| 2 | Touch Nails & Spa | PASS | FLAG | Strong factual personalization, but review-count-to-sales-pitch structure feels automated. |
| 3 | Broadway Bar & Grill | PASS | FLAG | Existing domain makes the locked "your own domain" close awkward. |
| 4 | UniqueCutz | PASS | FLAG | Same existing-domain issue. Recheck website availability before sending. |
| 5 | Taquero Mucho | PASS | FLAG | Closely resembles drafts 1 and 2 in structure and wording. |
| 6 | Jenny's Nails & Spa | PASS | FLAG | Generic `nails-and-spa` URL lacks Jenny's name, weakening link recognition. |
| 7 | Taqueria El Aguila Real | PASS | FLAG | SMU positioning needs profile support. Otherwise the strongest differentiated introduction. |
| 8 | Serenity Nails & Spa | PASS | FLAG | Existing-domain mismatch and near-identical structure to draft 4. |

**All eight individually pass these mechanical checks:**

- "Free sample website" used correctly.
- No "demo" or "quick demo."
- No "next week."
- No invented personal visit, booking attempt or preference.
- No promised menu, prices or booking functionality.
- No pricing in Touch 1.
- Exactly one link per message.
- Zero em dashes and zero en dashes.

**Schedule:** Both batches contain four messages at five-minute intervals, separated by 225 minutes from the last morning send to the first afternoon send. This satisfies the supplied pacing rules, at the maximum daily volume of eight.

**Unverified:** Live sample accessibility, link previews, current Google statistics, current website failures, Page inbox availability and actual delivery.

# (c) TOP PRIORITIZED CATCHES

###

---

## Astra output: Call 1b, section (c)

# (c) TOP PRIORITIZED CATCHES

### 1. The profile does not establish Wade as a website builder.

**Why it matters:** All eight prospects can check Wade's profile before clicking. The ARTEX Data branding does not substantiate the offer, and the SMU introduction in draft 7 lacks visible support.

**Minimal fix:** Keep the requested executive title and expand the Facebook bio:

> Founder & CEO of ARTEX Data | SMU student | Building websites for small businesses

Check the result using Facebook's View As before Monday.

### 2. All eight sample links remain unverified for public access.

**Why it matters:** A login screen, broken page or incorrect business preview can undermine the entire first impression. Draft 6 is particularly vulnerable because its URL does not identify Jenny's salon.

**Minimal fix:** Open every URL signed out on mobile, confirm the correct business and check the preview. If a sample is not publicly accessible, hold that DM until fixed. For a permission-first alternative, replace the feature inventory, URL and closing paragraph with:

> I put together a free sample website for your business. Would you like me to send it here?

### 3. Drafts 3, 4 and 8 already have domains, making the locked close sound inattentive.

**Why it matters:** Wade has just acknowledged an existing website address. Offering to put the sample on their own domain can suggest he overlooked that detail.

**Minimal fix:** Approve this narrow exception to the locked close for those three drafts:

> Did I get your hours right? If you'd like to talk about using your existing domain, I have five minutes today.

Recheck all three existing websites immediately before sending. If one loads normally, remove the website-failure claim and reconsider the lead.

### 4. Seven Grand Rapids introductions are interchangeable despite strong business-specific details.

**Why it matters:** The most relevant information is buried in the second paragraph, making personally sent messages feel less personal.

**Minimal fix:** Keep draft 1 and draft 7's introductions. Replace the opening paragraphs in the other six with:

- **2:** Hi Touch Nails & Spa team, I'm Wade. I came across your Celebration Dr salon on Google.
- **3:** Hi Broadway Bar & Grill, I'm Wade, a website builder in Grand Rapids.
- **4:** Hi UniqueCutz, I'm Wade. I noticed your Burton St shop has 398 Google reviews.
- **5:** Hi Taquero Mucho, Wade here. I came across your Division Ave location on Google.
- **6:** Hi Jenny's Nails & Spa, I'm Wade. I build websites for Grand Rapids businesses.
- **8:** Hi Serenity Nails & Spa, I'm Wade. I noticed your Northland Dr salon has a 4.7-star Google rating.

Remove any repeated facts from the following paragraph.

### 5. Draft 1 unnecessarily explains what a sample website is.

**Why it matters:** The extra wording delays the link without adding useful information.

**Minimal fix:** Replace the end of the feature list with:

> with your hours, location, reviews, and a tap-to-call button:

Delete "so you can see what one could look like" entirely.
