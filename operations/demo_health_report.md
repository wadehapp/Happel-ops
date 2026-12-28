# Demo health report

- **Checked:** 2026-12-27 15:56:06 EST (America/Detroit)
- **Source:** `/workspace/operations/pipeline/leads.csv` plus internal apps
- **Overall:** FAIL
- **Targets:** 19 (17 public_demo, 2 internal_app)
- **PASS:** 16
- **AUTH_GATED:** 2 (expected for private internal apps; not a failure)
- **FAIL:** 1

| Target | Type | HTTP | TLS | Latency ms | Mobile Viewport | Result |
|---|---|---|---|---:|---|---|
| Taqueria San Jose (`gr-taqueria-san-jose`)<br>https://taqueria-san-jose.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 196 | yes | PASS |
| Sandy's Donuts (`gr-sandys-donuts`)<br>https://sandys-donuts.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 276 | yes | PASS |
| Touch Nails & Spa (`gr-touch-nails-spa`)<br>https://touch-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 150 | yes | PASS |
| Rayo's Taqueria (`dfw-rayos-taqueria`)<br>https://rayos-taqueria.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 1485 | yes | PASS |
| Jenny's Nails & Spa (`gr-jennys-nails-spa`)<br>https://nails-and-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 788 | yes | PASS |
| JV Nails & Spa (`gr-jv-nails-spa`)<br>https://jv-nails-spa.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 186 | yes | PASS |
| Broadway Bar & Grill (`gr-broadway-bar-grill`)<br>https://broadway-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 534 | yes | PASS |
| D'Vine Nails & Spa - Downtown (`gr-dvine-nails-downtown`)<br>https://dvine-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 176 | yes | PASS |
| UniqueCutz Barbershop (`gr-uniquecutz-barbershop`)<br>https://uniquecutz-barbershop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 181 | yes | PASS |
| Taquero Mucho (`gr-taquero-mucho`)<br>https://taquero-mucho.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 239 | yes | PASS |
| Fabulous Nails (`gr-fabulous-nails`)<br>https://fabulous-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 164 | yes | PASS |
| The Dream Cut Barber Shop (`dfw-dream-cut-barber-shop`)<br>https://dream-cut-barber-shop.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 235 | yes | PASS |
| Lush Nail Bar (`gr-lush-nail-bar`)<br>https://lush-nail-bar.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 138 | yes | PASS |
| Serenity Nails & Spa (`gr-serenity-nails-spa`)<br>https://serenity-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 183 | yes | PASS |
| Taqueria El Aguila Real (`dfw-taqueria-el-aguila-real`)<br>https://aguila-real.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 148 | yes | PASS |
| Forest Nails & Spa (`dfw-forest-nails-spa`)<br>https://forest-nails.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 94 | yes | FAIL |
| Los Portales Taqueria (`dfw-los-portales-taqueria`)<br>https://los-portales.apps.grok.bot | public_demo | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 151 | yes | PASS |
| ARTEX Data Command Center<br>https://artex-command-center.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 322 | yes | AUTH_GATED |
| PE Research Desk<br>https://m-a-bot.apps.grok.bot | internal_app | 200 | valid, expires 2027-05-06 19:59 EDT (130d) | 105 | yes | AUTH_GATED |

## Details

### Taqueria San Jose

- URL: https://taqueria-san-jose.apps.grok.bot
- Type: public_demo
- Final URL: https://taqueria-san-jose.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 196 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Sandy's Donuts

- URL: https://sandys-donuts.apps.grok.bot
- Type: public_demo
- Final URL: https://sandys-donuts.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 276 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Touch Nails & Spa

- URL: https://touch-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://touch-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 150 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Rayo's Taqueria

- URL: https://rayos-taqueria.apps.grok.bot
- Type: public_demo
- Final URL: https://rayos-taqueria.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 1485 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Jenny's Nails & Spa

- URL: https://nails-and-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://nails-and-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 788 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### JV Nails & Spa

- URL: https://jv-nails-spa.apps.grok.bot
- Type: public_demo
- Final URL: https://jv-nails-spa.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 186 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Broadway Bar & Grill

- URL: https://broadway-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://broadway-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 534 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### D'Vine Nails & Spa - Downtown

- URL: https://dvine-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://dvine-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 176 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### UniqueCutz Barbershop

- URL: https://uniquecutz-barbershop.apps.grok.bot
- Type: public_demo
- Final URL: https://uniquecutz-barbershop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 181 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Taquero Mucho

- URL: https://taquero-mucho.apps.grok.bot
- Type: public_demo
- Final URL: https://taquero-mucho.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 239 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Fabulous Nails

- URL: https://fabulous-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://fabulous-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 164 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### The Dream Cut Barber Shop

- URL: https://dream-cut-barber-shop.apps.grok.bot
- Type: public_demo
- Final URL: https://dream-cut-barber-shop.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 235 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Lush Nail Bar

- URL: https://lush-nail-bar.apps.grok.bot
- Type: public_demo
- Final URL: https://lush-nail-bar.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 138 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Serenity Nails & Spa

- URL: https://serenity-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://serenity-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 183 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Taqueria El Aguila Real

- URL: https://aguila-real.apps.grok.bot
- Type: public_demo
- Final URL: https://aguila-real.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 148 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### Forest Nails & Spa

- URL: https://forest-nails.apps.grok.bot
- Type: public_demo
- Final URL: https://forest-nails.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 94 ms
- Mobile viewport: yes
- Result: **FAIL** — landed on a login/auth wall; prospects cannot view the demo

### Los Portales Taqueria

- URL: https://los-portales.apps.grok.bot
- Type: public_demo
- Final URL: https://los-portales.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 151 ms
- Mobile viewport: yes
- Result: **PASS** — TLS valid, HTTP 200, mobile viewport present

### ARTEX Data Command Center

- URL: https://artex-command-center.apps.grok.bot
- Type: internal_app
- Final URL: https://artex-command-center.apps.grok.bot/login?next=%2F
- Redirects: 302 -> https://artex-command-center.apps.grok.bot/login?next=%2F
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 322 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://artex-command-center.apps.grok.bot/login?next=%2F)

### PE Research Desk

- URL: https://m-a-bot.apps.grok.bot
- Type: internal_app
- Final URL: https://m-a-bot.apps.grok.bot
- HTTP: 200
- TLS: valid; expires 2027-05-06 19:59 EDT (130 days)
- Certificate: CN=apps.grok.bot; SAN=DNS:apps.grok.bot, DNS:*.apps.grok.bot
- Latency: 105 ms
- Mobile viewport: yes
- Result: **AUTH_GATED** — expected private gate (HTTP 200, final URL https://m-a-bot.apps.grok.bot)

## Failures

- **Forest Nails & Spa** (public_demo) https://forest-nails.apps.grok.bot: landed on a login/auth wall; prospects cannot view the demo
