import Link from "next/link";
import { Space_Grotesk } from "next/font/google";
import { VenturePriorities } from "@/components/VenturePriorities";
import { requireConsoleSession } from "@/lib/require-console-session";
import { loadVentureStatuses, type VentureStatus } from "@/lib/venture-status";

export const dynamic = "force-dynamic";

const venturesDisplay = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-ventures-display",
  fallback: ["sans-serif"],
});

function VentureMetrics({ venture }: { venture: VentureStatus }) {
  return (
    <div className="venture-metrics">
      <p>
        <span className="meta-label">Pipeline</span>
        <span className="num">{venture.estimatedSetup}</span>
      </p>
      <p>
        <span className="meta-label">Est. MRR</span>
        <span className="num">{venture.estimatedMrr}</span>
      </p>
      <p>
        <span className="meta-label">Revenue</span>
        <span className="num">$0.00</span>
      </p>
      <p>
        <span className="meta-label">Leads</span>
        <span className="num">{venture.leadCount}</span>
      </p>
    </div>
  );
}

function VentureHead({ venture }: { venture: VentureStatus }) {
  return (
    <div className="venture-status-head">
      <img src={`/brand-kits/${venture.slug}/logos/emblem-color.svg`} alt="" width={32} height={32} />
      <div>
        <h2>{venture.name}</h2>
        <span className="status-pill status-pill-accent">
          <span className={`status-dot ${venture.leadCount > 0 ? "accent" : "muted"}`} />
          {venture.stage}
        </span>
      </div>
    </div>
  );
}

function VenturePriorityBlock({ venture }: { venture: VentureStatus }) {
  return (
    <div className="venture-priorities-block">
      <p className="meta-label venture-priorities-label">Key priorities</p>
      {venture.priorities.length === 0 ? (
        <p className="venture-empty-priorities">No active priorities</p>
      ) : (
        <VenturePriorities items={venture.priorities} accent={venture.accent} glow={venture.glow} />
      )}
    </div>
  );
}

function VentureFooter({ venture }: { venture: VentureStatus }) {
  return (
    <div className="venture-footer venture-actions">
      <Link className="btn-ghost venture-action-secondary" href={`/crm?venture=${venture.key}`}>
        Open CRM
      </Link>
      <Link className="btn-ghost venture-action-primary" href={`/ventures/${venture.slug}`}>
        View venture
      </Link>
    </div>
  );
}

export default async function VenturesPage() {
  await requireConsoleSession("/ventures");
  const ventures = loadVentureStatuses();
  const active = ventures.filter((venture) => !venture.tabled);
  const tabled = ventures.filter((venture) => venture.tabled);

  return (
    <main>
      <section className="zee-hero zee-hero--compact">
        <div className="zee-hero__scrim" aria-hidden="true" />
        <div className={`zee-hero__inner venture-hero-bar ${venturesDisplay.variable}`}>
          <div>
            <h1 className={venturesDisplay.className}>Ventures</h1>
            <p className="venture-hero-sub">1 active, 4 tabled</p>
          </div>
          <img
            className="venture-hero-mark venture-hero-mark-light"
            src="/brand/emblem-clear-light.svg?v=prism2"
            alt=""
            width={56}
            height={56}
          />
          <img
            className="venture-hero-mark venture-hero-mark-dark"
            src="/brand/emblem-clear-dark.svg?v=prism2"
            alt=""
            width={56}
            height={56}
          />
        </div>
      </section>
      <div className="page venture-page">
        <section className="venture-section">
          <p className="venture-section-label">Active Venture</p>
          {active.map((venture) => (
            <article
              className={`venture-status-card venture-featured venture-tone-${venture.key}`}
              key={venture.slug}
            >
              <div className="venture-featured-body">
                <div className="venture-featured-main">
                  <VentureHead venture={venture} />
                  <p className="venture-summary">{venture.summary}</p>
                  <VentureMetrics venture={venture} />
                </div>
                <VenturePriorityBlock venture={venture} />
              </div>
              <VentureFooter venture={venture} />
            </article>
          ))}
        </section>
        <section className="venture-section">
          <p className="venture-section-label">Tabled Ventures</p>
          <div className="venture-tabled-grid">
            {tabled.map((venture) => (
              <article className={`venture-status-card venture-tone-${venture.key}`} key={venture.slug}>
                <VentureHead venture={venture} />
                <p className="venture-summary">{venture.summary}</p>
                <VentureMetrics venture={venture} />
                <VenturePriorityBlock venture={venture} />
                <VentureFooter venture={venture} />
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
