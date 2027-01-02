"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { formatUsdString } from "@/lib/usd";

type PanelIssue = { section: string; message: string };
type PanelLink = { id: string; label: string; url: string; dashboard_url: string };
type PanelRow = {
  id: string;
  created_utc: string;
  label: string;
  amount_usd: string;
  status: string;
  dashboard_url: string;
};

type PanelPayload = {
  configured: boolean;
  livemode: boolean | null;
  balance: { available_usd: string; pending_usd: string } | null;
  payment_links: PanelLink[];
  charges: PanelRow[];
  invoices: PanelRow[];
  payouts: PanelRow[];
  subscriptions: { active_count: number; mrr_usd: string; rows: PanelRow[] };
  issues: PanelIssue[];
};

const EMPTY: PanelPayload = {
  configured: false,
  livemode: null,
  balance: null,
  payment_links: [],
  charges: [],
  invoices: [],
  payouts: [],
  subscriptions: { active_count: 0, mrr_usd: "0.00", rows: [] },
  issues: [],
};

function sectionFailed(issues: PanelIssue[], section: string): boolean {
  return issues.some((issue) => issue.section === section);
}

function Feed({
  title,
  rows,
  empty,
  failed,
}: {
  title: string;
  rows: PanelRow[];
  empty: string;
  failed: boolean;
}) {
  return (
    <div className="stripe-live-feed">
      <h3>{title}</h3>
      {failed ? (
        <div className="empty-state">
          <p>Could not load {title.toLowerCase()}. See the permission note above.</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <p>{empty}</p>
        </div>
      ) : (
        <div className="health-list">
          {rows.map((row) => (
            <article className="health-row" key={row.id}>
              <p>
                {row.created_utc ? row.created_utc.slice(0, 10) : "Date pending"} · {row.label} ·{" "}
                {formatUsdString(row.amount_usd)} · {row.status}
              </p>
              <a className="btn-ghost" href={row.dashboard_url} target="_blank" rel="noopener noreferrer">
                Open in Stripe
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function StripeLivePanel() {
  const [panel, setPanel] = useState<PanelPayload>(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/stripe/live", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json().catch(() => ({}))) as PanelPayload & { error?: string };
        if (!response.ok) throw new Error(body.error || "Could not load live Stripe features");
        setPanel(body);
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Could not load live Stripe features");
      })
      .finally(() => setLoading(false));
  }, []);

  const modeLabel =
    panel.livemode === true ? "Live mode" : panel.livemode === false ? "Test mode" : panel.configured ? "Stripe connected" : "Stripe";

  return (
    <section className="section stripe-live-panel" id="stripe-live-panel">
      <div className="stripe-live-head">
        <div>
          <p className="page-kicker">{modeLabel}</p>
          <h2>Live Stripe billing</h2>
        </div>
        <div className="stripe-live-actions">
          <a className="btn-ghost" href="https://dashboard.stripe.com/" target="_blank" rel="noopener noreferrer">
            Open Stripe Dashboard
          </a>
          <a
            className="btn-ghost"
            href="https://dashboard.stripe.com/settings/billing/portal"
            target="_blank"
            rel="noopener noreferrer"
          >
            Customer Portal
          </a>
          <a className="btn-ghost" href="https://dashboard.stripe.com/payment-links" target="_blank" rel="noopener noreferrer">
            Payment links
          </a>
        </div>
      </div>

      {loading ? <p className="stripe-live-status">Loading live Stripe balances, payment links, and billing activity…</p> : null}
      {error ? <p className="stripe-live-issue">{error}</p> : null}
      {panel.issues.map((issue) => (
        <p className="stripe-live-issue" key={`${issue.section}-${issue.message}`}>
          {issue.section}: {issue.message}
        </p>
      ))}

      <div className="stripe-live-balances">
        <article className="kpi-card">
          <span className="kpi-label">Available balance</span>
          <span className="kpi-value num">{panel.balance ? formatUsdString(panel.balance.available_usd) : "-"}</span>
          <span className="kpi-context">Live Stripe available balance</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Pending balance</span>
          <span className="kpi-value num">{panel.balance ? formatUsdString(panel.balance.pending_usd) : "-"}</span>
          <span className="kpi-context">Live Stripe pending balance</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Care Plan MRR</span>
          <span className="kpi-value num">
            {loading || !panel.configured || sectionFailed(panel.issues, "subscriptions")
              ? "-"
              : formatUsdString(panel.subscriptions.mrr_usd)}
          </span>
          <span className="kpi-context">
            {panel.subscriptions.active_count === 1
              ? "1 active subscription"
              : `${panel.subscriptions.active_count} active subscriptions`}
          </span>
        </article>
      </div>

      <div className="stripe-live-feed">
        <h3>Payment links</h3>
        {loading ? (
          <div className="empty-state">
            <p>Loading active payment links…</p>
          </div>
        ) : sectionFailed(panel.issues, "payment links") ? (
          <div className="empty-state">
            <p>Could not load payment links. See the permission note above.</p>
          </div>
        ) : panel.payment_links.length === 0 ? (
          <div className="empty-state">
            <p>No active payment links yet. Ready for Day 1.</p>
          </div>
        ) : (
          <div className="health-list">
            {panel.payment_links.map((link) => (
              <article className="health-row" key={link.id}>
                <p>{link.label}</p>
                <div className="health-actions">
                  <CopyButton text={link.url} label="Copy Link" copiedLabel="Copied" />
                  <a className="btn-ghost" href={link.url} target="_blank" rel="noopener noreferrer">
                    Open link
                  </a>
                  <a className="btn-ghost" href={link.dashboard_url} target="_blank" rel="noopener noreferrer">
                    Open in Stripe
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {loading ? null : (
        <>
          <Feed
            title="Recent charges"
            rows={panel.charges}
            empty="No live charges yet. Ready for Day 1."
            failed={sectionFailed(panel.issues, "charges")}
          />
          <Feed
            title="Recent invoices"
            rows={panel.invoices}
            empty="No live invoices yet. Ready for Day 1."
            failed={sectionFailed(panel.issues, "invoices")}
          />
          <Feed
            title="Recent payouts"
            rows={panel.payouts}
            empty="No live payouts yet. Ready for Day 1."
            failed={sectionFailed(panel.issues, "payouts")}
          />
          <Feed
            title="Care Plan subscriptions"
            rows={panel.subscriptions.rows}
            empty="No Care Plan subscriptions yet. Ready for Day 1."
            failed={sectionFailed(panel.issues, "subscriptions")}
          />
        </>
      )}
    </section>
  );
}
