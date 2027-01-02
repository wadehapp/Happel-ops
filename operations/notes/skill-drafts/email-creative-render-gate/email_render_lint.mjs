#!/usr/bin/env node
// Email creative render lint (Gmail sanitizer rules + dark-mode + image-off risks).
// Usage: node email_render_lint.mjs <file.html> [--signature]
import { readFileSync } from "node:fs";
const [,, file, ...flags] = process.argv;
if (!file) { console.error("usage: node email_render_lint.mjs <file.html> [--signature]"); process.exit(2); }
const html = readFileSync(file, "utf8");
const sig = flags.includes("--signature");
const out = []; const add = (lvl, rule, msg) => out.push({ lvl, rule, msg });
const lower = html.toLowerCase();
const headEnd = lower.indexOf("</head>");
const bodyStart = lower.indexOf("<body");
const styleBlocks = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)];
let styleChars = 0;
for (const m of styleBlocks) {
  styleChars += m[1].length;
  if (bodyStart >= 0 && m.index > bodyStart) add("FAIL", "style-in-body", "<style> inside <body> is removed by Gmail; move to <head> or inline.");
  if (headEnd < 0) add("WARN", "no-head", "<style> with no <head>; Gmail only keeps <style> from <head>.");
}
if (styleChars > 16384) add("FAIL", "style-limit", `<style> total ${styleChars} chars > 16,384; Gmail discards the overflowing block and all after it.`);
if (sig && styleBlocks.length) add("FAIL", "sig-style-block", "Signatures are pasted into compose; Gmail strips <head>/<style>. Inline everything.");
const inlineStyles = [...html.matchAll(/style\s*=\s*"([^"]*)"|style\s*=\s*'([^']*)'/gi)].map(m => m[1] ?? m[2]);
const allCss = styleBlocks.map(m => m[1]).join("\n") + "\n" + inlineStyles.join(";\n");
const fatal = [
  [/\boklch\(|\boklab\(|\blab\(|\blch\(|\bhwb\(|\bcolor\(|color-mix\(|cross-fade\(/i, "modern color fn (oklch/lab/lch/hwb/color/color-mix)"],
  [/\brgba?\(\s*\d+%?\s+\d/i, "space-separated rgb()"],
  [/\bhsla?\(\s*\d+(deg)?\s+\d/i, "space-separated hsl()"],
  [/@media[^{]*\([a-z-]*\s*[<>]=?/i, "range media query (width >= x)"],
];
for (const [re, name] of fatal) if (re.test(allCss)) add("FAIL", "gmail-parse-kill", `${name}: Gmail fails parsing and discards the whole <style> block or style attribute. Use hex or comma rgb().`);
const dropped = [
  [/var\(--|--[a-z0-9-]+\s*:/i, "CSS custom properties (var(--x))"],
  [/(^|[;{\s])display\s*:\s*(flex|grid|inline-flex)|(^|[;{\s])(gap|justify-content|align-items|grid-template[a-z-]*)\s*:/i, "flex/grid layout"],
  [/(^|[;{\s])position\s*:|(^|[;{\s])z-index\s*:/i, "position/z-index"],
  [/box-shadow\s*:/i, "box-shadow"],
  [/(^|[;{\s])transform\s*:|transition\s*:/i, "transform/transition"],
  [/light-dark\(|conic-gradient\(/i, "light-dark()/conic-gradient()"],
  [/color-scheme\s*:/i, "color-scheme CSS property"],
];
for (const [re, name] of dropped) if (re.test(allCss)) add("WARN", "gmail-dropped", `${name} removed by Gmail; layout must survive without it (use <table>).`);
if (/@font-face|@import/i.test(allCss) || /<link[^>]+stylesheet/i.test(html)) add("WARN", "web-fonts", "Gmail removes <link>, @import, @font-face. Declare a web-safe fallback stack (Arial, Helvetica, sans-serif).");
if (/prefers-color-scheme/i.test(allCss)) add("WARN", "dark-mq", "prefers-color-scheme is stripped by Gmail and Outlook.com; design must survive auto-inversion without it.");
const hasLightOnly = /<meta[^>]+name=["'](color-scheme|supported-color-schemes)["'][^>]+content=["'](light only|only light)["']/.test(html);
if (!sig && !hasLightOnly) add("INFO", "color-scheme-meta", 'No <meta name="color-scheme" content="light only">; Gmail mobile apps will auto-darken backgrounds and lighten text.');
const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
imgs.forEach((t, i) => {
  const src = (t.match(/src=["']([^"']+)/i) || [])[1] || "";
  const tag = `img#${i + 1} (${src.slice(0, 60)})`;
  if (!/\balt=/i.test(t)) add("FAIL", "img-alt", `${tag}: missing alt. Images are off by default in many clients; alt carries the brand name.`);
  else if (/\balt=["']\s*["']/i.test(t) && /logo|brand|mark/i.test(t + src)) add("WARN", "img-alt", `${tag}: logo has empty alt; use the brand name.`);
  if (!/\bwidth=/i.test(t) || !/\bheight=/i.test(t)) add("WARN", "img-dims", `${tag}: set width and height attributes so image-off and Outlook layouts hold.`);
  if (/^data:/i.test(src)) add("FAIL", "img-data-uri", `${tag}: data: URI images are stripped/blocked by Gmail; host on https.`);
  else if (/^http:\/\//i.test(src)) add("WARN", "img-http", `${tag}: use https.`);
  else if (src && !/^(https:|cid:)/i.test(src)) add("FAIL", "img-relative", `${tag}: relative/local src will not resolve in a mailbox.`);
  if (/\.svg(\?|$)/i.test(src)) add("FAIL", "img-svg", `${tag}: SVG is not rendered for Google accounts in Gmail; ship PNG @2x.`);
  if (/\.png(\?|$)/i.test(src) && /logo|mark|icon|badge|emblem/i.test(src + t)) add("CHECK", "dark-logo", `${tag}: if transparent with dark ink, it vanishes on dark-mode backgrounds. Bake a solid or light halo background, or verify in dark mode.`);
});
if (/background(-image)?\s*:[^;"]*url\(/i.test(allCss) && !/background-color\s*:/i.test(allCss)) add("WARN", "bg-fallback", "background-image without background-color fallback; text may be illegible when images are off.");
if (sig) {
  const chars = html.length;
  if (chars > 10000) add("FAIL", "sig-length", `Signature HTML is ${chars} chars; Gmail signatures max 10,000 (images count).`);
}
const bytes = Buffer.byteLength(html);
if (bytes > 90000) add("WARN", "size", `HTML is ${(bytes / 1024).toFixed(1)} KB; keep compact to avoid Gmail clipping (which also drops <style>).`);
if (/[\u2013\u2014]/.test(html.replace(/<[^>]+>/g, ""))) add("FAIL", "zero-ai-dashes", "Visible en/em dash in copy (house rule).");
const order = { FAIL: 0, WARN: 1, CHECK: 2, INFO: 3 };
out.sort((a, b) => order[a.lvl] - order[b.lvl]);
console.log(`${file}  (${bytes} bytes, ${imgs.length} img, ${styleBlocks.length} <style>, mode=${sig ? "signature" : "email"})`);
for (const o of out) console.log(`  [${o.lvl}] ${o.rule}: ${o.msg}`);
const fails = out.filter(o => o.lvl === "FAIL").length;
console.log(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS (review WARN/CHECK)");
process.exit(fails ? 1 : 0);
