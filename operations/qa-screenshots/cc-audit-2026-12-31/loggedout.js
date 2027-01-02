
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs = require("fs");
const out = "/workspace/operations/qa-screenshots/cc-audit-2026-12-31";
const slugs = ["taqueria-san-jose","sandys-donuts","touch-nails-spa","rayos-taqueria","nails-and-spa","jv-nails-spa","broadway-bar","dvine-nails","uniquecutz-barbershop","taquero-mucho","fabulous-nails","dream-cut-barber-shop","lush-nail-bar","serenity-nails","aguila-real","forest-nails","los-portales","loop-plumbing"];
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const results = [];
  for (const s of slugs) {
    const row = { slug: s };
    for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
      const c = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor: 1 });
      const p = await c.newPage();
      const chain = [];
      p.on("response", r => { if (r.request().isNavigationRequest() && r.frame() === p.mainFrame()) chain.push(r.status() + " " + r.url()); });
      let status = null;
      try {
        const resp = await p.goto("https://" + s + ".apps.grok.bot/", { waitUntil: "networkidle", timeout: 45000 });
        status = resp ? resp.status() : null;
      } catch (e) { row["err"+tag] = String(e).slice(0,200); }
      await p.waitForTimeout(1500);
      const title = await p.title();
      const text = (await p.evaluate(() => document.body ? document.body.innerText : "")).replace(/\s+/g, " ").slice(0, 300);
      const h1 = await p.evaluate(() => Array.from(document.querySelectorAll("h1")).map(e => e.innerText.trim()).slice(0,2).join(" / "));
      await p.screenshot({ path: out + "/loggedout-" + s + "-" + tag + ".png" });
      row[tag] = { status, finalUrl: p.url(), title, h1, text, chain };
      await c.close();
    }
    results.push(row);
    console.log(s, "| 1440:", row["1440"].status, row["1440"].finalUrl, "|", row["1440"].title, "| h1:", row["1440"].h1, "| 390:", row["390"].status, row["390"].finalUrl, "|", row["390"].title);
  }
  fs.writeFileSync(out + "/loggedout-results.json", JSON.stringify(results, null, 2));
  // Command Center login wall
  for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    const chain = [];
    p.on("response", r => { if (r.request().isNavigationRequest() && r.frame() === p.mainFrame()) chain.push(r.status() + " " + r.url()); });
    await p.goto("https://artex-command-center.apps.grok.bot/crm", { waitUntil: "networkidle" });
    await p.screenshot({ path: out + "/cc-crm-loggedout-" + tag + ".png" });
    console.log("CC /crm", tag, chain.join(" -> "), "|", await p.title());
    await c.close();
  }
  await b.close();
})();
