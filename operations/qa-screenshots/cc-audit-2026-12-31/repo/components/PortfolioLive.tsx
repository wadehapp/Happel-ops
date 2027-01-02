"use client";

import { FinancePanels } from "@/components/FinancePanels";
import { useLiveRefresh } from "@/components/LiveRefresh";
import { RollingCents, RollingNumber } from "@/components/RollingOdometer";
import type { PortfolioDashboard } from "@/lib/dashboard-types";

export function PortfolioLive({ initial }: { initial: PortfolioDashboard }) {
  const { portfolio } = useLiveRefresh();
  const data = portfolio ?? initial;

  return (
    <>
      <FinancePanels snapshot={data.finance} pipeline={data.pipeline} />

      <div className="page">
      <section className="section">
        <h2>Bank-reconciled actuals</h2>
        <div className="kpi-grid">
          <article className="card kpi-card">
            <span className="kpi-label">Bank-reconciled MRR</span>
            <span className="kpi-value num"><RollingCents cents={data.actuals.mrrCents} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Setup revenue</span>
            <span className="kpi-value num"><RollingCents cents={data.actuals.setupCents} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Expenses and API spend</span>
            <span className="kpi-value num"><RollingCents cents={data.actuals.expenseCents} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Monthly owner earnings</span>
            <span className="kpi-value num"><RollingCents cents={data.actuals.sdeCents} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Bank-reconciled %</span>
            <span className="kpi-value num"><RollingNumber value={data.actuals.reconciledPct} />%</span>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Estimated Sprint 1 pipeline</h2>
        <div className="estimate-grid">
          <article className="card kpi-card">
            <span className="kpi-label">Total leads</span>
            <span className="kpi-value num"><RollingNumber value={data.estimates.totalLeads} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Live demos</span>
            <span className="kpi-value num"><RollingNumber value={data.estimates.liveDemos} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Estimated setup fees</span>
            <span className="kpi-value num"><RollingCents cents={data.estimates.estimatedSetupCents} /></span>
          </article>
          <article className="card kpi-card">
            <span className="kpi-label">Estimated MRR</span>
            <span className="kpi-value num"><RollingCents cents={data.estimates.estimatedMrrCents} /></span>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Venture breakdown</h2>
        <div className="venture-grid">
          {data.ventures.map((venture) => {
            const accentClass = `venture-accent-${venture.key}`;
            return (
              <article className="card venture-tile" key={venture.key}>
                <div className="venture-tile-head">
                  <img
                    src={`/brand-kits/${venture.brandId}/logos/emblem-color.svg`}
                    alt={`${venture.name} emblem`}
                    width={32}
                    height={32}
                  />
                  <div>
                    <h3>{venture.name}</h3>
                    <span className={`venture-stage ${accentClass}`}>
                      {venture.key === "happel_digital" ? "Sprint 1 outreach" : "Pre-launch"}
                    </span>
                  </div>
                </div>
                <div className="metric-grid">
                  <p>
                    <span className="meta-label">Leads</span>
                    <span className="num">{venture.leadCount}</span>
                  </p>
                  <p>
                    <span className="meta-label">Live demos</span>
                    <span className="num">{venture.liveDemos}</span>
                  </p>
                  <p>
                    <span className="meta-label">Est. setup</span>
                    <span className="num"><RollingCents cents={venture.estimatedSetupCents} /></span>
                  </p>
                  <p>
                    <span className="meta-label">Est. MRR</span>
                    <span className="num"><RollingCents cents={venture.estimatedMrrCents} /></span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      </div>
    </>
  );
}
