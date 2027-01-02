"use client";

import { useEffect, useState } from "react";
import { formatDepositUsd } from "@/lib/deposit-status";

type AuditRow = {
  id: number;
  actor: string;
  action: string;
  stripe_object_id: string | null;
  amount_cents: number | null;
  payment_stage: string | null;
  lead_id: string | null;
  status: string;
  ts_utc: string;
};

export function StripeAuditLog() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/stripe/audit-log", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as { rows?: AuditRow[]; error?: string };
        if (!response.ok) throw new Error(body.error || "Could not load the Stripe audit log");
        setRows(body.rows ?? []);
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Could not load the Stripe audit log");
      });
  }, []);

  return (
    <section className="section" id="stripe-audit-log">
      <h2>Stripe Write Audit Log</h2>
      {error ? <p className="muted">{error}</p> : null}
      {rows.length === 0 && !error ? (
        <div className="empty-state">
          <p>No Stripe write actions yet</p>
        </div>
      ) : (
        <>
          <div className="table-wrap stripe-audit-wrap stripe-audit-table">
            <table>
              <thead>
                <tr>
                  <th>Time (UTC)</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Lead</th>
                  <th>Amount</th>
                  <th>Stage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="num">{row.ts_utc.replace("T", " ").slice(0, 19)}</td>
                    <td>{row.actor}</td>
                    <td>{row.action}</td>
                    <td>{row.lead_id || "None"}</td>
                    <td className="num">{row.amount_cents == null ? "None" : formatDepositUsd(row.amount_cents)}</td>
                    <td>{row.payment_stage || "None"}</td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="stripe-audit-cards">
            {rows.map((row) => (
              <article className="stripe-audit-card" key={`card-${row.id}`}>
                <p className="stripe-audit-card-action">{row.action}</p>
                <p className="num">{row.ts_utc.replace("T", " ").slice(0, 19)} UTC</p>
                <p>{row.lead_id || "None"}</p>
                <p>
                  {row.amount_cents == null ? "None" : formatDepositUsd(row.amount_cents)}
                  <span aria-hidden="true"> · </span>
                  {row.status}
                </p>
                <p>{row.payment_stage || "None"}</p>
                <p>{row.actor}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
