import { AgreementDocument } from "@/components/AgreementDocument";
import { SignAgreementForm } from "@/components/SignAgreementForm";
import { formatSignedDate, parseTier } from "@/lib/agreement";
import { loadAgreementForLead, loadSignedAgreement, publicAgreementView } from "@/lib/agreement-store";
import { getLead } from "@/lib/crm-store";
import { bindDepositUrl } from "@/lib/lead-deposit-url";
import { leadSignTokenMatches } from "@/lib/sign-token";

export const dynamic = "force-dynamic";

export default async function SignPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; lead?: string; code?: string; error?: string; id?: string; token?: string }>;
}) {
  const params = await searchParams;
  const tier = parseTier(params.tier);
  const leadId = (params.lead ?? "").trim();
  const code = (params.code ?? "").trim();
  const allowed = leadId ? await leadSignTokenMatches(leadId, code) : false;
  const lead = allowed ? await getLead(leadId) : null;
  const agreement = allowed ? await loadAgreementForLead(leadId, tier) : null;
  const confirmed =
    params.id && params.token
      ? await loadSignedAgreement(params.id)
      : null;
  const confirmation =
    confirmed && confirmed.pdf_download_token === params.token && (!leadId || confirmed.lead_id === leadId)
      ? { id: confirmed.id, token: confirmed.pdf_download_token }
      : null;
  const depositUrl =
    allowed && lead
      ? bindDepositUrl(tier, leadId, lead.owner_email || "", lead.deposit_checkout_url)
      : "";
  const effectiveDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(agreement?.wade_signed_at || agreement?.client_signed_at || Date.now()));

  return (
    <main className="sign-page legal-sheet">
      <article className="sign-card legal-paper">
        <AgreementDocument
          referenceId={agreement?.id || (allowed ? leadId : "")}
          effectiveDate={effectiveDate}
          clientName={lead?.business_name || agreement?.business_name || ""}
          tier={tier}
          provider={
            agreement?.wade_signed_at
              ? {
                  name: agreement.wade_signed_name,
                  title: agreement.wade_signed_title,
                  signatureData: agreement.wade_signature_data,
                  signedAt: agreement.wade_signed_at,
                }
              : null
          }
          client={
            agreement?.client_signed_at && agreement.client_signed_name
              ? {
                  name: agreement.client_signed_name,
                  title: "Authorized Signer",
                  signatureData: agreement.client_signature_data,
                  signedAt: agreement.client_signed_at,
                }
              : null
          }
          audit={
            agreement
              ? `Audit: ${agreement.status.replaceAll("_", " ")}. Provider ${agreement.wade_signed_at ? formatSignedDate(agreement.wade_signed_at) : "pending"}. Client ${agreement.client_signed_at && agreement.client_signed_name ? formatSignedDate(agreement.client_signed_at) : "pending"}.`
              : "Audit: signatures pending."
          }
        />
        <SignAgreementForm
          tier={tier}
          leadId={allowed ? leadId : ""}
          signCode={allowed ? code : ""}
          businessName={lead?.business_name || agreement?.business_name || ""}
          agreement={agreement ? publicAgreementView(agreement) : null}
          error={params.error === "1"}
          confirmation={confirmation}
          depositUrl={depositUrl}
        />
      </article>
    </main>
  );
}
