const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  for (const [w,h] of [[1440,900],[390,844]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    await p.goto("https://sandys-donuts.apps.grok.bot/", { waitUntil: "networkidle" });
    await p.waitForTimeout(2000);
    await p.screenshot({ path: `sandys-donuts_${w}_live.png` });
    await c.close();
  }
  await b.close();
})();
