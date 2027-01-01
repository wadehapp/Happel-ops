import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
const dir = '/workspace/operations/brand-kits/artex-data/website-overhaul-v2/';
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const url = 'file://' + dir + 'preview.html';
const errs = [];
async function shot(w, h, fold, full) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: dir + fold });
  if (full) await page.screenshot({ path: dir + full, fullPage: true });
  const info = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
    scrollH: document.documentElement.scrollHeight,
    broken: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src),
    fonts: document.fonts.check('700 64px "Plus Jakarta Sans"'),
    venturesTop: Math.round(document.querySelector('.ventures').getBoundingClientRect().top + window.scrollY),
    cardsTop: Math.round(document.querySelector('.cards').getBoundingClientRect().top + window.scrollY),
    cardsBottom: Math.round(document.querySelector('.cards').getBoundingClientRect().bottom + window.scrollY),
  }));
  console.log(w + 'x' + h, JSON.stringify(info));
  await page.close();
}
await shot(1440, 900, 'artex-v2-desktop-1440x900.png', 'artex-v2-desktop-full.png');
await shot(390, 844, 'artex-v2-mobile-390x844.png', 'artex-v2-mobile-full.png');
console.log('errors', JSON.stringify(errs));
await browser.close();
