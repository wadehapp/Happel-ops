"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import type { CrmLead } from "@/lib/crm-types";
import {
  DEPOSIT_TIERS,
  FINAL_SETUP_CENTS,
  depositGateLabel,
  formatDepositUsd,
  normalizeDepositStatus,
  type DepositTier,
} from "@/lib/deposit-status";

type StripeFailure = {
  error: string;
  stripe_code: string;
  remediation: string;
};

export function LaunchSignoffModal({
  lead,
  onClose,
  onLeadUpdate,
  onBillDeposit,
}: {
  lead: CrmLead;
  onClose: () => void;
  onLeadUpdate: (lead: CrmLead) => void;
  onBillDeposit: () => void;
}) {
  const locked = lead.stage2_unlocked !== true;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState<DepositTier>("growth");
  const [activateCarePlan, setActivateCarePlan] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<StripeFailure | null>(null);
  const [invoiceUrl, setInvoiceUrl] = useState("");
  const [subscriptionId, setSubscriptionId] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState("");
  const depositStatus = normalizeDepositStatus(lead.deposit_status);

  const idempotencyKey = useMemo(
    () => `${lead.lead_id}:${tier}:${activateCarePlan ? "care" : "setup"}:launch`,
    [activateCarePlan, lead.lead_id, tier],
  );

  async function confirmLaunch() {
    if (locked) return;
    setBusy(true);
    setFailure(null);
    try {
      const response = await fetch("/api/stripe/launch-signoff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead_id: lead.lead_id,
          tier,
          activate_care_plan: activateCarePlan,
          idempotency_key: idempotencyKey,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        stripe_code?: string;
        remediation?: string;
        hosted_invoice_url?: string;
        subscription_id?: string | null;
        subscription_status?: string | null;
        lead?: CrmLead;
      };
      if (!response.ok || !body.hosted_invoice_url || !body.lead) {
        setFailure({
          error: body.error || "Could not create the launch invoice",
          stripe_code: body.stripe_code || `http_${response.status}`,
          remediation: body.remediation || "Check the Stripe key permissions, then try Launch Sign-Off again.",
        });
        return;
      }
      setInvoiceUrl(body.hosted_invoice_url);
      setSubscriptionId(body.subscription_id || "");
      setSubscriptionStatus(body.subscription_status || "");
      onLeadUpdate(body.lead);
      setStep(3);
    } catch (caught) {
      setFailure({
        error: caught instanceof Error ? caught.message : "Could not create the launch invoice",
        stripe_code: "network_error",
        remediation: "Check the connection, then try Launch Sign-Off again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="close-lead-overlay" role="presentation" onClick={onClose}>
      <div
        className="close-lead-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="launch-signoff-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="close-lead-head">
          <h2 id="launch-signoff-title">Launch Sign-Off Billing</h2>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="close-lead-scroll">
          <p className="close-lead-lead">{lead.business_name}</p>

          {locked ? (
            <div className="close-lead-body">
              <div className="close-lead-locked">
                <h3>Stage 2 Locked</h3>
                <p>Stage 2 Launch Sign-Off unlocks automatically once the 50% deposit clears in Stripe.</p>
                <p>
                  The 50% setup deposit must clear before final 50% billing and Care Plan activation. Pending ACH stays
                  locked until the payment settles.
                </p>
                <p>Current deposit status: {depositGateLabel(depositStatus)}</p>
              </div>
            </div>
          ) : null}

          {!locked && step === 1 ? (
            <div className="close-lead-body">
              <fieldset>
                <legend>Tier</legend>
                {(Object.keys(DEPOSIT_TIERS) as DepositTier[]).map((value) => (
                  <label key={value} className="close-lead-choice">
                    <input type="radio" name="launch-tier" checked={tier === value} onChange={() => setTier(value)} />
                    <span>
                      {DEPOSIT_TIERS[value].label} final {formatDepositUsd(FINAL_SETUP_CENTS[value])}
                    </span>
                  </label>
                ))}
              </fieldset>
              <label className="close-lead-choice">
                <input
                  type="checkbox"
                  checked={activateCarePlan}
                  onChange={(event) => setActivateCarePlan(event.target.checked)}
                />
                <span>Activate $90/mo Care Plan</span>
              </label>
            </div>
          ) : null}

          {!locked && step === 2 ? (
            <div className="close-lead-body">
              <dl className="close-lead-review">
                <div>
                  <dt>Final invoice amount</dt>
                  <dd className="num">{formatDepositUsd(FINAL_SETUP_CENTS[tier])}</dd>
                </div>
                <div>
                  <dt>Payment stage</dt>
                  <dd>setup_final_50pct (Setup one time)</dd>
                </div>
                <div>
                  <dt>Care Plan</dt>
                  <dd>{activateCarePlan ? "$90/mo Care Plan will be activated" : "Care Plan will stay off"}</dd>
                </div>
                <div>
                  <dt>Payment methods</dt>
                  <dd>Card + ACH</dd>
                </div>
              </dl>
              {busy ? <p className="close-lead-hint">Creating the final 50% invoice in Stripe.</p> : null}
              {failure ? (
                <div className="close-lead-error" role="alert">
                  <p>{failure.error}</p>
                  <p>Stripe code: {failure.stripe_code}</p>
                  <p>{failure.remediation}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          {!locked && step === 3 ? (
            <div className="close-lead-body">
              <p>Final 50% setup invoice is ready.</p>
              <p className="close-lead-url">{invoiceUrl}</p>
              {subscriptionId ? (
                <p>
                  Care Plan subscription {subscriptionId} is {subscriptionStatus || "created"}.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {locked ? (
          <div className="close-lead-actions">
            <button type="button" className="btn-primary" disabled>
              Issue Final 50% Invoice
            </button>
            <button type="button" className="btn-primary" onClick={onBillDeposit}>
              Close & Bill Deposit
            </button>
          </div>
        ) : null}

        {!locked && step === 1 ? (
          <div className="close-lead-actions">
            <button type="button" className="btn-primary" onClick={() => setStep(2)}>
              Review launch billing
            </button>
          </div>
        ) : null}

        {!locked && step === 2 ? (
          <div className="close-lead-actions">
            <button type="button" className="btn-ghost" onClick={() => setStep(1)} disabled={busy}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={() => void confirmLaunch()} disabled={busy}>
              {busy ? "Creating invoice" : "Confirm"}
            </button>
          </div>
        ) : null}

        {!locked && step === 3 ? (
          <div className="close-lead-actions">
            <CopyButton text={invoiceUrl} label="Copy" copiedLabel="Copied" />
            <a className="btn-ghost" href={invoiceUrl} target="_blank" rel="noopener noreferrer">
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
