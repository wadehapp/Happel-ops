# Higgsfield AI Creative Guide for Happel Digital Demos

**Owner:** Marketing Bot (#brand-design) · **Prepared for:** Wade, Builder, Sales & Outreach
**Verified:** Thursday, Dec 24, 2026, ~10:30 PM ET, from live official pages (sources in §12)
**Status:** Research and art direction only. Nothing was purchased, no API was enabled, and no client-facing asset was generated.
**Aligned with:** `/workspace/operations/WORKFLOW.md` §2 (Two-Stage Spec-Demo Rule) and `/workspace/operations/SPRINT_GCP_HIGGSFIELD_PLAN.md` (Executive Assistant, Dec 24, 2026). Where this guide differs from that plan, §9 explains why.

---

## 1. Verdict in one screen

| Decision | Verdict | Why |
|---|---|---|
| **Buy Higgsfield now (Sprint 1, pre-revenue)?** | **SKIP** | Stage 1 outreach demos go to prospects who haven't paid. They must be cheap, fast and repeatable across dozens of leads, with a hero payload under 2 MB. A subscription adds fixed cost and video weight without helping a prospect decide to take a call. |
| **After Client #1 closes (deposit + $90/mo retainer)?** | **WAIT → then BUY one month** | Stage 2 is where motion pays off: a 4–6 s muted ambient hero loop animated from the **client's real photos**. Start with **one month of Plus on monthly billing ($47 first month, then $59)**. Cancel if it isn't earning its keep. Don't buy annual. |
| **Higgsfield API (pay-as-you-go)?** | **SKIP for now** | It's built for automation inside a product. Stage 2 volume is a handful of hero clips a month, which the web app covers. The minimum top-up is $5. |
| **GCP Vertex AI (Imagen / Veo)?** | **Don't plan around it** | The $300 Free Trial credit **can't pay for Gemini platform (Vertex AI) services** if the trial was started, or the account upgraded, **on or after Nov 16, 2026**. Also, **Imagen 3, Imagen 4, Imagen 4 Ultra, Veo 2 and Veo 3 were discontinued June 30, 2026**. |
| **Grok / box native image generation** | **KEEP as the Stage 1 default** | This is what already produced the bespoke stills in `/workspace/operations/assets/<slug>/`. No new subscription. |

**Bottom line:** Stage 1 stays on designed stills and CSS motion. Higgsfield becomes a Stage 2 tool, bought one month at a time, once a paying client exists.

---

## 2. What Higgsfield is (late 2026)

Higgsfield is a multi-model creative platform. It runs its own models alongside third-party ones, in one web app, plus an MCP/CLI for agents and a separate developer API. [S1][S12][S13]

### 2.1 Video models and tools
| Model / tool | Maker | What matters for demos | Source |
|---|---|---|---|
| **Higgsfield DoP** (Director of Photography; listed as "Higgsfield Standard" in the model picker) | Higgsfield | **Image-to-video from one keyframe.** You pick a camera/effect preset. **Clip length is 3 or 5 seconds.** It can't generate from text alone. This is the core Stage 2 tool for animating a client's real photo. | [S6] |
| **Cinema Studio** (2.0–4.0; 4.0 is the default) | Higgsfield | A filmmaking workspace with camera, lens, aperture, lighting (6 presets), 50+ color palettes, and camera moves such as POV, Robot Arm and Helicopter Shot. 4.0 makes clips up to 30 s and takes up to 50 references. **Every current version generates native audio**, so strip it for web heroes. | [S7] |
| **Camera Controls** preset library | Higgsfield | 60+ named moves, including **Static, Dolly In/Out/Left/Right, Super Dolly In/Out, Crane Up/Down, Crane Over The Head, Jib Up/Down, Crash Zoom In/Out, Dolly Zoom, 360 Orbit, Arc Left/Right, FPV Drone, Bullet Time, Pan, Tilt, Handheld, Focus Change, Overhead, Lazy Susan, Hyperlapse, Timelapse Landscape**. | [S8] |
| **Kling** 2.5 Turbo → 4.5 Preview | Kuaishou | Multi-shot and stylized clips. Kling 4.0 goes up to 4K and 30 s. Start and end frames are optional. | [S9] |
| **Seedance** 2.0 → 2.5 (+ Flash, Edit) | ByteDance | Realistic motion. 2.5 makes 4–30 s clips from a 480p draft up to 4K, with native audio. 2.5 is on Plus and above, not Starter. | [S10] |
| **Wan** 2.2 → 3.0, Happy Wan | Alibaba | **Strong first and last frame control.** Happy Wan makes 2–45 s clips up to 1080p and is on Plus and above. | [S11] |
| **Veo, Sora 2, MiniMax Hailuo, Grok Imagine, MAGI-2, Muse** | Third parties | Also offered. Higgsfield's index lists Sora, Kling, Veo, WAN and Seedance, and the model guide lists Veo and MiniMax Hailuo. [S1][S14] | [S1][S14] |

### 2.2 Image models
- **Higgsfield Soul / Soul 2.0 / Soul Cinema** are Higgsfield's own image models. Soul Cinema has a built-in cinematic look and is recommended as a keyframe source for video. Soul supports aspect ratios 9:16, 3:4, 2:3, 1:1, 4:3, 16:9 and 3:2, at 1.5K or 2K quality, with batches of 1–4. [S15][S16]
- **Third-party image models:** Nano Banana (including Nano Banana 3), FLUX.2 Pro, GPT Image 2.6, Seedream 5.0, Kling Image 4.0, Recraft. The image page says output goes **up to 8K depending on model**. [S17][S3]

### 2.3 Looping and ambient video
- **I found no dedicated "seamless loop" feature** in Higgsfield's help center or product pages.
- **How to build a loop anyway (production technique, not a Higgsfield feature):**
  1. Use a model with **Start & End Frame** control and set **the same image as both the start and end frame**. The clip then returns to its opening frame. Supported on Kling, Wan/Happy Wan (Frames mode) and MAGI-2. **Start & End Frame control requires a paid plan.** [S9][S11][S18]
  2. Or use **DoP** for a 3–5 s slow move, then make the loop in post with ffmpeg: a short crossfade from the tail back into the head (see §8).
- Ambient motion (steam, pour, light drift) loops best when the camera move is small. Big moves such as Crash Zoom or FPV make the loop point obvious.

### 2.4 Speed
- Higgsfield's help center: generation "usually takes a few minutes. Images are usually faster, while video can take longer, especially at higher resolutions." [S19]
- Higgsfield's own benchmark (published Jul 24, 2026), median time for an 8 s clip including queue: **Kling ~1.5 min, WAN ~1.5 min, Veo (1080p) ~2 min, Seedance ~3.5–4 min**. Queues run longer during US evening hours (about 01:00–08:00 UTC). [S20]

### 2.5 Watermarks
- **Free plan:** generations "can carry a visible Higgsfield watermark." Upgrading later doesn't clean files already made on the free plan; they have to be regenerated. [S18]
- **Any paid plan:** no visible watermark, including on free-generation and Unlimited outputs. [S21]
- **Invisible markers:** Higgsfield "may embed invisible, machine-readable markers or metadata," and may add C2PA-style provenance signals. These aren't removed by upgrading. [S21][S5 §6.4]

---

## 3. Pricing (official, US, USD)

Source: https://higgsfield.ai/pricing.md, which says "Last updated: 2026-12-25", read Dec 24, 2026 ET. [S3] The interactive page https://higgsfield.ai/pricing is showing a **Christmas Sale** banner ("Save up to 70% on premium plans", generation-price discounts "until Jan 3"). [S2] Sale prices are temporary, so the table uses the prices in pricing.md.

### 3.1 Individual plans
| Plan | Credits / month | Monthly billing | Annual billing |
|---|---:|---|---|
| **Free** | 0 | $0 | $0 |
| **Starter** | 270 | $19/mo | $19/mo (billed $228/yr) |
| **Plus** | 1,200 | $47 first month, then $59/mo | $30/mo (billed $360/yr) |
| **Ultra** | 3,000 | $79 first month, then $129/mo | $45/mo (billed $540/yr) |
| **Ultra** | 6,000 | $150 first month, then $250/mo | $80/mo (billed $960/yr) |
| **Ultra** | 9,000 | $225 first month, then $375/mo | $115/mo (billed $1,380/yr) |

There are **no plans named Basic, Pro, Ultimate or Creator** on the current pricing page. Some help articles still mention "Basic" and "Pro" in passing (for example, the Seedance and Wan pages say a model "isn't included in Starter and Basic"). Treat those as leftover names. [S10][S11]

### 3.2 Business plans
| Plan | Seats | Credits / seat / month | Monthly | Annual |
|---|---|---:|---|---|
| Team | 2–9 | 1,000 | $55/seat/mo | $45/seat/mo |
| Scale | 5–15 | 2,500 | $119.99/seat/mo | $80/seat/mo |
| Enterprise | custom | custom | custom | custom |

Only **Enterprise** lists **indemnification** and **no training on your data**. Team and Scale explicitly list both as "Not included." [S3]

### 3.3 Plan details that matter for us
- **Free:** a limited set of models, one generation at a time, no monthly credits, and a possible visible watermark. No Soul ID, no Start & End Frame control, no Credit Packs. [S18]
- **Starter:** "Access to selected models only." Includes Seedance 2.0 Fast and Mini, 300 free Soul 2.0 & Cinema generations, and unlimited Seedream 5.0 Lite and Flux.2 Pro 1K. Parallel limit is 2 videos and 4 images. [S3]
- **Plus:** "All models & features," including all Seedance models. [S3]
- **Credits don't roll over.** Subscriptions renew automatically. Prices exclude tax. [S3]
- **"Unlimited" is for personal, human use only.** "Automation tools, credential sharing, or reselling access are strictly prohibited." Unlimited also runs only on higgsfield.ai, not through MCP, CLI, Canvas or Supercomputer. **Don't plan bot-automated batches on Unlimited.** [S3]
- **Credit cost per generation isn't published as a fixed table.** Higgsfield says the cost "is shown on the Generate button before you confirm" and varies by model, resolution and duration. [S22] The plan cards give approximate monthly yields. For example, Plus (1,200 credits) is listed as about "2,400 images Nano Banana 3", "80 videos Seedance 2.5" and "240 videos Happy Wan". That implies roughly 0.5 credit per Nano Banana 3 image, 15 per Seedance 2.5 video and 5 per Happy Wan video, but the cards don't state the resolution or length behind those counts. [S2]
- **Derived credit value** (my arithmetic, list prices): Starter $19 / 270 ≈ **$0.070 per credit**. Plus monthly $59 / 1,200 ≈ **$0.049**. Plus annual $30 / 1,200 = **$0.025**.

### 3.4 Higgsfield API (separate product, separate billing)
- Pay-as-you-go from a prepaid USD balance. **Minimum top-up $5.** Funds expire one year after they're added. Video is priced per second, images per image, and **DoP per generation**. You're charged only for successful generations. [S13]
- Regular ("from") prices on https://open.higgsfield.ai/pricing. A Christmas sale runs until **Jan 1, 2027, 00:00 UTC**. [S23]

| Model | Regular | Sale (until Jan 1) |
|---|---:|---:|
| Happy Wan | from $0.050/s | from $0.023/s |
| Kling 4.5 Preview | from $0.049/s | from $0.034/s |
| Seedance 2.0 | from $0.080/s | from $0.056/s |
| Seedance 2.5 | from $0.118/s | from $0.082/s |
| Cinema Studio 4.0 | from $0.206/s | from $0.144/s |
| Soul 2 (image) | from $0.003/img | from $0.002/img |
| Soul Standard (image) | from $0.094/img | from $0.066/img |

- Concurrency: **2 concurrent generations on a new account**, 10 at ≥$25 added, 20 at ≥$100. [S23] (The API help article says creating a key "unlocks 20 concurrent requests." The pricing page is the more specific source, so plan on 2.) [S13]

---

## 4. Commercial licensing and terms

From Higgsfield's Terms of Use (last updated Dec 16, 2026) and its help-center article on ownership. [S4][S5]

| Question | Answer | Source |
|---|---|---|
| Who owns outputs? | The user. "Company does not claim ownership of any of your Inputs or Outputs, nor does it restrict your commercial use of Outputs." | [S5 §4.4] |
| Can outputs go into paid client work (B2B sites, retainers)? | **Yes.** The help center lists "client work and deliverables" as commercial use. Rights "survive cancellation," and you "may transfer or sublicense your rights in Outputs to your clients." | [S4][S5 §4.4] |
| Are commercial rights limited to paid plans? | **No.** "The Terms of Use do not tie commercial use rights to a specific plan." In practice, free-plan output can carry a visible watermark, which isn't suitable for client sites. **Use a paid plan for anything a client sees.** | [S4][S18] |
| Is there IP indemnity? | **Not on individual, Team or Scale plans.** Users indemnify Higgsfield. Only Enterprise lists indemnification. Higgsfield disclaims warranties on originality and non-infringement, and the user is "solely responsible for conducting any necessary rights clearances." | [S5 §12, §13.2][S3] |
| Training on our content? | Higgsfield may use inputs and outputs to train its models, except under an Enterprise agreement. Deleting the content or account stops this going forward. **Client photos uploaded to Higgsfield can be used for training.** Tell the client, or use Enterprise if that's a concern. | [S5 §4.4][S4] |
| Third-party models | Models from third-party providers carry that provider's acceptable-use policies too, and "the more restrictive terms govern." | [S5 §8] |
| Likeness and consent | You need consent from every person whose face or voice appears in uploaded media. **Don't upload client staff or customer photos with identifiable faces without written consent.** | [S4][S5 §4.2] |
| Exclusivity | Outputs aren't guaranteed unique. Other users may get similar results. | [S5 §4.4] |
| Attribution / AI disclosure | No attribution required. Disclose AI generation "where required by applicable law," and don't strip provenance markings. | [S4][S5 §5.5] |
| Model training ban | Outputs can't be used to train other AI models. | [S4] |

---

## 5. Google Cloud image and video: current state (and corrections)

### 5.1 The $300 Free Trial credit
Google's Free Trial page says: *"The $300 credit can't pay for Gemini platform (formerly known as Gemini Enterprise Agent Platform, Vertex AI) services if you sign up for a free trial or upgrade to a paid account on or after November 16, 2026."* [S24] It also excludes the Gemini API in AI Studio and partner models offered as a managed API.

**Implication:** treat Vertex image and video generation as **paid out of pocket** unless Wade confirms in Console → Billing that the trial billing account started before Nov 16, 2026 and wasn't upgraded on or after that date. This matches `SPRINT_GCP_HIGGSFIELD_PLAN.md` §0.

### 5.2 Model lifecycle: Imagen 3/4 and Veo 2/3 are retired
Google's model pages list these discontinuation dates: [S25][S26]

| Model | Status |
|---|---|
| imagen-3.0-generate-001 / -002 | Retired **June 30, 2026** (replacement: gemini-2.5-flash-image) |
| imagen-4.0-generate-001, imagen-4.0-ultra-generate-001, **imagen-4.0-fast-generate-001** | Discontinued **June 30, 2026** |
| veo-2.0-generate-001, veo-3.0-generate-001, veo-3.0-fast-generate-001 | Retired **June 30, 2026** (replacement: Veo 3.1) |
| veo-3.1-generate-001, veo-3.1-fast-generate-001 | Active, retirement "May 4, 2027 or later" |
| veo-3.1-lite-generate-001 | Listed as **preview** in the video docs |
| Gemini image models (gemini-2.5-flash-image, gemini-3.1-flash-image, gemini-3-pro-image, gemini-nano-banana-2.1, gemini-nano-banana-3) | Active |

**Correction to flag:** `SPRINT_GCP_HIGGSFIELD_PLAN.md` §9 and `finance/run_gcp_roi_model.py` still price Stage 1 stills on **Imagen 4 Fast ($0.02)**. Imagen 4 Fast is discontinued, so that path isn't available. The pricing page still lists Imagen rows, but the model lifecycle pages govern availability. [S26][S27]

### 5.3 Current Google prices (list, USD) [S27]
**Images (current Gemini image models, approximate per-image output cost):**
| Model | ~1K image | ~2K image |
|---|---:|---:|
| Gemini Nano Banana 3 | $0.034 | $0.05 |
| Gemini Nano Banana 2.1 | $0.034 | $0.05 |
| Gemini 3.1 Flash-Lite Image | $0.034 | n/a |
| Gemini 3.1 Flash Image (Nano Banana 2) | $0.067 | $0.101 |
| Gemini 3 Pro Image (Nano Banana Pro) | $0.134 | $0.134 |

*Legacy rows still shown on the pricing page:* Imagen 4 Fast $0.02, Imagen 4 $0.04, Imagen 4 Ultra $0.06, Imagen 3 $0.04, Imagen 3 Fast $0.02. These are discontinued (see §5.2).

**Video (Veo).** Google's table labels prices "$X / 1 count" without naming the unit. Third-party December 2026 trackers read one count as one second of video, and the clip costs below assume that. [S27][S28]

| Model | Output | Price / count | 6 s clip (if per second) |
|---|---|---:|---:|
| Veo 3.1 Lite, video only | 720p | $0.03 | $0.18 |
| Veo 3.1 Lite, video only | 1080p | $0.05 | $0.30 |
| Veo 3.1 Fast, video only | 720p | $0.08 | $0.48 |
| Veo 3.1, video only | 720p/1080p | $0.20 | $1.20 |
| Veo 3.1, video + audio | 720p/1080p | $0.40 | $2.40 |

For muted hero loops, use **video only**. Audio roughly doubles the Veo 3.1 price and gets stripped anyway.

### 5.4 Indemnity and watermarking
- **Indemnity:** Google's Generative AI Indemnified Services list covers the "Gemini platform API (formerly … Vertex AI) used with **generally available** versions of" Gemini, **Imagen** and **Veo**. Preview models such as Veo 3.1 Lite (preview) aren't covered by that wording. [S29]
- **Watermark:** Imagen docs say a digital **SynthID** watermark is added by default (`addWatermark` defaults to true). [S30] DeepMind announced SynthID watermarking for Veo videos in 2024. I didn't find a current Vertex-specific Veo watermark statement, so treat Veo output as likely carrying an invisible SynthID mark. [S31]

---

## 6. Stage rules applied to visuals

**Stage 1 (pre-call outreach demo):** uses only verified public Google basics. Visuals must be **cheap, fast, repeatable across dozens of leads, and mobile-fast (hero payload under 2 MB)**.
- Use **designed stills** from the native Grok/box image generation already in `/workspace/operations/assets/<slug>/`, plus CSS motion (slow Ken Burns scale, gradient scrims).
- **No video hero in Stage 1.**
- **Honesty rule:** never present AI imagery as the business's actual food, staff, storefront or work. Stage 1 visuals should read as a design preview. Don't render fake menu text, prices, signage with the business name, or reviews.

**Stage 2 (after the client closes and pays the deposit + $90/mo):** **real client photos come first.** AI motion is an enhancement, not a replacement:
- Animate the client's own hero photo into a **4–6 s muted ambient loop** (image-to-video with DoP, or start=end frame on Kling/Wan).
- Add short atmospheric B-roll only where it genuinely lifts a $2,400–$9,500 build (Standard $2,400–$3,800, Premium $5,000–$9,500 per `sales-outreach-playbook.md`).
- Get the client's OK on any AI-animated version of their photos, and avoid identifiable faces unless they consent.

---

## 7. Vertical creative recipes (Stage 2, from client photos)

General rules for all four verticals: slow moves only, no faces or hands in close-up unless they're real and consented, no generated text, no logos, and a locked-off or very slow camera. Keep motion subtle enough that the loop point disappears. Draft at low resolution first, then render the final.

### 7.1 Restaurants
- **Shot:** the client's plated dish, a steaming bowl, or a pour, in warm editorial window light.
- **Motion:** **Static** or **Dolly In** (slow) from DoP, 5 s. Steam drift and a slow push-in read as premium.
- **Loop:** start=end frame on Kling/Wan, or a crossfade loop in post.
- **Avoid:** hands plating (uncanny fingers), faces of diners, menus or chalkboards with text, invented dishes the restaurant doesn't serve.
- **Grade:** warm highlights, natural saturation. No teal-orange blockbuster grade.

### 7.2 Nail salons and spas
- **Shot:** the client's manicure table, polish bottles, botanicals, towels, or a finished set on a tray. **Prefer shots without hands.**
- **Motion:** **Dolly Left/Right** or **Pan** (slow), or **Focus Change** from foreground botanicals to the table.
- **Avoid:** close-ups of fingers or hands being worked on. AI motion often distorts fingers, and distorted hands on a nail salon's site destroy trust. Also avoid spa clichés like floating petals.
- **Grade:** soft, bright, calm. Match the salon's real palette.

### 7.3 Auto repair shops
- **Shot:** the client's clean service bay, a wheel or brake detail, tools on a bench, or a lift.
- **Motion:** **Truck/Dolly Left or Right** slow pan, or **Static** with light shifting. Keep it grounded and industrial.
- **Avoid:** sci-fi gloss, sparks flying everywhere, chrome fantasy lighting, mechanics' faces and hands, and brand badges or license plates that could raise trademark or privacy issues.

### 7.4 Local bars and grills
- **Shot:** the client's bar top, tap handles, a pint being poured, neon, or wood grain in amber light.
- **Motion:** **Dolly In** slow, or **Static** with the pour as the only motion. Depth from neon and wood.
- **Avoid:** crowds and faces, brand names on taps or bottles (trademark), fast moves, and heavy lens flares.

### 7.5 Prompt skeleton (image-to-video)
> "[Subject from the client's photo] in [their real setting]. Subtle ambient motion: [steam rising / light drifting / slow pour]. Camera: [static / very slow dolly in]. Natural, true-to-life lighting, documentary realism. No people, no hands, no text, no logos."

Negative guidance: distorted fingers, extra limbs, morphing objects, text, watermark, flicker.

---

## 8. Web performance rules for hero video (Stage 2)

These are studio delivery rules, not vendor specs.
- **Length:** 4–6 s loop. **Muted, no audio track** (`-an`). Never autoplay with sound.
- **Encode:** H.264 MP4 (`libx264`, CRF ~26–28, `preset slow`, `pix_fmt yuv420p`, `-movflags +faststart`) plus a WebM (VP9) alternate. Target **≤1.5 MB desktop, ≤800 KB mobile**. Serve a 720p or smaller mobile source.
- **Markup:** `<video autoplay muted loop playsinline poster="hero-poster.jpg" preload="metadata">`. The poster is the LCP candidate, so compress it to **≤200 KB** (AVIF/WebP).
- **`prefers-reduced-motion: reduce`:** don't autoplay. Show the poster still instead (CSS/JS swap).
- **Mobile and data saver:** consider showing the poster only on small screens or slow connections.
- **Total hero payload under 2 MB** including poster, fonts and CSS.
- **ffmpeg loop crossfade example:**
  `ffmpeg -i in.mp4 -filter_complex "[0]split[a][b];[a]trim=start=0.5,setpts=PTS-STARTPTS,fps=24[main];[b]trim=end=0.5,setpts=PTS-STARTPTS,fps=24[head];[main][head]xfade=transition=fade:duration=0.5:offset=4.0" -an -c:v libx264 -crf 27 -movflags +faststart hero.mp4`
  Adjust the offset to clip length minus the crossfade. The `fps=24` filters are required, because `xfade` fails on the undefined frame rate that `trim` leaves behind. Tested on the box with ffmpeg 7.1.
- **QA:** Marketing Bot runs real desktop and mobile screenshot QA, including playback, loop seam, poster flash and reduced-motion behavior, before anything is cleared.

---

## 9. Head-to-head matrix

| | **Higgsfield (web app)** | **GCP Gemini platform (Vertex AI)** | **Grok / box native image generation** |
|---|---|---|---|
| Best at | Directed image-to-video (DoP presets), start/end frame loops, many models in one UI | API automation, GA-model indemnity, per-use billing | Fast bespoke stills for Stage 1, already in the workflow |
| Stills | Soul 2.0 / Nano Banana 3 on a paid plan (credit-based) | Nano Banana 3 ~ $0.034 per 1K image. Imagen 3/4 discontinued | Existing pipeline, no new subscription |
| Motion | DoP 3 or 5 s image-to-video; Kling/Wan start=end frame | Veo 3.1 family, per second | None (use CSS motion) |
| Entry cost | $19/mo Starter or $47 first month of Plus | Pay per use. **$300 credit excluded for trials from Nov 16, 2026** | $0 incremental |
| Commercial client use | Allowed on all plans; visible watermark possible on Free | Google Cloud terms; indemnity for GA Imagen/Veo | Internal generation; review outputs for artifacts |
| Training on uploads | Yes, unless Enterprise | Not assessed here | n/a |
| Automation | Unlimited bans automation; API is separate and prepaid | Strong (API) | Agent-driven |
| Stage 1 fit | Poor | Poor to conditional | **Best** |
| Stage 2 fit | **Best for directed loops from client photos** | Good if paid and automated at volume | Stills and poster frames |

### Cost per demo (estimates, labeled)
- **Stage 1 still-only demo:** about $0 incremental with native generation. Google alternative: about 3–4 stills × ~$0.034 ≈ **$0.10–$0.14** on Nano Banana 3, paid out of pocket unless the credit check passes.
- **Stage 2 hero loop on Higgsfield Plus monthly:** one month is $47 (first month), then $59. If a 5 s loop takes a few drafts, the marginal credit cost is small next to the subscription. The exact per-clip credit cost shows on the Generate button, so record it on the first real job. Spread over even 2–3 Stage 2 clients a month, the subscription is a few dollars per client.
- **Stage 2 hero loop on the Higgsfield API (regular prices):** a 6 s Happy Wan clip is about 6 × $0.050 = **$0.30**, plus drafts. DoP is priced per generation, but I didn't find its rate on the public catalog pages.
- **Stage 2 hero loop on Veo 3.1 Lite video-only 720p:** about **$0.18** per 6 s, plus retries. It's preview, so no indemnity.

### Where this guide differs from `SPRINT_GCP_HIGGSFIELD_PLAN.md`
1. **Imagen 4 Fast is discontinued (June 30, 2026).** The plan's "allow Imagen 4 Fast stills if the credit covers Vertex" option isn't available. Use native stills for Stage 1 regardless of the credit check.
2. **Entry plan:** the plan suggests starting with Plus. I agree Plus is the right Stage 2 plan because Starter has "selected models only" and excludes Seedance 2.5 and Happy Wan. Starter ($19) is a fallback only if the first Stage 2 job needs just DoP and Soul. Check model access on the pricing comparison before buying.
3. Everything else lines up: no Higgsfield for Stage 1, Vertex treated as not covered until the billing check, real client photos first in Stage 2, and no fake depictions of a real business.

---

## 10. Buy / Wait / Skip for Wade

- **Now (Sprint 1, pre-revenue): SKIP.** Don't buy Higgsfield, and don't pay for Veo. Ship Stage 1 demos with native stills and CSS motion. Keep the hero under 2 MB.
- **Optional, $0:** Wade checks Console → Billing for the trial start date. This only affects whether Google generation could be credit-funded. It doesn't change the Stage 1 recommendation.
- **After Client #1 pays the deposit: BUY one month of Plus (monthly, $47 first month).** Use it for that client's Stage 2 hero loop from their real photos, and optionally one flagship loop per vertical for reuse. Log the actual credits per clip. Cancel before renewal if no second Stage 2 job is queued.
- **Later: revisit the API** only if Stage 2 volume makes manual generation a bottleneck.

---

## 11. Stage 2 production checklist
1. Collect the client's real photos and written permission to animate them. No identifiable faces without consent.
2. Pick the hero photo. Clean it up (crop, exposure) before animating.
3. Generate with DoP (Static or slow Dolly, 5 s) or start=end frame on Kling/Wan. Draft low-res first.
4. Review for artifacts: hands, faces, text, morphing, flicker. Reject anything uncanny.
5. Build the loop, strip audio, encode MP4 + WebM, export the poster, and check sizes against §8.
6. Add reduced-motion fallback. Run desktop and mobile visual QA.
7. Get client approval before publishing. Log the milestone to #brand-design.

---

## 12. Sources (read Dec 24, 2026 ET)
- [S1] Higgsfield llms.txt index: https://higgsfield.ai/llms.txt
- [S2] Higgsfield pricing (interactive, Christmas Sale banner): https://higgsfield.ai/pricing
- [S3] Higgsfield pricing (Markdown, "Last updated: 2026-12-25"): https://higgsfield.ai/pricing.md
- [S4] Who owns my generations, and can I use them commercially?: https://higgsfield.ai/creator-hub/help-center/account/who-owns-my-generations-and-can-i-use-them-commercially
- [S5] Higgsfield Terms of Use (Last updated Dec 16, 2026): https://higgsfield.ai/terms-of-use-agreement
- [S6] How do I use DoP?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-dop
- [S7] How do I use Cinema Studio?: https://higgsfield.ai/creator-hub/help-center/tools/how-do-i-use-cinema-studio
- [S8] Camera Controls: https://higgsfield.ai/camera-controls
- [S9] How do I use Kling?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-kling
- [S10] How do I use Seedance?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-seedance
- [S11] How do I use Wan?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-wan
- [S12] What is Higgsfield MCP?: https://higgsfield.ai/creator-hub/help-center/integrations/what-is-higgsfield-mcp
- [S13] What is the Higgsfield API?: https://higgsfield.ai/creator-hub/help-center/integrations/what-is-the-higgsfield-api
- [S14] Which AI model should I use?: https://higgsfield.ai/creator-hub/help-center/ai-models/which-ai-model-should-i-use
- [S15] How do I use Soul?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-soul-to-generate-images
- [S16] How do I use Soul Cinema?: https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-soul-cinema
- [S17] Higgsfield AI Image: https://higgsfield.ai/ai-image
- [S18] What does the free plan include?: https://higgsfield.ai/creator-hub/help-center/plans/what-does-the-free-plan-include
- [S19] How do I create my first generation?: https://higgsfield.ai/creator-hub/help-center/getting-started/how-do-i-create-my-first-generation
- [S20] How long does AI video generation take (Jul 24, 2026): https://higgsfield.ai/blog/how-long-ai-video-generation-takes
- [S21] Why is there a watermark?: https://higgsfield.ai/creator-hub/help-center/credits/watermark-and-how-to-remove
- [S22] How do credits work?: https://higgsfield.ai/creator-hub/help-center/credits/how-credits-work
- [S23] Higgsfield API pricing and concurrency: https://open.higgsfield.ai/pricing
- [S24] Google Cloud Free Trial features: https://cloud.google.com/free/docs/free-cloud-features
- [S25] Model versions and lifecycle: https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions
- [S26] Imagen 4 model page (discontinuation June 30, 2026): https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/imagen/4-0-fast-generate-001
- [S27] Gemini platform pricing (Imagen, Veo, Nano Banana): https://cloud.google.com/vertex-ai/generative-ai/pricing
- [S28] Third-party per-second reading of Veo pricing: https://benchlm.ai/media-pricing/veo and https://endless.app/blog/veo-pricing
- [S29] Generative AI Indemnified Services: https://cloud.google.com/terms/generative-ai-indemnified-services
- [S30] Imagen generation docs (SynthID watermark default): https://cloud.google.com/vertex-ai/generative-ai/docs/image/generate-images
- [S31] DeepMind SynthID video watermarking announcement: https://deepmind.google/blog/watermarking-ai-generated-text-and-video-with-synthid/
- Internal: `/workspace/operations/WORKFLOW.md`, `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`, `/workspace/operations/SPRINT_GCP_HIGGSFIELD_PLAN.md`, `/workspace/operations/sales-outreach-playbook.md`

### Not publicly verified
- A fixed credit cost per Higgsfield web generation for each model. It's shown on the Generate button only.
- DoP's per-generation API rate. It wasn't on the public catalog pages I read.
- `SPRINT_GCP_HIGGSFIELD_PLAN.md` cites approximate web credit costs (for example, DoP Lite ~3 credits per 3 s, DoP Standard ~7). I couldn't find those figures on Higgsfield's public pricing pages, so this guide doesn't rely on them.
- Whether Wade's GCP trial predates Nov 16, 2026.
