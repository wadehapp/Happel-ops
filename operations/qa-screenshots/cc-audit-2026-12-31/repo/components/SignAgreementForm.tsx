"use client";

import { useState } from "react";
import { SignaturePad } from "@/components/SignaturePad";
import { formatSignedDate, TIERS, type AgreementTier } from "@/lib/agreement";

type PublicAgreement = {
  status: string;
  wade_signed_name: string;
  wade_signed_title: string;
  wade_signature_data: string;
  wade_signed_at: string;
  client_signed_name: string;
  client_signed_at: string;
};

export function SignAgreementForm({
  tier,
  leadId,
  signCode,
  businessName,
  agreement,
  error,
  confirmation,
  depositUrl,
}: {
  tier: AgreementTier;
  leadId: string;
  signCode: string;
  businessName: string;
  agreement: PublicAgreement | null;
  error: boolean;
  confirmation: { id: string; token: string } | null;
  depositUrl: string;
}) {
  const [signature, setSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(error ? "Complete every required field and accept the agreement." : "");
  const [done, setDone] = useState(confirmation);
  const [payUrl, setPayUrl] = useState(depositUrl);
  const [status, setStatus] = useState(agreement?.status || "");
  const selected = TIERS[tier];
  const clientAlreadySigned = Boolean(agreement?.client_signed_at && agreement.client_signed_name);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setFormError("");
    try {
      const response = await fetch("/api/agreements/sign", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          business_name: String(form.get("business_name") ?? ""),
          signer_name: String(form.get("signer_name") ?? ""),
          signer_email: String(form.get("signer_email") ?? ""),
          payment_method_pref: String(form.get("payment_method_pref") ?? ""),
          esign: form.get("esign") === "on",
          signature_data: signature || `typed:${String(form.get("signer_name") ?? "")}`,
          tier,
          lead_id: leadId,
          sign_code: signCode,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        id?: string;
        token?: string;
        status?: string;
        deposit_url?: string;
      };
      if (!response.ok || !body.id || !body.token) {
        throw new Error(body.error || "Complete every required field and accept the agreement.");
      }
      setDone({ id: body.id, token: body.token });
      setStatus(body.status || "");
      if (body.deposit_url) setPayUrl(body.deposit_url);
      const next = new URL(window.location.href);
      next.searchParams.set("id", body.id);
      next.searchParams.set("token", body.token);
      window.location.assign(`${next.pathname}${next.search}`);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Complete every required field and accept the agreement.");
    } finally {
      setBusy(false);
    }
  }

  if (clientAlreadySigned) {
    return (
      <p className="sign-selected">
        Signed by {agreement?.client_signed_name} on {formatSignedDate(agreement?.client_signed_at)}.
      </p>
    );
  }

  if (done) {
    const pdfHref = `/api/agreements/${done.id}/pdf?token=${encodeURIComponent(done.token)}${leadId ? `&lead=${encodeURIComponent(leadId)}` : ""}`;
    return (
      <div className="sign-confirm">
        <h2>{status === "fully_executed" ? "Agreement fully executed" : "Client signature saved"}</h2>
        <p>
          {status === "fully_executed"
            ? "Both parties have signed. Download the formal PDF for your records."
            : "Your signature is saved. Wade will countersign to complete the agreement."}
        </p>
        <a className="sign-submit" href={pdfHref}>
          Download PDF
        </a>
        {payUrl ? (
          <a className="sign-submit" href={payUrl}>
            Pay the 50% deposit
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form className="sign-form" onSubmit={(event) => void onSubmit(event)}>
      {agreement?.wade_signed_at ? (
        <div className="sign-provider-block">
          <p className="sign-kicker">Provider signature</p>
          {agreement.wade_signature_data.startsWith("data:image/png") ? (
            <img className="sign-drawn-signature" src={agreement.wade_signature_data} alt="Provider signature" />
          ) : (
            <p className="signature-preview">
              {agreement.wade_signature_data.startsWith("typed:")
                ? agreement.wade_signature_data.slice(6)
                : agreement.wade_signed_name}
            </p>
          )}
          <p>
            {agreement.wade_signed_name}, {agreement.wade_signed_title}
          </p>
          <p>Signed {formatSignedDate(agreement.wade_signed_at)}</p>
        </div>
      ) : (
        <p className="sign-selected">Provider signature: Pending Signature</p>
      )}
      {clientAlreadySigned ? (
        <p className="sign-selected">
          Client signature already saved for {agreement?.client_signed_name} at {formatSignedDate(agreement?.client_signed_at)}.
        </p>
      ) : null}
      {formError ? (
        <p className="sign-error" role="alert">
          {formError}
        </p>
      ) : null}
      <label htmlFor="business_name">
        Business Name
        <input id="business_name" name="business_name" required autoComplete="organization" defaultValue={businessName} />
      </label>
      <label htmlFor="signer_name">
        Authorized Signer Full Name
        <input id="signer_name" name="signer_name" required autoComplete="name" />
      </label>
      <label htmlFor="signer_email">
        Email
        <input id="signer_email" name="signer_email" type="email" required autoComplete="email" />
      </label>
      <fieldset>
        <legend>Selected Package</legend>
        <p className="sign-selected">
          Selected: {selected.label} {selected.setup} / {selected.deposit} + $90/mo Care Plan on launch day
        </p>
      </fieldset>
      <fieldset>
        <legend>Setup Payment Method</legend>
        <label className="sign-choice">
          <input type="radio" name="payment_method_pref" value="card" required defaultChecked />
          <span>Credit/Debit Card for Immediate Start</span>
        </label>
        <label className="sign-choice">
          <input type="radio" name="payment_method_pref" value="ach" required />
          <span>ACH Direct Debit starting after settlement</span>
        </label>
      </fieldset>
      <SignaturePad value={signature} onChange={setSignature} defaultName="" />
      <label className="sign-choice">
        <input type="checkbox" name="esign" value="on" required />
        <span>I accept this agreement by electronic signature under the ESIGN Act.</span>
      </label>
      <button type="submit" className="sign-submit" disabled={busy || clientAlreadySigned}>
        {busy ? "Saving signature" : "Sign agreement"}
      </button>
    </form>
  );
}
