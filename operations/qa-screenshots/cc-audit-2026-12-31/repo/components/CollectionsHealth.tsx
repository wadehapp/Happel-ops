"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CustomerPortalButton } from "@/components/CustomerPortalButton";
import { formatDepositUsd } from "@/lib/deposit-status";

type HealthIntent = {
  id: string;
  amount_cents: number;
  status: string;
  lead_id: string;
  failure_message: string;
};

type HealthSubscription = {
  id: string;
  status: string;
  lead_id: string;
  amount_cents: number;
};

type HealthDispute = {
  id: string;
  amount_cents: number;
  status: string;
  evidence_due_utc: string | null;
};

type HealthPayload = {
  configured: boolean;
  failed_payment_intents: HealthIntent[];
  subscriptions: {
    active: HealthSubscription[];
    past_due: HealthSubscription[];
    unpaid: HealthSubscription[];
    canceled: HealthSubscription[];
  };
  active_mrr_cents: number;
  disputes: HealthDispute[];
  error?: string | null;
  stripe_code?: string | null;
  remediation?: string | null;
};

const EMPTY: HealthPayload = {
  configured: false,
  failed_payment_intents: [],
  subscriptions: { active: [], past_due: [], unpaid: [], canceled: [] },
  active_mrr_cents: 0,
  disputes: [],
  error: null,
  stripe_code: null,
  remediation: null,
};

export function CollectionsHealth() {
  const [health, setHealth] = useState<HealthPayload>(EMPTY);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/stripe/health", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as HealthPayload & { error?: string };
        if (!response.ok) throw new Error(body.error || "Could not load collections health");
        setHealth(body);
        if (body.error) setError(body.error);
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Could not load collections health");
      });
  }, []);

  const pastDueCount = health.subscriptions.past_due.length + health.subscriptions.unpaid.length;

  return (
    <section className="section health-panel" id="collections-health">
      <h2>Collections & Subscription Health</h2>
      {error || health.error ? (
        <div className="close-lead-error" role="alert">
          <p>{error || health.error}</p>
          {health.stripe_code ? <p>Stripe code: {health.stripe_code}</p> : null}
          {health.remediation ? <p>{health.remediation}</p> : null}
        </div>
      ) : null}
      <div className="health-grid">
        <article className="kpi-card">
          <span className="kpi-label">Failed payments</span>
          <span className="kpi-value num">{health.failed_payment_intents.length}</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Active Care Plan MRR</span>
          <span className="kpi-value num">{formatDepositUsd(health.active_mrr_cents)}</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Past due or unpaid</span>
          <span className="kpi-value num">{pastDueCount}</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Open disputes</span>
          <span className="kpi-value num">{health.disputes.length}</span>
        </article>
      </div>

      <div className="health-list">
        {health.error ? null : health.failed_payment_intents.length === 0 ? (
          <div className="empty-state">
            <p>No failed or action required payments</p>
          </div>
        ) : (
          health.failed_payment_intents.map((row) => (
            <article className="health-row" key={row.id}>
              <div>
                <p>
                  {row.lead_id || row.id} · {formatDepositUsd(row.amount_cents)} · {row.status}
                </p>
                {row.failure_message ? <p className="muted">{row.failure_message}</p> : null}
              </div>
              <div className="health-actions">
                {row.lead_id ? <CustomerPortalButton leadId={row.lead_id} /> : null}
                <Link className="btn-ghost" href="/crm">
                  Open Close & Bill
                </Link>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="health-list">
        {(["active", "past_due", "unpaid", "canceled"] as const).map((status) => (
          <article className="health-row" key={status}>
            <p>
              Care Plans {status.replaceAll("_", " ")}: {health.subscriptions[status].length}
            </p>
          </article>
        ))}
      </div>

      <div className="health-list">
        {health.error ? null : health.disputes.length === 0 ? (
          <div className="empty-state">
            <p>No open disputes</p>
          </div>
        ) : (
          health.disputes.map((row) => (
            <article className="health-row" key={row.id}>
              <p>
                Dispute {row.id} · {formatDepositUsd(row.amount_cents)} · evidence due{" "}
                {row.evidence_due_utc ? row.evidence_due_utc.slice(0, 10) : "not set"}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
