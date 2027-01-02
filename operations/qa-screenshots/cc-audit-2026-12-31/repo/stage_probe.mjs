
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite(".pglite");
const mode = process.argv[2];
if (mode === "set") {
  await db.query("update leads set stage = 'deal_in_progress', call_time = NOW() + interval '3 days' where lead_id = 'gr-sandys-donuts'");
  await db.query("update leads set stage = 'full_website_build' where lead_id = 'dfw-rayos-taqueria'");
  await db.query("update leads set stage = 'deal_closed' where lead_id = 'gr-broadway-bar-grill'");
} else {
  await db.query("update leads set stage = 'contacted', call_time = NULL where lead_id = 'gr-sandys-donuts'");
  await db.query("update leads set stage = 'contacted' where lead_id in ('dfw-rayos-taqueria','gr-broadway-bar-grill')");
}
console.log(JSON.stringify((await db.query("select stage, count(*)::int n from leads group by stage order by stage")).rows));
await db.close();
