// Test helper: creates a local RSA key, serves it as Google's JWKS, and signs fake Google ID tokens.
// Only the Google certs endpoint is stubbed. Real OpenAI calls pass through. Slack is stubbed by callers.
export async function installFakeGoogle(realFetch) {
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const kid = "test-kid-1";
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith("https://www.googleapis.com/oauth2/v3/certs")) {
      return new Response(JSON.stringify({ keys: [{ kty: "RSA", kid, alg: "RS256", use: "sig", n: jwk.n, e: jwk.e }] }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return realFetch(url, init);
  };
  const b64url = (bytes) => Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  async function sign(claims, opts = {}) {
    const header = { alg: "RS256", kid, typ: "JWT" };
    const h = b64url(JSON.stringify(header));
    const p = b64url(JSON.stringify(claims));
    let sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(h + "." + p)));
    if (opts.tamper) sig[0] ^= 0xff;
    return h + "." + p + "." + b64url(sig);
  }
  const now = () => Math.floor(Date.now() / 1000);
  function claims(over = {}) {
    return { iss: "https://accounts.google.com", aud: "apps-script-client-A", email: "wadehapp10@gmail.com", email_verified: true, iat: now() - 10, exp: now() + 3600, ...over };
  }
  return { sign, claims };
}

export class MemKV {
  constructor() { this.m = new Map(); this.writes = 0; }
  async get(k) { return this.m.has(k) ? this.m.get(k) : null; }
  async put(k, v) { this.writes++; this.m.set(k, v); }
  async delete(k) { this.m.delete(k); }
  async list({ prefix = "", limit = 1000 } = {}) {
    const keys = [...this.m.keys()].filter((k) => k.startsWith(prefix)).sort().slice(0, limit).map((name) => ({ name }));
    return { keys, list_complete: true };
  }
}
