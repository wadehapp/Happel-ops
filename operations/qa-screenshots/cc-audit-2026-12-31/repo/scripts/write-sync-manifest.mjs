#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const source = process.env.SYNC_SOURCE || "seed-unpack";

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const files = [
  ...walk(join(root, "data/pipeline")),
  ...walk(join(root, "data/finance")),
  join(root, "data/sprint1-outreach-drafts.md"),
  ...walk(join(root, "public/brand-kits")),
  ...walk(join(root, "data/qa-screenshots/wave2")),
].filter((p) => existsSync(p) && !p.endsWith("sync-manifest.json"));

const entries = files
  .map((full) => {
    const buf = readFileSync(full);
    return {
      path: relative(root, full).replaceAll("\\", "/"),
      sha256: createHash("sha256").update(buf).digest("hex"),
      bytes: buf.length,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

const manifest = {
  synced_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  source,
  file_count: entries.length,
  files: entries,
};

writeFileSync(join(root, "data/sync-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote data/sync-manifest.json (${entries.length} files) from ${source}`);
