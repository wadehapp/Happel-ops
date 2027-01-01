
import { pathToFileURL } from 'node:url';
const pw = await import(pathToFileURL('/var/tmp/sand-playwright-runtime/1a1c2d9b27d10d4dabbffb50c40547a6/node_modules/playwright-core/index.mjs').href).then(m => m.chromium ? m : m.default);
const browser = await pw.chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const URL = 'https://artex-data.apps.grok.bot/';
async function run(skip) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  if (skip) await ctx.addInitScript(() => { try { sessionStorage.setItem('artex-boot-seen', '1'); } catch (e) {} });
  await ctx.addInitScript(() => {
    window.__log = [];
    const t = () => performance.now().toFixed(0);
    const obs = () => {
      const el = document.getElementById('artex-boot-splash');
      if (!el) return false;
      const rec = () => { const cs = getComputedStyle(el); window.__log.push([t(), el.className, cs.display, cs.opacity, cs.visibility, document.documentElement.getAttribute('data-artex-splash')]); };
      rec();
      new MutationObserver(rec).observe(el, { attributes: true });
      el.addEventListener('transitionend', rec);
      el.addEventListener('animationend', (e) => { window.__log.push([t(), 'animend ' + e.animationName]); });
      window.addEventListener('artex:ready', () => window.__log.push([t(), 'artex:ready']));
      return true;
    };
    new MutationObserver(() => { if (!window.__obs && obs()) window.__obs = true; }).observe(document, { childList: true, subtree: true });
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__log.push([e.startTime.toFixed(0), 'paint:' + e.name]); }).observe({ type: 'paint', buffered: true }); } catch (e) {}
  });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'commit' });
  await page.waitForTimeout(4000);
  const log = await page.evaluate(() => window.__log);
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { responseStart: n.responseStart, domContentLoaded: n.domContentLoadedEventEnd, load: n.loadEventEnd }; });
  console.log(skip ? 'SKIP' : 'FRESH', JSON.stringify(nav));
  for (const l of log) console.log('  ', l.join(' | '));
  await ctx.close();
}
await run(false);
await run(true);
await browser.close();
