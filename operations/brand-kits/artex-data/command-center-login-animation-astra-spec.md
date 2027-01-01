# ARTEX Command Center: New Login Lockup Animation (GPT-6.3 Astra Design Spec)

**Target:** https://artex-command-center.apps.grok.bot/login, CloudAgent bc-0b608bf6-26c0-5642-b32f-4f9b84e6b9d8, branch cursor/artex-command-center-b9d8
**Owner:** Marketing Bot (#brand-design)
**Date:** Sunday, Dec 27, 2026 (ET)
**Status:** CloudAgent-ready implementation spec. Not launched. Marketing Bot rendered the code below as a static prototype and visually checked frames at 1440px and 390px (Section 9).
**Design source:** One gpt-6.3-astra call (medium reasoning, 2,293 input tokens, 7,569 output tokens, $0.3211, logged to /workspace/operations/finance/astra_usage_log.jsonl at 2026-12-28T04:57:32Z, which is 11:57 PM ET Dec 27). Raw Astra output: /workspace/cc-login-anim/astra_out.md. Marketing Bot corrections are listed in Section 8.

## 0. Owner request (Wade, Dec 27, 2026)

- "Use GPT Astra to design something where it's gonna be the new command center login."
- "Same animation right now, just a little bit more natural."
- "The logo on the left and then ARTEX on the right, and you figure out the colors whatever looks best right in the middle, and that animation is gonna go."
- "Try and cut out the latency at the start."

## 1. What exists today (verified from live HTML, CSS, and source)

- /login is server rendered: a centered card with the 72px Faceted Prism A emblem (two img requests to /brand/emblem-clear-light.svg and /brand/emblem-clear-dark.svg) above "Sign in to ARTEX Command Center", Password, Show, Sign in. No animation plays on /login. Light mode is the default.
- "The animation right now" is the post sign-in intro overlay #artex-intro-splash from the client component components/IntroSplash.tsx in app/(console)/layout.tsx: full-screen Obsidian Navy #0A101C, centered Faceted Prism A only. The mark fades from opacity 0 and scale .92 with a cobalt glow over 2.8s cubic-bezier(.16,1,.3,1); a radial glow blooms; a diagonal light sweep runs from 780ms for 1200ms; exit is a fade plus scale to 1.045 over 350ms. About 3.15s total.
- Why the start looks late today: the mark begins fully invisible (opacity 0), so the first frames read as an empty dark screen; exit and timing live in client JS, so they wait for hydration; and the Google Fonts stylesheet in head is render blocking.
- The older 750ms boot splash #artex-boot-splash is force-skipped by the head script.

## 2. Design decision summary

| Item | Decision |
|---|---|
| Where it plays | On /login itself. The login page is the animation. No separate overlay. |
| Lockup | Horizontal: Faceted Prism A on the left, outlined ARTEX on the right (not "ARTEX DATA"), optically centered as one group in the middle of the viewport at the start. |
| Motion | Same ingredients as the current intro (scale-in reveal, cobalt glow bloom, diagonal light sweep, soft settle), made more natural with overlapping phases and cubic-bezier(.22,1,.36,1). Total 1120ms. |
| Settle | From 600ms to 1120ms the lockup glides up from viewport center and docks above the sign-in card; the card rises and fades in from 860ms. Exactly one brand lockup on screen (the 72px emblem inside the card is removed). |
| Light (default) | Canvas Cool Alabaster #F6F8FC. Prism uses the canonical light emblem colors (Deep Ink blade #0A101F, Deep Cobalt facet, Signal Cobalt wedge). ARTEX in Deep Ink #0A101F (17.85:1). Card Pure White. |
| Dark | Canvas Obsidian Navy #0A101C. Prism uses the canonical dark emblem colors (Cool White blade). ARTEX in Cool White #EEEFEF (16.51:1). Card Midnight Surface #10192B. |
| Color rationale | Astra chose Deep Ink / Cool White for the wordmark rather than cobalt: the Signal Cobalt wedge already carries the brand blue, and Signal Cobalt text on alabaster is only 3.35:1. The middle stays calm, crisp, and AAA. |
| Start latency | Frame 1 already shows the prism (minimum facet opacity .68, never 0) on the correct theme canvas, painted from inline server HTML and CSS with zero JS, zero image requests, zero font dependency. |

## 3. Motion choreography (1120ms total)

Easing tokens: A cubic-bezier(.22,1,.36,1) natural resolve, B cubic-bezier(.25,.1,.25,1) light, C cubic-bezier(.45,0,.18,1) dock glide. No bounce, rotation, overshoot, or looping.

| Element | Start | Duration | From | To | Easing |
|---|---:|---:|---|---|---|
| Prism (whole mark) | 0ms | 680ms | scale .955 | scale 1 | A |
| Crown and left blade | 0ms | 420ms | opacity .82, 6px down | opacity 1, resting | A |
| Right facet | 45ms | 440ms | opacity .72, 8px down | opacity 1, resting | A |
| Signal wedge | 95ms | 420ms | opacity .68, 8px left | opacity 1, resting | A |
| Cobalt glow bloom behind prism | 0ms | 960ms | scale .78, opacity .32, peak at 38% | scale 1.12, opacity 0 | B |
| ARTEX reveal | 140ms | 620ms | clip wipe from the left, scaleX .975, opacity .55 | full, scaleX 1, opacity 1 | A |
| Diagonal light sweep across facets | 250ms | 520ms | off left, opacity 0 | off right, opacity 0, clipped to facet silhouettes | B |
| Lockup dock (center to above card) | 600ms | 520ms | viewport center | resting slot above card | C |
| Login card | 860ms | 260ms | opacity 0, 8px down | opacity 1, resting | A |

Phase read: 0 to 240ms presence (prism already visible, facets resolve as one precision-cut object), 140 to 760ms recognition (ARTEX wipes in from the prism toward the right, tracking settles), 600 to 1120ms settlement (lockup glides up, card arrives beneath).

Unit note: the facet groups sit inside scale(0.30769), so the 6px and 8px screen offsets are written as 20 and 26 SVG user units in the keyframes.

## 4. Lockup geometry (canonical, no redraw)

- SVG viewBox="38 34 448 112". Prism: canonical translate(13.231 12.154) scale(0.30769) group, visible span x 40.92 to 143.08, y 38.00 to 142.00 (center y 90).
- ARTEX outlined glyphs from the canonical lockup (Plus Jakarta Sans 500 outlines, no webfont), span x 176.86 to 482.95, y 45.89 to 104.00. Wrapped in translate(0 15.055) so its vertical center aligns with the prism center at y 90. Placement only, geometry unchanged.
- Canonical gap between prism and ARTEX: 33.78 units.

| Measurement | 1440px desktop | 390px mobile |
|---|---:|---:|
| Lockup box | 448 x 112px | 320 x 80px |
| Gap lockup to card | 32px | 24px |
| Card width | 448px (aligned to lockup) | 342px (24px side margins) |
| Card padding | 32px | 24px |
| Start center of lockup | (720, 450) | (195, 422) |

## 5. Zero-latency startup architecture

1. Inline everything in the server-rendered HTML. The critical CSS (6.2) is inlined in head and the lockup SVG (6.3) is inlined in the /login body. Frame 1 paints the themed canvas and the prism with no wait on JS bundles, hydration, images, or fonts.
2. CSS owns the timeline. All motion is CSS keyframes on transform, opacity, and clip-path (GPU composited, no layout animation). No useEffect, setTimeout, or requestAnimationFrame starts anything.
3. Theme before first paint. Keep the existing inline head script that sets data-theme from localStorage (dark only if saved, otherwise light). Merge, do not add a second resolver.
4. Zero network for brand. Remove the two /brand/emblem-clear-*.svg img tags from the login card. Both the prism and the ARTEX outlines are inline paths, so there is no image decode and no font-swap jump.
5. Unblock first paint from Google Fonts. The outlined wordmark needs no font. Make the Google Fonts stylesheet non render blocking (rel="preload" as="style" swapped to stylesheet on load, or migrate to next/font self-hosting) so a slow fonts.googleapis.com response cannot delay the first branded frame. Card text uses system fallbacks meanwhile.
6. No streaming gap. Keep the login shell out of slow Suspense boundaries and do not block /login HTML on console data fetching, so the lockup is in the first HTML chunk.
7. Seamless React handoff, no double flash. Because the animation is pure CSS in server HTML, hydration does not restart it: React renders the same markup with the same classes, and CSS animations belong to the element, not to hydration. The client component LoginHandoff (6.5) only listens; it never toggles classes that restart keyframes and never remounts the SVG. Do not key the lockup on state.
8. Replay policy. Play on every full load of /login (matches the existing "every full page load" intro behavior). Do not add a sessionStorage skip. On bfcache restore, showing the settled state is fine.
9. Interaction never waits. The form is in the initial HTML and usable even while fading in. Escape or a pointer press on the page background jumps to the settled state by setting data-login-done="1" on html. Remove the autofocus attribute from the password input (live HTML has autofocus), otherwise focus lands before the entrance. Do not use :focus-within to cancel the animation.
10. One intro only. Remove IntroSplash (and the obsolete BootSplash plus BootSplashCleanup) from the authenticated console layout so the brand animation does not play a second time right after sign-in. After successful sign-in the console renders immediately.
11. Reduced motion. prefers-reduced-motion: reduce shows the settled composition immediately (lockup above card, card visible). Also settle immediately when viewport height is 540px or less (landscape phones with keyboard).
12. Honest limit. Network and server response time before the first byte cannot be removed. This removes every avoidable delay after the HTML arrives: blank frames, invisible first frames, JS-started animation, image and font waits, and hydration restarts.

## 6. Ready-to-drop code

### 6.1 Pre-paint head script (existing THEME_BOOTSTRAP in app/layout.tsx, unchanged)

~~~js
(function(){try{var r=document.documentElement;r.dataset.artexBootStart=String(performance.now());var theme=localStorage.getItem("artex-theme")==="dark"?"dark":"light";r.setAttribute("data-theme",theme);r.removeAttribute("data-artex-intro");r.setAttribute("data-artex-splash","skip");}catch(e){}})();
~~~

Keep the existing boot style that paints html,body background #f6f8fc (light) or #0A101C (dark) before CSS loads.

### 6.2 Critical CSS (inline in head, or as a server-rendered style tag on the login page)

~~~css
html,body{margin:0}
.ax-login {
  --canvas:#F6F8FC;
  --ink:#0A101F;
  --surface:#FFFFFF;
  --rule:#D5DDEA;
  --blade-a:#16213A;
  --blade-b:#0A101F;
  --blade-c:#0A101F;
  --bloom:rgba(66,133,244,.15);
  --reflection:.38;
  --a:cubic-bezier(.22,1,.36,1);
  --b:cubic-bezier(.25,.1,.25,1);
  --c:cubic-bezier(.45,0,.18,1);
  --brand-width:min(448px,100%);
  --gap:32px;

  box-sizing:border-box;
  min-height:100vh;
  min-height:100svh;
  padding:32px 24px;
  display:grid;
  place-items:center;
  background:var(--canvas);
  color:var(--ink);
  overflow:clip;
}

[data-theme="dark"] .ax-login {
  --canvas:#0A101C;
  --ink:#EEEFEF;
  --surface:#10192B;
  --rule:#24344F;
  --blade-a:#FFFFFF;
  --blade-b:#EEEFEF;
  --blade-c:#DCE3EE;
  --bloom:rgba(66,133,244,.3);
  --reflection:.52;
}

.ax-stack {
  position:relative;
  width:min(448px,100%);
}

.ax-slot {
  width:var(--brand-width);
  aspect-ratio:4;
  margin-inline:auto;
  margin-bottom:var(--gap);
}

.ax-track {
  position:absolute;
  inset:0;
  pointer-events:none;
  z-index:2;
  animation:ax-dock 520ms var(--c) 600ms both;
}

.ax-art {
  position:relative;
  width:var(--brand-width);
  margin-inline:auto;
  aspect-ratio:4;
  animation:ax-offset 520ms var(--c) 600ms both;
}

.ax-svg {
  display:block;
  width:100%;
  height:100%;
  position:relative;
  overflow:visible;
}

.ax-art::before {
  content:"";
  position:absolute;
  width:70%;
  aspect-ratio:1;
  top:50%;
  left:12%;
  translate:-50% -50%;
  border-radius:50%;
  background:radial-gradient(
    ellipse,
    var(--bloom),
    transparent 69%
  );
  opacity:0;
  animation:ax-glow 960ms var(--b) both;
}

.ax-prism {
  transform-box:fill-box;
  transform-origin:center;
  animation:ax-scale 680ms var(--a) both;
}

.ax-blade {
  animation:ax-blade-in 420ms var(--a) both;
}

.ax-right {
  animation:ax-right-in 440ms var(--a) 45ms both;
}

.ax-wedge {
  animation:ax-wedge-in 420ms var(--a) 95ms both;
}

.ax-word {
  transform-box:fill-box;
  transform-origin:left center;
  animation:ax-word-in 620ms var(--a) 140ms both;
}

.ax-sweep {
  opacity:0;
  animation:ax-reflect 520ms var(--b) 250ms both;
}

.ax-card {
  box-sizing:border-box;
  position:relative;
  width:min(448px,100%);
  margin-inline:auto;
  background:var(--surface);
  border:1px solid var(--rule);
  border-radius:20px;
  padding:32px;
  box-shadow:0 12px 40px rgba(10,16,31,.055);
  animation:ax-card-in 260ms var(--a) 860ms both;
}

@keyframes ax-scale {
  from { transform:scale(.955) }
  to { transform:scale(1) }
}

@keyframes ax-blade-in {
  from { opacity:.82; transform:translateY(20px) }
  to { opacity:1; transform:none }
}

@keyframes ax-right-in {
  from { opacity:.72; transform:translateY(26px) }
  to { opacity:1; transform:none }
}

@keyframes ax-wedge-in {
  from { opacity:.68; transform:translateX(-26px) }
  to { opacity:1; transform:none }
}

@keyframes ax-glow {
  0% { opacity:.32; transform:scale(.78) }
  38% { opacity:1; transform:scale(1) }
  100% { opacity:0; transform:scale(1.12) }
}

@keyframes ax-word-in {
  from {
    opacity:.55;
    transform:scaleX(.975);
    clip-path:inset(0 100% 0 0) fill-box;
  }
  to {
    opacity:1;
    transform:scaleX(1);
    clip-path:inset(0 0 0 0) fill-box;
  }
}

@keyframes ax-reflect {
  0% { opacity:0; transform:translateX(-300px) }
  35% { opacity:var(--reflection) }
  75% { opacity:var(--reflection) }
  100% { opacity:0; transform:translateX(500px) }
}

@keyframes ax-dock {
  from { transform:translateY(50%) }
  to { transform:none }
}

@keyframes ax-offset {
  from { transform:translateY(-50%) }
  to { transform:none }
}

@keyframes ax-card-in {
  from { opacity:0; transform:translateY(8px) }
  to { opacity:1; transform:none }
}

@media (max-width:599px) {
  .ax-login {
    --brand-width:min(320px,100%);
    --gap:24px;
  }
  .ax-card {
    padding:24px;
    border-radius:16px;
  }
}

@media (prefers-reduced-motion:reduce),
       (max-height:540px) {
  .ax-login *,
  .ax-art::before {
    animation:none !important;
  }
}

.ax-card button{white-space:nowrap}
.ax-card input,.ax-card button{min-height:48px}
.ax-card h1{white-space:nowrap}
@media (max-width:599px){.ax-card{width:min(342px,100%)}.ax-card h1{white-space:normal}}
html[data-login-done="1"] .ax-login *,
html[data-login-done="1"] .ax-art::before{animation:none!important}
~~~

Keep the existing login form control styles (inputs, Show button, Sign in button, error text) from globals.css, including their dark-mode rules. If the dark Sign in button uses white text on Signal Cobalt (3.56:1), switch the label to Obsidian Navy #0A101C (5.34:1).

### 6.3 Inline SVG lockup (app/login/ArtexLockup.tsx, server component)

~~~tsx
export function ArtexLockup() {
  return (
    <svg
    className="ax-svg"
    viewBox="38 34 448 112"
    width="448"
    height="112"
    aria-hidden="true"
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
    >
    <defs>
    <linearGradient id="ax-cobalt" x1="30%" y1="15%" x2="85%" y2="95%">
    <stop stopColor="#225BD4" />
    <stop offset=".5" stopColor="#1B4FBF" />
    <stop offset="1" stopColor="#143B94" />
    </linearGradient>
    <linearGradient id="ax-blade" x1="20%" y1="10%" x2="75%" y2="95%">
    <stop stopColor="var(--blade-a)" />
    <stop offset=".5" stopColor="var(--blade-b)" />
    <stop offset="1" stopColor="var(--blade-c)" />
    </linearGradient>
    <linearGradient id="ax-signal" x1="0%" y1="65%" x2="100%" y2="25%">
    <stop stopColor="#4285F4" />
    <stop offset=".5" stopColor="#5392F7" />
    <stop offset="1" stopColor="#4285F4" />
    </linearGradient>
    <linearGradient id="ax-light">
    <stop stopColor="#B9D0FA" stopOpacity="0" />
    <stop offset=".5" stopColor="#FFF" />
    <stop offset="1" stopColor="#B9D0FA" stopOpacity="0" />
    </linearGradient>
    <polygon
    id="ax-right-shape"
    points="284,84 422,422 340,422 256,216.3"
    />
    <polygon
    id="ax-blade-shape"
    points="228,84 284,84 256,216.3 172,422 90,422"
    />
    <polygon
    id="ax-wedge-shape"
    points="212.8,322.1 365,282.5 387.9,338.5 184.5,391.4"
    />
    <clipPath id="ax-facets">
    <use href="#ax-right-shape" />
    <use href="#ax-blade-shape" />
    <use href="#ax-wedge-shape" />
    </clipPath>
    </defs>
    <g transform="translate(13.231 12.154) scale(0.30769)">
    <g className="ax-prism">
    <g className="ax-right">
    <use href="#ax-right-shape" fill="url(#ax-cobalt)" />
    <polygon
    points="284,84 290.9,301.8 256,216.3"
    fill="#1642A3"
    opacity=".55"
    />
    </g>
    <g className="ax-blade">
    <use href="#ax-blade-shape" fill="url(#ax-blade)" />
    </g>
    <g className="ax-wedge">
    <use href="#ax-wedge-shape" fill="url(#ax-signal)" />
    <polygon
    points="290.9,301.8 365,282.5 387.9,338.5 313.8,357.8"
    fill="#1B4FBF"
    opacity=".22"
    />
    <polygon
    points="212.8,322.1 365,282.5 366.3,285.7 211.5,325.3"
    fill="#B9D0FA"
    opacity=".82"
    />
    </g>
    <g clipPath="url(#ax-facets)">
    <g className="ax-sweep">
    <rect
    x="0" y="40"
    width="130" height="440"
    transform="skewX(-18)"
    fill="url(#ax-light)"
    />
    </g>
    </g>
    </g>
    </g>
    <g transform="translate(0 15.055)">
    <path
    className="ax-word"
    fill="currentColor"
    fillRule="nonzero"
    d="M176.86 104.00 197.68 45.89H206.73L227.56 104.00H219.35L214.63 90.39H189.83L185.05 104.00ZM192.19 83.37H212.15L201.10 51.47H203.32ZM252.01 104.00V45.89H272.54Q278.32 45.89 282.69 48.08Q287.07 50.28 289.52 54.32Q291.97 58.37 291.97 63.87Q291.97 69.97 288.86 74.29Q285.75 78.61 280.44 80.48L293.94 104.00H285.04L270.81 78.81L275.92 81.77H259.71V104.00ZM259.71 74.75H272.80Q276.25 74.75 278.82 73.41Q281.40 72.08 282.83 69.61Q284.26 67.15 284.26 63.81Q284.26 60.46 282.83 58.02Q281.40 55.58 278.82 54.25Q276.25 52.91 272.80 52.91H259.71ZM329.87 104.00V52.91H314.14V45.89H353.14V52.91H337.58V104.00ZM377.59 104.00V45.89H415.44V52.91H385.29V71.36H413.88V78.38H385.29V96.98H415.44V104.00ZM436.44 104.00 455.36 74.50 436.91 45.89H445.65L461.34 70.30H458.07L473.69 45.89H482.42L464.00 74.50L482.95 104.00H474.21L458.07 78.75L461.34 78.77L445.06 104.00Z"
    />
    </g>
    </svg>
  );
}
~~~

### 6.4 Server-rendered login page (app/login/page.tsx)

~~~tsx
import { redirect } from "next/navigation";
import { ArtexLockup } from "./ArtexLockup";
import { LoginHandoff } from "./LoginHandoff";
import { LoginForm } from "@/components/LoginForm";
import { currentRequestHasValidSession, safeNextPath } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);
  if (await currentRequestHasValidSession()) redirect(nextPath);

  return (
    <main className="ax-login">
      <div className="ax-stack">
        <div className="ax-slot" aria-hidden="true" />
        <div className="ax-track">
          <div className="ax-art">
            <ArtexLockup />
          </div>
        </div>
        <section className="ax-card glass" aria-labelledby="login-heading">
          <h1 id="login-heading" className="display">Sign in to ARTEX Command Center</h1>
          <LoginForm nextPath={nextPath} error={params.error === "1"} />
        </section>
      </div>
      <LoginHandoff />
    </main>
  );
}
~~~

Docking math: .ax-track is absolutely positioned over the whole stack. At the start it is shifted down by 50% of the stack height while .ax-art is shifted up by 50% of its own height, which centers the lockup in the viewport-centered stack. Both animate to no transform, landing the lockup in the reserved .ax-slot above the card. The slot reserves final geometry, so nothing reflows.

Keep the existing LoginForm behavior (POST /api/auth/login, hidden next, hidden username, Show toggle, error message). Remove autoFocus from the password input. Keep the existing zee-hero ambient wash on the login page if desired, as long as the canvas color stays the theme canvas.

### 6.5 React handoff (app/login/LoginHandoff.tsx)

~~~tsx
"use client";

import { useEffect } from "react";

export function LoginHandoff() {
  useEffect(() => {
    const root = document.documentElement;
    const page = document.querySelector(".ax-login");
    const settle = () => root.setAttribute("data-login-done", "1");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") settle(); };
    const onPointer = (e: Event) => { if (e.target === page) settle(); };
    page?.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      page?.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
      root.removeAttribute("data-login-done");
    };
  }, []);
  return null;
}
~~~

The handoff never starts, restarts, or remounts the animation. If hydration finishes mid-animation, the CSS animation simply continues.

## 7. Pre-Build Layout Contract

Run node /workspace/operations/scripts/qa_layout_gate.mjs --url <preview_url> --routes /login before publish; it must exit 0 at 1440x900 and 390x844. Then visually inspect the rendered 1440px and 390px PNGs via Read (mandatory; text summaries are not sign-off).

- Grid columns: /login is a single centered column (lockup stacked above one card) at both 1440px and 390px. No KPI grids on this route.
- 8-point grid: page padding 32px and 24px, lockup-to-card gap 32px desktop and 24px mobile, card padding 32px desktop and 24px mobile, form gaps 16px.
- Type scale: keep the locked 4-size scale already in the app (card heading uses the existing section size, labels 14px, inputs and buttons 16px). Do not add sizes.
- Controls: white-space: nowrap on Show and Sign in.
- Touch targets: password input, Show, and Sign in at least 44px tall at 390px (spec uses 48px).
- Card density: trailing void inside the card no more than 64px.
- Headings: exactly one heading in the card, "Sign in to ARTEX Command Center".
- Full-bleed and ambient light: the login canvas stays the existing full-bleed theme canvas with its soft cobalt ambient wash. The glow bloom behind the prism uses the same Signal Cobalt so the ambient light matches.
- Glass and contrast: keep the existing card surface; wordmark contrast 17.85:1 light and 16.51:1 dark.
- Six UI rules: the single focal point is the centered lockup during the entrance and the Sign in button after settle.

## 8. Marketing Bot corrections to Astra's draft (already applied in Section 6)

1. Astra's facet offsets (6px, 8px, 8px) were written inside the scale(0.30769) group, so they rendered as only about 2px. Rewritten as 20 and 26 user units so the stagger reads at about 6 to 8 screen px.
2. Astra cancelled the animation on .ax-login:focus-within. The live password input has autofocus, which would cancel the entrance instantly. Removed that rule; spec removes autofocus.
3. Astra skipped the animation on repeat visits via sessionStorage. Changed to play on every full load of /login.
4. Astra simplified the gradient vectors. Restored the canonical gradient directions from emblem-clear-light.svg and emblem-clear-dark.svg.
5. Astra's 400px desktop card made the heading wrap to two lines while the 448px lockup sat wider. Desktop card set to 448px so it aligns with the lockup and the heading fits on one line.
6. Dark card border set to the Slate Hairline token #24344F.

## 9. Prototype check already done by Marketing Bot

Static HTML prototype of the Section 6 code: /workspace/cc-login-anim/fixed-light.html and /workspace/cc-login-anim/fixed-dark.html.

- /workspace/cc-login-anim/fixed-frames-sheet.png: 1440px light frames at about 1ms, 120ms, 300ms, 520ms, 900ms, and settled. Frame 1 shows the prism on the alabaster canvas with no blank frame; ARTEX wipes in by 300ms; the lockup docks above the card by 900ms.
- /workspace/cc-login-anim/fixed-light-1440.png, fixed-light-390.png, fixed-dark-1440.png, fixed-dark-390.png: settled states, light and dark.

Prototype limits: form controls are placeholders, and the dark prototype input is unstyled white. The real build must keep the existing form styles.

## 10. Visual and performance QA for CloudAgent

1. Cold load /login at 1440x900 and 390x844, light and dark.
2. Frame capture from before navigation: CDP Page.startScreencast or DevTools Performance screenshots. Repeat with JS disabled and with Next.js chunks delayed 3000ms. Pass if the first painted content frame shows the prism on the correct theme canvas, with no blank, white, or dark flash, and no restart after hydration.
3. At about 300ms ARTEX is partially revealed, at 760ms fully revealed, at 1120ms the lockup sits above the card.
4. Zero requests to /brand/emblem-clear-*.svg on /login.
5. Password field is not autofocused and the entrance plays.
6. Sign-in goes straight to the console with no second intro.
7. Reduced motion shows the settled state immediately.
8. Sign-in, wrong-password error, and Show toggle still work.
9. Run the layout gate and visually inspect the 1440px and 390px PNGs.
10. Zero console errors and zero hydration warnings. Zero em or en dashes in UI copy.
