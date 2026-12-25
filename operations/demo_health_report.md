# Demo health report

- **Checked:** 2026-12-24 22:51:42 EST (America/Detroit)
- **Source:** `/workspace/operations/pipeline/leads.csv` plus internal apps
- **Overall:** PASS
- **Targets:** 11 (9 public_demo, 2 internal_app)
- **PASS:** 9
- **AUTH_GATED:** 2 (expected for private internal apps; not a failure)
- **FAIL:** 0

| Target | Type | HTTP | TLS | Latency ms | Mobile Viewport | Result |
|---|---|---|---|---:|---|---|
| Taqueria San Jose (`gr-taqueria-san-jose`)<br>https://taqueria-san-jose-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 262 | yes | PASS |
| Sandy's Donuts (`gr-sandys-donuts`)<br>https://sandys-donuts-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 273 | yes | PASS |
| Touch Nails & Spa (`gr-touch-nails-spa`)<br>https://touch-nails-spa-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 247 | yes | PASS |
| Rayo's Taqueria (`dfw-rayos-taqueria`)<br>https://rayos-taqueria-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (84d) | 260 | yes | PASS |
| Jenny's Nails & Spa (`gr-jennys-nails-spa`)<br>https://nails-and-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 148 | yes | PASS |
| JV Nails & Spa (`gr-jv-nails-spa`)<br>https://jv-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 187 | yes | PASS |
| Broadway Bar & Grill (`gr-broadway-bar-grill`)<br>https://broadway-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 173 | yes | PASS |
| UniqueCutz Barbershop (`gr-uniquecutz-barbershop`)<br>https://uniquecutz-barbershop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 153 | yes | PASS |
| The Dream Cut Barber Shop (`dfw-dream-cut-barber-shop`)<br>https://dream-cut-barber-shop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 184 | yes | PASS |
| ARTEX Data Command Center<br>https://artex-command-center.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 89 | yes | AUTH_GATED |
| PE Research Desk<br>https://m-a-bot.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (132d) | 85 | yes | AUTH_GATED |

## Details

### Taqueria San Jose

- URL: https://taqueria-san-jose-demo.netlify.app
- Type: public_demo
- Final URL: https://taqueria-san-jose-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 262 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Sandy's Donuts

- URL: https://sandys-donuts-demo.netlify.app
- Type: public_demo
- Final URL: https://sandys-donuts-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 273 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Touch Nails & Spa

- URL: https://touch-nails-spa-demo.netlify.app
- Type: public_demo
- Final URL: https://touch-nails-spa-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 247 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Rayo's Taqueria

- URL: https://rayos-taqueria-demo.netlify.app
- Type: public_demo
- Final URL: https://rayos-taqueria-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (84 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 260 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Jenny's Nails & Spa

- URL: https://nails-and-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://nails-and-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 148 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### JV Nails & Spa

- URL: https://jv-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://jv-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 187 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Broadway Bar & Grill

- URL: https://broadway-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://broadway-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 173 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### UniqueCutz Barbershop

- URL: https://uniquecutz-barbershop.apps.grok.bot
- Type: public_demo
- Final URL: https://uniquecutz-barbershop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 153 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### The Dream Cut Barber Shop

- URL: https://dream-cut-barber-shop.apps.grok.bot
- Type: public_demo
- Final URL: https://dream-cut-barber-shop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 184 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### ARTEX Data Command Center

- URL: https://artex-command-center.apps.grok.bot
- Type: internal_app
- Final URL: https://artex-command-center.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 89 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://artex-command-center.apps.grok.bot)

### PE Research Desk

- URL: https://m-a-bot.apps.grok.bot
- Type: internal_app
- Final URL: https://m-a-bot.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (132 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 85 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://m-a-bot.apps.grok.bot)

## Failures

None.
