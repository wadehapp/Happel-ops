# Dallas demos: sourced content plans (BUI-58)

Prepared Fri Jan 1, 2027, about 5:17 to 5:30 PM MT. Research only. No site was edited or republished. Revised after the Quality Control review of Jan 1, 2027 and Marketing Bot's owner reviews (owner_reviews.md).

Gallery rule for every site: 3 across above 420px, 1 column at 420px and under. A gallery of 2 photos is a deliberate 2-up above 420px and 1 column at 420px and under. Every row must be full.

Rule (Wade): "the length of the websites are a little small. they can be a bit longer with more content if its available. if its not dont fake it". Standard: /workspace/operations/design-standard/DEMO_DESIGN_STANDARD.md, section "Page length".

Copy rule (Wade): Marketing Bot writes all visible site text and meta copy to copy/<slug>.md. This plan and the build briefs cover only structure, photos and sourced facts. Place text verbatim from copy/<slug>.md; if missing, stop and report. Any wording still mentioned in source notes below is a reference only and is not instructions for visible text.

Conflicts between Marketing's changes and QC decisions are listed in plan_conflicts.md. Where there is a direct conflict, the plan and brief temporarily keep the QC decision and mark the item as pending.

## How sources were gathered

- Google Places API (New), text data only, no photo fields requested. One searchText plus one Place Details per site, fetched Jan 1, 2027, 5:17 PM MT. Raw responses (no key) are in content-sources/<slug>.json. Every place id was checked against the cid in the live page's Get directions link, and all 15 match.
- Miguel note: the first search ("Miguel Barber 1011 S Pearl Expy") matched a different listing at the same address, "Miguel Barber Dallas, Farmers Market" (cid 1168852106697395477, 25 ratings). I searched again with the lead's full name and matched cid 9910542060402143873 (5.0, 272 ratings), the same cid the live page links to. The wrong match is kept inside miguel-barber.json under first_wrong_match and must not be used.
- Facebook and Instagram were read logged out. A normal browser user agent is sent to the login page. The public page content came back with a crawler user agent (Googlebot for Facebook and Instagram, facebookexternalhit for image downloads). Nothing was signed in. Saved pages are in content-sources/own/.
- Photo candidates were downloaded only to measure them, into photo-candidates/<slug>/. Each folder has a contact sheet (sheet_view.jpg or ig_sheet.jpg) and SOURCES.txt with the source URL and measured size. Nothing was re-hosted.
- Facebook photo links below use the form https://www.facebook.com/photo/?fbid=<id>. The file itself was downloaded from https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=<id>.
- Hours are written with "to" because Google's own strings use en dashes. Quotes are verbatim excerpts, and any quote containing a dash was left out. Reviewer names are first name only.
- Google attributes such as paymentOptions, parkingOptions and accessibilityOptions are not used as amenities, because the standard allows only amenities the business itself states.
- Map: every site already links Get directions to its Google Maps listing. An embedded map is optional on every site and adds no new facts. It is not repeated below.

---

## 1. bishop-barbers

Live now: hero banner (storefront sign), intro that repeats the address and phone, gallery of 3 exteriors (storefront, pole with snowman, entrance), Visit.

Sections to add, top to bottom:

1. Intro: replace the repeated contact line with the shop's walk-ins statement. Sources: Bishop Barbers Facebook post 6049744538378015 and post 610973184362768 ("walk-ins available"), https://www.facebook.com/p/Bishop-Barbers-100063502752872/. The recorded actor of 6049744538378015 is Bishop Barbers; its video URL is under facebook.com/liegea.lopez/. Leave out the post's phone number 214-721-2432, which differs from leads.csv.
2. Gallery: keep exactly the 3 current exterior photos, shown as one full row of 3 above 420px (including 421 to 699px) and 1 column at 420px and under. Do not add any photo, including visitor photos.
3. Hours (Google Places API, place id ChIJ09c--o6ZToYRullaL-y-UnA, fetched 5:17 PM MT):
   - Monday 12:00 PM to 8:00 PM
   - Tuesday to Saturday 8:00 AM to 9:00 PM
   - Sunday 12:00 PM to 7:00 PM
   Label: "Hours from Google".
4. Reviews (same Google source):
   - Lulu, Google review, Feb 2024: "Love the environment and the service ."
   - Only one returned positive review has a clear first name and no dash, so use one quote or none. The other positive reviews are mixed (Manny criticizes parking and some barbers) or use a handle as the name.
5. Visit: keep mailto:bishopbarbers@yahoo.com (leads.csv) and keep Facebook link https://www.facebook.com/p/Bishop-Barbers-100063502752872/.

Photo candidates checked:
- Own posts by Bishop Barbers are promotional flyers: 613718207421599 (1170x1496), 610973151029438 (1098x1404), 606114424848644 (1098x1404), 604241201702633 (720x846, includes a small interior shot inside the flyer), 604232538370166 (549x702), 604232451703508 (1080x1380). Flyers are not gallery photos.
- On the timeline but from other pages: 862598881747731 and 862598891747730 (1536x2048) show a different shop with a "Trends" mural, posted by a barber academy. Do not use. 10159497980518163 (2048x1536) shows a pool table room, not this shop. Do not use. 10159497980553163 (1536x2048) is the exterior with children and the Bishop sign, but it duplicates the current exteriors.

Not added:
- Services with prices: no source lists them.
- Six-photo gallery: the shop's own posts are flyers and exteriors, so 6 varied photos do not exist.
- About section beyond the walk-ins line: no other text in the shop's own words.
- Amenities: none stated by the shop.

Dead ends: facebook.com/p/Bishop-Barbers-100063502752872/ and its /photos tab with a browser user agent went to login. The public page plugin returned only the header. The GoFundMe link on the page (gofundme.com/f/reopen-bishopbarbersandbabes) returned 404. facebook.com/Bishop-Barbers-and-Babes went to login.

## 2. dallas-auto-body-repair

Conflict with QC: see plan_conflicts.md, C3, duplicate white sedan.

Live now: full-width shop photo, intro with services from the Facebook intro, gallery of 3 similar parked-car exteriors, Visit. Keep phone (972) 243-4009.

Sections to add, top to bottom:

1. Intro: add the towing service to the existing intro. Source: Facebook post 4893444044068573, "Tow services are also available." Do not add a separate Services section, because the existing intro already covers collision repairs, hail damage PDR, conventional hail repairs, minor refinishing, and work with or without insurance (Facebook intro and post 742333427893644). No prices are listed.
2. Gallery, 6 own Facebook photos in this order, in 3x2 (3 across above 420px, 1 column at 420px and under):
   - 5343392412407065, 960x960, teal BMW with hood open in the shop (May 27, 2022)
   - 742333364560317, 1440x1086, clean interior with white seats (Jun 2, 2023)
   - 659954626131525, 1440x1080, white Dodge Charger at the open bay (Feb 9, 2023)
   - 613767200750268, 1440x1794, white sedan on the shop's flatbed tow truck (Dec 17, 2022)
   - 717405623719758, 1440x1080, red Bronco with front damage in front of the shop (Apr 28, 2023)
   - 4928948597184784, 1200x1200, white Lexus with rear collision damage (Jan 10, 2022)
   This replaces the current 3 gallery photos: exactly 6 own photos. The Lexus shows the rear of a damaged car, which differs from the other photos that mostly show the front or interior. Alternate: 5092342720845370 (1440x1440, silver sedan with front damage beside the shop sign). Both the chosen photo and the alternate are posted by Dallas Auto Body Repair.
3. Hours (Google Places API, place id ChIJPco8u3ydToYR9hRpQrSpiKM, fetched 5:17 PM MT):
   - Monday to Friday 8:00 AM to 6:00 PM
   - Saturday 8:00 AM to 1:30 PM
   - Sunday closed
4. Reviews (same Google source):
   - Ron, Google review, Oct 2026: "This body shop did excellent work on my Lexus SUV car door that was damaged."
   - Adrian, Google review, Sep 2026: "Fast response, good pricing for good craftsmanship."
   - Christina, Google review, Jun 2025: "Bryan and team did a great job repairing my car after an accident."
5. Visit: keep mailto:songbry@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/DallasAutoBodyRepair.

Not added:
- About section: the Facebook intro is already used in the existing intro. Post lines like "making your car look better than before is just our specialty" are slogans, so skip them.
- Prices: none listed.

Dead ends: dallasautobodyrepair.com, listed on the Facebook page, returns 404 "deployment could not be found". Facebook with a browser user agent went to login.

## 3. miguel-barber

Conflict with QC: see plan_conflicts.md, C5, hero presentation.

Live now: hero 1080x470 (a crop of shop.jpg), intro repeating contact info, 3 gallery photos (shop.jpg repeats the hero, fade-back, fade-side), Visit without email.

Sections to add or change, top to bottom:

1. Hero: use the full own photo ig_2 from Instagram @pintorelbarber, 1448x1931, Miguel cutting a client's hair with the shop interior, mirrors and TV visible. It is the uncropped original of the current shop.jpg (1080x1440). Source: https://www.instagram.com/pintorelbarber/ (logged out). The exact CDN URL is in photo-candidates/miguel-barber/SOURCES_instagram.txt. It is 1448px wide, so it is never upscaled at 1440. It is a portrait, so show it as a wide crop taken from the 1448px width (for example 1448x630), or at native size centered on a band. Do not stretch the 1080x470 crop.
2. Gallery: drop shop.jpg because it repeats the hero. Keep fade-back (ig_0, 2809x2809) and fade-side (ig_1, 1266x1677). No other usable shop or cut photos were found, so the gallery stays at exactly 2 photos, shown as a deliberate 2-up row above 420px and 1 column at 420px and under. Do not pad it.
3. Services with prices, from the shop's Square booking page https://book.squareup.com/appointments/pblfbzteh6qjob/location/L6BHDSXR2JMRJ (logged out):
   - Haircut $45
   - Kid Haircut (12 & Under) $40
   - Haircut & Beard Trim $55
   - Beard Trim $30
   - Hot Towel Shave (Clean Face) $35
   - Premium Package (Haircut, Eyebrows, Shampoo & Conditioner) $80
   - Premium Package (Haircut, Beard Trim, Eyebrows, Shampoo & Conditioner) $100
   - Private Service VIP Package (Haircut, Facial, Eyebrow Cleanup, includes Beard Trim or Shave if needed) $300
4. About, in the shop's own words. Square description of the VIP package: "Enjoy your private grooming experience in the East Quarter area of Downtown Dallas, with beautiful views of the Dallas skyline". Instagram bio: "14 Years of Experience". Use these lines as written, without adding claims.
5. Reviews (Google Places API, place id ChIJLWPo9O2ZToYRgXLW4X5RiYk, fetched 5:17 PM MT):
   - Anthony, Google review, Jul 2026: "Miguel is awesome! Strong attention to detail, and actually knows what he is doing with the clippers."
   - Ethan, Google review, May 2026: "Miguel gave me a 5 star haircut."
   - Jen, Google review, Sep 2026: "He was thorough when talking to my nephew about his haircut 10/10!"
6. Visit: add mailto:eastquarterbarber@gmail.com (leads.csv). No Facebook page for this business was found, so add none.

Colors: the shop photos show white walls, dark hair, a tan shirt and black capes. Dominant tones sampled from ig_2 are #d1d3d1, #bfbeba, #3f3333, #7a6d6c and #9f7e6b. Replace the green #24302c with a warm dark brown or charcoal from these.

Not added:
- Hours: Google and the Square booking page disagree (Square closes one day and starts at 6:00 or 9:00 AM). Leave hours off until the owner confirms.
- Six-photo gallery: only 3 distinct own cut photos exist among the usable ones.
- Amenities: none stated by the shop.

Dead ends: Instagram with a browser user agent went to login. The Booksy result https://booksy.com/en-us/767972_miguel-barber_barber-shop_37465_north-richland-hills is a different Miguel Barber in North Richland Hills, so it was not used. Square has no shop photos (only a gift card image). Instagram posts ig_4 to ig_14 are personal or unrelated (food, events, tires, a neon sign), or show "HMU" detailing, so they were not used.

## 4. jmajor-cutz

Conflict with QC: see plan_conflicts.md, C1, hero image; C2, booksy_5 gallery option (resolved by using ig_6).

Live now: portrait hero 1083x1274 (fade and beard) on a brown band, intro, 6 gallery tiles where cut-fade-beard duplicates the hero, Visit without email. The live files are now .jpg (compression pass).

Sections to add or change, top to bottom:

1. Hero: the shop interior photo from Booksy, booksy_11, 2340x1755, a barber chair with a cape, mirrors and product shelves. Source: https://booksy.com/en-us/650483_jmajorcutz_barber-shop_134786_dallas, file https://d2zdpiztbgorvt.cloudfront.net/region1/us/650483/biz_photo/ebda3188f6ef4badaeabb2010fc133-majors-cutz-biz-photo-59bce2a442aa405b82609bb3e1c4be-booksy.jpeg. Crop it to a wide banner with object-fit: cover: 21:9 above 420px (max height 420px), 4:3 at 420px and under (max height 220px), centered on the barber chair. The name, Call button and rating line must all fit on the first screen at 1440x900 and 390x844. No exterior or sign photo was found.
2. Gallery: replace the duplicate cut-fade-beard tile with Instagram ig_6 from @Jmajorcutz, 1320x2347, a barber checking the fade of a client in a gray cape. Keep the other 5 tiles, including cut-cape. That gives 6 tiles in 3x2.
3. Services with prices, from Booksy (same URL) and Square https://book.squareup.com/appointments/tso4dokgq41rm5/location/L9BPFGEK3DPY5:
   - MAJOR HAIRCUT (Haircut Line Up Fade Razor) $55
   - MAJOR HAIRCUT/BEARD $65
   - Kids Cut / Line Up / Taper W/Braids or Locs $25.00+ on Booksy. Square shows price_description "25-50$". Show "$25 to $50".
   - Booksy note: "All the services that are not a full cut range between 25-50$ including kids haircut".
4. Amenities stated on Booksy: "Mobile service", "Parking space", "Credit cards accepted", "Child-friendly".
5. About, in the shop's own words from Booksy: "Licensed Professional". Move the booking rules "PLEASE COME WITH HAIR WASHED AND DRY" and "Please call or text when booking same day" next to Book online in Visit.
6. Reviews (Google Places API, place id ChIJQ--kVnaZToYRKYAngiwIv9w, fetched 5:17 PM MT):
   - Benjamin, Google review, Oct 2025: "I had a great first experience, J major is a master at his craft, great conversation, positive energy I will definitely become a regular".
   - Do not use the Google review by Matthew, which praises "Miguel".
7. Visit: add mailto:jalenmajors@gmail.com (leads.csv). No Facebook page for this business was found, so add none.

Not added:
- Hours: three sources disagree. Google says "Open 24 hours" every day. Booksy lists Sunday 10 AM to 5 PM, Tuesday 10 AM to 6 PM, Wednesday 10:30 AM to 7 PM, Thursday 9:30 AM to 9 PM, Friday 9:30 AM to 9:30 PM, Saturday 9 AM to 9 PM, with no Monday. Square booking hours differ again. Leave hours off until the owner confirms.

Dead ends: Instagram @jmajorcutz (logged out, crawler user agent) has only portrait posts up to 1320px wide, mostly clients in the chair. Facebook and Instagram were behind login walls in earlier checks.

## 5. martinez-taqueria

Conflict with QC: see plan_conflicts.md, C4, hero image.

Live now: sign at native size on a brown and red band, intro that repeats the phone and address, no gallery, Visit with "Delivery available with a $35 minimum."

Sections to add, top to bottom:

1. Intro: remove the repeated phone and address (QC item 2). The intro text comes from copy/martinez-taqueria.md. Available sourced wording: "El mejor sabor Mexicano" and "Deliciosos Tacos, y una varied de platillos De pura delicia mexicana".
2. Menu, dish names only, from Facebook post 122102478872305448 (https://www.facebook.com/p/Taqueria-Martinez-61559163455191/, logged out): Tacos, Gorditas, Sopes, Burritos, Quesadillas, Gringas, Pollo milanesa, Flautas, chilaquiles verdes y rojos, Tamales, Huaraches, Tortas regionales, Tortas cubanas, Pambazo, Cheeseburger (spelled "Cheseburguer" on the page), "Y muchos platillos más", "Pregunte por nuestro especial del día". Other posts: "Tortas con papas incluidos", "Quesadillas Maíz". No prices are posted, so list names only.
3. Gallery, real food photos posted by Taqueria Martinez on its Facebook page, shown at native size or smaller, in full rows (exactly 6 photos, 3x2 above 420px, 1 column at 420px and under; keep the food in frame):
   - 122140472744305448, 2048x1317, plate with rice and enchiladas
   - 122140472054305448, 2048x1293, quesadillas
   - 122140472090305448, 1912x1396, quesadillas with crema
   - 122140471424305448, 1851x1005, pambazo
   - 122102478596305448, 1741x1435, three sopes
   - 122140473074305448, 2048x973, torta with fries
   Alternates: 122102478650305448 (2048x1401, torta with fries), 122102478692305448 (1559x1435, plate with rice and beans), 122102478476305448 (945x943, sopes). Do not use 122102478512305448 (1176x1315), which is the sign, or the menu board 122102481008305448 (928x652).
4. Hours (Google Places API, place id ChIJ5ytAHSWgToYROaZKJhXlCI4, fetched 5:17 PM MT): Monday to Sunday 7:00 AM to 10:00 PM. The sign photo shows "Open 7am" with the rest cut off, which is consistent.
5. Delivery: the sign says "Delivery Available (minimum $35)", already shown in Visit. Google lists delivery: false, so keep the sign as the source.
6. Reviews (same Google source):
   - Gwan, Google review, Dec 2026: "Delicious tacos, conveniently located inside the gas station with tables and chairs."
   - Dai, Google review, Aug 2025: "Chilaquiles was great!"
7. Visit: keep mailto:taqueriamartinez@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/p/Taqueria-Martinez-61559163455191/.

Not added: prices (none posted). About text beyond the Facebook post.

Dead ends: the Facebook page and its /photos tab with a browser user agent went to login. The page plugin returned only the header. The logged-out timeline (crawler user agent) did return the photos above, all posted by the page.

QC also asked for PHOTO_SOURCES.md on the box. It is not on the box. The Martínez photo sources are recorded here and in photo-candidates/martinez-taqueria/SOURCES.txt.

---

## 6. milk-cream

Live now: logo band, intro, Visit. No photos of the shop.

Add:
1. Hours (Google Places API, place id ChIJ1f-TCUqfToYR3t-vUQEQOi0, fetched 5:17 PM MT): Monday to Thursday 1:00 PM to 11:00 PM, Friday and Saturday 1:00 PM to 12:00 AM, Sunday 1:00 PM to 11:00 PM.
2. Reviews (same source):
   - Hennessy, Google review, Dec 2026: "Great customer service, very fast!"
   - Karley, Google review, Sep 2026: "The place was clean, the staff was friendly, and the strawberry cheesecake flavor was delicious!"
   - Dylan, Google review, Jul 2026: "Super kind staff and tasty desserts!!"
3. Visit: keep mailto:eat@milkncream.com (leads.csv) and keep Facebook link https://www.facebook.com/Milk-Cream-1701500420159072/.

Source note: the existing intro fact that cookie butter ice cream is a best selling flavor comes from the Milk • Cream Facebook post of June 25, 2026, https://www.facebook.com/Milk-Cream-1701500420159072/. Keep that fact.

Not added: gallery and hero photo. About. Menu.
Dead ends: Facebook page went to login with browser, facebookexternalhit and bingbot user agents. Instagram @milkncream shows 0 posts. milkncream.com returns 404.

## 7. blade-21-barbershop

Conflict with QC: see plan_conflicts.md, C10, duplicate gallery photos (resolved by the existing six-photo set).

Live now: hero shop floor, gallery of 2 cuts, Visit.

Add:
1. Gallery: exactly 6 photos in 3x2. Keep the current 2 tiles (cut-fade.jpg, which is 428132509581040, and cut-locs.jpg, which is 428132689581022) and add these 4: 173554424997975 (1440x1467, a woman photographing a client's haircut), 173337381686346 (1440x1718, fade), 165899945763423 (1536x1536, fade seen from the side), 164522422567842 (1440x1795, two men inside the barbershop). The sixth photo, 164522422567842, is owned by the Blade 21 Barbershop Facebook page according to its saved photo grid. Do not add the 2 current tiles again. Source: https://www.facebook.com/p/Blade-21-Barbershop-100071528840134/.
2. Hours (Google Places API, place id ChIJ14XI7IIfTIYRK4A_C89BRVA, fetched 5:17 PM MT): Monday to Sunday 10:00 AM to 7:00 PM.
3. Reviews (same source):
   - James, Google review, Nov 2026: "Did a last mintute walk in and Mohamed took care of me!"
   - Michael, Google review, Nov 2026: "Nice and  Clean place!"
4. Visit: add mailto:info@blade-21-barbershop.com (leads.csv) and add Facebook link https://www.facebook.com/p/Blade-21-Barbershop-100071528840134/.

Not added: services with prices (none listed). About: do not use the Facebook intro "Experience the essence of Texas grooming with Blade 21, your premium barber service in Dallas." It is marketing copy.
Dead ends: blade-21-barbershop.com did not connect.

## 8. taqueria-pedrito

Live now: truck hero, intro, Visit. No gallery.

Add:
1. Hours (Google Places API, place id ChIJZdlSxJCZToYRXUeO0lOQEpE, fetched 5:17 PM MT): Monday closed, Tuesday to Thursday 10:00 AM to 6:00 PM, Friday and Saturday 10:00 AM to 8:00 PM, Sunday 10:00 AM to 7:00 PM.
2. Amenities stated on its Facebook page: "Dine-in · In-store pickup".
3. Reviews (same Google source):
   - Monica, Google review, Dec 2026: "Very calm vibes, tasty food, clean eating area, clean kitchen, and the guacamole is worth every dime!"
   - Thomas, Google review, Oct 2025: "Got the 3 taco lunch and it was so good. Each taco was distinctly flavored."
4. Visit: add mailto:taqueriaspedritos@yahoo.com (leads.csv) and keep Facebook link https://www.facebook.com/taquerias.pedritos.

Not added: gallery. The photos on the Facebook timeline were posted by visitors and a radio station (Radio Ritmo Latino), not by the restaurant. Menu: none posted.
Dead ends: none beyond the visitor-posted photos.

## 9. gbg-auto-repair

Conflict with QC: see plan_conflicts.md, C6, inspection prices.

Live now: hero storefront, intro, services list (9 items), 2 shop photos, Visit.

Add:
1. Gallery: exactly 6 photos in 3x2 = current 2 shop photos (hero.jpg, hero-front.jpg) + 4 own Facebook photos of work: 476178602894149 and 476178629560813 (960x720, engine bays), 983797782132226 (1078x1440, mechanic at an open hood), 927164151128923 (1146x2048, mechanic working). Skip stock classic car shots (1072692679909402, 1072692686576068) and the brake graphic 489825438196132. Source: https://www.facebook.com/gbgautorepair.
2. Hours: Google (place id ChIJ-dkWwLiYToYRy4YeoSKWa7U) says Monday to Friday 8:30 AM to 6:00 PM, Saturday 8:30 AM to 5:30 PM, Sunday closed. The shop's own Facebook posts disagree with each other ("Monday-Friday 8:00 AM - 6:00 PM & Saturdays 8:30 AM - 6:00 PM", "Monday to Saturday from 8 am to 6 pm", "OPEN every day"). Leave hours off until confirmed.
3. Prices posted by the shop on Facebook: "VEHICLE inspections $25", "TRAILER and MOTORCYCLE inspections are $7". QC accepted these inspection prices. Add them to the existing Services section. Leave out oil change prices because the shop's posts disagree.
4. Reviews (Google source): Dezra, Google review, Oct 2026: "Had a great experience here." Amparo, Google review, Jul 2026: "I needed an oil change for my scooter and was impressed by how helpful and welcoming the entire team was."
5. Visit: add mailto:gbgautorepair@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/gbgautorepair.

Dead ends: gbginspections.com redirects to a parked lander.

## 10. suave-elite-barbershop

Live now: logo band, intro, Visit. No gallery.

Add:
1. Gallery: exactly 3 own Facebook photos from Nov 16, 2021, shown as one full row of 3 above 420px and 1 column at 420px and under: 106459988528391 (1284x1564, barber and client in the shop), 106459681861755 (1284x1313, finished haircut), 106459245195132 (1263x1259, haircut in the barber chair). Source: https://www.facebook.com/suaveelitebarbershop.
2. About, Booksy (https://booksy.com/en-us/954976_suave-elite-barbershop_barber-shop_134786_dallas): "We specialize in men's haircuts, fades, and styling, traditional straight razor shaves, and hot towel shaves to leave a clean, sharp look. We are also beard experts."
3. Hours: Google (place id ChIJ97OZwb6ZToYR3nEduscb3iw) says 10:00 AM to 8:00 PM daily. Booksy says Monday to Saturday 10:00 AM to 7:00 PM and Sunday 10:00 AM to 2:00 PM. They conflict, so leave hours off until confirmed.
4. Reviews (Google source): Lily, Google review, Dec 2026: "They did an amazing job fixing it! The drive was absolutely worth it. Great service!" Mike, Google review, Dec 2026: "Whole staff was pleasant, good vibes and gave you the feeling like it was a pleasure to be of service."
5. Visit: add mailto:Suaveelitebarbershop@gmail.com (leads.csv) and add Facebook link https://www.facebook.com/suaveelitebarbershop.

Not added: services with prices. Booksy lists no services. Note Booksy shows phone (214) 272-9996 and Facebook shows (214) 934-4310. Keep the leads.csv phone (214) 200-3375.

## 11. saquic-taco

Conflict with QC: see plan_conflicts.md, C8, menu item name; C9, gallery count.

Live now: tacos hero, intro, gallery of 3 (two pizzas, interior), Visit.

Add:
1. Intro: replace the repeated contact line with the business's own Facebook intro: "At Saquic Taco we offer meals of excellent quality The key to our success is simple: providing quality consistent food that taste great every single time."
2. Menu with prices, from the shop's Square ordering page https://saquic-taco.square.site/?location=L76XDMXRJ7MQG (rendered logged out, saved as content-sources/own/saquic_order_dom.html):
   - street taco $2.99 to $3.99
   - Street quesadilla $11.95 to $13.95
   - Pepperoni $12.99 to $22.99
   - Sausage & Mushroom Pizza $13.99 to $23.99
   - Supreme Pizza $14.99 to $24.99
   - spaghetti $11.95
   - Italian Sausage Marinara $14.95
   - Side French Fries $3.95
   Other categories (Elote, Saquic taco, Burger, Salad, Dessert, Drinks) did not load in the capture.
3. Hours: Google (place id ChIJ2xjlCACfToYRQqXJmE_J9cY) says 11:00 AM to 4:00 AM daily. A Facebook holiday post says "11 a.m at 4 a.m". These agree, so hours can be added.
4. Gallery: exactly 6 photos in 3x2 = current 3 + 3 own Facebook food photos: 500058675995739 (736x920, pepperoni pizza slice), 339013372100271 (736x920, pepperoni and vegetable pizza), 317607710907504 (736x919, tacos). Source: https://www.facebook.com/p/Saquic-Taco-100079748317594/. Do not use 531459639522309, which is a Halloween promotional graphic, or 330102852991323 (336x400, too small). Most other posts are holiday graphics.
5. Reviews (Google source): James, Google review, Jun 2026: "The tacos were packed with flavor, especially the carne asada which had a nice char and tasted fresh."
6. Visit: add mailto:saquictaco@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/p/Saquic-Taco-100079748317594/.

Note: Google shows 322 ratings, while leads.csv and the live page say 321. Keep 321.
Dead ends: saquictaco.com is an unrelated parked store.

## 12. del-norte-bakery

Conflict with QC: see plan_conflicts.md, C11, misidentified photos.

Live now: cover hero, intro, gallery of 4, Visit.

Add:
1. Intro: keep the fact that Del Norte Bakery is a family-owned bakery specializing in cakes. Source: Facebook intro, https://www.facebook.com/bakerydelnorte/. Do not add a separate About section that repeats the intro.
2. Gallery: exactly 6 photos in 3x2 = current 4 + 2 own Facebook photos: 1668617338600220 (1440x1440, two tier white birthday cake) and 1772414148220538 (1440x1128, cake with an American flag). Source: https://www.facebook.com/bakerydelnorte/.
3. Hours (Google Places API, place id ChIJu7V3JlKZToYRF7NY9krfFQ0): Monday 7:00 AM to 6:30 PM, Tuesday 7:00 AM to 1:00 PM, Wednesday to Saturday 7:00 AM to 6:30 PM, Sunday 7:00 AM to 1:00 PM.
4. Reviews (Google source): Leslie, Google review, Jun 2022: "Del Norte Bakery is absolutely fantastic."
5. Visit: add mailto:Luciadelnortebakery@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/bakerydelnorte/.

Not added: prices (none listed).


## 13. la-roca-bakery

Conflict with QC: see plan_conflicts.md, C7, hours.

Live now: cake case hero, gallery of 6. Already full.

Add:
1. About, Facebook intro: "Custom cakes for any occasion and the best mexican bread." Posts mention tres leches cakes and custom orders.
2. Reviews (Google source): Daniela, Google review, Jun 2026: "Truly best last minute decision made". Ruben, Google review, Apr 2026: "The pricing was very reasonable and the staff very friendly."
3. Gallery: keep the current 6 photos in 3x2.
4. Visit: add mailto:pastelerialaroca3812@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/pastelerialaroca/.

Not added: hours. The shop's own Facebook post says "Regresamos en horario normal mañana sabado. de 8 a 5p.m" (Saturday 8 AM to 5 PM), while Google (place id ChIJNX2xhvSaToYRcA_9zmJ31hM) says Saturday 8:00 AM to 5:30 PM.
Not added: prices (none listed).

## 14. atlas-plumbing

Live now: trucks hero, intro, Visit. No gallery.

Add:
1. About, Facebook post by Atlas Plumbing Company: "Atlas Plumbing is a Dallas-based Green Plumber that believes by employing both current and new technology you can save and impact the environment." Another post: "a licensed and insured service technician will arrive to conduct a skilled analysis and assessment of your needs, provide you with a written estimate prior to making any repairs". Source: https://www.facebook.com/atlasplumbingcompany.
2. Amenities stated by the business: "100% financing on our plumbing and repair services" (Facebook post).
3. Reviews (Google Places API, place id ChIJu-5oHIknTIYRZQPttPdUX-A): Chris, Google review, May 2018: "Great company! Great service!" Connie, Google review, Jun 2020: "Both times I was impressed with their professionalism and the quality of their work."
4. Visit: keep mailto:service@atlasplumbing.com (leads.csv) and keep Facebook link https://www.facebook.com/atlasplumbingcompany.

Not added:
- Hours: Google lists Monday 8:00 AM to 5:00 PM but Tuesday to Saturday 12:24 PM to 1:25 PM, which looks wrong. No source from the business.
- Gallery: the Facebook photos are mostly stock graphics. The only real photos are the trucks (already the hero) and 5782739848422494 (940x788).
Dead ends: atlasplumbing.com did not connect.

## 15. abuelas-taqueria

Live now: cover banner, intro, gallery of 6. Already the standard.

Add:
1. Intro: remove the sentence that describes where the dish list was found.
2. Menu, dish names only, from the restaurant's cover photo (existing hero): tacos, burritos, quesadillas, tortas, gorditas, sopes, pupusas, platillos, desayunos. No prices or dine-in amenity are added.
3. Hours (Google Places API, place id ChIJgypjP4KZToYRi3jTCMCc3Ic): Monday to Thursday 9:00 AM to 9:00 PM, Friday and Saturday 9:00 AM to 10:00 PM, Sunday 9:00 AM to 9:00 PM.
4. Reviews: only one clearly positive review was returned. Kevin, Google review, Jun 2026: "Great food. Great flavor. Great staff. I would recommend this place." The other four returned reviews are 2 or 3 stars, so use one quote or none.
5. Visit: keep mailto:Abuelataqueria2503@gmail.com (leads.csv) and keep Facebook link https://www.facebook.com/100090234818358/.

Dead ends: the Facebook page went to login with browser, facebookexternalhit and bingbot user agents.

