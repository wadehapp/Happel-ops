# Launch fix queue (Wade, Dec 28, 2026, 4:53 PM ET)

Wade asked to queue every action item from the Dec 28 launch review, divide it up, and execute through Team Ops (ARTEX TEAM).
Source: /workspace/operations/notes/2026-12-28_launch_day_team_views.md
Wade chose to start now on Dec 28, 2026 at 4:54 PM ET despite 97.8% weekly usage. Assigned in ARTEX TEAM.

## Standing rules (Executive assistant records and enforces)
1. Accountant: freeze new tool and API spend until the first deposit clears; first ~$76 of profit repays startup costs before any owner draw.
2. Accountant and Sales & Outreach: judge the week on replies, booked calls, and agreements opened instead of a same-day close.
3. Builder: freeze nonessential builds on launch days; only ship work tied to a live prospect.
4. Marketing Bot: on launch days, design time goes to demo previews and link previews.

## Sales & Outreach
5. Correct stages for D'Vine Nails, Forest Nails & Spa, and Lush Nail Bar, whose demos are live. Also clear stale QA-hold notes on Sandy's Donuts and Rayo's Taqueria, and flag Southwest Auto Service, which was emailed with no demo.
6. Plan follow-ups about two and five days after the first email. Drafts only; Wade sends.

## Systems Manager
7. Add a touch log recording lead, channel, time, message version, and result.
8. Make the lead sync read back each update and flag skipped leads.csv edits.
9. Check the sync watcher more often during launch hours, without adding frequent bot runs.
10. Wire the read-only STRIPE_RESTRICTED_KEY once Wade provides it.

## Builder
11. Finish one flow from prospect to signed agreement to deposit link. Hold the one-click payment link emails for Wade's go-ahead. Coordinate with Thursday's CRM stages work.
12. Basic demo view tracking. Do not use redirect links in outreach; Sales & Outreach previously objected to those.
13. Confirm the Command Center Stripe key can create Checkout Sessions, without making a charge.

## Accountant
14. Set up how the first real payment is confirmed in the revenue ledger.
15. Report the weekly pipeline numbers alongside finance.

## Marketing Bot
16. Review demo previews and link previews for live demos.

## Needs Wade
- Target market: Marketing Bot suggests Dallas for new demos.
- Read-only Stripe restricted key for the vault.
- Go-ahead on Builder's one-click payment link emails.

## Progress
- Accountant: done, /workspace/operations/finance/first_payment_check_and_weekly_counts.md
- Builder: paused over usage; told to proceed.
- Marketing Bot: done. 15 demos lack og:type, og:url, og:description.
- Sales & Outreach: done. Drafts need business postal address.
- Systems Manager: done. Command Center does not save demo_status.
- Builder: deposit button and Forest Nails view counter live. Checkout self-test failed on retired payment_method_types parameter.
- Builder held demo_status for the checkout fix or Thursday CRM work.
