# Demo Design Standard

Status: approved reference. On January 1, 2027, Wade Happel called [Abuela's Taqueria](https://abuelas-taqueria.apps.grok.bot) sellable work, especially praised the picture at the top, and said to do more of that in the future.

Scope: Happel Digital local-business demo websites and client websites. Captured from the live site on January 1, 2027 at 1440x900 and 390x844. Copy the approach for each business, not Abuela's red colors and Mexican food imagery. The business supplies the personality; the website supplies hierarchy, clarity, credibility, and a clear way to call or visit.

Reference files are in /workspace/operations/design-standard/abuelas/: full-page and first-screen screenshots, abuelas-scroll.mp4, the live index.html and site.css, browser measurements in computed.json, and the GPT-6.3 Astra analysis in astra.json.

## 1. Why Abuela's works

The owner recognizes their own business immediately. The top image is the restaurant's wide cover banner, showing three plates of food on a bright red wooden table, with a hand dipping a taco into sauce. It shows variety, makes the food look appealing, and includes the restaurant's own dish list and address. Nothing on the website covers it. The business name sits underneath on calm cream, in a large serif that mixes italic and upright letters. One red button offers a phone call. Everything beneath it is short, factual, and easy to scan.

### How Abuela's was built

- The Builder brief is /workspace/operations/orchestration/dallas-demos/14_abuelas-taqueria.txt. It supplied verified facts: name, category, address, phone, Google rating and review count, and Google Maps link. The only additional public source allowed was the business's own Facebook page, https://www.facebook.com/100090234818358/.
- The brief required downloading and self-hosting real public images clearly belonging to this business, and forbade copying or hotlinking Google Maps or Google Places photos. Google data is used only for the text rating and directions link.
- The live image is /photos/cover.jpg, 2000x800 (2.5:1). Its alt text calls it the cover photo from Abuela's Taqueria, and the intro refers to it as the shop cover. This is consistent with the business's public Facebook cover, since Facebook was the only extra source in the brief. No saved file records the individual download URL. The logo and six gallery images are also self-hosted under /photos/.
- Any detail not in the verified facts or clearly visible on that public page had to be left out.
- The page is a server-rendered Next.js single page. It has a 1200x630 link preview image, link preview metadata, and the demo view beacon.

### GPT-6.3 Astra findings

Astra analyzed a 22-second scroll-through of the desktop and mobile pages. Its color estimates came from video frames, so section 3 uses the actual CSS values instead.

- **Hero image choice and crop:** The banner does more than a single dish photo. Three plates communicate variety, the centered plate and the dipping hand create a focal point and a sense of action, white plates separate the food from the red wood, and green garnishes contrast with the reds and oranges. The business's own lettering and address make it unmistakably this restaurant. The full-width banner is shown without a frame, rounded corners, dark overlay, or website text on top. Putting the name and actions on cream below the image preserves both the picture and readability.
- **Typography pairing:** An expressive serif gives the name and headings warmth, and a clean sans serif keeps navigation, captions, and buttons clear. In the heading, italic "Abuela's" plus upright "Taqueria" reads like a custom wordmark, and the header repeats that split. The website's typography stays quiet enough that it does not compete with the loud lettering inside the restaurant's artwork.
- **Color palette:** The interface takes its colors from the restaurant's own imagery. Cream and dark brown replace stark white and black. Red marks the main action and the closing contact section. Yellow is used sparingly. Neutral colors dominate the interface, while saturated colors dominate the photos.
- **Layout rhythm:** Astra summarized the sequence as quiet header, bold photograph, quiet information, soft introduction, bold gallery, and a strong brand-colored conclusion. Background changes create separation without cards, shadows, or heavy borders. The gallery uses six consistent square images in three columns and two rows, each with a short caption. The red Visit section gives the page a definite ending.
- **CTA placement:** "Call (214) 272-7620" names both the action and the number. It sits to the right of the business name on desktop and becomes a full-width button on mobile. "Get directions" is a quieter underlined link directly below it. Contact options repeat at the bottom for visitors who read the whole page.
- **Mobile behavior:** Mobile keeps the entire banner instead of cropping it into a tall image, stacks the heading onto two lines, simplifies the header to the logo and wordmark, left-aligns the intro, and shows gallery images one per row. The call button, directions, and reviews all remain on the first screen.
- **Trust signals:** The line "4.6 from 179 Google reviews" gives the rating, the number of reviews, and the source. A thin rule separates it from the name and actions. It is plain text, without badges, stars, or a testimonial carousel. The real address, phone number, and branded artwork add further credibility.
- **Copy tone:** Most copy is direct, local, and practical, such as "Restaurant on South Beckley Avenue", "From the kitchen", and "Visit". Dish names keep the restaurant's own language. The artwork provides enthusiasm; the website provides clear information.

### Comparison with two earlier demos

- **[Taqueria San Jose](https://taqueria-san-jose.apps.grok.bot):** Also uses Fraunces headings, but places light text over the darkened left side of a close-up taco photo. The photo has no visible sign or branding identifying this restaurant. The header repeats a filled call button, and the lower copy is atmospheric and largely interchangeable ("Heat, masa, and a steady hand"). Abuela's lets the restaurant's own artwork establish identity and uses specific local facts.
- **[Aguila Real](https://aguila-real.apps.grok.bot):** Uses a similar cream header with a circular logo, but its hero stacks an uppercase label, headline, description, star rating, two buttons, and the address over a darkened food photo, alongside another filled call button in the header. Its lower copy includes claims such as "Handmade Daily". Abuela's separates identity, action, and reviews, and shows only one filled primary button on the first screen.

Both comparison sites are polished. Abuela's is stronger because the owner and customer can recognize that exact business at a glance, and the first screen is easier to read.

### Optional improvements, not reasons to change the standard

Astra and the screenshots show a few small weaknesses that future demos should avoid repeating:

- Text embedded in the hero becomes very small on mobile. Keep every essential fact in normal page text.
- The intro sentence "The kitchen list on the shop cover names..." sounds like a research note. Write verified facts in natural customer language.
- Square gallery crops cut into some lettering, especially on the menudo and chilaquiles images. Check each crop.
- The "Get directions" link renders only about 26px tall. Give future secondary links a larger tap area without adding visual weight.
- The mobile gallery is long: six stacked square images. Use only as many images as are strong, while filling whole desktop rows.

## 2. Checklist for every future demo

### Facts and hero sourcing

- [ ] Collect verified business facts before designing: name, category, address, phone, rating, review count, and directions link. Use only these facts and details clearly visible on the business's own public pages.
- [ ] Choose the hero image in this priority order:
  1. **The business's own real banner, signage, or product photo** from its public Facebook, Instagram, or Square page. Start with the cover or banner, as on Abuela's. Choose the image that most clearly identifies the business and its offering.
  2. **Other real photos** of this business, such as photos supplied by the owner or images on the business's own website.
  3. **Higgsfield only as a fallback**, when no usable real image exists. Do not present generated imagery as a photo of the actual premises, staff, or products. Use generic descriptive alt text. A strong typographic design remains acceptable if no image is suitable.
- [ ] Never copy or hotlink Google Places or Google Maps photos. Using Google's text rating and a directions link is fine.
- [ ] Download and self-host selected images. Record the source of each image in the internal build notes.
- [ ] Prefer a wide hero with a clear subject. If the image is a banner with its own lettering, show the whole image at its natural ratio. If a photo must be cropped, keep the main subject intact and check the crop on both desktop and mobile.

### Build

- [ ] Build one server-rendered or static page using the section order below.
- [ ] Use the business's real logo in a small circle beside a stacked wordmark. If there is no logo, use the wordmark alone.
- [ ] Take the palette from the business's own logo and hero image. Define every color, font, size, and spacing value as a token.
- [ ] Set the business name as the largest text on the page, pairing italic and roman styles within Fraunces. For long names, choose a deliberate line break.
- [ ] Put the name and actions below the hero image. Do not overlay them on a busy or branded banner.
- [ ] Use one filled primary action: "Call" plus the phone number, linked with tel:. Use "Get directions" as an underlined secondary link. Add "Book online" or "Order online" only when the business has a verified existing page for it.
- [ ] Show one plain rating line under a thin divider, in the form "4.6 from 179 Google reviews". If no verified rating exists, omit the line.
- [ ] Write a one or two sentence intro with verified, business-specific details, in natural language.
- [ ] Use real, consistent gallery images with short captions. Choose a count that fills the desktop rows, ideally six in a 3 by 2 grid.
- [ ] Close with a full-width brand-color Visit section containing the full name, address, tappable phone, public email if known, directions, and the business's social page.
- [ ] End with the small footer "Demo preview by Happel Digital".
- [ ] Add a title and factual meta description. Set og:title, og:type to website, og:url, og:description identical to the meta description, and an absolute og:image for a self-hosted 1200x630 crop or card. Include the existing demo view beacon.

### Visual review

- [ ] Open and personally inspect the rendered desktop 1440x900 and mobile 390x844 screenshots, including the full page.
- [ ] Confirm zero horizontal overflow, no overlapping text, and no cut-off subjects or lettering in images.
- [ ] Confirm the primary call button is visible on the first screen at both sizes, and there is at most one filled primary button in each first screen.
- [ ] Check that buttons and links do not wrap awkwardly, cards have no empty voids, grids have no orphan rows, typography aligns, and mobile tap targets are comfortable. For future demos, aim for tap areas at least 44px tall.
- [ ] Check every fact against its source and scan copy and metadata for em dashes and en dashes.
- [ ] Confirm logged-out visitors can open the page and the link preview image loads.

## 3. Exact design tokens from the live CSS

Pixel values assume the default 16px root font size. Reuse the font pairing, type scale, spacing, and control styles across demos, and remap color roles to each business.

### Fonts

| Token | Value | Use |
|---|---|---|
| --font-display | "Fraunces", "Times New Roman", serif | Headings, wordmark, location, intro, business name in Visit |
| --font-body | "Source Sans 3", "Segoe UI", sans-serif | Body, navigation, captions, buttons, reviews, contact details |

Both fonts are self-hosted variable fonts with font-display: swap. Fraunces loads normal and italic styles at weights 100 to 900.

Weights: --fw-regular: 400; --fw-medium: 560 (headings and wordmark); --fw-bold: 650 (primary button).

### Colors

| Token | Hex | Use |
|---|---|---|
| --red | #c41a12 | Primary button, Visit background, image loading background, link hover |
| --red-deep | #8f120c | Primary button hover |
| --gold | #f0c14a | Visit heading and Visit link hover |
| --cream | #f6efe4 | Page, header, hero, gallery, and footer background |
| --cream-2 | #efe4d2 | Intro background |
| --ink | #2a1812 | Main text and secondary link underline |
| --muted | #6d5648 | Hero kicker, reviews line, footer text |
| --line | #e0d2c0 | 1px divider above the reviews line |
| --white | #fffaf4 | Text on red |
| --wood | #5c321c | Hero location line and gallery captions |

### Type scale

| Token | CSS value | Desktop 1440 | Mobile 390 | Use |
|---|---|---|---|---|
| --fs-xs | .8125rem | 13px | 13px | Footer |
| --fs-sm | .9375rem | 15px | 15px | Navigation, phone, secondary links, kicker, reviews, captions, wordmark second line |
| --fs-md | 1.0625rem | 17px | 17px | Body and primary button |
| --fs-wordmark | 1.125rem | 18px | 18px | First line of header wordmark |
| --fs-lg | 1.25rem | 20px | 20px | Mobile intro |
| --fs-xl | 1.75rem; 1.4rem at or below 860px | 28px | 22.4px | Desktop intro, hero location, Visit business name |
| --fs-2xl | 2.5rem; 2rem at or below 860px | 40px | 32px | Section headings |
| --fs-display | clamp(2.75rem, 5.1vw, 4.1rem); clamp(2.55rem, 12vw, 3.35rem) at or below 860px | 65.6px | 46.8px | Business name (h1) |

- Body line height: 1.55.
- h1: Fraunces, weight 560, line-height .9, letter-spacing -.03em. Displayed as a wrapping flex row aligned on the baseline, with gap .18em .28em. The distinctive business name is italic; the business type is roman.
- Section headings: Fraunces, weight 560, letter-spacing -.02em, no margin.
- Intro: Fraunces, centered on desktop, line-height 1.35, maximum width 42rem (672px).
- Wordmark: stacked, line-height 1.05; first line italic weight 560; second line letter-spacing .04em.
- Navigation, header phone, secondary links, and Visit links: letter-spacing .02em. Header phone uses tabular numbers.

### Spacing and layout

| Token | CSS value | Pixels |
|---|---|---|
| --space-1 | .25rem | 4px |
| --space-2 | .5rem | 8px |
| --space-3 | .75rem | 12px |
| --space-4 | 1rem | 16px |
| --space-5 | 1.5rem | 24px |
| --space-6 | 2rem | 32px |
| --space-7 | 3rem | 48px |
| --space-8 | 4.5rem | 72px |
| --space-9 | 6.5rem | 104px |
| --mast-h | 4.35rem; 4.25rem at or below 860px | 69.6px minimum; 68px minimum on mobile |
| --page-pad | clamp(1.25rem, 4vw, 3.5rem) | 56px on desktop 1440; 20px on mobile 390 |
| --max | 72rem | 1152px |

- Header, hero banner, and section backgrounds span the full viewport width. Hero details, reviews, and gallery content sit in a centered container with max-width calc(var(--max) + (var(--page-pad) * 2)). On desktop 1440, their content starts 144px from the left edge. Visit and footer use only the page padding.
- Header: grid 1fr auto 1fr, padding --space-3 --page-pad, gap --space-4; navigation gap --space-6. Logo is 3.25rem (52px) square, circular, object-fit cover, with --space-3 between logo and wordmark. Header is not sticky.
- Hero image: width 100%; height auto; red background behind it. No fixed height, crop, filter, overlay, border, or radius. Rendered size is 1440x576 on desktop and 390x156 on mobile.
- Hero details panel: grid minmax(0, 1.4fr) auto, aligned to the bottom, gap --space-6, padding --space-4 --page-pad --space-3. Kicker has --space-3 below it; location has --space-3 above it.
- Reviews line: border-top 1px solid var(--line), padding --space-3 --page-pad.
- Intro: padding --space-7 --page-pad.
- Gallery section: padding --space-8 --page-pad --space-9. Heading has --space-6 below it. Grid is repeat(3, minmax(0, 1fr)) with --space-5 gaps. Images use aspect-ratio 1, object-fit cover, width 100%, with a red loading background. Captions sit --space-3 below each image.
- Visit: grid minmax(0, 1.3fr) auto, bottom aligned, gap --space-6, padding --space-8 --page-pad. Business name margin is --space-4 0 --space-2; other lines have --space-2 below them.
- Footer: padding --space-5 --page-pad --space-6.
- Most elements have square corners. The only rounded element is the circular logo. The site uses no drop shadows, gradients, or animation. Horizontal overflow is clipped on html and body, and all elements use border-box sizing.

### Buttons and links

~~~css
.btn-call {
  background: var(--red);       /* #c41a12 */
  color: var(--white);          /* #fffaf4 */
  min-height: 3.15rem;          /* 50.4px; rendered 54px */
  font-size: var(--fs-md);      /* 17px */
  font-weight: var(--fw-bold);  /* 650 */
  border: 0;
  padding: .85rem 1.4rem;       /* 13.6px vertical, 22.4px horizontal */
  display: inline-flex;
  justify-content: center;
  align-items: center;
  text-decoration: none;
}
.btn-call:hover { background: var(--red-deep); }

.link-directions {
  color: var(--ink);
  font-size: var(--fs-sm);
  letter-spacing: .02em;
  text-decoration: none;
  border-bottom: 1px solid var(--ink);
  padding-bottom: .1rem;
}
~~~

- The primary button declares no border radius, so its corners are square. It has no shadow or icon.
- Hero actions are a left-aligned vertical stack with --space-3 gaps and --space-2 bottom padding.
- Navigation, header phone, secondary links, and Visit links turn --red on hover. In Visit, links and their underlines are --white, and hover is --gold. Gold text on red is about 3.55:1, so keep gold on red for large headings and do not use it for small text.
- A keyboard skip link, "Skip to visit details", uses an ink background and white text and appears on focus.

## 4. Section order

1. **Header:** circular logo and stacked wordmark on the left, two centered navigation links ("Plates", "Visit"), and a plain tappable phone number on the right.
2. **Hero banner:** the business's own cover image, full width and unobstructed.
3. **Identity and actions:** category and location line, large business name, and neighborhood or branch line on the left; filled Call button and underlined Get directions on the right.
4. **Reviews line:** verified rating and count below a thin divider, still part of the hero.
5. **Intro:** one short, centered factual paragraph on the darker cream background.
6. **Gallery:** a simple heading such as "From the kitchen", followed by six square images with captions. Adapt the heading and images to the category, for example haircuts, salon interiors, or completed home service work.
7. **Visit:** full-width brand-color section with contact details on the left and Get directions and Facebook on the right.
8. **Footer:** small demo credit on cream.

## 5. Mobile rules

The live CSS has two breakpoints: 860px and 420px.

### At or below 860px

- Reduce header minimum height to 4.25rem. Change the header grid to 1fr auto and hide the navigation links and header phone, leaving the logo and wordmark.
- Change hero details and Visit to a single column, aligned to the start.
- Set hero panel top padding to --space-5 (24px) and its gap to --space-5.
- Reduce type sizes as listed in section 3.
- Change the gallery to two columns with --space-4 (16px) gaps.
- Change the intro to --fs-lg (20px), left aligned.

### At or below 420px

- Reduce the logo to 2.75rem (44px).
- Stack the business name vertically with no gap between the italic and roman parts.
- Change the gallery to one column.
- Make the primary Call button full width. At 390px it renders 350x54px.

### Across phones

- Keep the complete hero banner at its natural aspect ratio when it contains branding or text. At 390px wide, content has a 20px side gutter while the banner remains edge to edge.
- Keep the first-screen order: image, category and location, business name, location line, Call, Get directions, reviews.
- Repeat essential address and offering information as readable page text, because text inside images becomes small.
- Use min-width: 0 on grid items and max-width: 100% on images so nothing causes horizontal scrolling. Neither tested viewport had horizontal overflow.

## 6. Do not

- Do not invent prices, menus, dishes, services, hours, staff names, founding years, awards, review quotes, testimonials, booking, or ordering. If a fact is not verified, leave it out.
- Do not copy or hotlink Google Places or Google Maps photos, and do not use another business's photos or present stock or generated images as the real business.
- Do not sign in to private accounts to obtain photos. Use publicly reachable images or files supplied by the owner.
- Do not use em dashes or en dashes anywhere, including copy, alt text, and metadata. Hyphens in compound words are fine.
- Do not replace good real photos with Higgsfield images.
- Do not crop a branded banner in a way that removes its identifying content, and do not cover it with dark overlays or website text.
- Do not copy Abuela's red palette onto businesses whose branding suggests different colors.
- Do not add multiple filled primary buttons to the first screen, competing calls to action, or a filled button in the header.
- Do not add nested cards, pill-shaped uppercase labels, colored side borders on text, heavy shadows, filler statistic strips, decorative emojis, or generic marketing phrases.
- Do not write about where information was found, such as "the kitchen list on the shop cover". State verified facts naturally.
- Do not report a demo as verified without visually inspecting both desktop and mobile screenshots.

## Page length (Wade, Jan 1, 2027)
Wade: "the length of the websites are a little small. they can be a bit longer with more content if its available. if its not dont fake it"
- Make pages a bit longer using real content only. Good additions when a real source exists: hours, menu or services with prices, verbatim review quotes with first name and source, a full six-photo gallery of the business's own photos, amenities the business itself states (parking, payment, delivery, booking), an about section in the business's own words, and a map.
- No source, no section. Never invent copy, prices, hours, quotes or photos to fill space.
- Record the source of every added fact in the build notes so Quality Control can check it.


## Copy ownership (per Wade, Jan 1, 2027)
Marketing Bot writes all website text from sourced facts only (no invented claims, no em or en dashes). Builder places it verbatim and never writes or rewrites copy. If copy breaks a layout, Builder sends it back to Marketing to shorten.
