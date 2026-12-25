# Demo health report

- **Checked:** 2026-12-24 22:31:40 EST (America/Detroit)
- **Source:** `/workspace/operations/pipeline/leads.csv` plus internal apps
- **Overall:** PASS
- **Targets:** 9 (7 public_demo, 2 internal_app)
- **PASS:** 7
- **AUTH_GATED:** 2 (expected for private internal apps; not a failure)
- **FAIL:** 0

| Target | Type | HTTP | TLS | Latency ms | Mobile Viewport | Result |
|---|---|---|---|---:|---|---|
| Taqueria San Jose (`gr-taqueria-san-jose`)<br>https://taqueria-san-jose-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 113 | yes | PASS |
| Sandy's Donuts (`gr-sandys-donuts`)<br>https://sandys-donuts-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 106 | yes | PASS |
| Touch Nails & Spa (`gr-touch-nails-spa`)<br>https://touch-nails-spa-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 92 | yes | PASS |
| Rayo's Taqueria (`dfw-rayos-taqueria`)<br>https://rayos-taqueria-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 174 | yes | PASS |
| Jenny's Nails & Spa (`gr-jennys-nails-spa`)<br>https://nails-and-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 155 | yes | PASS |
| JV Nails & Spa (`gr-jv-nails-spa`)<br>https://jv-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 150 | yes | PASS |
| Broadway Bar & Grill (`gr-broadway-bar-grill`)<br>https://broadway-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 188 | yes | PASS |
| ARTEX Data Command Center<br>https://artex-command-center.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 128 | yes | AUTH_GATED |
| PE Research Desk<br>https://m-a-bot.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 98 | yes | AUTH_GATED |

## Details

### Taqueria San Jose

- URL: https://taqueria-san-jose-demo.netlify.app
- Type: public_demo
- Final URL: https://taqueria-san-jose-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 113 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Sandy's Donuts

- URL: https://sandys-donuts-demo.netlify.app
- Type: public_demo
- Final URL: https://sandys-donuts-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 106 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Touch Nails & Spa

- URL: https://touch-nails-spa-demo.netlify.app
- Type: public_demo
- Final URL: https://touch-nails-spa-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 92 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Rayo's Taqueria

- URL: https://rayos-taqueria-demo.netlify.app
- Type: public_demo
- Final URL: https://rayos-taqueria-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 174 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Jenny's Nails & Spa

- URL: https://nails-and-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://nails-and-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 155 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### JV Nails & Spa

- URL: https://jv-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://jv-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 150 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Broadway Bar & Grill

- URL: https://broadway-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://broadway-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 188 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### ARTEX Data Command Center

- URL: https://artex-command-center.apps.grok.bot
- Type: internal_app
- Final URL: https://artex-command-center.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 128 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://artex-command-center.apps.grok.bot)

### PE Research Desk

- URL: https://m-a-bot.apps.grok.bot
- Type: internal_app
- Final URL: https://m-a-bot.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 98 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://m-a-bot.apps.grok.bot)

## Failures

None.
