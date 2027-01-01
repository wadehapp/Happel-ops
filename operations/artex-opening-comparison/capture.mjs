
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const pw = await import(pathToFileURL('/var/tmp/sand-playwright-runtime/1a1c2d9b27d10d4dabbffb50c40547a6/node_modules/playwright-core/index.mjs').href).then(m => m.chromium ? m : m.default);
const browser = await pw.chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const URL = 'https://artex-data.apps.grok.bot/';
const OUT = '/workspace/operations/artex-opening-comparison/frames';
const side = process.argv[2]; // left | right
const skip = side === 'right';
fs.rmSync(OUT + '/' + side, { recursive: true, force: true });
fs.mkdirSync(OUT + '/' + side, { recursive: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference', colorScheme: 'dark' });
if (skip) await ctx.addInitScript(() => { try { sessionStorage.setItem('artex-boot-seen', '1'); } catch (e) {} });
await ctx.addInitScript(() => {
  window.__log = [];
  const t = () => performance.now();
  const obs = () => {
    const el = document.getElementById('artex-boot-splash');
    if (!el) return false;
    const rec = (why) => { const cs = getComputedStyle(el); window.__log.push({ t: t(), why, cls: el.className, display: cs.display, opacity: cs.opacity, skip: document.documentElement.getAttribute('data-artex-splash') }); };
    rec('created');
    new MutationObserver(() => rec('mutation')).observe(el, { attributes: true });
    el.addEventListener('transitionend', () => rec('transitionend'));
    el.addEventListener('animationend', (e) => window.__log.push({ t: t(), why: 'animend ' + e.animationName }));
    window.addEventListener('artex:ready', () => window.__log.push({ t: t(), why: 'artex:ready' }));
    return true;
  };
  new MutationObserver(() => { if (!window.__obs && obs()) window.__obs = true; }).observe(document, { childList: true, subtree: true });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__log.push({ t: e.startTime, why: 'paint:' + e.name }); }).observe({ type: 'paint', buffered: true }); } catch (e) {}
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const frames = [];
cdp.on('Page.screencastFrame', async (f) => {
  frames.push({ ts: f.metadata.timestamp, data: f.data });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {}
});
await cdp.send('Page.enable');
await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: 1440, maxHeight: 900 });
const wallGoto = Date.now();
await page.goto(URL, { waitUntil: 'commit' });
await page.waitForTimeout(4500);
await cdp.send('Page.stopScreencast');
const timeOrigin = await page.evaluate(() => performance.timeOrigin);
const log = await page.evaluate(() => window.__log);
const state = await page.evaluate(() => {
  const el = document.getElementById('artex-boot-splash');
  return { splash: el ? getComputedStyle(el).display : 'absent', skip: document.documentElement.getAttribute('data-artex-splash'), seen: sessionStorage.getItem('artex-boot-seen'), title: document.title, h1: document.querySelector('h1')?.innerText };
});
frames.forEach((f, i) => {
  const rel = f.ts * 1000 - timeOrigin; // ms since navigation time origin
  fs.writeFileSync(OUT + '/' + side + '/f' + String(i).padStart(3, '0') + '.png', Buffer.from(f.data, 'base64'));
  f.rel = rel; delete f.data;
});
fs.writeFileSync(OUT + '/' + side + '/meta.json', JSON.stringify({ side, timeOrigin, frames: frames.map((f, i) => ({ i, rel: f.rel })), log, state }, null, 1));
console.log(side, 'frames', frames.length, JSON.stringify(state));
console.log('frame times:', frames.map(f => f.rel.toFixed(0)).join(' '));
for (const l of log) console.log('  ', l.t.toFixed(0), l.why, l.cls ?? '', l.display ?? '', l.opacity ?? '', l.skip ?? '');
await browser.close();
