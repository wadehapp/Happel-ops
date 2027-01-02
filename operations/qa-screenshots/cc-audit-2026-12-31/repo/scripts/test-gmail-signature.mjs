import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { pathToFileURL } from "node:url";

register(
  `data:text/javascript,${encodeURIComponent(`
    export async function resolve(specifier, context, nextResolve) {
      try {
        return await nextResolve(specifier, context);
      } catch (error) {
        if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".js")) {
          return nextResolve(specifier + ".ts", context);
        }
        throw error;
      }
    }
  `)}`,
  pathToFileURL("./"),
);

const { encodeMime } = await import("../lib/gmail.ts");
const { GMAIL_SIGNATURE_HTML, GMAIL_SIGNATURE_TEXT } = await import("../lib/gmail-signature.ts");

const saved = readFileSync(new URL("../lib/gmail-signature.ts", import.meta.url), "utf8");
assert.equal(GMAIL_SIGNATURE_HTML, saved.slice(saved.indexOf("`") + 1, saved.lastIndexOf("`")));

function decodeRaw(raw) {
  return Buffer.from(raw, "base64url").toString("utf8");
}

function partBody(mime, type) {
  const marker = `Content-Type: ${type}; charset="UTF-8"`;
  const start = mime.indexOf(marker);
  assert.notEqual(start, -1, `missing ${type}`);
  const bodyStart = mime.indexOf("\r\n\r\n", start) + 4;
  const bodyEnd = mime.indexOf("\r\n--", bodyStart);
  const encoded = mime.slice(bodyStart, bodyEnd).replace(/\s+/g, "");
  return Buffer.from(encoded, "base64").toString("utf8");
}

const body = [
  "Hi José,",
  "",
  "See https://artexdata.co/demo?x=1&y=2 and <script>alert(1)</script>.",
  "Founder note · café",
].join("\n");

const raw = encodeMime("owner@example.com", "Demo for José", body, "wadehapp10@gmail.com");
const mime = decodeRaw(raw);
assert.match(mime, /Content-Type: multipart\/alternative;/);
const plain = partBody(mime, "text/plain");
const html = partBody(mime, "text/html");

assert.equal(plain.endsWith(GMAIL_SIGNATURE_TEXT), true);
assert.equal(plain.split(GMAIL_SIGNATURE_TEXT).length - 1, 1);
assert.match(plain, /José/);
assert.match(plain, /café/);
assert.match(plain, /·/);

assert.equal(html.endsWith(GMAIL_SIGNATURE_HTML), true);
assert.equal(html.split(GMAIL_SIGNATURE_HTML.trim()).length - 1, 1);
assert.match(html, /Hi José,<br>/);
assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
assert.doesNotMatch(html, /<script>/);
assert.match(html, /<a href="https:\/\/artexdata\.co\/demo\?x=1&amp;y=2">https:\/\/artexdata\.co\/demo\?x=1&amp;y=2<\/a>/);
assert.match(html, /Founder note · café/);

const signedAgain = decodeRaw(encodeMime("owner@example.com", "Demo", plain, "wadehapp10@gmail.com"));
const plainAgain = partBody(signedAgain, "text/plain");
const htmlAgain = partBody(signedAgain, "text/html");
assert.equal(plainAgain.split(GMAIL_SIGNATURE_TEXT).length - 1, 1);
assert.equal(htmlAgain.split(GMAIL_SIGNATURE_HTML.trim()).length - 1, 1);
assert.equal(htmlAgain.endsWith(GMAIL_SIGNATURE_HTML), true);

console.log("gmail signature checks passed");
