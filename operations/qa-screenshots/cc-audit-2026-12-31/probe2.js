
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const out = "/workspace/operations/qa-screenshots/cc-audit-2026-12-31";
const base = "http://127.0.0.1:43199";
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    await p.goto(base + "/login", { waitUntil: "networkidle" });
    await p.fill("#password", "local-audit-only");
    await Promise.all([p.waitForNavigation({ waitUntil: "networkidle" }).catch(()=>{}), p.click("button[type=submit]")]);
    for (const st of ["deal_in_progress","full_website_build","deal_closed"]) {
      await p.goto(base + "/crm?stage=" + st, { waitUntil: "networkidle" });
      await p.waitForTimeout(2000);
      const card = p.locator("[data-lead-id]").first();
      if (await card.count()) await card.scrollIntoViewIfNeeded();
      await p.waitForTimeout(500);
      await p.screenshot({ path: out + "/render-probe-" + st + "-" + tag + "-viewport.png" });
      if (tag === "390" && st === "full_website_build") {
        await p.mouse.wheel(0, 500); await p.waitForTimeout(500);
        await p.screenshot({ path: out + "/render-probe-full_website_build-390-viewport-scrolled.png" });
      }
    }
    await c.close();
  }
  await b.close();
})();
