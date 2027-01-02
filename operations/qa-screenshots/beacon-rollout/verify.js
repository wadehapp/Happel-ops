const { chromium } = require("playwright");
const slugs = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  for (const s of slugs) {
    const html = await (await fetch(`https://${s}.apps.grok.bot/`)).text();
    const og = ["og:type","og:url","og:description"].map(k => new RegExp(`property=["']${k}["']`).test(html) ? k : `MISSING_${k}`);
    const hasBeacon = html.includes("demo-views") ? "inline" : "bundle?";
    const c = await b.newContext({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" });
    const p = await c.newPage(); let beacon = "none";
    p.on("response", r => { if (r.url().includes("/api/demo-views")) beacon = r.status(); });
    await p.goto(`https://${s}.apps.grok.bot/?viewtest=1`, { waitUntil: "load" });
    await p.waitForTimeout(3500); await c.close();
    console.log(s, og.join(","), "beacon", beacon);
  }
  await b.close();
})();
