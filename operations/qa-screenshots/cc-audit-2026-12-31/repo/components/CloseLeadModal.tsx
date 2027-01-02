"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import type { CrmLead } from "@/lib/crm-types";
import {
  DEPOSIT_TIERS,
  formatDepositUsd,
  type DepositTier,
} from "@/lib/deposit-status";

type BillingMode = "checkout" | "invoice";

type StripeFailure = {
  error: string;
  stripe_code: string;
  remediation: string;
};

function emailLooksValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function CloseLeadModal({
  lead,
  onClose,
  onLeadUpdate,
}: {
  lead: CrmLead;
  onClose: () => void;
  onLeadUpdate: (lead: CrmLead) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState<DepositTier>("growth");
  const [mode, setMode] = useState<BillingMode>("checkout");
  const [customerName, setCustomerName] = useState(lead.owner_name || lead.business_name);
  const [customerEmail, setCustomerEmail] = useState(lead.owner_email);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<StripeFailure | null>(null);
  const [paymentUrl, setPaymentUrl] = useState(lead.deposit_checkout_url || "");
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [fallbackReason, setFallbackReason] = useState("");

  const catalog = DEPOSIT_TIERS[tier];
  const trimmedName = customerName.trim();
  const trimmedEmail = customerEmail.trim();
  const emailRequired = mode === "invoice";
  const canReview =
    Boolean(trimmedName) &&
    (emailRequired ? emailLooksValid(trimmedEmail) : !trimmedEmail || emailLooksValid(trimmedEmail));
  const idempotencyKey = useMemo(
    () => `${lead.lead_id}:${tier}:${mode}:${trimmedEmail.toLowerCase()}`,
    [lead.lead_id, mode, tier, trimmedEmail],
  );

  function reviewHint(): string {
    if (!trimmedName) return "Add the customer name to create the deposit bill.";
    if (emailRequired && !trimmedEmail) return "Hosted Invoice needs a customer email. Checkout Link can continue without one.";
    if (trimmedEmail && !emailLooksValid(trimmedEmail)) return "Enter a valid customer email, or leave email blank for Checkout Link.";
    if (!trimmedEmail) return "Email is optional for Checkout Link. Stripe will ask the customer for an email on the payment page.";
    return "";
  }

  async function confirmBill() {
    setBusy(true);
    setFailure(null);
    try {
      const response = await fetch("/api/stripe/close-lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead_id: lead.lead_id,
          tier,
          mode,
          customer_email: trimmedEmail,
          customer_name: trimmedName,
          idempotency_key: idempotencyKey,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        stripe_code?: string;
        remediation?: string;
        payment_url?: string;
        fallback_used?: boolean;
        fallback_reason?: string | null;
        lead?: CrmLead;
      };
      if (!response.ok || !body.payment_url || !body.lead) {
        setFailure({
          error: body.error || "Could not create the deposit bill",
          stripe_code: body.stripe_code || `http_${response.status}`,
          remediation: body.remediation || "Check the customer details and Stripe key permissions, then try again.",
        });
        return;
      }
      setPaymentUrl(body.payment_url);
      setFallbackUsed(Boolean(body.fallback_used));
      setFallbackReason(body.fallback_reason || "");
      onLeadUpdate(body.lead);
      setStep(3);
    } catch (caught) {
      setFailure({
        error: caught instanceof Error ? caught.message : "Could not create the deposit bill",
        stripe_code: "network_error",
        remediation: "Check the connection, then try Close and Bill Deposit again.",
      });
    } finally {
      setBusy(false);
    }
  }

  const hint = reviewHint();

  return (
    <div className="close-lead-overlay" role="presentation" onClick={onClose}>
      <div
        className="close-lead-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="close-lead-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="close-lead-head">
          <h2 id="close-lead-title">Close & Bill Deposit</h2>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="close-lead-scroll">
          <p className="close-lead-lead">{lead.business_name}</p>

          {step === 1 ? (
            <div className="close-lead-body">
              <fieldset>
                <legend>Tier</legend>
                {(Object.keys(DEPOSIT_TIERS) as DepositTier[]).map((value) => (
                  <label key={value} className="close-lead-choice">
                    <input
                      type="radio"
                      name="tier"
                      checked={tier === value}
                      onChange={() => setTier(value)}
                    />
                    <span>{DEPOSIT_TIERS[value].label}</span>
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>Billing mode</legend>
                <label className="close-lead-choice">
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === "checkout"}
                    onChange={() => setMode("checkout")}
                  />
                  <span>Checkout Link</span>
                </label>
                <label className="close-lead-choice">
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === "invoice"}
                    onChange={() => setMode("invoice")}
                  />
                  <span>Hosted Invoice</span>
                </label>
              </fieldset>
              <label className="close-lead-field">
                <span>Customer name</span>
                <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
              </label>
              <label className="close-lead-field">
                <span>Customer email{emailRequired ? "" : " (optional for Checkout Link)"}</span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                />
              </label>
              {hint ? <p className="close-lead-hint">{hint}</p> : null}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="close-lead-body">
              <dl className="close-lead-review">
                <div>
                  <dt>Amount</dt>
                  <dd className="num">{formatDepositUsd(catalog.amountCents)}</dd>
                </div>
                <div>
                  <dt>Customer</dt>
                  <dd>
                    {trimmedName}
                    <span className="close-lead-email">{trimmedEmail || "Email will be collected on the Checkout page"}</span>
                  </dd>
                </div>
                <div>
                  <dt>Payment stage</dt>
                  <dd>deposit_50pct (Unearned Deposit Liability)</dd>
                </div>
                <div>
                  <dt>Payment methods</dt>
                  <dd>Card + ACH</dd>
                </div>
                <div>
                  <dt>Billing mode</dt>
                  <dd>{mode === "checkout" ? "Checkout Link" : "Hosted Invoice"}</dd>
                </div>
              </dl>
              {busy ? <p className="close-lead-hint">Creating the deposit bill in Stripe.</p> : null}
              {failure ? (
                <div className="close-lead-error" role="alert">
                  <p>{failure.error}</p>
                  <p>Stripe code: {failure.stripe_code}</p>
                  <p>{failure.remediation}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="close-lead-body">
              {fallbackUsed ? (
                <p className="close-lead-fallback">
                  Stripe Checkout could not be created, so this lead is using the live {catalog.label} Payment Link.
                  {fallbackReason ? ` Reason: ${fallbackReason}` : ""}
                </p>
              ) : (
                <p>Deposit link is ready. Stage 2 stays locked until the 50% deposit clears.</p>
              )}
              <p className="close-lead-url">{paymentUrl}</p>
            </div>
          ) : null}
        </div>

        {step === 1 ? (
          <div className="close-lead-actions">
            <button type="button" className="btn-primary" disabled={!canReview} onClick={() => setStep(2)}>
              Review deposit
            </button>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="close-lead-actions">
            <button type="button" className="btn-ghost" onClick={() => setStep(1)} disabled={busy}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={() => void confirmBill()} disabled={busy}>
              {busy ? "Creating bill" : "Confirm"}
            </button>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="close-lead-actions">
            <CopyButton text={paymentUrl} label="Copy" copiedLabel="Copied" />
            <a className="btn-ghost" href={paymentUrl} target="_blank" rel="noopener noreferrer">
              Open Link
            </a>
            <button type="button" className="btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
