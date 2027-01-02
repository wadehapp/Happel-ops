import { timingSafeEqual } from "node:crypto";
import { renderAgreementPdf } from "@/lib/agreement-pdf";
import { loadSignedAgreement } from "@/lib/agreement-store";
import { requestHasValidSession } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

function tokensMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length === 0 || a.length !== b.length) {
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return timingSafeEqual(a, b);
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const agreement = await loadSignedAgreement(id);
  if (!agreement) {
    return Response.json({ error: "not found" }, { status: 404, headers: { "cache-control": "no-store" } });
  }
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const tokenOk = token !== "" && tokensMatch(token, agreement.pdf_download_token);
  const sessionOk = tokenOk ? false : await requestHasValidSession(request);
  if (!tokenOk && !sessionOk) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  if (agreement.status === "draft") {
    return Response.json({ error: "agreement is not signed yet" }, { status: 409, headers: { "cache-control": "no-store" } });
  }
  const lead = new URL(request.url).searchParams.get("lead") ?? "";
  if (tokenOk && lead && agreement.lead_id && lead !== agreement.lead_id) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  const pdf = await renderAgreementPdf(agreement);
  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="happel-digital-agreement-${agreement.id}.pdf"`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
