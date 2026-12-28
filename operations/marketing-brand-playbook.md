# Marketing Bot — Brand, Creative & Growth Expert Playbook

**Owner bot:** Marketing Bot (Creative Design, Branding & Growth, \`#brand-design\`)
**Scope:** Early cash engine (Happel Digital: websites for local businesses in Grand Rapids, MI) and vertical B2B/SaaS ventures (Deadstock for hardware stores, EstateScout for commercial real estate brokers, Cobalt research briefs, plus future ventures) under Halvard Holdings.
**Compiled:** Thursday, Dec 24, 2026 (ET)
**Operating rule:** Zero attachment to past names, styles, or rules. Every claim below is tied to a source listed in §7, or is explicitly labeled **[House standard]** (our own operating choice, not an external benchmark). Never fabricate data, testimonials, customer logos, or metrics in any brand asset.

> Note on venture names: "Deadstock", "EstateScout", "Happel Digital", and "Cobalt" are current working names. A Dec 24 team handoff lists *suggested but not adopted* alternatives (Shelf Life, Plotline, Porch & Pixel, Brief Owl). Treat all of them as hypotheses to be tested against §2, not as decisions.

---

## 0. Quick-Reference Standards

| Area | Standard | Source |
|---|---|---|
| Body text contrast | ≥ **4.5:1** (WCAG 1.4.3, AA) | [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Large text contrast | ≥ **3:1**; "large" = ≥18pt (24px) regular or ≥14pt (~18.67px) bold | [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| UI components & meaningful graphics | ≥ **3:1** against adjacent colors (WCAG 1.4.11); don't round (2.999 fails) | [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| Logo text contrast | Exempt from WCAG contrast minimums (still design for legibility) | [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Pointer target size | ≥ **24×24 CSS px** or adequate spacing (WCAG 2.2, 2.5.8 AA); use 44×44 for primary mobile CTAs **[House standard]** | [W3C 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Color space for palettes/themes | Perceptual: **OKLCH** (L = perceived lightness, 0–100%) or **LCH**; Linear generates light/dark themes in LCH | [MDN oklch](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), [Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) |
| Token format | Name tokens by role (semantic), store in DTCG JSON format (first stable version 2025.10) | [DTCG](https://www.designtokens.org/) |
| Line length | **50–75 characters** body text; ≤80 for accessibility | [Baymard](https://baymard.com/research-articles/line-length-readability) |
| Web fonts | WOFF2 only; subset; self-host on CDN; \`font-display: swap\` with metric-matched fallback to limit CLS | [web.dev fonts](https://web.dev/articles/font-best-practices) |
| Page performance | Core Web Vitals "good": **LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1** | [web.dev vitals](https://web.dev/articles/vitals) |
| Favicons | favicon.ico (16/32/48), PNG 16 & 32, apple-touch-icon 180, Android 192 & 512 | [favicon.io](https://favicon.io/tutorials/favicon-sizes/) |
| Domain TLD | **.com** = most trusted (3.5/5) and most memorable (44% exact recall); .co second (3.4; 33%) | [GrowthBadger TLD study, n=1,500](https://growthbadger.com/wp-content/uploads/GrowthBadger-domain-extensions-experiment-TLD-study.pdf) |
| Trademark screening | USPTO **Trademark Search** (replaced TESS, retired Nov 2023); likelihood of confusion = most common refusal | [USPTO search](https://www.uspto.gov/trademarks/search), [USPTO LoC](https://www.uspto.gov/trademarks/search/likelihood-confusion) |
| Relevant Nice classes | **9** downloadable software; **35** business/marketing services; **42** SaaS, software design & development, website design | [USPTO Nice](https://www.uspto.gov/trademarks/trademark-updates-and-announcements/nice-agreement-current-edition-version-general-remarks) |
| Landing page conversion | Median **6.6%** all industries; **6.1%** commercial & professional services; mobile = >4× desktop traffic but converts ~40% lower (prof. services) | [Unbounce](https://unbounce.com/average-conversion-rates-landing-pages/), [Unbounce prof. services](https://unbounce.com/conversion-benchmark-report/professional-services-conversion-rate/) |
| Homepage headline | ~**6–12 words**; name category above the fold (in headline or subhead) | [Olivine](https://www.olivinemarketing.com/articles/b2b-saas-homepage-messaging) |
| Positioning | Dunford's 5 components, in order: alternatives → unique attributes → value → best-fit customers → category | [Growth Method summary](https://growthmethod.com/april-dunford-positioning/) |

---

## 1. How Elite Studios Work (and our compressed version)

### 1.1 What the studios actually do
- **Focus Lab (B2B brand strategy):** Strategy runs **Research → Evaluation → Direction**. Research ≈ one week of listening and reading internal/external material about identity, business, audience, competition. Evaluation audits the current logo, colors, photography, website, typography, iconography, and the audience and competitive landscape, looking for "untapped opportunity for an ownable identity." Direction ends in a written **Statement of Intent**: ambitions, unique qualifications, visual directives, personality, vision. "No brand is for itself… resonate and appeal with its end user." [Focus Lab Blueprint](https://www.focuslab.agency/blog/blueprint-for-brand-success)
- **Ramotion (early-stage "Brand Creation"):** Deliverables = Brand Strategy Foundation, Visual Identity System, Brand Guidelines, 1–5 page website, Pitch Deck. Publishes a **6-week brand sprint**; positions on bridging "the credibility gap" and looking "10x bigger" for institutional trust. [Ramotion](https://www.ramotion.com/brand/creation/)
- **Metalab (product-first):** For startups it keeps brand "lean and focused," prioritizing product, while holding core DNA, mission, and vision constant and leaving the system extensible. Brand decisions are backed by user research (needs, likes, dislikes) plus competitive analysis, "to steer away from subjectivity." It starts with a workshop on why the company exists, distills a narrative, and validates it with users. [Metalab AMA](https://www.metalab.com/blog/ama-metalab-product-brand)
- **Collins (Scale-Up program):** Covers brand narrative, messaging, product-brand integration, **brand systemization**, and identity; names inconsistency, "perception lags the business," and ad hoc design friction as the growth-stage failure modes. [Collins](https://wearecollins.com/programs/scale-up/)
- **Wolff Olins:** Treats Brand, Experience, and Culture as three levers of one future vision, "inside and out." [Wolff Olins](https://wolffolins.com/news/the-wolff-olins-way-creating-transformative-brands-that-move-the-world)
- **Clay:** Combines branding (strategy, architecture, verbal and visual identity, guidelines) with digital product and design systems under one roof, so brand and product stay consistent. [Clay](https://clay.global/about)
- **Pentagram:** Partner-led studio; each partner runs their own team and client relationships (structure noted from public profiles; detailed internal process is not published). [BP&O guide](https://bpando.org/guides/pentagram/)

### 1.2 What makes Stripe / Linear / Vercel / Ramp / Mercury feel high-trust
- **Linear:** Redesign was concept → stress tests across real views → behavior definitions → feature-flag rollout. Stress-tested environment, appearance, and hierarchy before implementation. Theme generation uses **LCH** ("one of the closest color spaces to the human eye") to handle surface elevations (background, foreground, panels, dialogs, modals), and light and dark themes share one generation method. Later refresh: navigation recedes, fewer/smaller icons, softer borders. "Structure should be felt not seen." [Linear redesign pt II](https://linear.app/now/how-we-redesigned-the-linear-ui), [Linear refresh](https://linear.app/now/behind-the-latest-design-refresh)
- **Vercel Geist:** Role-based 10-step scales per hue: backgrounds (1–2), component backgrounds incl. hover/active (1–3), borders default/hover/active (4–6), high-contrast backgrounds (7–8), secondary/primary text & icons (9–10). Solid gray borders by default; alpha only when blending is needed. Typography styles bundle size, line-height, letter-spacing, and weight into named styles. [Geist colors](https://vercel.com/geist/colors), [Geist type](https://vercel.com/geist/typography)
- **Ramp (Dec 2026 rebrand):** Locked a few immovable elements (logo, Lausanne typeface, "solar yellow" hero hue) inside a flexible system: "behaves like jazz… improvise and still sound like the same band." Plex Mono is reserved for "whenever the system is showing its work, like numbers, results." Explicitly moved away from "sparkles and gradients to signify intelligence." Done in-house in four weeks; "quick decisions are cheap." [It's Nice That](https://www.itsnicethat.com/articles/ramp-rebrand-graphic-design-sponsored-content-101226)
- **Mercury:** Differentiation through a custom typeface, art-directed photography, and a dark premium palette; avoiding standard banking blue/green signals "not a traditional bank" (third-party design analysis). [Blake Crosley analysis](https://blakecrosley.com/guides/design/mercury)
- **Distilled pattern:** restrained neutral surfaces, one ownable accent, strict role-based tokens, real product UI as the hero visual, a type choice that carries personality, and "showing the work" (numbers, outputs) instead of decorative AI tropes.

### 1.3 Our compressed brand sprint **[House standard]**
| Day | Step | Output |
|---|---|---|
| 0 | Intake: business goal, ICP, offer, constraints, what success looks like in revenue terms | 1-page brief |
| 1 | Research: buyer interviews/call notes from Sales, competitor scan (8–12 direct + adjacent), category visual audit | Research notes + competitor board |
| 2 | Positioning (Dunford 5 components, §4.1) + naming (if new/rename, §2) | Positioning one-pager; name shortlist |
| 3–4 | 2–3 distinct visual directions (mood, type, color, mark), each tied to a positioning rationale | Direction boards |
| 4 | Pick one with Wade; stress-test in real contexts (site hero, email signature, favicon, deck cover, demo UI) | Chosen direction |
| 5 | Build system: logo suite, tokens, type scale, components, templates | Brand kit v1 |
| 6 | QA (§5 checklists), handoff to Builder and Sales & Outreach | Handoff package |

Rule: ship a lean, extensible v1 (Metalab) and refine from real prospect reactions; don't over-invest before demand is proven.

---

## 2. Naming Frameworks & Vetting

### 2.1 Method from the naming firms
- **Lexicon Branding (David Placek):** Starts by defining "a specific role for the name." Four questions: *What does winning look like? What do we have to win? What do we need to win? What do we need to say?* Generates ~2,000 names, shortlists **50–100** for the client. Uses **sound symbolism** (e.g., V → vibrance; X → innovation/crispness; compound words multiply associations; repeated sounds like Sonos/KitKat viewed favorably). A good name "inspires imagination and trust," "communicates an idea, not describes a product," and is "accessible." BlackBerry was chosen over safe options (ProMail, EasyMail) partly because competitors "would never have the courage." [Lexicon/The Hustle](https://www.lexiconbranding.com/the-hustle-the-wizard-behind-the-names-of-billion-dollar-companies/), [CNN](https://www.cnn.com/2019/09/06/success/david-placek-lexicon-branding/index.html)
- **Catchword, 6 steps:** Do homework (name styles) → clarify brand + creative brief → get creative (project vocabulary, then "blue sky") → choose candidates (shortlist ~**10%** of the pool, revisit a day or two later) → screen trademark, domain, social handles → linguistic/cultural and customer research. "The more you like a name, the less likely it is to be available" (familiarity bias). Naming research is "a data point, not a decision point": audiences gravitate to literal names (Coffee Connection over Starbucks). Use an unrelated **code name** during projects to avoid attachment. [Catchword](https://catchwordbranding.com/catchthis/create-the-perfect-brand-name/)
- **Igor:** Four name categories: **functional/descriptive, invented, experiential, evocative**. Descriptive company names blend in ("brand fade out") because they draw from a small keyword pool. Invented names split into Greek/Latin-root names (easy TM/domain, but "cold, sanitized," need big budgets) and poetic sound-based names (Snapple, Google: memorable, fun to say). Experiential names (Navigator, Safari) are intuitive but overused and harder to trademark. Evocative names (Apple, Virgin, Yahoo) evoke positioning, are rare, and differentiate. Igor prescreens in the USPTO database before investing in names. [Igor Naming Guide (PDF)](https://efektyvusdizainas.lt/uploads/igor-naming-guide.pdf)
- **A Hundred Monkeys:** "Good names make you feel something"; naming is a process where trademark screening, URL acquisition, and cultural checks happen "in the proper order"; ~20% of the job is generating names, ~80% is helping a group make a subjective decision together. [A Hundred Monkeys](https://www.ahundredmonkeys.com/naming/)

### 2.2 Naming taxonomy (working table)
| Type | Definition | TM strength | Speed to comprehension | Best for us when… |
|---|---|---|---|---|
| Descriptive / functional | Says what it does (e.g., "Discount Tire") | Weak; hard to register | Instant | Local service descriptor as *tagline*, rarely the brand |
| Suggestive | Hints at benefit (Netflix) | Moderate | Fast | Most vertical SaaS; most popular style (Catchword) |
| Experiential | Maps to the user's experience (Navigator) | Weaker; overused | Fast | Early entrant in a category |
| Evocative | Evokes positioning/feeling (Apple, Virgin) | Better than average | Needs context | Ventures aiming for a premium/exit story |
| Abstract / invented / "empty vessel" | Coined or arbitrary (Rolex, Kodak) | Strongest | Slow; needs marketing | When TM space is crowded and budget exists |
| Compound | Two real words (Windsurf, BlackBerry) | Moderate | Fast | Sweet spot: meaningful + ownable |
| Acronyms / initialisms | IBM, HBO | Varies; Catchword advises against | Poor for unknowns | Avoid |

### 2.3 Phonetic, spelling & memorability rules **[House standard, derived from the sources above]**
1. Sayable on a cold call after one hearing; spellable after one hearing (the "radio test").
2. Prefer 1–3 syllables; ≤ ~10 characters where possible.
3. Avoid ambiguous letters/sounds in speech (C/K, S/C, PH/F) unless the spelling is obvious.
4. Prefer consonant-vowel rhythm and easy mouth-feel (Lexicon notes CVCV patterns are easy to recall).
5. One or two ideas max; the tagline carries the rest (Catchword: names "can coherently express two or three main ideas").
6. Must not box in future expansion (Catchword: don't limit a company name to the first product).
7. Check negative meanings in English slang and, if relevant, Spanish (large share of US buyers).

### 2.4 Domain & TLD strategy
- GrowthBadger (n=1,500): .com most trusted (3.5/5) and most memorable (44% exact recall); .co second (3.4; 33%); .biz lowest trust (2.9). [GrowthBadger](https://growthbadger.com/wp-content/uploads/GrowthBadger-domain-extensions-experiment-TLD-study.pdf)
- **Local B2B cash engine:** insist on .com (or the exact business name .com); traditional SMB buyers are the most .com-conditioned audience **[House standard]**.
- **Ventures:** exact .com preferred; if taken, Catchword's rule applies: "better to modify a memorable name than to settle for a mediocre one just because the domain is available." Use an intuitive modifier (e.g., \`get___.com\`, \`___hq.com\`, \`___app.com\`, \`try___.com\`) and keep the same modifier across social handles.
- Buying aftermarket domains: use escrow (e.g., Escrow.com); **any purchase requires Wade's approval**.

### 2.5 Trademark screening (knockout, not legal advice)
1. Search the **USPTO Trademark Search** system ([tmsearch](https://www.uspto.gov/trademarks/search)); TESS was retired in Nov 2023 ([USPTO](https://www.uspto.gov/blog/what-to-expect-from-our)).
2. Search exact, phonetic equivalents, spelling variants, plurals, and translations; then search the dominant word alone.
3. Check relevant classes: **Class 9** (downloadable software), **Class 42** (SaaS / software design / website design), **Class 35** (business, advertising, marketing services). USPTO also provides "coordinated classes" guidance for related goods/services. [USPTO Nice](https://www.uspto.gov/trademarks/trademark-updates-and-announcements/nice-agreement-current-edition-version-general-remarks)
4. **Likelihood of confusion:** marks need not be identical; similarity in **sound, appearance, meaning, or commercial impression** plus **related goods/services** is enough. Related = identical, similar, competitive, used together, same purchasers, or same channels of trade. It is "the most common reason for refusing registration." (Dove soap vs. Dove ice cream shows identical marks can coexist for unrelated goods.) [USPTO](https://www.uspto.gov/trademarks/search/likelihood-confusion)
5. Common-law check: Google/web search, app stores, LinkedIn, state business registries, social handles for unregistered users in the same space.
6. Vertical check: search within the buyer's world (e.g., hardware retail software, CRE data tools) for near-identical names.
7. Final clearance before filing or major spend: **IP attorney review** (Catchword and Igor both route final names to attorneys).

### 2.6 Fast kill criteria (kill in < 2 minutes per name)
- ✗ USPTO hit that is identical/near-identical in sound or meaning in classes 9/35/42 or the buyer's vertical.
- ✗ Active company/product with the same name serving the same buyers (common-law conflict).
- ✗ Fails radio test (can't spell after hearing) or has 2+ plausible spellings.
- ✗ Negative or confusing meaning; unintended acronym.
- ✗ Purely descriptive of the service (weak TM, blends in).
- ✗ Can't get a .com or a clean modifier .com at an approved budget.
- ✗ Indistinguishable from category naming conventions (swap test with competitors' names).
- ✗ Too narrow for the 3-year roadmap or exit story.

---

## 3. Logo, Color & Typography Standards

### 3.1 Logo system architecture **[House standard unless cited]**
| Asset | Requirement |
|---|---|
| Primary lockup | Wordmark + symbol (or wordmark alone); the default everywhere |
| Horizontal lockup | For nav bars, email signatures, headers |
| Stacked lockup | For square/centered placements (social avatars with text, deck covers) |
| Icon / symbol | Must read at **16px and 32px**; test in a real browser tab; simplify detail, thicken strokes for small sizes |
| Favicon set | favicon.ico (16/32/48), 16 & 32 PNG, apple-touch-icon 180, Android 192/512 + webmanifest ([favicon.io](https://favicon.io/tutorials/favicon-sizes/)) |
| Monochrome | Single-color black and white versions |
| Reversed | For dark backgrounds; check the symbol holds on the brand's darkest surface |
| Clear space | Define as a unit from the mark itself (e.g., cap-height "x"); minimum ≈ the height of a key letterform on all sides |
| Minimum size | Specify separate minimums for full lockup (digital px and print mm) and icon; below the lockup minimum, switch to the icon |
| Construction | **SVG-first**, outlined paths (no live text), aligned to pixel grid at 16/32; export PNG @1x/2x |
| Optical balance | Optically center (not just mathematically), adjust overshoots on curves, equalize visual weight of symbol vs. wordmark |
| Misuse sheet | No stretching, recoloring outside palette, shadows, rotation, or busy photo backgrounds without approved treatment |

### 3.2 Color system
**Token architecture (semantic, role-based):**
\`\`\`
Primitives:  --gray-1 … --gray-12, --accent-1 … --accent-12   (OKLCH values)
Semantic:    --surface-base, --surface-raised, --surface-sunken, --surface-inverse
             --ink-primary, --ink-secondary, --ink-muted, --ink-inverse, --ink-on-accent
             --border-subtle, --border-default, --border-strong, --focus-ring
             --accent, --accent-hover, --accent-active, --accent-subtle
             --status-success, --status-warning, --status-danger, --status-info
\`\`\`
- Use the **DTCG JSON format** for portability across Figma/Style Dictionary/code. [DTCG](https://www.designtokens.org/)
- Follow Geist's step logic: backgrounds → component states → borders → high-contrast fills → text. [Geist](https://vercel.com/geist/colors)
- Build ramps in **OKLCH**: hold hue roughly constant, step L evenly for perceptually even scales; OKLCH L is *perceived* lightness, unlike HSL L. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch) Linear uses LCH for the same reason and shares one generation method across light and dark. [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)
- **Contrast gates:** body text ≥4.5:1; large text ≥3:1; UI borders/icons/focus rings ≥3:1 where needed to identify the control or state. Logotypes exempt, but keep them legible. [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- **Never use color alone** to convey status (pair with icon/label; WCAG 1.4.1 principle).
- **Light/dark parity:** every semantic token has a light and dark value; check contrast in both; don't invert naively. Many brands ship one mode only: decide per audience **[House standard]**.
- **Accent discipline:** one primary accent used for primary CTAs and key highlights; status colors reserved for status.
- **Avoiding clichés:** Ramp explicitly noted "sparkles and gradients to signify intelligence" would subside as AI became commonplace. Default AI look = purple/blue gradients, sparkle icons, glowing node illustrations. Differentiate via category-rooted cues (materials, tools, maps, ledgers) and one ownable hue.
- **Color and meaning:** hue associations are contextual; Labrecque & Milne's "Exciting red and competent blue" links color to brand personality perceptions. Choose color to support the intended personality and to stand apart from competitors' palettes, then verify with the competitive visual audit. [Labrecque & Milne](https://www.semanticscholar.org/paper/Exciting-red-and-competent-blue:-the-importance-of-Labrecque-Milne/a9768691b621c9d833ea7416ee85698e3f63767f)

**Audience starting hypotheses [House standard, to validate]:**
- Happel Digital (local SMBs): warm, trustworthy, local; high-contrast, plain, phone-friendly; avoid "agency neon."
- Deadstock (hardware store owners): practical, tool-bench credibility; durable, industrial neutrals + one safety/utility accent; numbers front and center.
- EstateScout (CRE brokers/analysts): analytical, map/parcel credibility; restrained palette with clear data-status colors (e.g., pursue / watch / pass) that pass contrast and aren't color-only.

### 3.3 Typography
- **Scale:** use a modular scale (e.g., 1.2 minor third for dense UI, 1.25 major third for marketing) or named styles like Geist (Heading 72…14, Copy, Label, Button), each bundling size, line-height, letter-spacing, weight. [Geist type](https://vercel.com/geist/typography) **[House standard ratios]**
- **Pairing:** max 2 families (1 is fine): one for display/UI, optionally a mono for data ("showing its work," as Ramp uses Plex Mono). Pair by contrast (serif + sans, or sans + mono), not near-duplicates.
- **Readability:** body ≥16px on web; line-height ~1.5 for body; measure **50–75 characters** (≤80). [Baymard](https://baymard.com/research-articles/line-length-readability)
- **Hierarchy:** distinct steps by size + weight + color (ink-primary vs secondary); avoid relying on weight alone.
- **Data/financial UIs:** \`font-variant-numeric: tabular-nums\` for tables, prices, KPIs so digits align. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric)
- **Performance:** WOFF2 only; subset; limit weights (variable font if multiple weights are used); inline \`@font-face\`; preconnect third-party origins; meet CWV (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1). [web.dev](https://web.dev/articles/font-best-practices), [web.dev vitals](https://web.dev/articles/vitals)
- **Licensing:** confirm the font license allows web embedding, apps, and logo use; prefer OFL fonts for speed unless a distinctive licensed face is approved.

---

## 4. Positioning & High-Converting Collateral

### 4.1 Positioning (April Dunford, *Obviously Awesome*)
"Positioning defines how your product is a leader at delivering something that a well-defined set of customers cares a lot about." It is a strategic choice; messaging is written from it. Work the five components **in order**:
1. **Competitive alternatives:** what would customers do if we didn't exist? (Often spreadsheets, gut feel, doing nothing.)
2. **Unique attributes:** what do we have that those alternatives don't? (Only things true today.)
3. **Value:** so what? What can customers do because of those attributes?
4. **Best-fit customers:** who cares *a lot* about that value?
5. **Market category:** which context makes the value obvious? Avoid inventing a category early.
Write the positioning statement last, not first. [Growth Method summary](https://growthmethod.com/april-dunford-positioning/)

Cross-check with Moore's template: *"For [target] who [problem], [product] is a [category] that [benefit]. Unlike [alternative], we [difference]."* If the team can't agree on the brackets, fix positioning before copy. [Olivine](https://www.olivinemarketing.com/articles/b2b-saas-homepage-messaging)

**Draft positioning inputs for our ventures (to validate with Sales call notes; not claims):**
- Deadstock: alternatives = owner's gut, spreadsheets/POS reports, doing nothing. Value = know what won't sell and what to reorder, weekly.
- EstateScout: alternatives = manual county record lookups, generic lead lists, broker networks. Value = ranked list of parcels with public evidence an owner may sell.
- Happel Digital: alternatives = DIY builders, freelancer, no website. Value = a professional site built fast, maintained monthly, that brings calls.

### 4.2 Above-the-fold architecture
- Each hero element has one job: **headline** (what changes for the buyer), **subhead** (what it is, who it's for, how), **proof** (one reason to believe), **primary CTA** (one next step whose label says what happens after the click). [Olivine](https://www.olivinemarketing.com/articles/b2b-saas-homepage-messaging)
- Headline ~6–12 words; category must appear above the fold (headline or subhead). Lead with outcome if buyers know the category; lead with the problem if they don't.
- **Swap test:** put a competitor's logo above your headline; if it still works, it's not positioned.
- **Product visual:** show the moment the headline promises (the finished report/brief), not a cluttered full dashboard or abstract glowing nodes.
- Proof logos only if the ICP recognizes them as peers; place one row under the CTA.
- Five-second test: show the hero for 5 seconds; can the viewer say what it is, who it's for, and what to do next?

### 4.3 Conversion benchmarks (use as baselines, not promises)
- Median landing page conversion: **6.6%** across industries (41,000 pages, 464M visits, Q4 2024); ≥10% "good" in general, varies by offer. [Unbounce](https://unbounce.com/average-conversion-rates-landing-pages/)
- Commercial & professional services: median **6.1%**; mobile >4× desktop traffic but ~40% lower conversion → **mobile-first**. Email traffic converts ~13.9%; paid search beats paid social in this industry. [Unbounce](https://unbounce.com/conversion-benchmark-report/professional-services-conversion-rate/)
- Implication for outbound-led sales: pages linked from personalized email/outreach are the highest-intent entry; make the landing experience match the outreach message exactly.

### 4.4 Speed-to-trust by buyer type **[House standard, grounded in the above]**
| | Local SMB (Happel Digital prospects) | Vertical SaaS buyers (hardware stores, CRE brokers) |
|---|---|---|
| Primary fear | Wasting money; tech jargon; being locked in | Tool doesn't fit their workflow/data; vendor disappears |
| Trust builders | Real local examples/demo sites, clear price or price range, phone number, owner name/face, reviews (only real ones), fast turnaround | Screenshot/GIF of the real output on *their* kind of data, sample report, clear data sources, security/privacy note, pilot offer |
| CTA | "See your free demo" / "Get a quote" + tap-to-call | "See a sample brief/report" / "Book a 15-min walkthrough" |
| Tone | Plain, neighborly, concrete | Peer-level, numbers-first, no hype |
| Device | Mobile-first | Desktop + mobile |

### 4.5 Demo-first visual storytelling
- Lead with the artifact the buyer receives (Deadstock weekly brief, EstateScout Deal Report, Happel Digital demo site) rendered in brand.
- Use real data where permitted; label simulated/sample data clearly as sample. Never present simulated results as customer results.
- Short looping GIF/video (≤15s) of the core flow; static fallback image.

### 4.6 Collateral system
| Asset | Spec | Owner of content |
|---|---|---|
| Landing page | Hero formula §4.2, proof, how it works (3 steps), sample output, FAQ/objections, single CTA repeated | Marketing + Sales |
| One-pager (PDF) | Problem → output sample → 3 benefits → how it works → offer → contact; US Letter; readable when printed B&W | Marketing |
| Pitch/demo deck | 8–12 slides: problem, current alternatives, output, how it works, proof, offer, next step | Marketing + Wade |
| Outbound email visuals | Plain-text-first; optional 1 lightweight image (sample output) <200KB; never image-only emails | Sales drafts, Wade approves |
| Interactive demo | Branded chrome, real flows, sample-data labels, shareable link | Builder + Marketing |
| Social/OG images | 1200×630 OG; consistent lockup and accent | Marketing |

### 4.7 Repeatable brand-kit handoff (to Builder and Sales & Outreach)
\`\`\`
/brand/<venture>/
  README.md              # positioning one-pager, voice, do/don't
  logo/                  # svg: primary, horizontal, stacked, icon, mono-black, mono-white, reversed
  favicon/               # ico, 16, 32, apple-touch 180, 192, 512, webmanifest
  tokens/                # tokens.json (DTCG), tokens.css (light + dark)
  type/                  # font files (WOFF2), license, type scale
  templates/             # one-pager, deck, email signature, OG image, social
  qa/                    # completed checklists from §5
\`\`\`
Handoff message states: chosen name + screening status, positioning statement, token file location, and open risks.

---

## 5. Failure Modes & Operational QA

### 5.1 Failure modes
| Failure | Symptom | Fix |
|---|---|---|
| Generic "AI" look | Purple/blue gradients, sparkles, glowing nodes, Inter-on-white sameness | Category-rooted visual cues, one ownable hue, real product output as hero (Ramp: move past "sparkles and gradients") |
| Over-clever headline | Visitor can't say what it is | Clarity over cleverness; category above the fold; 5-second test |
| Swap-test failure | Headline fits competitors | Revisit positioning; commit to a difference |
| Unscalable logo | Illegible favicon, breaks in mono | Icon designed at 16/32 first; mono/reversed variants |
| Trademark collision | USPTO/common-law conflict in 9/35/42 or vertical | Knockout screen before design; attorney clearance |
| Mismatched buyer sophistication | Startup-y jargon for hardware store owners; bland template for tech buyers | Audience hypotheses §3.2; test with real prospects |
| Sunk-cost attachment | Keeping a non-converting name because it's "ours" | Clean-slate rule; use code names; judge by conversion |
| Inconsistent story | Sales, site, deck describe three products | One positioning one-pager is the source for all copy |
| Fabricated proof | Fake logos, testimonials, metrics | Prohibited; use clearly labeled samples/demos |
| Slow pages | Heavy fonts/images | WOFF2 subset, compressed images, CWV targets |

### 5.2 Checklist (a): Naming Sprint
- [ ] Naming brief: what we're naming, audience, competitors' name styles, what the name must communicate, expansion plans, domain need (Catchword brief questions)
- [ ] Role of the name defined (Lexicon: "specific role for the name")
- [ ] Generate broad pool across taxonomy (descriptive → coined), including compounds and metaphors
- [ ] Shortlist ~10% of pool; revisit after a day
- [ ] Radio test + spelling test on each finalist
- [ ] USPTO Trademark Search: exact, phonetic, variants; classes 9, 35, 42 + buyer vertical
- [ ] Common-law web/app/social search
- [ ] Domain: .com or clean modifier .com; record availability/price (purchase needs Wade's approval)
- [ ] Social handle consistency
- [ ] Negative-meaning / slang check
- [ ] Swap test vs. competitor names
- [ ] Present 3–5 finalists with rationale, screening notes, domain status to Wade
- [ ] Flag finalists for IP attorney clearance before filing

### 5.3 Checklist (b): Visual Identity & Design Tokens
- [ ] 2–3 directions explored; chosen direction tied to positioning
- [ ] Logo suite: primary, horizontal, stacked, icon, mono black/white, reversed
- [ ] Icon legible at 16px and 32px in a real browser tab
- [ ] Clear space and minimum sizes documented; misuse sheet included
- [ ] SVG masters outlined; favicon set complete
- [ ] Semantic tokens defined (surface, ink, border, accent, status) with light/dark values
- [ ] Ramps built in OKLCH/LCH with even perceived steps
- [ ] Contrast: body ≥4.5:1, large ≥3:1, UI/focus ≥3:1, in every mode
- [ ] Status never conveyed by color alone
- [ ] One primary accent; no default purple-gradient AI aesthetic unless justified
- [ ] Competitive visual audit: palette/type distinct from top competitors
- [ ] ≤2 font families; licenses cleared; WOFF2 subset
- [ ] Type scale with size/line-height/weight per style; body ≥16px; measure 50–75ch
- [ ] Tabular numerals in data/financial views
- [ ] Targets ≥24×24 CSS px (44×44 primary mobile CTAs)
- [ ] CWV targets met on landing pages
- [ ] Brand-kit folder (§4.7) complete and handed to Builder

### 5.4 Checklist (c): High-Converting Landing Page & Collateral
- [ ] Positioning one-pager approved; site, deck, one-pager, outreach all use it
- [ ] Headline 6–12 words, buyer outcome, passes swap test
- [ ] Subhead names category, audience, and how it works
- [ ] One primary CTA; label says what happens next; repeated at logical points
- [ ] Hero visual shows the real output/result the headline promises
- [ ] Proof is real (or clearly labeled sample/demo); no invented logos/testimonials/metrics
- [ ] Objection handling / FAQ present
- [ ] 5-second test passed with ≥3 people (ideally ICP)
- [ ] Mobile-first layout checked on a phone; tap-to-call for local SMB pages
- [ ] Message match with the outreach email/ad that links to it
- [ ] Contrast, target size, alt text pass
- [ ] Page speed meets CWV
- [ ] One-pager prints legibly in B&W
- [ ] Any external send/publish approved by Wade

### Pre-Build Layout Contract

Required in every CloudAgent handoff before a UI build or redesign starts. The pre-publish gate `/workspace/operations/scripts/qa_layout_gate.mjs` enforces these mechanically at `1440px` and `390px` and must exit `0` before publish.

- **Grid columns:** State the exact column count for every grid at `1440px` (for example, 4-column KPI row, 2-column charts) and at `390px` (for example, 2x2 compact KPI grid). Never ship a 1-column stack of 4 or more metric cards taller than `550px` on mobile.
- **Controls:** `white-space: nowrap` on every button, tab, and pill so labels never wrap onto 2 lines.
- **Touch targets:** Every mobile button, nav link, tab, and form control is at least `44px` tall at `390px`.
- **Card density:** Trailing dead void inside any non-chart card is at most `64px` (and at most 30% of card height). No fixed-height empty card shells.
- **Balanced grids:** Zero orphan cells on the last grid row, unless the last item explicitly spans the remaining columns.
- **Sticky headers:** Sticky or fixed top headers use an opaque background with alpha `>= 0.92` so scrolled content does not bleed through.
- **Header pills:** Status pills and badges in the header never truncate (`scrollWidth <= clientWidth`).
- **Headings:** One unique heading per section or card. Zero duplicate adjacent headings.
- **Routes:** List every touched route that must pass the gate, then visually inspect the rendered `1440px` and `390px` PNGs via `Read` before sign-off.

---

## 6. Portfolio Notes (as of Dec 24, 2026)
From the Halvard Holdings team handoff: four businesses: **Deadstock** (hardware-store inventory briefs, monthly subscription), **EstateScout** (ranks Kent County, MI commercial/industrial parcels for CRE firms), **Happel Digital** (websites for Grand Rapids businesses; cash engine; 42 leads, none contacted yet), **Cobalt** (research briefs). None had revenue yet. Names are working names; suggested alternatives were not adopted. Marketing priority: give Happel Digital and the ventures conversion-ready brands and demo collateral to support Sales & Outreach, with every external asset approved by Wade.

---

## 7. Sources
- Focus Lab, "Our Blueprint for Brand Success": https://www.focuslab.agency/blog/blueprint-for-brand-success
- Ramotion, Brand Creation Program: https://www.ramotion.com/brand/creation/
- Metalab, "AMA: Metalab only does product — but what about brand?": https://www.metalab.com/blog/ama-metalab-product-brand
- Collins, Scale-Up program: https://wearecollins.com/programs/scale-up/
- Wolff Olins, "The Wolff Olins way": https://wolffolins.com/news/the-wolff-olins-way-creating-transformative-brands-that-move-the-world
- Clay, About: https://clay.global/about
- BP&O, Pentagram guide: https://bpando.org/guides/pentagram/
- Linear, "How we redesigned the Linear UI (part II)": https://linear.app/now/how-we-redesigned-the-linear-ui
- Linear, "A calmer interface for a product in motion": https://linear.app/now/behind-the-latest-design-refresh
- Vercel Geist Colors: https://vercel.com/geist/colors ; Typography: https://vercel.com/geist/typography
- It's Nice That, "Ramp's brand evolution is more Blue Note than bank note" (Dec 10, 2026): https://www.itsnicethat.com/articles/ramp-rebrand-graphic-design-sponsored-content-101226
- Mercury design analysis (third-party): https://blakecrosley.com/guides/design/mercury
- Lexicon Branding / The Hustle profile of David Placek: https://www.lexiconbranding.com/the-hustle-the-wizard-behind-the-names-of-billion-dollar-companies/
- CNN, David Placek profile: https://www.cnn.com/2019/09/06/success/david-placek-lexicon-branding/index.html
- Catchword, "6 Steps to Create a Great Brand Name": https://catchwordbranding.com/catchthis/create-the-perfect-brand-name/
- Igor Naming Guide (PDF copy): https://efektyvusdizainas.lt/uploads/igor-naming-guide.pdf
- A Hundred Monkeys, Naming: https://www.ahundredmonkeys.com/naming/
- GrowthBadger, domain extensions study (PDF): https://growthbadger.com/wp-content/uploads/GrowthBadger-domain-extensions-experiment-TLD-study.pdf
- USPTO, Search our trademark database: https://www.uspto.gov/trademarks/search
- USPTO, TESS replacement blog: https://www.uspto.gov/blog/what-to-expect-from-our
- USPTO, Likelihood of confusion: https://www.uspto.gov/trademarks/search/likelihood-confusion
- USPTO, Nice Agreement class headings: https://www.uspto.gov/trademarks/trademark-updates-and-announcements/nice-agreement-current-edition-version-general-remarks
- W3C, Understanding 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C, Understanding 1.4.11 Non-text Contrast: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- W3C, Understanding 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- MDN, oklch(): https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch
- MDN, font-variant-numeric: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric
- W3C Design Tokens Community Group: https://www.designtokens.org/
- web.dev, Best practices for fonts: https://web.dev/articles/font-best-practices
- web.dev, Web Vitals: https://web.dev/articles/vitals
- Baymard, Optimal line length: https://baymard.com/research-articles/line-length-readability
- favicon.io, Favicon size guide: https://favicon.io/tutorials/favicon-sizes/
- Labrecque & Milne, "Exciting red and competent blue": https://www.semanticscholar.org/paper/Exciting-red-and-competent-blue:-the-importance-of-Labrecque-Milne/a9768691b621c9d833ea7416ee85698e3f63767f
- Growth Method, April Dunford's positioning method: https://growthmethod.com/april-dunford-positioning/
- Olivine, B2B SaaS homepage messaging above the fold: https://www.olivinemarketing.com/articles/b2b-saas-homepage-messaging
- Unbounce, average landing page conversion rate (Q4 2024): https://unbounce.com/average-conversion-rates-landing-pages/
- Unbounce, commercial & professional services benchmarks: https://unbounce.com/conversion-benchmark-report/professional-services-conversion-rate/

**Verification notes:** The widely repeated "53% of mobile visits abandoned after 3 seconds" Google stat could not be opened at its original Think with Google URL this session, so it is deliberately not used. Mercury's design traits come from a third-party analysis, not Mercury. Pentagram's internal process is not publicly documented in detail; only its partner-led structure is noted. Items marked **[House standard]** are our operating choices, not external benchmarks. Trademark guidance here is screening practice, not legal advice.
