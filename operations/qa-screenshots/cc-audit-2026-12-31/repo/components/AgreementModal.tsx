"use client";

import { useEffect, useMemo, useState } from "react";
import { AgreementDocument } from "@/components/AgreementDocument";
import { CopyButton } from "@/components/CopyButton";
import { SignaturePad } from "@/components/SignaturePad";
import {
  TIERS,
  agreementHasSignature,
  agreementStatusLabel,
  formatSignedDate,
  signLink,
  type AgreementTier,
} from "@/lib/agreement";
import type { SignedAgreement } from "@/lib/agreement-store";
import type { CrmLead } from "@/lib/crm-types";

export function AgreementModal({
  lead,
  initial,
  onClose,
  onAgreementUpdate,
}: {
  lead: CrmLead;
  initial?: SignedAgreement;
  onClose: () => void;
  onAgreementUpdate: (agreement: SignedAgreement) => void;
}) {
  const [tier, setTier] = useState<AgreementTier>(initial?.tier || "growth");
  const [agreement, setAgreement] = useState<SignedAgreement | null>(initial ?? null);
  const [signToken, setSignToken] = useState("");
  const [signature, setSignature] = useState("typed:Wade Happel");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const clientLink = useMemo(() => signLink(lead.lead_id, tier, signToken), [lead.lead_id, tier, signToken]);
  const selected = TIERS[tier];

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/agreements?lead_id=${encodeURIComponent(lead.lead_id)}&tier=${tier}`, { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json().catch(() => ({}))) as {
          agreement?: SignedAgreement | null;
          sign_token?: string | null;
          error?: string;
        };
        if (!response.ok) throw new Error(body.error || "Could not load the agreement");
        if (!cancelled) {
          setAgreement(body.agreement ?? null);
          setSignToken(body.sign_token ?? "");
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Could not load the agreement");
      });
    return () => {
      cancelled = true;
    };
  }, [lead.lead_id, tier]);

  async function countersign() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/agreements/countersign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead_id: lead.lead_id,
          tier,
          signed_name: "Wade Happel",
          signature_data: signature,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { agreement?: SignedAgreement; error?: string };
      if (!response.ok || !body.agreement) throw new Error(body.error || "Could not save the provider signature");
      setAgreement(body.agreement);
      onAgreementUpdate(body.agreement);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the provider signature");
    } finally {
      setBusy(false);
    }
  }

  const wadeSigned = Boolean(agreement?.wade_signed_at);
  const clientSigned = Boolean(agreement?.client_signed_at && agreement.client_signed_name);
  const canDownload = agreementHasSignature(agreement?.status);

  return (
    <div className="close-lead-overlay legal-overlay" role="presentation" onClick={onClose}>
      <div
        className="close-lead-modal agreement-modal legal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="agreement-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="close-lead-head">
          <h2 id="agreement-modal-title">Agreement & E-Sign</h2>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="close-lead-scroll">
          <p className="legal-status">Status: {agreementStatusLabel(agreement?.status)}</p>
          <AgreementDocument
            referenceId={agreement?.id || lead.lead_id}
            effectiveDate={new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(
              new Date(agreement?.wade_signed_at || agreement?.client_signed_at || Date.now()),
            )}
            clientName={lead.business_name}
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
            audit={`Audit: ${agreementStatusLabel(agreement?.status)}. Provider ${agreement?.wade_signed_at ? formatSignedDate(agreement.wade_signed_at) : "pending"}. Client ${agreement?.client_signed_at && agreement.client_signed_name ? formatSignedDate(agreement.client_signed_at) : "pending"}.`}
          />
          <div className="close-lead-body">
            <fieldset>
              <legend>Tier</legend>
              {(Object.keys(TIERS) as AgreementTier[]).map((value) => (
                <label key={value} className="close-lead-choice">
                  <input type="radio" name="agreement-tier" checked={tier === value} onChange={() => setTier(value)} />
                  <span>
                    {TIERS[value].label} {TIERS[value].setup}
                  </span>
                </label>
              ))}
            </fieldset>
            <dl className="close-lead-review">
              <div>
                <dt>50% deposit</dt>
                <dd>{selected.deposit}</dd>
              </div>
              <div>
                <dt>Final 50% on launch</dt>
                <dd>{selected.deposit.replace(" deposit", "")}</dd>
              </div>
              <div>
                <dt>Care Plan</dt>
                <dd>$90/mo starting on launch day</dd>
              </div>
            </dl>
            {!wadeSigned ? <SignaturePad value={signature} onChange={setSignature} defaultName="Wade Happel" /> : null}
            {error ? (
              <div className="close-lead-error" role="alert">
                <p>{error}</p>
              </div>
            ) : null}
          </div>
        </div>
        <div className="close-lead-actions">
          {!wadeSigned ? (
            <button type="button" className="btn-primary" disabled={busy} onClick={() => void countersign()}>
              {clientSigned ? "Countersign Agreement" : "Sign as Provider"}
            </button>
          ) : null}
          {signToken ? (
            <>
              <CopyButton text={clientLink} label="Copy Client Sign Link" copiedLabel="Copied" />
              <a className="btn-ghost" href={clientLink} target="_blank" rel="noopener noreferrer">
                Open Link
              </a>
            </>
          ) : (
            <p className="close-lead-hint">Preparing the client sign link</p>
          )}
          {canDownload && agreement ? (
            <a className="btn-ghost" href={`/api/agreements/${agreement.id}/pdf`}>
              Download PDF
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
