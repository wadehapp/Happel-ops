import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_SECONDS = 300;

export type SignatureResult =
  | { ok: true }
  | { ok: false; status: 400 | 401; error: string };

function parseSignatureHeader(header: string): { timestamp: string; signatures: string[] } | null {
  const parts = header.split(",").map((part) => part.trim()).filter(Boolean);
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === "t") timestamp = value;
    if (key === "v1" && value) signatures.push(value);
  }
  if (!timestamp || signatures.length === 0) return null;
  return { timestamp, signatures };
}

function safeHexEqual(left: string, right: string): boolean {
  try {
    const a = Buffer.from(left, "hex");
    const b = Buffer.from(right, "hex");
    if (a.length === 0 || a.length !== b.length) {
      timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
      return false;
    }
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyStripeSignature(rawBody: string, header: string | null, secret: string): SignatureResult {
  if (!header) return { ok: false, status: 400, error: "missing Stripe-Signature" };
  const parsed = parseSignatureHeader(header);
  if (!parsed) return { ok: false, status: 400, error: "invalid Stripe-Signature" };
  const timestamp = Number.parseInt(parsed.timestamp, 10);
  if (!Number.isFinite(timestamp)) return { ok: false, status: 400, error: "invalid Stripe-Signature timestamp" };
  const age = Math.abs(Math.floor(Date.now() / 1000) - timestamp);
  if (age > TOLERANCE_SECONDS) return { ok: false, status: 400, error: "expired Stripe-Signature" };

  const expected = createHmac("sha256", secret).update(`${parsed.timestamp}.${rawBody}`).digest("hex");
  const matched = parsed.signatures.some((signature) => safeHexEqual(signature, expected));
  if (!matched) return { ok: false, status: 401, error: "invalid Stripe-Signature" };
  return { ok: true };
}
