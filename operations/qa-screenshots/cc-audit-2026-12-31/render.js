
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs = require("fs");
const out = "/workspace/operations/qa-screenshots/cc-audit-2026-12-31";
const base = "http://127.0.0.1:43199";
const stages = ["researching","contacted","deal_in_progress","full_website_build","deal_closed"];
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const log = [];
  for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    await p.goto(base + "/login", { waitUntil: "networkidle" });
    await p.fill("#password", "local-audit-only");
    await Promise.all([p.waitForNavigation({ waitUntil: "networkidle" }).catch(()=>{}), p.click("button[type=submit]")]);
    for (const st of stages) {
      await p.goto(base + "/crm?stage=" + st, { waitUntil: "networkidle" });
      await p.waitForTimeout(2500);
      // dismiss splash if present
      await p.keyboard.press("Escape").catch(()=>{});
      await p.waitForTimeout(800);
      const info = await p.evaluate(() => {
        const cards = Array.from(document.querySelectorAll("[data-lead-id]"));
        const links = Array.from(document.querySelectorAll("a")).filter(a => /demo/i.test(a.textContent || "")).map(a => ({ text: a.textContent.trim(), href: a.href, lead: a.closest("[data-lead-id]")?.getAttribute("data-lead-id") || null, visible: !!(a.offsetWidth || a.offsetHeight) }));
        const stageMenu = Array.from(document.querySelectorAll(".crm-stage-menu a")).map(a => ({ text: a.textContent.trim(), visible: !!(a.offsetWidth || a.offsetHeight) }));
        const nav = Array.from(document.querySelectorAll("nav a, .crm-nav-toggle")).filter(e => e.offsetWidth || e.offsetHeight).map(e => e.textContent.trim());
        const h = Array.from(document.querySelectorAll("h1,h2")).map(e => e.textContent.trim()).slice(0,4);
        return { cards: cards.length, stages: [...new Set(cards.map(c => c.getAttribute("data-stage")))], demoLinks: links, stageMenu, nav, headings: h, bodyStart: document.body.innerText.replace(/\s+/g," ").slice(0, 500), overflow: document.documentElement.scrollWidth > window.innerWidth };
      });
      await p.screenshot({ path: out + "/render-" + st + "-" + tag + ".png", fullPage: false });
      await p.screenshot({ path: out + "/render-" + st + "-" + tag + "-full.png", fullPage: true });
      log.push({ view: st, viewport: tag, ...info });
      console.log(tag, st, "cards", info.cards, info.stages.join(","), "demoLinks", info.demoLinks.length, "menu", info.stageMenu.map(m=>m.text + (m.visible?"":"(hidden)")).join(" | "), "overflow", info.overflow);
    }
    // expanded researching card with demo: Forest Nails
    await p.goto(base + "/crm?stage=researching", { waitUntil: "networkidle" });
    await p.waitForTimeout(2500);
    const rBtn = p.locator('[data-lead-id="dfw-forest-nails-spa"] button[aria-label="Expand lead"]');
    if (await rBtn.count()) { await rBtn.first().click(); await p.waitForTimeout(600); }
    await p.locator('[data-lead-id="dfw-forest-nails-spa"]').scrollIntoViewIfNeeded();
    await p.screenshot({ path: out + "/render-researching-expanded-forest-" + tag + ".png" });
    const rInfo = await p.locator('[data-lead-id="dfw-forest-nails-spa"]').innerText();
    const rLinks = await p.locator('[data-lead-id="dfw-forest-nails-spa"] a').evaluateAll(as => as.map(a => a.textContent.trim() + " -> " + a.getAttribute("href")));
    log.push({ view: "researching expanded forest", viewport: tag, text: rInfo.replace(/\s+/g," ").slice(0,800), links: rLinks });
    console.log(tag, "forest expanded:", rInfo.replace(/\s+/g," ").slice(0,500), "LINKS", rLinks.join(" ; "));
    // expanded contacted card: Sandy's
    await p.goto(base + "/crm?stage=contacted", { waitUntil: "networkidle" });
    await p.waitForTimeout(2500);
    const cBtn = p.locator('[data-lead-id="gr-sandys-donuts"] button[aria-label="Expand lead"]');
    const cBtnCount = await cBtn.count();
    if (cBtnCount) { await cBtn.first().click(); await p.waitForTimeout(600); }
    await p.locator('[data-lead-id="gr-sandys-donuts"]').scrollIntoViewIfNeeded();
    await p.screenshot({ path: out + "/render-contacted-sandys-" + tag + ".png" });
    const cInfo = await p.locator('[data-lead-id="gr-sandys-donuts"]').innerText();
    const cLinks = await p.locator('[data-lead-id="gr-sandys-donuts"] a, [data-lead-id="gr-sandys-donuts"] button').evaluateAll(as => as.map(a => a.tagName + ":" + a.textContent.trim() + " -> " + (a.getAttribute("href") || "")));
    log.push({ view: "contacted sandys", viewport: tag, expandButtons: cBtnCount, text: cInfo.replace(/\s+/g," ").slice(0,800), controls: cLinks });
    console.log(tag, "sandys contacted: expandButtons", cBtnCount, "|", cInfo.replace(/\s+/g," ").slice(0,400), "CONTROLS", cLinks.join(" ; "));
    // replies
    await p.goto(base + "/crm/replies", { waitUntil: "networkidle" });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: out + "/render-replies-" + tag + ".png", fullPage: true });
    const rep = await p.evaluate(() => document.body.innerText.replace(/\s+/g," ").slice(0, 700));
    log.push({ view: "replies", viewport: tag, text: rep });
    console.log(tag, "replies:", rep.slice(0, 500));
    // sidebar CRM click behavior on desktop
    if (tag === "1440") {
      await p.goto(base + "/", { waitUntil: "networkidle" });
      await p.waitForTimeout(2500);
      const before = await p.locator(".crm-stage-menu a").count();
      await p.locator(".crm-nav-toggle").click();
      await p.waitForTimeout(500);
      const after = await p.locator(".crm-stage-menu a").evaluateAll(as => as.map(a => a.textContent.trim()));
      console.log("desktop sidebar: stage links before click", before, "after click", JSON.stringify(after), "url", p.url());
      await p.screenshot({ path: out + "/render-sidebar-crm-dropdown-" + tag + ".png" });
      log.push({ view: "sidebar crm dropdown", before, after, url: p.url() });
    } else {
      await p.goto(base + "/", { waitUntil: "networkidle" });
      await p.waitForTimeout(2500);
      const m = await p.locator(".crm-mobile-stages a").count();
      await p.locator('.mobile-nav a[href="/crm"]').click();
      await p.waitForTimeout(2000);
      const m2 = await p.locator(".crm-mobile-stages a").evaluateAll(as => as.map(a => a.textContent.trim() + (a.offsetWidth ? "" : "(hidden)")));
      console.log("mobile: stage links on portfolio", m, "after tapping CRM", JSON.stringify(m2), "url", p.url());
      await p.screenshot({ path: out + "/render-mobile-crm-stages-" + tag + ".png" });
      log.push({ view: "mobile crm stages", before: m, after: m2, url: p.url() });
    }
    await c.close();
  }
  fs.writeFileSync(out + "/render-results.json", JSON.stringify(log, null, 2));
  await b.close();
})();
