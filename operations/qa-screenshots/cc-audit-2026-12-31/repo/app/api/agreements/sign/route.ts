import { AGREEMENT_VERSION, depositCheckoutUrl, parseTier, TIERS } from "@/lib/agreement";
import { depositUrlForSignedLead } from "@/lib/lead-deposit-url";
import { applyClientSignature, signatureIsValid } from "@/lib/agreement-store";
import { clientIp } from "@/lib/dashboard-auth";
import { agreementSignRateLimit } from "@/lib/request-limit";
import { leadSignTokenMatches } from "@/lib/sign-token";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  const limited = agreementSignRateLimit(request);
  if (limited) return limited;
  const contentType = request.headers.get("content-type") ?? "";
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json") || contentType.includes("application/json");
  let businessName = "";
  let signerName = "";
  let signerEmail = "";
  let signatureData = "";
  let tierRaw = "";
  let leadId = "";
  let signCode = "";
  let paymentMethod = "";
  let accepted = false;

  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    businessName = String(body.business_name ?? "").trim();
    signerName = String(body.signer_name ?? "").trim();
    signerEmail = String(body.signer_email ?? "").trim();
    signatureData = String(body.signature_data ?? "").trim();
    tierRaw = String(body.tier ?? "");
    leadId = String(body.lead_id ?? "").trim();
    signCode = String(body.sign_code ?? "").trim();
    paymentMethod = String(body.payment_method_pref ?? "");
    accepted = body.esign === true || body.esign === "on";
  } else {
    const form = await request.formData();
    businessName = String(form.get("business_name") ?? "").trim();
    signerName = String(form.get("signer_name") ?? "").trim();
    signerEmail = String(form.get("signer_email") ?? "").trim();
    signatureData = String(form.get("signature_data") ?? "").trim();
    tierRaw = String(form.get("tier") ?? "");
    leadId = String(form.get("lead_id") ?? "").trim();
    signCode = String(form.get("sign_code") ?? form.get("code") ?? "").trim();
    paymentMethod = String(form.get("payment_method_pref") ?? "");
    accepted = form.get("esign") === "on";
  }

  if (!signatureData && signerName) signatureData = `typed:${signerName}`;

  const tier = parseTier(tierRaw);
  const method = paymentMethod === "ach" ? "ach" : paymentMethod === "card" ? "card" : "";
  if (leadId && !(await leadSignTokenMatches(leadId, signCode))) {
    if (wantsJson) {
      return Response.json({ error: "This signing link is missing its private code." }, { status: 403, headers: NO_STORE });
    }
    const back = new URL("/sign", request.url);
    back.searchParams.set("tier", tier);
    back.searchParams.set("error", "1");
    return new Response(null, { status: 302, headers: { ...NO_STORE, location: `${back.pathname}${back.search}` } });
  }
  if (!businessName || !signerName || !isEmail(signerEmail) || !method || !accepted || !signatureIsValid(signatureData)) {
    if (wantsJson) {
      return Response.json({ error: "Complete every required field and accept the agreement." }, { status: 400, headers: NO_STORE });
    }
    const back = new URL("/sign", request.url);
    back.searchParams.set("tier", tier);
    if (leadId) back.searchParams.set("lead", leadId);
    if (signCode) back.searchParams.set("code", signCode);
    back.searchParams.set("error", "1");
    return new Response(null, { status: 302, headers: { ...NO_STORE, location: `${back.pathname}${back.search}` } });
  }

  const agreement = await applyClientSignature({
    leadId,
    businessName,
    signerName,
    signerEmail,
    signatureData,
    tier,
    depositCents: TIERS[tier].depositCents,
    paymentMethod: method,
    signerIp: clientIp(request),
    userAgent: request.headers.get("user-agent") ?? "",
  });
  const checkout = leadId
    ? await depositUrlForSignedLead(leadId, tier, signerEmail)
    : depositCheckoutUrl(tier, signerEmail);
  const pdfPath = `/api/agreements/${agreement.id}/pdf?token=${encodeURIComponent(agreement.pdf_download_token)}`;
  if (wantsJson) {
    return Response.json(
      {
        id: agreement.id,
        token: agreement.pdf_download_token,
        status: agreement.status,
        agreement_version: AGREEMENT_VERSION,
        agreement_sha256: agreement.document_hash,
        pdf_url: pdfPath,
        deposit_url: checkout,
        redirect: checkout,
      },
      { headers: NO_STORE },
    );
  }
  const done = new URL("/sign", request.url);
  done.searchParams.set("tier", tier);
  if (leadId) done.searchParams.set("lead", leadId);
  if (signCode) done.searchParams.set("code", signCode);
  done.searchParams.set("id", agreement.id);
  done.searchParams.set("token", agreement.pdf_download_token);
  return new Response(null, { status: 302, headers: { ...NO_STORE, location: `${done.pathname}${done.search}` } });
}
