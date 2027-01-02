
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
    for (const [st, lead] of [["deal_in_progress","gr-sandys-donuts"],["full_website_build","dfw-rayos-taqueria"],["deal_closed","gr-broadway-bar-grill"]]) {
      await p.goto(base + "/crm?stage=" + st, { waitUntil: "networkidle" });
      await p.waitForTimeout(2000);
      const card = p.locator('[data-lead-id="' + lead + '"]');
      if (await card.count()) await card.scrollIntoViewIfNeeded();
      await p.screenshot({ path: out + "/render-probe-" + st + "-" + tag + ".png", fullPage: true });
      const txt = (await card.count()) ? (await card.innerText()).replace(/\s+/g, " ") : "NO CARD";
      const ctl = (await card.count()) ? await card.locator("a, button").evaluateAll(as => as.map(a => a.tagName + ":" + a.textContent.trim() + (a.getAttribute("href") ? " -> " + a.getAttribute("href") : ""))) : [];
      console.log(tag, st, "|", txt.slice(0, 600), "| CONTROLS:", ctl.join(" ; "));
    }
    await c.close();
  }
  await b.close();
})();
