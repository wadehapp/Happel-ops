# Happel Digital : Personal-Account Facebook DM Anti-Spam & Pacing Playbook

**Owner:** Wade Happel (`Wade Happel` · `Founder & CEO of ARTEX Data`)
**Target Launch:** Monday, December 28, 2026 (Touch 1 Outbound via Command Center "Copy DM & Open")
**Scope:** Cold B2B outreach from Wade's personal Facebook account to verified local Business Pages

---

## 1. Account Risk Profile (Why Pacing Matters on Day 1)
Wade's Facebook account (`profile.php?id=61555295490578`) has **38 friends** and was **just updated on Dec 24, 2026** (name change, headshot, bio, work, cover banner, plus a new browser session). Meta's automated trust scoring treats recently edited, lower-friend-count personal accounts with extra sensitivity during their first week of outbound messaging. Treating Monday Dec 28 as a **warm-up ramp** prevents temporary Messenger blocks (`You can't send messages right now`) and identity checkpoints.

---

## 2. Safe Daily DM Limits & Warm-Up Ramp
Never blast all leads in one sitting. Use this ramp on a personal account messaging **Business Pages**:

| Day | Max Cold Page DMs / Day | Batch Size | Spacing Between DMs | Gap Between Batches |
|---|---|---|---|---|
| **Mon Dec 28 (Day 1)** | **6  to  8 DMs** | 3 to 4 per batch | **3  to  5 minutes** | **90+ minutes** |
| **Tue Dec 29 (Day 2)** | **8  to  10 DMs** | 4 to 5 per batch | **2  to  4 minutes** | **60+ minutes** |
| **Wed Dec 30  to  Fri Jan 2** | **10  to  15 DMs** | 5 per batch | **2  to  3 minutes** | **60+ minutes** |
| **Steady State (Week 2+)** | **15  to  20 DMs max** | 5 per batch | **2+ minutes** | **45  to  60 minutes** |

- **Hard stop rule:** If Facebook shows *any* friction (captcha, "slow down" warning, message failed to send, or re-login prompt), **stop immediately for 24 hours**. Do not retry the same DM.
- **Send from one consistent device/network:** Do all Monday sends from Wade's usual desktop/phone rather than switching devices mid-batch.

---

## 3. Anti-Copy-Paste Rules (Avoiding Meta's Duplicate-Text Filter)
Meta's Messenger spam classifier hashes repeated message bodies and identical opening strings sent across multiple recipients in a short window.

1. **Always vary the first line (first 60 to 80 characters):** Never start two DMs with the same opener (e.g., don't send `"Hey [Name], I noticed you don't have a website..."` to every lead). Reference one specific, real detail per business:
   - *Taqueria San Jose:* Mention their recent reopening on Division Ave.
   - *Sandy's Donuts:* Mention their 14K-follower Leonard St page / holiday donut posts.
   - *Touch Nails & Spa:* Mention their 834 Google reviews on Celebration Dr.
   - *Broadway Bar & Grill:* Mention their 33-year Westside history / holiday hours post.
2. **Keep the locked close, vary the bridge:** Use Wade's locked Version B plain-English framing (never say "demo" : say "free sample website" with their services/menu, hours, reviews, and tap-to-call button), while varying 1 to 2 connecting words or sentence rhythm between sends.
3. **Never copy-paste instantaneously:** Open the Page, pause 10 to 15 seconds (skim their latest post), then send. Instantaneous `open m.me → paste → Enter → close tab` loops look automated.

---

## 4. Link-Safety Best Practices (`.apps.grok.bot` & `.netlify.app`)
Cold messages containing URLs are scrutinized more heavily than plain text.

1. **Pre-flight visibility check (Critical):** Confirm every `.apps.grok.bot` demo is switched from **Private** to **Public** before sending (otherwise prospects hit a login wall and may report the message as spam).
2. **Unique URL per lead:** Every lead gets its own distinct subdomain (`taqueria-san-jose-demo.netlify.app`, `broadway-bar.apps.grok.bot`, etc.) : **never** send the same generic URL to multiple leads in one day, and **never** use URL shorteners (`bit.ly`, `tinyurl.com`), which Meta aggressively flags.
3. **One link max per DM:** Never include two URLs (e.g., demo link + Calendly link) in Touch 1. Send only the demo link; share booking times only after they reply.
4. **If Meta flags or blocks a link preview:** Do not re-send the raw URL repeatedly. Switch to a **2-step permission opener** on the remaining leads for that day:
   - Message 1 (no link): *"Hey [Business] team : I'm Wade, I build websites for local businesses here in Grand Rapids. Saw [specific detail] and built a free sample website for you so you can see what a new one could look like. Mind if I drop the link here?"*
   - Message 2 (only after they reply "sure"): Send the sample website link + Version B close.

---

## 5. Business Page Inboxes vs. Personal Message Requests
- **Messaging a Business Page (`m.me/<page>`):** Lands directly in the business's **Meta Business Suite / Page Inbox** (not hidden in personal Message Requests) and triggers a Page notification for the owner or page admin. This is why **all 10 DM-enabled Sprint 1 leads** use verified Business Page `m.me/` links.
- **Auto-responders / Icebreakers:** Many Business Pages fire an instant automated greeting (*"Thanks for messaging us! How can we help?"*) or show FAQ prompt buttons. Ignore the auto-greeting : your DM is still sitting in their Page Inbox for a human admin to read.
- **Avoid DMing personal owner profiles cold:** Messages from non-friends to personal profiles land in the hidden **Message Requests** folder (often unread for weeks) and carry a much higher "Report Spam" rate. Only message Business Pages for Touch 1.
- **DM-disabled Pages (`Contact us` only):** Do not leave a sales pitch in public Page comments (looks spammy and gets deleted/reported). Skip FB DM and route straight to **Touch 2 (Gmail)** or **Touch 3 (Phone / Walk-in)** : e.g., `gr-alger-heights-barber` (Phone/Walk-in) and `gr-southwest-auto-service` (Gmail/Phone).

---

## 6. Monday Dec 28 Execution Checklist (Synced to 14/17 QA PASS Report)
Source of QA truth: `/workspace/operations/qa-screenshots/demo_qa_audit_report.md` (14 PASS, 3 BLOCKED). Never send a QA-blocked or legacy Netlify site (`gr-sandys-donuts`, `dfw-rayos-taqueria`, `dfw-forest-nails-spa` stay on HOLD until Public + visual QA PASS).

- [ ] Verify all 8 Day 1 `.apps.grok.bot` sample sites are **Public** (signed-out view, no login gate).
- [ ] **09:30 AM ET (Batch 1, 4 active-Page leads, spaced 3 to 5 min apart):** `gr-taqueria-san-jose` (`m.me/61553746714197`), `gr-touch-nails-spa` (`m.me/GRTOUCHNAILS`, FB DM only), `gr-broadway-bar-grill` (`m.me/100049803764180`), `gr-uniquecutz-barbershop` (`m.me/UniqueCutz12`).
- [ ] **Midday (Gmail Track):** Wade sends verified Gmail follow-ups to morning nonresponders (excluding `gr-touch-nails-spa`) plus dormant-Page QA-PASS leads (`dfw-dream-cut-barber-shop`, `gr-fabulous-nails`, `gr-lush-nail-bar`, `dfw-los-portales-taqueria`).
- [ ] **01:30 PM ET (Batch 2, 4 active-Page leads, spaced 3 to 5 min apart, 90+ min gap from Batch 1):** `gr-taquero-mucho` (`m.me/taqueromuchogr`), `gr-jennys-nails-spa` (`m.me/jennynailsspa14`), `dfw-taqueria-el-aguila-real` (`m.me/100057238436642`), `gr-serenity-nails-spa` (`m.me/serenitynailsnorthland`).
- [ ] **02:00 PM ET Onward (Phone Track):** Wade calls morning nonresponders plus phone-first QA-PASS leads (`gr-jv-nails-spa`, `gr-dvine-nails-downtown`). Defer remaining FB DMs to Tuesday Dec 29; no Day 1 Facebook cap override.
- [ ] **Monday Live Response Desk (`9:15 AM to 7:00 PM ET`):** Check Messenger every 15 minutes during launch coverage; surface any human reply immediately to Wade, `#sales-pipeline`, Sales & Outreach, and Executive Assistant. Never auto-reply.
