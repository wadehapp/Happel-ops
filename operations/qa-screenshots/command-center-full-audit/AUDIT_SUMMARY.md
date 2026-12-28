# Command Center full UI audit (Dec 27, 2026, ~1:35 PM ET)

Live captured (headless Chrome, fresh): /login and /sign?tier=growth, desktop 1440x900 and mobile 390x844.
Not live captured (auth): /portfolio, /crm, /ventures redirect 302 to /login. No login key or session cookie found on disk. Fallback CloudAgent renders copied here with fallback_ prefix.

DOM audit (live public routes): see dom-audit-public-routes.json and dom-audit-form-controls.json.
- Horizontal overflow: pass on all 4 captures.
- Wrapped button/link text: pass.
- Controls taller than 44px: every button is 48px tall (login Show, login Sign in, sign submit). Single line, so this is designed height, not wrapping.
- Mobile controls under 40px: none among button/a.
- Card voids over 150px: none.
- Em/en dashes in visible text: none.
