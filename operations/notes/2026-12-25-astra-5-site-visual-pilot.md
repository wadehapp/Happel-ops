# GPT-6.3 Astra 5-Site Visual Elements Pilot

Date: Friday, Dec 25, 2026 (America/Detroit)
Run by: Executive Assistant
Model: gpt-6.3-astra via /workspace/operations/scripts/analyze_video_astra.py, with --reasoning low and --json
Budget: Wade loaded $10.00. Pilot cap $1.50.

## Result

- **Total pilot spend: $0.439112** across 5 sites (about $0.0878 per site). Well under the $1.50 cap.
- **Remaining balance: about $9.560888 of $10.00**, assuming no other OpenAI API spend before this pilot. This is computed from token usage at $8 per 1M input and $40 per 1M output tokens, not read from the OpenAI billing page.
- All 5 runs completed with status completed. Every uploaded file was auto-deleted (deleted confirmed on all 5).
- Reasoning tokens were 0 on every run at low effort.

## Summary table

| Site | URL | Clip specs | Input tokens | Output tokens | Reasoning tokens | Est. cost USD | Upload cleanup |
|---|---|---|---:|---:|---:|---:|---|
| Lush Nail Bar (nail salon) | https://lush-nail-bar.apps.grok.bot | 8.0 s, 1280x720, 4 fps, 32 frames, 0.90 MB | 5574 | 858 | 0 | $0.078912 | deleted |
| Sandy's Donuts (bakery / donut shop) | https://sandys-donuts-demo.netlify.app | 8.0 s, 1280x720, 4 fps, 32 frames, 1.22 MB | 7414 | 907 | 0 | $0.095592 | deleted |
| Taqueria San Jose (taqueria) | https://taqueria-san-jose.apps.grok.bot | 8.0 s, 1280x720, 4 fps, 32 frames, 1.27 MB | 7408 | 880 | 0 | $0.094464 | deleted |
| UniqueCutz Barbershop (barbershop) | https://uniquecutz-barbershop.apps.grok.bot | 8.0 s, 1280x720, 4 fps, 32 frames, 1.09 MB | 6700 | 930 | 0 | $0.090800 | deleted |
| Broadway Bar (bar / tavern) | https://broadway-bar.apps.grok.bot | 8.0 s, 1280x720, 4 fps, 32 frames, 0.98 MB | 5578 | 868 | 0 | $0.079344 | deleted |
| **Total** | | | | | | **$0.439112** | 5 of 5 deleted |

Remaining of $10.00: about $9.560888.

## Site selection and public check

All 5 returned HTTP 200 and none returned the title "An app made with Grok Build". Each was rendered in headless Chrome and checked by eye to confirm the real business page loads.

- Lush Nail Bar (nail salon, client-side app, renders correctly)
- Sandy's Donuts (bakery, Netlify host)
- Taqueria San Jose (taqueria)
- UniqueCutz Barbershop (barbershop)
- Broadway Bar (bar / tavern)

Excluded: Forest Nails (https://forest-nails.apps.grok.bot) still serves the Grok Build login wall title.

## How the clips were made

Headless Chrome driven by the cached Playwright package, screenshot sequence, then ffmpeg. For each site: 16 desktop frames at 1280x720 and 16 mobile frames at 390x844, 4 fps, with a short hold at the top and bottom and an ease-in-out scroll between. Mobile frames were scaled to 720 px tall and centered on a dark canvas. Desktop (0 to 4 s) and mobile (4 to 8 s) were joined in sequence into one 8.0 s H.264 MP4. All clips are 0.9 to 1.3 MB. Frames, clips, contact sheets, and raw JSON results are in /workspace/astra-pilot/.

Prompt used: visual elements only, covering hero composition and above-the-fold focal point, typography hierarchy and readability, color palette and contrast, spacing and alignment, image quality and cropping, interactive and scroll polish, top 3 concrete upgrades with CSS specifics for a $2,500 studio look, plus visible content inconsistencies. Full prompt: /workspace/astra-pilot/prompt.txt.

## Per-site critiques

### Lush Nail Bar

URL: https://lush-nail-bar.apps.grok.bot

Clip: /workspace/astra-pilot/clips/lush-nail-bar.mp4

**GPT-6.3 Astra critique (verbatim):**

1. Hero composition and above-the-fold focal point

Desktop (0.0s to 1.0s): The 46/54 split between copy and photography feels sophisticated. The emerald wall, brass pendants and marble counter establish a convincing luxury aesthetic. The oversized serif headline provides a clear focal point, but the left panel has excessive empty space above the copy. The rectangular Google rating badge feels disconnected from the rounded buttons.

Mobile (4.0s to 4.5s): The image-first composition translates well, although three simultaneous Call buttons compete for attention. The hero loses some of its editorial quality when stacked.

2. Typography hierarchy and readability

Desktop (1.0s to 2.5s): The elegant serif headings and restrained sans-serif body copy complement each other beautifully. However, the section labels, body text and underlined phone links feel comparatively small and utilitarian. The Studio introduction lacks a strong secondary visual anchor.

Mobile (5.0s to 6.0s): Headings remain readable, but the tightly grouped paragraphs and repeated phone numbers create unnecessary visual density.

3. Color palette and contrast

The forest green, warm white, muted sage and brass palette is the site's strongest asset. The imagery reinforces it consistently.

Desktop (2.0s to 2.5s): Gray-green paragraph text against the pale sage Lounge background looks slightly washed out.

Mobile (4.0s to 5.0s): The small location subtitle and hero address are among the least legible elements. Secondary button borders are also too faint.

4. Spacing, alignment and visual rhythm

Desktop (1.5s to 2.5s): Alternating image and text columns create an attractive editorial rhythm, with consistent outer margins.

Desktop (3.0s): The Visit section feels unfinished. Its short left column leaves a large empty area opposite a relatively heavy contact card.

Mobile (6.5s to 7.5s): The contact card's vertically stacked, unequal-width buttons look awkward compared with the horizontally aligned hero buttons.

5. Image quality and cropping

Desktop (0.0s to 2.5s): Photography appears sharp, cohesive and professionally art-directed. The manicure close-up is particularly effective. The interiors feel almost rendering-perfect, slightly reducing authenticity.

Mobile (4.0s and 6.0s): Wide crops preserve the principal subjects well. No obvious distortion or broken images.

6. Interactive and scroll polish

Both views scroll smoothly without obvious layout jumps or image-loading flashes. The sticky header remains stable. No distinctive scroll reveals are apparent, and hover states cannot be assessed.

Mobile (7.5s): The persistent bottom action bar duplicates the footer buttons immediately above it, creating a cluttered ending.

7. Top three high-impact upgrades

1. Refine typography: Set desktop H1 to 72px/1.05, mobile H1 to 44px/1.1, body to 17px/1.65 and body color to #40534B. Use 12px uppercase labels with 0.14em tracking.

2. Simplify mobile actions: Hide the bottom bar until the hero buttons leave the viewport, then hide it again when the footer enters. Use two equal-width columns, 12px gap, 48px button height and a 200ms transform transition.

3. Redesign Visit: Use a 1fr 1fr grid with 64px gap, an embedded location map on the left and contact details on the right. Apply 32px card padding and 12px corner radii.

8. Factual and content inconsistencies

The 4.8 rating, 86 reviews, phone number and address appear consistent throughout. No visible placeholders or broken assets. The main issue is excessive repetition of identical contact and review information.

**Verification by Executive Assistant:** Spot check of the mobile hero frame (about 4.3 s) confirms three Call buttons on screen at once: header, hero, and the sticky bottom bar. The bottom bar stays visible through the whole mobile scroll, including next to the footer buttons.

### Sandy's Donuts

URL: https://sandys-donuts-demo.netlify.app

Clip: /workspace/astra-pilot/clips/sandys-donuts.mp4

**GPT-6.3 Astra critique (verbatim):**

1. Hero composition and above-the-fold focal point

Desktop (0:00 to 0:50): The full-bleed donut photography, cream italic headline and vintage logo establish a distinctive neighborhood bakery identity. “Forty years of morning.” is an excellent focal point. However, the navigation, logo, oversized headline, supporting copy and two buttons compete for vertical space. The primary CTA feels disproportionately small.

Mobile (4:00 to 4:50): The centered composition translates well, but the logo nearly touches the headline. The stacked buttons feel undersized against the expansive photographic background. No mobile navigation is visible.

2. Typography hierarchy and readability

Desktop (1:00 to 2:50): The editorial serif headings give the site personality. The transition from enormous hero lettering to relatively tiny review copy, menu tabs and form labels is too abrupt. “The list.” looks particularly disconnected from the sparse menu beneath it.

Mobile (5:50 to 7:50): Menu categories, secondary descriptions and footer text are noticeably small. The italic testimonial styling becomes difficult to scan at this scale.

3. Color palette and contrast

The warm cream, espresso brown and raspberry pink palette is cohesive and appropriate for the business.

- Desktop hero (0:00): White supporting text and the outlined secondary CTA lose definition against pale frosting.
- Reviews (1:00 desktop, 5:00 mobile): Edge gradients wash out substantial portions of testimonial cards.
- Visit section (2:50 desktop, 6:50 mobile): Closed-day labels and form placeholders are excessively pale.
- Footer (3:50 desktop, 7:50 mobile): Copyright and designer credit nearly disappear into the brown background.

4. Spacing, alignment and visual rhythm

Desktop (1:50): Generous section padding contrasts awkwardly with the menu containing just two product rows.

Desktop (2:00): The gallery leaves a conspicuous empty left third, making the carousel look unfinished rather than intentionally asymmetric.

Desktop (3:00): The tall preorder form creates considerable dead space beneath the contact details. Mobile stacking resolves this imbalance nicely.

5. Image quality and cropping

The hero photography is appetizing and sufficiently detailed on both devices. The gallery (2:00 desktop) has inconsistent visual weight between the active photograph and heavily faded adjacent image. The historical storefront photograph (6:00 mobile) retains distracting dark framing above and below the actual archival image.

6. Interactive and scroll polish

Scrolling appears smooth without obvious layout jumps. Desktop navigation scrolls away rather than remaining sticky. The floating return arrow is consistent but overlaps the mobile form edge around 6:50. Mobile menu tabs visibly truncate at 5:50. The moving review layout leaves partially readable cards at 5:00. Hover states cannot be assessed from this recording.

7. Top 3 high-impact visual upgrades

1) Refine the hero: Set h1 to font-size:clamp(52px,9vw,116px); line-height:1.04. Add a rgba(35,20,12,.48) image overlay, 24px logo spacing and 52px-high buttons with 14px labels.

2) Rebuild the gallery and reviews: Use a centered 1120px container, grid-template-columns:repeat(3,1fr), gap:24px. On mobile, use 86% width snap-scroll cards. Set images to aspect-ratio:4/5; object-fit:cover; object-position:50% 40%. Remove aggressive edge fades.

3) Strengthen readability: Set body copy to 16px/1.6, labels to 13px, secondary text to #685646 and footer text to #DCC9B5. Use 80px desktop and 48px mobile section padding.

8. Visible content inconsistencies

The preorder phone placeholder uses (616) 555-0100, unlike the displayed business number. The donut category shows only two products despite references to numerous varieties. The historical photograph appears branded “Dream” rather than Sandy’s. No obvious broken images are visible.

**Verification by Executive Assistant:** Confirmed from frames and page source: the story photo on mobile (about 6 s) shows a storefront sign reading "DREAM DONUTS", and the pre-order phone field placeholder is "(616) 555-0100". The faded review cards and the truncated mobile menu tab ("Se...") are also visible in frames. The footer also shows the shop's Gmail address, which the static audit had already flagged.

### Taqueria San Jose

URL: https://taqueria-san-jose.apps.grok.bot

Clip: /workspace/astra-pilot/clips/taqueria-san-jose.mp4

**GPT-6.3 Astra critique (verbatim):**

1. Hero composition and above-the-fold focal point

Desktop (0:00 to 0:01): Strong first impression. The oversized serif wordmark, dark negative space on the left, and beautifully lit tacos on the right create an intentional editorial composition. The terracotta CTA stands out immediately. The outlined review badge feels slightly too much like another button.

Mobile (0:04 to 0:05): Considerably weaker. The upper portion is dominated by blurred background and limes, while the headline competes with the taco filling below. Three simultaneous red Call buttons create unnecessary visual competition.

2. Typography hierarchy and readability

Desktop (0:01.5 to 0:02): The expressive serif headings and restrained sans-serif body copy pair beautifully. “Heat, masa, and a steady hand” has excellent editorial presence. The uppercase section labels and image disclaimers are disproportionately small.

Mobile (0:04 to 0:06): The header wordmark wraps awkwardly, isolating “Jose.” Body text remains comfortably readable, although the section headings feel less distinctive at this scale.

3. Color palette and contrast

The cream, espresso, terracotta and muted green palette feels cohesive, warm and appropriate for a neighborhood taqueria.

Mobile hero (0:04.5): The white location label and headline lose contrast against the detailed food photography. The small image captions at 0:05.5 and 0:06 are also difficult to read. The cream and dark section transitions otherwise provide excellent contrast.

4. Spacing, alignment and visual rhythm

Desktop (0:01 to 0:02.5): Consistent gutters and alternating image-text layouts establish a polished rhythm. The short decorative rules reinforce section hierarchy.

Desktop Visit section (0:02.5 to 0:03.5): Full-width horizontal dividers containing short, left-aligned details leave enormous unused space on the right. This section feels unfinished compared with the preceding editorial layouts.

Mobile footer (0:07.5): Excessive vertical separation and repeated phone buttons weaken the ending.

5. Image quality and cropping

Desktop (0:00 to 0:02): Excellent apparent sharpness, warm lighting and consistent photographic treatment. The steaming tortillas are particularly effective.

Mobile (0:04): The portrait crop sacrifices the strongest part of the hero photograph. Supporting photographs retain their compositions much better.

6. Interactive and scroll polish

Scrolling appears smooth, without obvious layout jumps, broken images or delayed rendering. The header scrolls away on both devices. The mobile bottom Call bar remains stable but repeatedly duplicates nearby CTAs, especially at 0:04 and 0:07.5. No distinctive scroll reveals are evident. Hover states cannot be assessed.

7. Top three high-impact upgrades

1. Recompose the mobile hero. Use min-height: 75svh; background-position: 72% center; padding: 32px 20px 48px. Add a bottom gradient from rgba(24,15,9,.92) to transparent at 80%. Set the headline to 48px/1.02.

2. Simplify mobile navigation. Use a 64px header, 19px single-line wordmark and 48px CTA height. Reveal the fixed bottom CTA only after the hero buttons leave the viewport. Hide it again when the Visit buttons appear.

3. Redesign Visit as a desktop editorial grid. Use max-width: 1120px; grid-template-columns: 1fr 1fr; gap: 64px; padding-block: 88px. Place the heading and CTAs left, contact details right. Collapse below 768px.

8. Visible content inconsistencies

Phone number, address and rating appear consistent. Both supporting photographs explicitly state they are illustrative, not actual restaurant photographs. The hero has no equivalent visible disclaimer. “The facts below are the ones we can confirm today” reads like internal demo copy. No broken images are visible.

**Verification by Executive Assistant:** Mobile frames confirm the sticky bottom Call bar on every screen and the repeated Call buttons. The supporting photo carries the caption "Illustrative photograph. Not a picture of this restaurant.", which is internal demo wording a prospect would see.

### UniqueCutz Barbershop

URL: https://uniquecutz-barbershop.apps.grok.bot

Clip: /workspace/astra-pilot/clips/uniquecutz-barbershop.mp4

**GPT-6.3 Astra critique (verbatim):**

1. Hero composition and above-the-fold focal point

Desktop (0:00 to 0:01): Strong first impression. The oversized cream serif headline, warm photography and left-aligned composition feel premium and appropriate for a traditional barbershop. The sunlit windows balance the darker text area beautifully. However, the outlined review badge and secondary button compete slightly with the primary red CTA.

Mobile (0:04 to 0:05): The composition loses some impact. A substantial area of brick wall sits above the headline, while three identical red Call buttons appear simultaneously. The repeated CTA overwhelms the brand.

2. Typography hierarchy and readability

Desktop (0:01.5, The Craft): The editorial serif paired with understated sans-serif body copy is sophisticated. However, the headline leaves “cut.” stranded on its own line. The same awkward break appears on mobile at 0:05.5.

Mobile (0:04, Header): The brand wraps into two small lines beside a disproportionately prominent phone button. Section labels, opening-status notes and footer fine print are particularly small.

3. Color palette and contrast

The espresso brown, warm ivory, muted gold and brick red palette is cohesive and distinctive.

Desktop (0:02 to 0:03.5): The Shop section has excellent headline contrast. The gold footer links and especially the sample-preview disclaimer are comparatively faint.

Mobile (0:04): The gold hero eyebrow disappears into the similarly colored brickwork. The outlined directions button also lacks separation from the photograph.

4. Spacing, alignment and visual rhythm

Desktop (0:01.5 to 0:02.5): Alternating image and text columns, consistent margins and generous section padding create a confident editorial rhythm.

Desktop (0:03, Visit): The shorter Contact column leaves considerable unused space beside the opening-hours table, making the section feel unfinished.

Mobile (0:05 to 0:06): Image-first stacking is consistent, but generous vertical padding and persistent navigation bars reduce the usable viewport.

5. Image quality and cropping

Desktop (0:00 to 0:02): Photography is sharp, warmly graded and visually consistent. The haircut close-up is the strongest human connection. The arranged tools photograph feels more generic and staged.

Mobile (0:04): The hero crop sacrifices much of the distinctive chair lineup and sunlit interior in favor of brickwork. The supporting haircut image retains its subject well.

6. Interactive and scroll polish

The sticky header remains stable throughout both views. Scrolling appears smooth, without obvious layout jumps, broken images or flickering reveals.

Mobile (0:06.5, Contact): The fixed bottom Call bar visibly overlaps the inline Call button during scrolling. Combined with the sticky header, this creates an awkward stack of identical controls. Hover behavior cannot be assessed from this clip.

7. Top 3 high-impact visual upgrades

1) Simplify mobile navigation.
Below 768px, remove the header phone CTA, use a 60px header with a 20px single-line wordmark, and reveal the fixed bottom CTA only after the hero button leaves the viewport. Use a 52px button height and 180ms opacity transition.

2) Art-direct the mobile hero.
Set min-height: 78svh; object-fit: cover; object-position: 65% center. Apply a bottom-heavy gradient from rgba(24,15,10,.15) to rgba(24,15,10,.85). Set the headline to 52px with line-height: .98 and 24px horizontal padding.

3) Refine editorial typography and contrast.
Use text-wrap: balance on section headings, 46px desktop and 34px mobile, with line-height: 1.08. Set body copy to 17px/1.6, supporting text to at least 14px, and dark-background secondary text to #D8BE92.

8. Visible content inconsistencies

The footer explicitly says “Stage 1 sample preview. Photography is illustrative.” This is visible demo copy that should be removed before launch. The address, phone number, 4.7 rating and 398 reviews appear consistent throughout. No broken images are visible.

**Verification by Executive Assistant:** Mobile frames confirm three Call buttons at once on the hero and the footer line "Stage 1 sample preview. Photography is illustrative." One miss: in the mobile scroll (frame at about 5 s) the sticky header covers the first line of the hero headline, so only "Barbershop" is readable. Astra did not call out that overlap.

### Broadway Bar

URL: https://broadway-bar.apps.grok.bot

Clip: /workspace/astra-pilot/clips/broadway-bar.mp4

**GPT-6.3 Astra critique (verbatim):**

1. Hero composition and above-the-fold focal point

Desktop (0:00 to 0:01): The oversized BROADWAY BAR wordmark, atmospheric tavern photography and pint create a convincing neighborhood bar identity. The lower-left composition is strong, but excessive dark space above the headline makes the hero feel bottom-heavy. The pint almost touches the headline.

Mobile (0:04 to 0:04.5): The headline fits beautifully on one line, but the photograph loses its focal point. The pint is mostly cropped off the right edge. Three visible Call buttons compete for attention.

2. Typography hierarchy and readability

Desktop (0:01.5 to 0:02.5): The condensed display font suits the business exceptionally well. Serif descriptions add character, although switching between condensed, serif and sans-serif typography feels slightly busy.

The hero review count wraps awkwardly, leaving “REVIEWS)” isolated. Menu categories are distinguishable but visually close to individual dishes.

Mobile (0:05.5 to 0:07): Body copy remains readable, but small uppercase section labels and tightly packed menu rows feel utilitarian.

3. Color palette and contrast

The espresso black, warm ivory and burnt amber palette is cohesive and appropriate.

Desktop (0:00) and mobile (0:04): The amber hero eyebrow is difficult to distinguish against the brown photography. The dark overlay also suppresses attractive details in the glassware and beer.

Desktop (0:03.5): The footer Call button switches to black lettering on brighter amber, inconsistent with the white lettering elsewhere.

4. Spacing, alignment and visual rhythm

Desktop (0:01 to 0:01.5): The menu photograph sits noticeably below the section introduction, creating an awkward empty upper-left area.

Desktop (0:02.5 to 0:03): Reviews occupy a wide container but use relatively little horizontal space. Excessive whitespace before Contact slows the visual rhythm.

Mobile (0:06.5): The Reviews-to-Contact transition has similarly generous empty space.

5. Image quality and cropping

Desktop (0:01.5): The burger photograph is sharp, appetizing and well composed. The booth photograph at 0:02 reinforces the warm atmosphere, although shadow detail is heavily compressed visually.

Mobile (0:05): The burger crop translates well. The hero crop is the main photographic weakness.

6. Interactive and scroll polish

The sticky header remains stable on both devices, and the preview banner scrolls away cleanly. No obvious layout jumps, broken transitions or image-loading flashes are visible.

Mobile (0:05 to 0:07.5): The persistent bottom action bar obscures passing content and duplicates footer actions. No distinctive scroll reveals are apparent. Hover states cannot be assessed from this recording.

7. Top 3 high-impact visual upgrades

1. Refine hero art direction. Use object-position: 68% 55% on mobile, a directional black overlay fading from 75% to 25% on desktop, and #E5A34E for eyebrow text. Raise desktop content by 48px.

2. Rebuild section rhythm. Use max-width: 1120px, grid-template-columns: 1fr 1.15fr, gap: 64px and align-items: start for Menu. Set section padding to 80px desktop and 48px mobile. Arrange desktop reviews in three equal columns.

3. Simplify mobile actions. Remove the header Call button, retain the sticky bottom bar with 48px buttons, 12px gaps and 16px gutters. Add padding-bottom: 88px to the page to protect footer visibility.

8. Factual and content inconsistencies

The custom preview banner exposes the demo status. Review attributions are generic rather than personalized. No obvious mismatched phone numbers, addresses, ratings, opening hours or broken images are visible.

**Verification by Executive Assistant:** Mobile frames confirm the preview banner "Custom preview built for Broadway Bar by Happel Digital" and the sticky bottom Call / Directions bar. One miss: in the mobile scroll (frame at about 5 s) the sticky header cuts through the hero address and reviews line ("WEST SIDE ... 4.5 star (592 REVIEWS)"). Astra said the sticky header stays stable and did not flag the overlap.

## Cross-site visual patterns

1. **Mobile CTA pile-up (4 of 5 sites: Lush, Taqueria San Jose, UniqueCutz, Broadway).** On mobile the header Call button, the hero Call button, and the sticky bottom bar all show at once, so three identical actions compete on the first screen. Astra's fix on each: drop the header Call on mobile and reveal the bottom bar only after the hero buttons scroll away (and hide it again at the footer).
2. **Mobile hero crops lose the subject (Taqueria San Jose, UniqueCutz, Broadway).** Portrait crops favor background (limes, brick wall) or cut off the focal object (Broadway's pint glass). Astra gave specific object-position or background-position values and bottom gradients for each.
3. **Unbalanced Visit / Contact sections on desktop (Lush, Taqueria San Jose, UniqueCutz, Broadway).** Short columns leave large empty areas. Astra consistently proposed a two-column grid (about 1120 px max width, 64 px gap).
4. **Low-contrast small text.** Eyebrow labels over photos (Broadway amber, UniqueCutz gold on brick), washed-out body text (Lush sage section), and faint footer text (Sandy's, UniqueCutz).
5. **Demo and internal wording visible to prospects.** Broadway preview banner, UniqueCutz "Stage 1 sample preview" footer, Taqueria San Jose "Illustrative photograph" caption, Sandy's "(616) 555-0100" placeholder.
6. **Wrong-business photo on Sandy's.** The story image shows a "DREAM DONUTS" storefront. This is the most serious single finding in the pilot.

## What Astra caught that static checks missed

The static audit_demo_qa.py report marks Lush Nail Bar, Taqueria San Jose, UniqueCutz, and Broadway as PASS, and fails Sandy's only for the legacy Netlify host, unverified prices, a leaked Gmail address, and missing QA PNGs. It does not judge composition, contrast, cropping, or CTA duplication. Astra added:
- The "DREAM DONUTS" photo on Sandy's story section.
- The "(616) 555-0100" placeholder in Sandy's pre-order form.
- Mobile triple Call button stacking on four sites.
- Mobile hero crop problems and low-contrast eyebrow text.
- Demo disclaimer wording visible on the page.

## Honest assessment: is Astra materially sharper than our included models?

Partly. Astra's feedback is specific and usable: it names sections, gives timestamps, separates desktop from mobile, and proposes concrete CSS values. That is good art-direction input for Builder.

Limits seen in this pilot:
- **It missed sticky header overlap on mobile scroll** on UniqueCutz (header covers the first line of the hero headline) and Broadway (header cuts through the address and reviews line). Both are visible in the captured frames.
- **Some of its findings are visible in ordinary screenshots**, for example the triple Call buttons, the Dream Donuts sign, and the placeholder phone. A screenshot review by an included model could likely catch those at $0 marginal cost. This pilot did not run that side-by-side comparison, so the claim that Astra is sharper than the included models is not proven.
- **Timestamp formatting was inconsistent** on Sandy's ("0:00 to 0:50" appears to mean 0.0 to 0.5 s).
- The clips were 4 fps screenshot sequences, so fine motion (hover states, animation timing) could not be judged, and Astra said so.

Recommendation: use Astra selectively for motion-heavy or interactive checks, and first compare it against a $0 screenshot review on the same 5 sites before making it a standard visual QA step. At about $0.09 per site, cost is not the blocker; the question is added value over screenshots.

## Files

- Report: /workspace/operations/notes/2026-12-25-astra-5-site-visual-pilot.md
- Clips: /workspace/astra-pilot/clips/
- Raw Astra JSON: /workspace/astra-pilot/results/
- Contact sheets: /workspace/astra-pilot/sheets/
