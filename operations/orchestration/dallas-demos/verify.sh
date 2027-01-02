#!/bin/bash
# usage: verify.sh slug  -> checks public 200, og tags, dashes, beacon test, screenshots
s=$1; U=https://$s.apps.grok.bot/; D=/workspace/operations/qa-screenshots/dallas-demos
code=$(curl -s -o /tmp/$s.html -w "%{http_code}" $U); echo "http=$code"
for t in og:type og:url og:description og:image; do grep -q "property=\"$t\"" /tmp/$s.html && echo "$t ok" || echo "$t MISSING"; done
grep -o 'property="og:url" content="[^"]*"' /tmp/$s.html
python3 - "$s" <<'P'
import re,sys,html
h=open(f'/tmp/{sys.argv[1]}.html').read()
md=re.search(r'name="description" content="([^"]*)"',h); og=re.search(r'property="og:description" content="([^"]*)"',h)
print('desc_match', bool(md and og and md.group(1)==og.group(1)))
t=re.sub(r'<script.*?</script>|<style.*?</style>','',h,flags=re.S); print('dashes', len(re.findall('[\u2013\u2014]',html.unescape(t))))
print('google_photos', len(re.findall(r'googleusercontent|maps.googleapis.com/maps/api/place/photo',h)))
print('login_wall', bool(re.search(r'sign in to|log in to continue',h,re.I)))
P
cd /workspace/operations/qa-screenshots/beacon-rollout
CHROME=$(which chromium chromium-browser google-chrome 2>/dev/null| head -n1) NODE_PATH=/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules node -e '
const { chromium } = require("playwright"); const s=process.argv[1], D=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME});
for (const [w,h] of [[1440,900],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();
let beacon=null; p.on("response",r=>{if(r.url().includes("/api/demo-views")) beacon=r.status()});
await p.goto(`https://${s}.apps.grok.bot/${w==1440?"?viewtest=1":""}`,{waitUntil:"networkidle"});await p.waitForTimeout(2500);
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
const btn=await p.evaluate(()=>[...document.querySelectorAll("a,button")].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.top<innerHeight&&r.bottom>0&&r.width>0&&cs.backgroundColor!=="rgba(0, 0, 0, 0)"&&cs.backgroundColor!=="transparent"}).length);
await p.screenshot({path:`${D}/${s}_${w}.png`});console.log(w,"overflow",ov,"filled_btns_first_screen",btn,w==1440?"beacon "+beacon:"");await c.close()}
await b.close()})()' $s $D
