// Usage: node imgweight.js slug [slug...]  -> prints slug, image KB loaded at 390x844 and 1440x900 without scrolling
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  for (const s of process.argv.slice(2)) {
    const out = [s];
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
      const p = await ctx.newPage(); let bytes = 0, n = 0;
      p.on("response", async r => { if (r.request().resourceType() === "image") { try { const body = await r.body(); bytes += body.length; n++; } catch {} } });
      try { await p.goto(`https://${s}.apps.grok.bot/`, { waitUntil: "networkidle", timeout: 45000 }); await p.waitForTimeout(1500); } catch (e) { out.push("ERR"); }
      out.push(`${w}:${Math.round(bytes / 1024)}KB/${n}img`); await ctx.close();
    }
    console.log(out.join("\t"));
  }
  await b.close();
})();
