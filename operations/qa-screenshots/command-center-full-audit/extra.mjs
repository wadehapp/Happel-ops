import { spawn } from 'node:child_process';
import fs from 'node:fs';
const PORT = 9338;
const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port='+PORT, '--no-first-run', '--user-data-dir=/tmp/cc-audit-chrome2-'+process.pid, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 40; i++) { try { targets = await (await fetch('http://127.0.0.1:'+PORT+'/json')).json(); if (targets.find(t => t.type === 'page')) break; } catch {} await sleep(250); }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const E = "(() => [...document.querySelectorAll('input, select, textarea, label')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => { const r = e.getBoundingClientRect(); const lab = e.closest('label'); const lr = lab ? lab.getBoundingClientRect() : null; return { tag: e.tagName.toLowerCase(), type: e.type || '', name: e.name || e.id || '', text: (e.innerText || '').trim().replace(/\\s+/g,' ').slice(0,60), w: Math.round(r.width), h: Math.round(r.height), labelH: lr ? Math.round(lr.height) : null }; }))()";
const out = {};
for (const [n, p] of [['login','/login'],['sign','/sign?tier=growth']]) for (const [vn, w, h, m] of [['1440',1440,900,false],['390',390,844,true]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: m });
  await send('Page.navigate', { url: 'https://artex-command-center.apps.grok.bot' + p });
  await sleep(3500);
  const a = await send('Runtime.evaluate', { expression: E, returnByValue: true });
  out[n+'_'+vn] = a.result.result.value;
}
// dashes in raw html text incl hidden
fs.writeFileSync('dom-audit-form-controls.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
ws.close(); chrome.kill();
