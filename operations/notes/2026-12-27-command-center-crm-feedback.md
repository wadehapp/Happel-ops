# ARTEX Command Center CRM UI Feedback (Dec 27, 2026)

Source: Wade Happel (live voice review, 6:43 PM EST)

## Items to Fix
1. **Close & bill deposit connector**: Appears to work in UI but is broken when used. View demo, Locked until, Review draft, and Copy message all work; fix the Stripe deposit billing connector end-to-end (or remove/surface exact scope error if blocked).
2. **Actual Stripe features**: Make real Stripe capabilities clearly visible and usable in the build (live balance, deposit invoicing / payment links, Care Plan recurring billing, recent transactions, settlement status).
3. **Consolidate "Check replies" and "Route emails"**: Remove the confusing split between two separate boxes (previously Facebook Messenger reply check vs Gmail outreach routing) and consolidate into one clean, unified reply/inbox control.
4. **CRM top header hierarchy**: Remove the "CRM · Happel Digital" label at the top and replace it with the "32 High-Priority Leads" count as the top headline item, sized larger.

## QA Requirement
- Visually inspect 1440px desktop and 390px mobile screenshots before confirming completion (standing UI QA rule).

## Additional Layout & Navigation Fixes (6:44 PM EST)
5. **Move Live Sync to Settings**: Remove the "Live Synced ..." pill/element from the main view and move live sync status and manual refresh controls into Settings.
6. **Fix the unclear top header**: Eliminate the confusing top header bar.
7. **Left-hand vertical sidebar navigation**: Move all navigation options (Portfolio, CRM, Ventures, theme toggle, Settings/account) from the top header into a clean left-hand vertical sidebar on desktop (with clean responsive mobile navigation on 390px).

## Revision to Item 7 (6:46 PM EST)
- **Desktop web app ONLY** moves navigation options to the left-hand vertical sidebar.
- **Mobile (390px)** keeps the current top header with options AS-IS.
- Execute strictly sequentially (1 item at a time, visual QA 1440px + 390px after each before starting next).

## Item 8: Default Light Mode (6:48 PM EST)
- Make **Light mode** the standard/default theme for ARTEX Command Center.
- Remove dark/light toggle from the main view chrome and move the **Dark mode** option into **Settings only**.
- Visually inspect 1440px desktop and 390px mobile screenshots before signing off.

## Item 3 Expansion: Clean Scannable CRM Pipeline Progress Tracker (6:50 PM EST)
- Fold into Item 3 alongside consolidating "Check replies" + "Route emails":
  - Make every lead's pipeline progress stage super clean and readable at a glance (`Draft Ready`, `Sent`, `Replied`, `Call Booked`, `Deposit Sent`, `Closed`) with response channel and timestamp when a prospect replies.
  - Note: Gmail replies are monitored automatically via `smart-gmail-inbox-triage`, Facebook Messenger replies via Facebook Agent's weekday reply-check routine, and stage changes sync live to Command Center via `watch_command_center_sync.py`.

## 7:04 PM EST Voice Corrections (LOCKED)
- Do NOT put "32 High-Priority Leads" as a text headline above the CRM. Move the 1x5 KPI summary grid right to the top of the CRM as the header.
- Keep the cobalt blue background with the translucent glass boxes ("it looks really good, so just keep it there").
