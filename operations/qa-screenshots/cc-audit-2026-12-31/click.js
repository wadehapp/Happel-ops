
const { chromium } = require("/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright");
const fs = require("fs");
const out = "/workspace/operations/qa-screenshots/cc-audit-2026-12-31";
const base = "http://127.0.0.1:43199";
const slugs = ["taqueria-san-jose","sandys-donuts","touch-nails-spa","rayos-taqueria","nails-and-spa","jv-nails-spa","broadway-bar","dvine-nails","uniquecutz-barbershop","taquero-mucho","fabulous-nails","dream-cut-barber-shop","lush-nail-bar","serenity-nails","aguila-real","forest-nails","los-portales","loop-plumbing"];
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const results = [];
  for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
    const c = await b.newContext({ viewport:{width:w,height:h} });
    const p = await c.newPage();
    await p.goto(base + "/login", { waitUntil: "networkidle" });
    await p.fill("#password", "local-audit-only");
    await Promise.all([p.waitForNavigation({ waitUntil: "networkidle" }).catch(()=>{}), p.click("button[type=submit]")]);
    // inventory all demo links across stages
    const inventory = {};
    for (const st of ["researching","contacted","deal_in_progress","full_website_build","deal_closed"]) {
      await p.goto(base + "/crm?stage=" + st, { waitUntil: "networkidle" });
      await p.waitForTimeout(1500);
      inventory[st] = await p.evaluate(() => Array.from(document.querySelectorAll("[data-lead-id]")).map(card => ({
        lead: card.getAttribute("data-lead-id"),
        name: card.querySelector("h3")?.textContent.trim(),
        demoLinks: Array.from(card.querySelectorAll("a")).filter(a => /demo/i.test(a.textContent)).map(a => a.textContent.trim() + " -> " + a.getAttribute("href")),
        anyDemoHref: Array.from(card.querySelectorAll("a")).filter(a => /grok\.bot|netlify/.test(a.getAttribute("href") || "")).map(a => a.getAttribute("href")),
      })));
    }
    if (tag === "1440") fs.writeFileSync(out + "/render-demo-inventory.json", JSON.stringify(inventory, null, 2));
    for (const slug of slugs) {
      let found = null;
      for (const st of Object.keys(inventory)) {
        for (const card of inventory[st]) {
          if (card.anyDemoHref.some(u => u.includes("//" + slug + "."))) { found = { stage: st, lead: card.lead, name: card.name, links: card.demoLinks }; }
        }
      }
      const row = { slug, viewport: tag };
      if (!found) {
        // is the lead present at all?
        let present = null;
        for (const st of Object.keys(inventory)) for (const card of inventory[st]) if (card.lead.includes(slug) || (slug === "nails-and-spa" && card.lead.includes("jennys")) || (slug === "broadway-bar" && card.lead.includes("broadway")) || (slug === "dream-cut-barber-shop" && card.lead.includes("dream-cut")) || (slug === "aguila-real" && card.lead.includes("aguila"))) present = { stage: st, lead: card.lead, demoLinks: card.demoLinks };
        row.result = "no button";
        row.leadPresence = present;
        results.push(row);
        console.log(tag, slug, "NO BUTTON", JSON.stringify(present));
        continue;
      }
      row.stage = found.stage; row.lead = found.lead;
      await p.goto(base + "/crm?stage=" + found.stage, { waitUntil: "networkidle" });
      await p.waitForTimeout(1500);
      const link = p.locator('[data-lead-id="' + found.lead + '"] a', { hasText: "View demo" }).first();
      await link.scrollIntoViewIfNeeded();
      const popupP = c.waitForEvent("page", { timeout: 15000 }).catch(() => null);
      await link.click();
      const popup = await popupP;
      const target = popup || p;
      await target.waitForLoadState("networkidle", { timeout: 30000 }).catch(()=>{});
      await target.waitForTimeout(1500);
      row.href = await link.getAttribute("href").catch(()=>null);
      row.openedNewTab = !!popup;
      row.finalUrl = target.url();
      row.title = await target.title().catch(()=> "");
      row.h1 = await target.evaluate(() => Array.from(document.querySelectorAll("h1")).map(e => e.innerText.trim()).slice(0,1).join("")).catch(()=> "");
      const u = row.finalUrl;
      row.result = /sign-in|accounts\./.test(u) ? "Grok sign-in page" : (/grok\.bot/.test(u) && row.h1 ? "opens demo" : "other");
      await target.screenshot({ path: out + "/render-click-" + slug + "-" + tag + ".png" });
      if (popup) await popup.close();
      results.push(row);
      console.log(tag, slug, "| stage", row.stage, "| href", row.href, "| newTab", row.openedNewTab, "| final", row.finalUrl.slice(0, 90), "|", row.title, "|", row.result);
    }
    await c.close();
  }
  fs.writeFileSync(out + "/render-click-results.json", JSON.stringify(results, null, 2));
  await b.close();
})();
