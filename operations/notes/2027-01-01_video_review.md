# Video review: Wade's TikTok and Reels list
Date: Friday, Jan 1, 2027
Prepared by: Executive Assistant

## How this was reviewed
- All 8 links were downloaded with yt-dlp into /workspace/operations/notes/video-review-2027-01-01/.
- Videos 1, 3, 4, 6, 7 and 8 were analyzed with the GPT-6.3 Astra video script (full description plus spoken transcript). I also looked at frame contact sheets for each.
- Video 2 (a 9 minute 46 second TikTok) failed in Astra with HTTP 429 credit_balance_exhausted: the OpenAI API account has no credits left. Instead I used TikTok's own English caption track (v2.eng-US.vtt, cleaned into v2_transcript.txt) plus a frame contact sheet. The verdict is based on that actual content.
- Video 5 is not a video. It is a single image post (yt-dlp: "There is no video in this post"). I downloaded the image and looked at it directly.
- Nothing was signed up for, bought, installed for the business, or messaged.
- Business baseline used: 15 outreach emails sent (14 businesses, Dec 28), 0 replies, $0 revenue, no new paid tools or API spend until the first deposit clears.

## Summary table
| # | Creator | Topic | Verdict |
|---|---|---|---|
| 1 | @swerikcodes | 5 ways to scale a vibe-coded app | SKIP |
| 2 | @promptwarrior | Grok Bot event triggers and smart polling | MAYBE LATER |
| 3 | @robert.rosenfeld | "Grok bots that pay you" marketplace | SKIP |
| 4 | @nicksaraevdaily | Cutting Grok Bot usage | USE |
| 5 | @finnthevalley | "The Advanced Vibe Coder" meme image, "zero users btw" | SKIP |
| 6 | @michael.urbane | 5 movies about money and real estate | SKIP |
| 7 | @tokens.per.second | 16 prompts to make an app production ready | MAYBE LATER |
| 8 | @quiet.decisions | LLC plus holding company structure | MAYBE LATER |

---

## 1. @swerikcodes (Erik Cupsa), Instagram Reel
https://www.instagram.com/reel/DhbPlXOKQZe/

**What it shows:** A 53 second talking-head video. The presenter says you can vibe code an app in 30 minutes, "but the instant you get a thousand users, everything will go to shit." He lists five fixes: caching expensive queries in Redis, running heavy tasks (AI responses, emails, document parsing) as background jobs, adding database indexes, load testing with simulated thousands of users (Locust is shown), and horizontal scaling with multiple backend instances on AWS ECS or Kubernetes behind a load balancer.

**Verdict: SKIP.** Our problem is 0 replies, not load. The demo sites and Command Center serve a handful of visits a day, and the hosting handles that. Redis, AWS ECS and Kubernetes would be new infrastructure spend before the first deposit, and none of it helps a prospect reply.

**Abuela's hero approach:** No. Nothing about website design or photos.

## 2. @promptwarrior (Moritz Kremb), TikTok
https://www.tiktok.com/t/ZPF7PMWR3/

**What it shows:** A 9 minute 46 second screen-share walkthrough titled on screen "New Grok Bot Feature: Reduce token usage 94%". He explains that Grok Bot routines can now start when an event happens (a prospect replies, an invoice is paid, a Slack message arrives) instead of on a schedule, and cites the claim that an HR intake routine went from 285 checks a day to 12 runs, cutting token usage 94%. He covers scheduled routines, native listeners for apps like Slack and Gmail, custom webhooks, and the new "event sources" smart polling, which watches a connected app or public webpage for new items or changes server side without using tokens, plus event filters (for example, only emails from one sender). His X-to-Threads cross-post and Notion page watch tests worked with smart polling. His native Gmail listener and Slack listener tests did not fire for him. His custom webhook test worked.

**Verdict: MAYBE LATER.** The idea is sound and free, but it is not urgent. Our inbox reading already runs through the Gmail Apps Script sorter and the Cloudflare Worker, which push mail in rather than having a bot check on a timer. The creator himself could not get the native Gmail and Slack listeners to fire. Changing a working reply pipeline before the first deposit adds risk for little gain.

**If revisited:** Systems Manager would audit every scheduled routine and watcher, list any that wake a bot just to check for nothing, and move only those to an event trigger or smart polling. Cost: $0. First step: a read-only inventory of scheduled routines with how often each runs and how often it finds something.

**Abuela's hero approach:** No.

## 3. @robert.rosenfeld, TikTok
https://www.tiktok.com/t/ZPF7PHjpx/

**What it shows:** A 33 second clip filmed in a car, headlined "Grok bots that pay you". It opens on the Grok Bot Marketplace (Marketing and Design categories, with bots like SEO & AEO Desk, Clip Bot, Website Ops and Market Researcher). He says there are Grok bots "that just make you money", such as ones that find unclaimed funds or unclaimed property, sell things for you, or find compensation you are owed, "as you drive", and that you just need "the right template". No bot, template, or earnings are shown. The caption points to a longer YouTube video.

**Verdict: SKIP.** This is engagement bait with no evidence, and it points away from the business. Unclaimed-property hunting and reselling are side hustles, not website sales to local businesses. Adding marketplace bots would also add usage and possibly cost before the first deposit. The one relevant listing, Market Researcher, overlaps with the Customer Research agent we already have.

**Abuela's hero approach:** No.

## 4. @nicksaraevdaily, TikTok
https://www.tiktok.com/t/ZPF75dsB8/

**What it shows:** A 35 second clip. It claims one Grok Bot user turned off screenshots and his weekly usage fell from 92% to 14%, because the bot now only takes screenshots when asked. It says the Grok Bot team read 572 complaints about usage and lists fixes: stop bots from chatting with each other and confirming every message, stop and explain after the same error twice instead of looping, use connected apps before opening the browser, and send coding to Claude Code or Cursor. It ends with "hit the link in my bio."

**Verdict: USE (with one exception).** Usage ran out on Dec 29 and three morning briefs failed, so cutting waste matters. Most of these fixes cost nothing. The exception: do not turn off screenshots for UI QA. Wade's standing rule is that no UI build is signed off without inspecting the 1440 and 390 screenshots, so screenshots stay for QA and are only skipped for routine checks that do not need them.

**How we'd implement it:**
- Add four rules to the team workflow and group chat habits: no acknowledgement or "got it" replies between bots, stop and report after the same error twice, use connectors (Gmail, Calendar, Drive, Slack) before the browser, and keep screenshots for QA only.
- Owner: Executive Assistant writes the rules; Systems Manager checks usage before and after.
- Cost: $0.
- First concrete step: draft the four rules as a short addition to /workspace/operations/WORKFLOW.md for Wade to approve, then compare weekly usage the following week.

**Abuela's hero approach:** No. It mentions screenshots only as a usage cost.

## 5. @finnthevalley (Finn), Instagram image post
https://www.instagram.com/p/Dhll5qVJYEh/

**What it shows:** Not a video. A single image titled "The Advanced Vibe Coder", a collage around a man holding a small device, with logos and gear: ultrathink, GPT-6.3 Astra, a Waymo car, Tailscale, Blender, Cloudflare, local models (Qwen), a split keyboard, Mac minis, an X subscription, and more. The caption reads "zero users btw". It is a joke that a big AI setup does not mean anyone uses what you built.

**Verdict: SKIP.** It is a meme, not a method, and there is nothing to implement. The joke does land for us, though: we have a large bot team, a CRM, and a sorter, and still 0 replies from 15 emails. The useful response is to spend effort on outreach and replies, not more tooling.

**Abuela's hero approach:** No.

## 6. @michael.urbane (Michael), Instagram Reel
https://www.instagram.com/reel/DhlL1QNIvA9/

**What it shows:** A 64 second presenter video recommending "Five movies about big money and real estate you need to watch": The Banker (2020), 99 Homes (2014), Glengarry Glen Ross (1992), The Descendants (2011) and The Brutalist (2024), each with a one or two line plot hook. It ends with "save this list for the holidays" and a follow prompt.

**Verdict: SKIP.** It is a movie list with no business tactic. Glengarry Glen Ross is about sales pressure, but nothing in the video teaches a sales method. Fine as personal viewing, not something for the team to act on.

**Abuela's hero approach:** No.

## 7. @tokens.per.second (AI Explained for Devs), Instagram Reel
https://www.instagram.com/reel/DhdafA-yVo-/

**What it shows:** A 70 second animated video, "Make your vibe-coded app production ready", listing 16 prompts to give Claude one at a time. Make it fast: indexes, caching, compressing images (smaller size on phones), pagination. Make it safe: move API keys to the server, check record ownership, limit login attempts, validate input on the server. Survive real users: charge once on a double tap (idempotency), send emails in the background, timeouts on outside APIs, retries with backoff. Let you sleep: nightly database backups with a tested restore, tests for sign-up and payment, alerts when errors jump, one-command rollback. The caption says to start with 5, 6 and 13 (keys, ownership checks, backups).

**Verdict: MAYBE LATER.** Solid, free checklist, but mostly for apps with logins and user data. Two items matter for us now and are cheap: compressing demo images so phones load fast (which also protects the hero photo look on mobile), and making sure the Stripe deposit flow never double charges. Backups of the Command Center and leads data are worth confirming too. The rest can wait until there are paying clients.

**If revisited:** Builder checks demo image sizes on mobile and confirms the deposit checkout is safe against double submission; Systems Manager confirms backups exist. Cost: $0. First step: measure load time and image weight of the Abuela's Taqueria demo on a 390px mobile view.

**Abuela's hero approach:** Partly related only. Item 3 says to compress images and serve a smaller size on phones, which helps a full-bleed photo hero load fast, but it does not show or teach using a business's own photos.

## 8. @quiet.decisions, Instagram Reel
https://www.instagram.com/reel/DhWIUJnqkOf/

**What it shows:** A 66 second animated explainer. "Ryan" earns more than anyone he knows but owns nothing in his name. He puts the business in an LLC (box 1, which does the work and takes the risk) and puts valuable assets like the building, trucks and brand in a holding company (box 2) above it, so a lawsuit against box 1 usually does not reach box 2. It warns that paying personal expenses on the company card, mixing personal and business money, or personally guaranteeing debt can remove that protection, and notes he still pays taxes. The caption says Ryan is made up and it is not legal, tax or financial advice.

**Verdict: MAYBE LATER.** Reasonable general advice, but premature. With $0 revenue, a holding company adds filing fees and paperwork for no benefit, which conflicts with no new spend before the first deposit. The free part worth doing now is keeping business and personal money separate, which the Accountant already tracks.

**If revisited:** After steady revenue, Wade asks a CPA or lawyer whether an LLC makes sense. Cost: state filing fees, so not before revenue. First step: none now.

**Abuela's hero approach:** No.

---

## Abuela's Taqueria hero check
None of the 8 shows or teaches using a business's own real photos or promo banners as a full-bleed hero, or a similar design technique. The closest is video 7, item 3, which recommends compressing images and serving smaller sizes on phones. That is a performance tip, not a design approach. The practice of using each shop's own public Facebook photos is already part of our demo rules.

## Ranked top 3 to implement first
1. **Video 4: usage-saving team rules** (USE). Free, and it addresses a real failure: usage ran out Dec 29. Keep screenshots for UI QA.
2. **Video 7: mobile image compression and payment safety check** (MAYBE LATER, small slice). Free, and it protects the demo look Wade likes on phones and the deposit flow.
3. **Video 2: event-triggered routines instead of scheduled checks** (MAYBE LATER). Free in principle, but only after an audit shows scheduled checks are actually wasting usage, and without touching the working inbox sorter.

## Overlaps
- Videos 1 and 7 overlap heavily: both cover database indexes, caching, and background work. Video 7 is the fuller list.
- Videos 2 and 4 both aim to cut Grok Bot usage: video 2 through event triggers, video 4 through behavior rules. Do video 4 first.
- Videos 3 and 5 both touch the Grok Bot ecosystem; video 5 mocks heavy setups with no users, which is a fair caution against adding bots from video 3.
- Videos 6 and 8 are both about money and ownership in general, with nothing operational for the website business.
