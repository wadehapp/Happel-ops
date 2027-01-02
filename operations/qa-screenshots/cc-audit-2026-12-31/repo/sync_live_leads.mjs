
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const leads = JSON.parse(fs.readFileSync("/workspace/cc_leads_audit_live.json", "utf8")).leads;
const db = new PGlite(".pglite");
const cols = ["stage","demo_url","demo_status","legacy_stage","call_time","follow_up_draft","missing_demo_flag","reply_intent","replied_at","last_contacted_at","touch_1_sent_at","touch_2_sent_at","touch_3_sent_at","deposit_status","deposit_checkout_url","stage2_unlocked","next_action","notes","draft_subject","draft_body","owner_email","owner_name","owner_phone"];
let n = 0;
for (const l of leads) {
  const sets = cols.map((c, i) => c + " = $" + (i + 2)).join(", ");
  const vals = cols.map(c => (l[c] === undefined ? null : l[c]));
  const r = await db.query("update leads set " + sets + " where lead_id = $1", [l.lead_id, ...vals]);
  n += r.affectedRows ?? 0;
}
const chk = await db.query("select stage, count(*)::int as n from leads group by stage order by stage");
console.log("updated", n, JSON.stringify(chk.rows));
await db.close();
