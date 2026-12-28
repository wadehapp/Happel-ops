import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = 9337;
const OUT = '/workspace/operations/qa-screenshots/command-center-full-audit';
const BASE = 'https://artex-command-center.apps.grok.bot';
const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check', `--user-data-dir=/tmp/cc-audit-chrome-${process.pid}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 40; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (targets.find(t => t.type === 'page')) break; } catch {} await sleep(250); }
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const events = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else if (d.method) events.push(d.method); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable');

const AUDIT = `(() => {
  const vw = window.innerWidth;
  const vis = el => { const s = getComputedStyle(el); if (s.display==='none'||s.visibility==='hidden'||+s.opacity===0) return false; const r = el.getBoundingClientRect(); return r.width>0 && r.height>0; };
  const sel = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#'+el.id; if (el.className && typeof el.className==='string') s += '.'+el.className.trim().split(/\\s+/).slice(0,3).join('.'); return s; };
  const txt = el => (el.innerText||el.value||el.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,80);
  const res = { url: location.href, title: document.title, viewport: [vw, window.innerHeight], scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, scrollHeight: document.documentElement.scrollHeight };
  res.horizontalOverflow = document.documentElement.scrollWidth > vw;
  res.overflowingElements = [...document.querySelectorAll('body *')].filter(el => vis(el)).filter(el => { const r = el.getBoundingClientRect(); return r.right > vw + 1 && getComputedStyle(el).position !== 'fixed'; }).slice(0,15).map(el => ({ sel: sel(el), text: txt(el), right: Math.round(el.getBoundingClientRect().right) }));
  const ctrls = [...document.querySelectorAll('button, a, [role=button], input[type=submit], input[type=button]')].filter(vis);
  res.controlCount = ctrls.length;
  const lineCount = el => { const tops = new Set(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width>0 && r.height>0) tops.add(Math.round(r.top)); } return tops.size; };
  res.controls = ctrls.map(el => { const r = el.getBoundingClientRect(); return { sel: sel(el), text: txt(el), w: Math.round(r.width), h: Math.round(r.height*10)/10, lines: lineCount(el) }; });
  res.tallControls = res.controls.filter(c => c.h > 44);
  res.wrappedControls = res.controls.filter(c => c.lines > 1);
  res.smallTouchControls = vw <= 400 ? res.controls.filter(c => c.h < 40) : [];
  // cards
  const cards = [...document.querySelectorAll('article, section, [class*=card], [class*=Card]')].filter(vis).filter(el => { const s = getComputedStyle(el); return s.borderTopWidth !== '0px' || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.boxShadow !== 'none'; });
  res.cardGaps = [];
  for (const c of cards) {
    const cr = c.getBoundingClientRect();
    if (cr.height < 120) continue;
    const kids = [...c.children].filter(vis);
    if (!kids.length) continue;
    // largest internal vertical gap between consecutive visible descendants blocks
    const blocks = [...c.querySelectorAll('*')].filter(vis).map(e => e.getBoundingClientRect()).filter(r => r.height > 0);
    const ivals = blocks.map(r => [r.top, r.bottom]).sort((a,b)=>a[0]-b[0]);
    let maxGap = 0, gapAt = null, end = ivals.length ? ivals[0][1] : cr.top;
    for (const [t,b] of ivals) { if (t - end > maxGap) { maxGap = t - end; gapAt = Math.round(end); } if (b > end) end = b; }
    const bottomGap = cr.bottom - parseFloat(getComputedStyle(c).paddingBottom||0) - end;
    res.cardGaps.push({ sel: sel(c), text: txt(c).slice(0,50), h: Math.round(cr.height), maxInternalGap: Math.round(maxGap), gapAt, bottomGap: Math.round(bottomGap) });
  }
  res.deadVoidCards = res.cardGaps.filter(c => c.maxInternalGap > 150 || c.bottomGap > 150);
  const it = document.body.innerText;
  res.dashes = [];
  for (const ch of ['\\u2014','\\u2013']) { let i = it.indexOf(ch); while (i !== -1) { res.dashes.push(it.slice(Math.max(0,i-40), i+40).replace(/\\s+/g,' ')); i = it.indexOf(ch, i+1); } }
  res.headings = [...document.querySelectorAll('h1,h2,h3')].filter(vis).map(h => h.tagName+': '+txt(h));
  res.bodyTextSample = it.replace(/\\s+/g,' ').slice(0,600);
  return res;
})()`;

const routes = [ ['login', '/login'], ['sign-growth', '/sign?tier=growth'] ];
const vps = [ ['desktop-1440', 1440, 900, false], ['mobile-390', 390, 844, true] ];
const report = {};
for (const [rn, path] of routes) for (const [vn, w, h, mob] of vps) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
  events.length = 0;
  await send('Page.navigate', { url: BASE + path });
  for (let i = 0; i < 60 && !events.includes('Page.loadEventFired'); i++) await sleep(250);
  await sleep(2500);
  const a = await send('Runtime.evaluate', { expression: AUDIT, returnByValue: true });
  const key = `${rn}_${vn}`;
  report[key] = a.result?.result?.value ?? a;
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(`${OUT}/${rn}_${vn}_full.png`, Buffer.from(shot.result.data, 'base64'));
  const vp = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${OUT}/${rn}_${vn}_viewport.png`, Buffer.from(vp.result.data, 'base64'));
}
fs.writeFileSync(`${OUT}/dom-audit-public-routes.json`, JSON.stringify(report, null, 2));
ws.close(); chrome.kill();
console.log('done');
