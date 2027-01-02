---
name: "B2B Phone and Text Outreach Compliance Gate"
description: "Use before any cold or follow-up phone call, voicemail, or text message to a B2B prospect (especially Texas prospects or any seller calling from Texas) to check TCPA consent, FTC Telemarketing Sales Rule B2B misrepresentation rules, and Texas Business and Commerce Code Chapter 302 registration after SB 140."
---
# B2B Phone and Text Outreach Compliance Gate

Companion to the email gate (b2b-cold-email-deliverability-compliance-gate). Run this before a pipeline next_action says "call", "text", or "voicemail". This is an operating checklist built from primary sources, not legal advice. When a rule below blocks a channel, pick another channel or get the owner to confirm with counsel.

## 1. Classify the touch
- Channel: live manual call, voicemail, text (SMS/MMS), or prerecorded/AI voice.
- Number type: business landline, or a mobile number (many small business owners list a cell).
- Prospect state and the state you call from.
- Relationship: cold, replied/asked for a call (inbound consent), or current/former customer.
- Goal of the touch: close or take payment on the call, or only book a later meeting.

## 2. Federal rules (all states)
- TCPA (FCC): autodialed or prerecorded/artificial voice calls and texts to a mobile number need prior consent; commercial (marketing) texts need prior express written consent. AI-generated voice calls are illegal without consent. Rule: no cold texts and no prerecorded or AI voicemail drops to prospect mobiles. Manual, live, one-to-one calls are the only cold phone channel.
- Opt-out: honor any reasonable "stop" or "don't call" at once, log it in the CRM, and never contact that number again by phone or text.
- FTC Telemarketing Sales Rule, 16 CFR 310.6(b)(7): B2B calls are mostly exempt, BUT since the 2024 amendment the misrepresentation bans in 310.3(a)(2) and false or misleading statements in 310.3(a)(4) apply to B2B calls. Rule: every claim on a call (price, timeline, results, "free", who you are) must be true and match the written offer. Keep call scripts and outcomes logged.

## 3. Texas gate (Bus. and Com. Code Ch. 302, amended by SB 140, effective Sept 1, 2025)
- "Telephone solicitation" now means a call or other transmission, including a text, graphic, or image, initiated by a seller to induce a person to purchase an item (302.001(7)). Applies to calls made from Texas or to a purchaser in Texas (302.101).
- A non-exempt seller must hold a Texas SOS registration certificate per calling location: $200 filing fee (302.106), a $10,000 security, agent-for-service consent, and reporting. SB 140 makes violations actionable under the Texas DTPA, including private suits.
- There is no general B2B exemption. 302.056 covers only buyers who resell or use the item in manufacturing. The seller carries the burden of proving any exemption (302.051).
- Exemptions that can fit a local service seller, check each before calling:
  - 302.059(1): the call does not try to close or get provisional acceptance, no major sales presentation on the call, and it only arranges a later FACE-TO-FACE presentation. A phone or video demo call is not face-to-face.
  - 302.058: current or former customer, and the seller has used the same business name for 2+ years.
  - 302.061: a truly isolated transaction, not part of a repeated pattern. Cold outreach lists never qualify.
  - Consent-based texting: Texas SOS guidance after the Nov 2025 Ecommerce Marketers Alliance v. Texas settlement says businesses texting with prior consent need not register. Cold texts get no such shelter.
- Decision for a Texas prospect with no registration on file:
  - PASS: the prospect called, messaged, or replied asking to talk (inbound; keep the record), or the call only books an in-person visit per 302.059(1).
  - BLOCK: cold call or voicemail that pitches the offer or asks to book a phone/video sales call, and every cold text. Use email (run the email gate) or the prospect's business page inbox instead, or register first.

## 4. Other states
Many states have their own telemarketing registration or mini-TCPA laws. Before phone outreach in a new state, look up that state's statute or Secretary of State/AG page once and add a section here.

## 5. Output
For each lead, write one line to the CRM notes: channel, number type, state, gate result (PASS/BLOCK), rule cited, and the allowed alternative channel.

## Sources
- FCC consumer guide: https://www.fcc.gov/consumers/guides/stop-unwanted-robocalls-and-texts
- 16 CFR 310.6: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-310/section-310.6 and 310.3
- Texas Bus. and Com. Code Ch. 302: https://statutes.capitol.texas.gov/Docs/BC/htm/BC.302.htm
- Bass, Berry and Sims on SB 140 and the Nov 17, 2025 W.D. Tex. order: https://www.bassberry.com/news/texas-mini-tcpa-consent-driven-messaging/
