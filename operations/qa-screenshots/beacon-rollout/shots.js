const { chromium } = require("playwright");
const tag = process.argv[2];
const sites = ["taqueria-san-jose","touch-nails-spa","aguila-real"];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  for (const s of sites) for (const [w,h] of [[1440,900],[390,844]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    await p.goto(`https://${s}.apps.grok.bot/`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `/workspace/operations/qa-screenshots/beacon-rollout/${s}_${w}_${tag}.png` });
    await c.close();
  }
  await b.close();
})();
