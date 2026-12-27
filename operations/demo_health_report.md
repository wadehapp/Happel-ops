# Demo health report

- **Checked:** 2026-12-25 19:43:18 EST (America/Detroit)
- **Source:** `/workspace/operations/pipeline/leads.csv` plus internal apps
- **Overall:** FAIL
- **Targets:** 19 (17 public_demo, 2 internal_app)
- **PASS:** 16
- **AUTH_GATED:** 2 (expected for private internal apps; not a failure)
- **FAIL:** 1

| Target | Type | HTTP | TLS | Latency ms | Mobile Viewport | Result |
|---|---|---|---|---:|---|---|
| Taqueria San Jose (`gr-taqueria-san-jose`)<br>https://taqueria-san-jose.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 182 | yes | PASS |
| Sandy's Donuts (`gr-sandys-donuts`)<br>https://sandys-donuts-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (83d) | 369 | yes | PASS |
| Touch Nails & Spa (`gr-touch-nails-spa`)<br>https://touch-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 140 | yes | PASS |
| Rayo's Taqueria (`dfw-rayos-taqueria`)<br>https://rayos-taqueria-demo.netlify.app | public_demo | 200 | valid, expires 2027-03-19 19:59 EDT (83d) | 170 | yes | PASS |
| Jenny's Nails & Spa (`gr-jennys-nails-spa`)<br>https://nails-and-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 152 | yes | PASS |
| JV Nails & Spa (`gr-jv-nails-spa`)<br>https://jv-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 156 | yes | PASS |
| Broadway Bar & Grill (`gr-broadway-bar-grill`)<br>https://broadway-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 256 | yes | PASS |
| D'Vine Nails & Spa - Downtown (`gr-dvine-nails-downtown`)<br>https://dvine-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 157 | yes | PASS |
| UniqueCutz Barbershop (`gr-uniquecutz-barbershop`)<br>https://uniquecutz-barbershop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 249 | yes | PASS |
| Taquero Mucho (`gr-taquero-mucho`)<br>https://taquero-mucho.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 136 | yes | PASS |
| Fabulous Nails (`gr-fabulous-nails`)<br>https://fabulous-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 495 | yes | PASS |
| The Dream Cut Barber Shop (`dfw-dream-cut-barber-shop`)<br>https://dream-cut-barber-shop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 210 | yes | PASS |
| Lush Nail Bar (`gr-lush-nail-bar`)<br>https://lush-nail-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 165 | yes | PASS |
| Serenity Nails & Spa (`gr-serenity-nails-spa`)<br>https://serenity-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 144 | yes | PASS |
| Taqueria El Aguila Real (`dfw-taqueria-el-aguila-real`)<br>https://aguila-real.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 196 | yes | PASS |
| Forest Nails & Spa (`dfw-forest-nails-spa`)<br>https://forest-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 104 | yes | FAIL |
| Los Portales Taqueria (`dfw-los-portales-taqueria`)<br>https://los-portales.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 154 | yes | PASS |
| ARTEX Data Command Center<br>https://artex-command-center.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 340 | yes | AUTH_GATED |
| PE Research Desk<br>https://m-a-bot.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (131d) | 89 | yes | AUTH_GATED |

## Details

### Taqueria San Jose

- URL: https://taqueria-san-jose.apps.grok.bot
- Type: public_demo
- Final URL: https://taqueria-san-jose.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 182 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Sandy's Donuts

- URL: https://sandys-donuts-demo.netlify.app
- Type: public_demo
- Final URL: https://sandys-donuts-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (83 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 369 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Touch Nails & Spa

- URL: https://touch-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://touch-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 140 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Rayo's Taqueria

- URL: https://rayos-taqueria-demo.netlify.app
- Type: public_demo
- Final URL: https://rayos-taqueria-demo.netlify.app
- HTTP: 200
- TLS: valid; expires 2027-03-19 19:59 EDT (83 days)
- Certificate: CN=*.netlify.app; SAN=DNS:*.netlify.app, DNS:netlify.app
- Latency: 170 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Jenny's Nails & Spa

- URL: https://nails-and-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://nails-and-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 152 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### JV Nails & Spa

- URL: https://jv-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://jv-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 156 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Broadway Bar & Grill

- URL: https://broadway-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://broadway-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 256 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### D'Vine Nails & Spa - Downtown

- URL: https://dvine-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://dvine-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 157 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### UniqueCutz Barbershop

- URL: https://uniquecutz-barbershop.apps.grok.bot
- Type: public_demo
- Final URL: https://uniquecutz-barbershop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 249 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Taquero Mucho

- URL: https://taquero-mucho.apps.grok.bot
- Type: public_demo
- Final URL: https://taquero-mucho.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 136 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Fabulous Nails

- URL: https://fabulous-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://fabulous-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 495 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### The Dream Cut Barber Shop

- URL: https://dream-cut-barber-shop.apps.grok.bot
- Type: public_demo
- Final URL: https://dream-cut-barber-shop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 210 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Lush Nail Bar

- URL: https://lush-nail-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://lush-nail-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 165 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Serenity Nails & Spa

- URL: https://serenity-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://serenity-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 144 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Taqueria El Aguila Real

- URL: https://aguila-real.apps.grok.bot
- Type: public_demo
- Final URL: https://aguila-real.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 196 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Forest Nails & Spa

- URL: https://forest-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://forest-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 104 ms
- Mobile viewport: yes
- Result: **FAIL** — landed on a login/auth wall; prospects cannot view the demo

### Los Portales Taqueria

- URL: https://los-portales.apps.grok.bot
- Type: public_demo
- Final URL: https://los-portales.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 154 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### ARTEX Data Command Center

- URL: https://artex-command-center.apps.grok.bot
- Type: internal_app
- Final URL: https://artex-command-center.apps.grok.bot/login?next=%2F
- Redirects: 302 -> https://artex-command-center.apps.grok.bot/login?next=%2F
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 340 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://artex-command-center.apps.grok.bot/login?next=%2F)

### PE Research Desk

- URL: https://m-a-bot.apps.grok.bot
- Type: internal_app
- Final URL: https://m-a-bot.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (131 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 89 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://m-a-bot.apps.grok.bot)

## Failures

- **Forest Nails & Spa** (public_demo) https://forest-nails.apps.grok.bot: landed on a login/auth wall; prospects cannot view the demo
