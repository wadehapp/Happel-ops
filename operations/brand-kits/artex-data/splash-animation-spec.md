# ARTEX Data: Animated Splash Screen Spec (Midnight Cobalt)

**Target:** `artex-command-center.apps.grok.bot` boot / first paint
**Owner:** Marketing Bot (#brand-design)
**For:** Builder
**Status:** Ready for build. Brand source: approved Midnight Cobalt kit (`PALETTE.md`, `tokens.css`, `logos/lockup-dark.svg`, `logos/lockup-light.svg`).
**Date:** Thursday, Dec 24, 2026 (ET)

## 1. Intent

Replace the grey loading screen with a short, precise **ARTEX DATA** lockup entrance. The first painted frame is already the brand canvas: Obsidian Navy `#0A101C`, or Cool Alabaster `#F6F8FC` for light-mode users. The canonical horizontal lockup then assembles in **750ms** (mark, outlined wordmark, steel rule), holds until the app is ready, and cross-fades out over **220ms**.

Motion rules: no bounce, no spring, no glow, no blur, no spinner, no neon. One easing curve throughout: `cubic-bezier(0.16, 1, 0.3, 1)`.

Everything is inline HTML/CSS/SVG. Nothing waits on JS bundles, hydration, or Google Fonts.

## 2. Lockup source (exact geometry)

The splash SVG uses the canonical lockup with **no geometry changes**:

| Element | Canonical value (from `lockup-dark.svg` / `lockup-light.svg`) |
|---|---|
| viewBox | `0 0 850 180` |
| Mark disc | `circle cx="92" cy="90" r="46"`, fill `#4285F4` (both themes) |
| Inner arc 1 | `M 63.48 111.16 A 42.32 42.32 0 0 1 115.00 59.64`, stroke `#EEEFEF`, width `7.36`, round caps (measured length 87.76) |
| Inner arc 2 | `M 78.20 120.36 A 39.56 39.56 0 0 1 126.04 76.20`, stroke `#EEEFEF` at 0.55 opacity, width `3.68`, round caps (measured length 76.47) |
| Wordmark | The 9 outlined glyph paths inside `<g aria-hidden="true">`, copied byte-for-byte. Because they are outlines, no webfont is needed and nothing can shift while Plus Jakarta Sans loads. The outlines are Plus Jakarta Sans 500, wide-tracked uppercase. |
| Rule | `rect x="377.44" y="128" width="207.55" height="3" rx="1.5"` |

Only three things differ from the source files:
- The full-canvas background `<rect>` is dropped, because the overlay paints the canvas.
- CSS classes are added for animation.
- Both arcs get `pathLength="1" stroke-dasharray="1 1"`, so the draw works without hard-coded lengths.

Wordmark fill is `#EEEFEF` in dark and `#0A101F` in light. The rule's resting fill is `#627597` in dark and `#596F95` in light. These match the two lockup files exactly. A diff confirmed the files differ only in background, wordmark fill, and rule fill.

## 3. Color tokens

| Role | Dark (default) | Light (`[data-theme="light"]`) |
|---|---|---|
| Canvas / overlay | Obsidian Navy `#0A101C` | Cool Alabaster `#F6F8FC` |
| Mark disc | Signal Cobalt `#4285F4` | Signal Cobalt `#4285F4` |
| Mark arcs | Cool White `#EEEFEF` | Cool White `#EEEFEF` |
| Wordmark | Cool White `#EEEFEF` | Deep Ink `#0A101F` |
| Rule sweep (340ms to about 600ms) | Signal Cobalt `#4285F4` | Deep Cobalt `#1B4FBF` |
| Rule settled (750ms) | Steel Rule `#627597` | Steel Rule Core `#596F95` |

Signal Cobalt is never used for the light-mode sweep: it is only 3.35:1 on Cool Alabaster, while Deep Cobalt is 6.77:1.

## 4. Choreography (750ms total + 220ms exit)

| Time | Element | From → To | Easing |
|---|---|---|---|
| 0ms (frame 0) | Canvas | Obsidian Navy `#0A101C` (light: `#F6F8FC`) is already painted. Mark, wordmark, and rule are invisible or undrawn. No grey, no white. | none |
| 0–180ms | Mark | Disc and arcs fade from opacity 0 to 1. Both inner arcs draw via `stroke-dashoffset` 1 → 0. | `cubic-bezier(0.16, 1, 0.3, 1)` |
| 120–460ms | Wordmark | Mask lift: `translateY(6px)` → `0`, opacity 0 → 1, clipped to its band so it rises into view. | same |
| 340–750ms | Rule | `scaleX(0)` → `scaleX(1)` from the center, in Signal Cobalt (light: Deep Cobalt). It holds cobalt until about 62% of the sweep, then settles to Steel Rule `#627597` (light: Steel Rule Core `#596F95`) by 750ms. | same |
| 750ms onward | Hold | The settled lockup stays until the ready signal. | none |
| On ready (never before 750ms) | Overlay | Opacity 1 → 0 over **220ms** `ease-out`, with `pointer-events: none`. Then `hidden` + `display: none`. | ease-out |
| 1600ms hard cap | Overlay | If no ready signal arrives, the overlay leaves anyway. A CSS-only failsafe also hides it if JS never runs. | ease-out |

Exit timing rules:
- **Ready before 750ms:** wait until 750ms, then fade, so the choreography always completes.
- **Ready after 750ms:** fade immediately.
- **No ready signal by 1600ms:** fade anyway. In the worst case the overlay is gone at about 1820ms.
- **`prefers-reduced-motion: reduce`:** no minimum hold. Fade as soon as the app is ready.

## 5. Frame-0 paint (zero grey flash, zero theme flash)

1. An inline `<style id="artex-boot-style">` in `<head>`, placed before any external stylesheet, sets `html, body { background: #0A101C; }` plus the light override.
2. A tiny synchronous inline `<script>` right after it reads the saved theme from `localStorage` and sets `data-theme` on `<html>` **before** the splash markup is parsed. Light-mode users therefore never see a dark-to-light flash.
3. The splash `<div>` is the first node in `<body>`, with the SVG inline, so it paints on the first frame without waiting for hydration or JS bundles.
4. Do not put the splash behind a lazy component, `next/dynamic`, or a client-only effect.

**Theme key:** the snippet checks `artex-theme`, then `theme`. The live app is private, so I could not confirm which key the toggle writes. Builder should replace these with the exact key the Command Center theme toggle writes, and make sure the toggle stores `light` or `dark`. If the app keeps the theme somewhere else, mirror it to `localStorage` under that key.

## 6. Replay policy

- **Client-side route changes** never replay the splash, because it is static markup in the document shell, not a routed component.
- **Same-tab reloads and returns:** the pre-paint script sets `sessionStorage['artex-boot-seen']`. On a later load in the same tab it sets `data-artex-splash="skip"` on `<html>`, and CSS hides the splash from frame 0. The canvas color is still correct. A new tab or new session plays it once.
- To play it on every full load instead, delete the two `sessionStorage` lines.

## 7. Reduced motion

Under `@media (prefers-reduced-motion: reduce)`, all splash keyframes are disabled. The full lockup appears immediately in its settled state: opacity 1, arcs drawn, rule at its resting color. When the app is ready, it cross-fades out over 220ms. The 1600ms cap still applies.

## 8. Drop-in code

### 8.1 `<head>`: inline style (place first)

```html
<style id="artex-boot-style">
  /* Frame-0 canvas: painted before any external CSS or JS */
  html, body { background: #0A101C; }
  html[data-theme="light"], html[data-theme="light"] body { background: #F6F8FC; }

  #artex-boot-splash {
    --boot-bg: #0A101C;          /* Obsidian Navy */
    --boot-word: #EEEFEF;        /* Cool White */
    --boot-sweep: #4285F4;       /* Signal Cobalt */
    --boot-rule: #627597;        /* Steel Rule */
    --boot-ease: cubic-bezier(0.16, 1, 0.3, 1);
    position: fixed; inset: 0; z-index: 2147483000;
    display: grid; place-items: center;
    background: var(--boot-bg);
    opacity: 1;
    transition: opacity 220ms ease-out;
    /* CSS-only failsafe: clears the overlay at 1600ms even if JS never runs */
    animation: artex-boot-failsafe 220ms ease-out 1600ms forwards;
  }
  html[data-theme="light"] #artex-boot-splash {
    --boot-bg: #F6F8FC;          /* Cool Alabaster */
    --boot-word: #0A101F;        /* Deep Ink */
    --boot-sweep: #1B4FBF;       /* Deep Cobalt */
    --boot-rule: #596F95;        /* Steel Rule Core */
  }
  #artex-boot-splash .artex-boot-lockup {
    display: block;
    width: min(440px, calc(100vw - 56px));
    height: auto;
    overflow: visible;
  }

  /* 0–180ms: cobalt mark fades in, inner arcs draw */
  #artex-boot-splash .boot-mark { opacity: 0; animation: artex-boot-fade 180ms var(--boot-ease) 0ms forwards; }
  #artex-boot-splash .boot-arc { stroke-dashoffset: 1; animation: artex-boot-draw 180ms var(--boot-ease) 0ms forwards; }

  /* 120–460ms: wordmark mask lift (6px up, fade in) */
  #artex-boot-splash .boot-word {
    fill: var(--boot-word);
    opacity: 0;
    transform: translateY(6px);
    animation: artex-boot-lift 340ms var(--boot-ease) 120ms forwards;
  }

  /* 340–750ms: rule sweeps from center in cobalt, settles to steel */
  #artex-boot-splash .boot-rule {
    fill: var(--boot-rule);
    transform-box: fill-box;
    transform-origin: 50% 50%;
    transform: scaleX(0);
    animation: artex-boot-sweep 410ms var(--boot-ease) 340ms forwards;
  }

  @keyframes artex-boot-fade { to { opacity: 1; } }
  @keyframes artex-boot-draw { to { stroke-dashoffset: 0; } }
  @keyframes artex-boot-lift { to { opacity: 1; transform: translateY(0); } }
  @keyframes artex-boot-sweep {
    0%   { transform: scaleX(0); fill: var(--boot-sweep); }
    62%  { fill: var(--boot-sweep); }
    100% { transform: scaleX(1); fill: var(--boot-rule); }
  }
  @keyframes artex-boot-failsafe { to { opacity: 0; visibility: hidden; pointer-events: none; } }

  /* Exit: added by the dismissal hook */
  #artex-boot-splash.is-leaving { opacity: 0; pointer-events: none; animation: none; }
  #artex-boot-splash.is-done { display: none !important; }

  /* Same-tab return visit: never replay */
  html[data-artex-splash="skip"] #artex-boot-splash { display: none !important; }

  /* Reduced motion: static lockup immediately, clean cross-fade on exit */
  @media (prefers-reduced-motion: reduce) {
    #artex-boot-splash .boot-mark,
    #artex-boot-splash .boot-arc,
    #artex-boot-splash .boot-word,
    #artex-boot-splash .boot-rule { animation: none !important; }
    #artex-boot-splash .boot-mark,
    #artex-boot-splash .boot-word { opacity: 1 !important; }
    #artex-boot-splash .boot-arc { stroke-dashoffset: 0 !important; }
    #artex-boot-splash .boot-word { transform: none !important; }
    #artex-boot-splash .boot-rule { transform: none !important; fill: var(--boot-rule) !important; }
  }
</style>
```

### 8.2 `<head>`: pre-paint theme and replay script (right after the style)

```html
<script>
  /* Synchronous, pre-paint: theme + same-tab skip. Runs before the splash markup is parsed. */
  (function () {
    var d = document.documentElement;
    window.__ARTEX_BOOT_T0__ = (window.performance && performance.now) ? performance.now() : Date.now();
    try {
      /* Replace 'artex-theme' with the key the Command Center theme toggle actually writes. */
      var t = localStorage.getItem('artex-theme') || localStorage.getItem('theme');
      if (t === 'light' || t === 'dark') d.setAttribute('data-theme', t);
    } catch (e) {}
    try {
      if (sessionStorage.getItem('artex-boot-seen') === '1') d.setAttribute('data-artex-splash', 'skip');
      else sessionStorage.setItem('artex-boot-seen', '1');
    } catch (e) {}
  })();
</script>
```

### 8.3 Top of `<body>`: splash markup (first child)

```html
<div id="artex-boot-splash" aria-hidden="true">
  <svg class="artex-boot-lockup" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 180" width="850" height="180" focusable="false">
    <defs>
      <clipPath id="artex-boot-word-clip"><rect x="170" y="30" width="626" height="86"/></clipPath>
    </defs>
    <g class="boot-mark">
      <circle cx="92" cy="90" r="46" fill="#4285F4"/>
      <path class="boot-arc" d="M 63.48 111.16 A 42.32 42.32 0 0 1 115.00 59.64" fill="none" stroke="#EEEFEF" stroke-width="7.36" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>
      <path class="boot-arc" d="M 78.20 120.36 A 39.56 39.56 0 0 1 126.04 76.20" fill="none" stroke="#EEEFEF" stroke-opacity="0.55" stroke-width="3.68" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>
    </g>
    <g clip-path="url(#artex-boot-word-clip)">
      <g class="boot-word" aria-hidden="true"><path d="M176.86 104.00 197.68 45.89H206.73L227.56 104.00H219.35L214.63 90.39H189.83L185.05 104.00ZM192.19 83.37H212.15L201.10 51.47H203.32Z"/><path d="M252.01 104.00V45.89H272.54Q278.32 45.89 282.69 48.08Q287.07 50.28 289.52 54.32Q291.97 58.37 291.97 63.87Q291.97 69.97 288.86 74.29Q285.75 78.61 280.44 80.48L293.94 104.00H285.04L270.81 78.81L275.92 81.77H259.71V104.00ZM259.71 74.75H272.80Q276.25 74.75 278.82 73.41Q281.40 72.08 282.83 69.61Q284.26 67.15 284.26 63.81Q284.26 60.46 282.83 58.02Q281.40 55.58 278.82 54.25Q276.25 52.91 272.80 52.91H259.71Z"/><path d="M329.87 104.00V52.91H314.14V45.89H353.14V52.91H337.58V104.00Z"/><path d="M377.59 104.00V45.89H415.44V52.91H385.29V71.36H413.88V78.38H385.29V96.98H415.44V104.00Z"/><path d="M436.44 104.00 455.36 74.50 436.91 45.89H445.65L461.34 70.30H458.07L473.69 45.89H482.42L464.00 74.50L482.95 104.00H474.21L458.07 78.75L461.34 78.77L445.06 104.00Z"/><path d="M538.04 104.00V45.89H557.11Q565.95 45.89 572.49 49.49Q579.03 53.09 582.61 59.61Q586.20 66.13 586.20 74.92Q586.20 83.62 582.61 90.18Q579.03 96.75 572.49 100.37Q565.95 104.00 557.11 104.00ZM545.74 96.98H557.19Q563.63 96.98 568.36 94.27Q573.08 91.56 575.67 86.60Q578.27 81.64 578.27 74.90Q578.27 68.16 575.64 63.24Q573.02 58.31 568.30 55.61Q563.58 52.91 557.19 52.91H545.74Z"/><path d="M607.42 104.00 628.24 45.89H637.29L658.12 104.00H649.91L645.19 90.39H620.39L615.61 104.00ZM622.75 83.37H642.71L631.66 51.47H633.88Z"/><path d="M692.73 104.00V52.91H676.99V45.89H715.99V52.91H700.43V104.00Z"/><path d="M734.87 104.00 755.70 45.89H764.74L785.57 104.00H777.36L772.64 90.39H747.84L743.06 104.00ZM750.20 83.37H770.17L759.11 51.47H761.33Z"/></g>
    </g>
    <rect class="boot-rule" x="377.44" y="128" width="207.55" height="3" rx="1.5"/>
  </svg>
</div>
```

### 8.4 Dismissal hook (end of `<body>`, or anywhere after the splash)

```html
<script>
  /* Dismissal hook. Safe to place at the end of <body>. */
  (function () {
    var MIN_VISIBLE = 750;   /* full choreography */
    var MAX_WAIT = 1600;     /* never trap the app */
    var el = document.getElementById('artex-boot-splash');
    if (!el || document.documentElement.getAttribute('data-artex-splash') === 'skip') return;
    var t0 = window.__ARTEX_BOOT_T0__ || 0;
    var now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var leaving = false;

    function finish() {
      el.classList.add('is-done');
      el.setAttribute('hidden', '');
    }
    function leave() {
      if (leaving) return;
      leaving = true;
      el.classList.add('is-leaving');
      var done = false;
      el.addEventListener('transitionend', function (e) {
        if (e.target === el && e.propertyName === 'opacity' && !done) { done = true; finish(); }
      });
      setTimeout(function () { if (!done) { done = true; finish(); } }, 320); /* transitionend fallback */
    }
    function ready() {
      var wait = reduced ? 0 : Math.max(0, MIN_VISIBLE - (now() - t0));
      setTimeout(leave, wait);
    }

    if (window.__ARTEX_READY__) ready();
    else window.addEventListener('artex:ready', ready, { once: true });
    setTimeout(leave, Math.max(0, MAX_WAIT - (now() - t0)));
  })();
</script>
```

### 8.5 Ready signal (app code)

Call this once the shell has mounted and the first real view can paint:

```js
window.__ARTEX_READY__ = true;
window.dispatchEvent(new Event('artex:ready'));
```

React:

```tsx
useEffect(() => {
  (window as any).__ARTEX_READY__ = true;
  window.dispatchEvent(new Event('artex:ready'));
}, []);
```

Setting the flag matters: if the app becomes ready before the dismissal hook runs, the hook reads `window.__ARTEX_READY__` and does not miss the event. If the app never sends the signal, the 1600ms cap clears the splash.

## 9. Framework integration

### 9.1 Next.js App Router (`app/layout.tsx`)

Keep the SVG as an HTML string so React never rewrites its attributes. Render the splash with `dangerouslySetInnerHTML`, and put `suppressHydrationWarning` on `<html>`, because the pre-paint script changes `data-theme` and `data-artex-splash` before hydration.

```tsx
// app/layout.tsx
import './globals.css';

const bootStyle = `/* paste the CSS from 8.1, without the <style> tags */`;
const bootPrePaint = `/* paste the JS from 8.2, without the <script> tags */`;
const bootSplashInner = `/* paste the <svg>…</svg> from 8.3 */`;
const bootDismiss = `/* paste the JS from 8.4, without the <script> tags */`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style id="artex-boot-style" dangerouslySetInnerHTML={{ __html: bootStyle }} />
        <script dangerouslySetInnerHTML={{ __html: bootPrePaint }} />
        {/* meta/icon tags from section 10 can live here or in export const metadata */}
      </head>
      <body>
        <div
          id="artex-boot-splash"
          aria-hidden="true"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: bootSplashInner }}
        />
        {children}
        <script dangerouslySetInnerHTML={{ __html: bootDismiss }} />
      </body>
    </html>
  );
}
```

Hydration notes:
- The dismissal hook **hides** the node (`hidden` + `display: none`) instead of removing it. Removing a node that React owns can cause a hydration or reconciliation error. Hiding looks exactly the same.
- Put the ready signal in the top-level client component that renders the shell, for example a small `BootReady` client component mounted in the layout.
- If the project uses `next-themes`, set its storage key to the key the pre-paint script reads, and keep `attribute="data-theme"`.

### 9.2 Vite / SPA (`index.html`)

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>ARTEX Data Command Center</title>
    <!-- 8.1 inline style -->
    <!-- 8.2 pre-paint script -->
    <!-- section 10 meta, icons, manifest -->
  </head>
  <body>
    <!-- 8.3 splash markup -->
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"><\/script>
    <!-- 8.4 dismissal hook -->
  </body>
</html>
```

In `main.tsx`, fire the ready signal from a top-level `useEffect`. React 18 renders asynchronously, so firing it synchronously right after `render()` can be slightly early. For a static HTML page with no framework, fire it on `DOMContentLoaded`.

## 10. PWA, theme-color, and icon tags

```html
<!-- Theme color: dark-first default (the theme is a user toggle, not the OS setting) -->
<meta name="theme-color" content="#0A101C" />
<meta name="color-scheme" content="dark light" />

<!-- Icons (Midnight Cobalt mark) -->
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
<link rel="apple-touch-icon" href="/apple-touch-icon-180.png" sizes="180x180" />

<!-- PWA -->
<link rel="manifest" href="/manifest.webmanifest" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="ARTEX Data" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
```

`public/manifest.webmanifest`:

```json
{
  "name": "ARTEX Data Command Center",
  "short_name": "ARTEX Data",
  "id": "/",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#0A101C",
  "theme_color": "#0A101C",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Notes:
- When the user switches theme, update the browser chrome color: `document.querySelector('meta[name="theme-color"]').content = light ? '#F6F8FC' : '#0A101C'`.
- `black-translucent` lets the Obsidian canvas run under the iOS status bar. Add `viewport-fit=cover` and respect the safe-area insets.
- The manifest `background_color` is the launch background for installed PWAs on Android/Chrome, so the OS launch screen is Obsidian Navy too, with no grey.
- Icon files are staged in `/workspace/operations/brand-kits/artex-data/splash/`: `favicon.svg`, `favicon-32.png`, `apple-touch-icon-180.png`, `icon-192x192.png`, and `icon-512x512.png`. All use the exact mark geometry from the lockup (disc plus two arcs) on Obsidian Navy. The 180, 192, and 512 icons are full-bleed squares with the mark inside the maskable safe zone. Do not use the legacy oxblood favicon (`#8C1D18`) from the seed archive.
- iOS launch images (`apple-touch-startup-image`) are optional and not required.

## 11. Layout

- The overlay is `position: fixed; inset: 0`, centered with grid, at `z-index: 2147483000`.
- Lockup width is `min(440px, calc(100vw - 56px))`, with height auto and the aspect ratio from the 850×180 viewBox. At 390×844 the lockup is 334px wide and optically centered.
- The rule sits under the wordmark, as in the canonical lockup, not under the whole lockup.
- `aria-hidden="true"` marks the splash as decorative. It never takes focus.

## 12. Verification already run (Marketing Bot, headless Chrome)

Frames were captured by pausing the CSS animations at exact times through the DevTools protocol.

| Check | Result |
|---|---|
| Frame 0, dark | Overlay `rgb(10, 16, 28)` = `#0A101C`. Mark opacity 0, arcs undrawn. |
| 90ms | Mark opacity 0.97, arcs nearly drawn |
| 180ms | Mark complete. Wordmark opacity 0.71, lifting. |
| 400ms | Wordmark opacity about 1. Rule fill `rgb(66, 133, 244)` = `#4285F4`. |
| 750ms | Rule settled at `rgb(98, 117, 151)` = `#627597`. Full lockup. |
| Light, 400ms / 750ms | Canvas `#F6F8FC`, wordmark `#0A101F`, rule sweep `#1B4FBF`, settled `#596F95` |
| Reduced motion at 0ms | Full settled lockup, no motion |
| Ready at about 300ms | Exit starts at 759ms, hidden at about 1007ms |
| Ready at about 1200ms | Exit starts at 1216ms, hidden at about 1439ms |
| No ready signal | Exit starts at about 1607ms, hidden at about 1841ms |
| JS disabled | CSS failsafe leaves the overlay at opacity 0 and visibility hidden after 1600ms |
| Stored light theme | `data-theme="light"` set before paint. `html` background `#F6F8FC`. |
| Same-tab reload | `data-artex-splash="skip"`, splash `display: none` |
| Mobile 390×844 | Lockup centered, 334px wide, no overflow |

Previews are in `splash/`: `preview-dark-750ms.png`, `preview-light-750ms.png`, `preview-mobile-390x844-750ms.png`, and `preview-choreography-frames.png` (0, 90, 180, 300ms on the top row; 400, 460, 560, 750ms on the bottom row).

## 13. QA checklist (Marketing Bot, after Builder ships)

Use real screenshots at desktop 1440px and mobile 390×844.

1. **Frame 0:** throttle to Slow 4G and hard reload. The first frame is `#0A101C`, or `#F6F8FC` if light is saved. No grey, no white, no unstyled flash.
2. **Dark choreography:** the mark draws first, the wordmark lifts in, and the cobalt rule sweeps from the center and settles to steel by about 750ms. No bounce, glow, or spinner.
3. **Light mode:** set the theme to light and reload. Canvas `#F6F8FC`, wordmark `#0A101F`, sweep Deep Cobalt `#1B4FBF`, settled `#596F95`. No dark-to-light flash.
4. **Exit:** the overlay fades over about 220ms once the app is ready, never before 750ms (unless reduced motion is on), and is gone by about 1820ms even if the app stalls.
5. **Reduced motion:** emulate `prefers-reduced-motion: reduce`. The static lockup shows immediately, then cross-fades out cleanly.
6. **Mobile 390×844:** the lockup is centered horizontally and vertically, with no horizontal overflow, and safe areas are respected.
7. **Replay:** client-side navigation between Portfolio, CRM, Brand Hub, and Ops does not replay the splash. A same-tab reload does not replay it. A new tab plays it once.
8. **Lockup match:** the settled splash lockup matches the header lockup geometry (mark, arcs, wordmark outlines). The splash adds the canonical rule under the wordmark.
9. **Icons / PWA:** the favicon and apple-touch icon show the cobalt mark on navy, not the legacy oxblood. The manifest loads with `background_color` `#0A101C`.
10. **Console:** zero errors and no hydration warnings.
11. **Copy:** flag it if the overview subhead still reads "Read-only v1 command center." That cleanup is already queued for Builder's next pass.

Post pass/fail to `#brand-design`.

