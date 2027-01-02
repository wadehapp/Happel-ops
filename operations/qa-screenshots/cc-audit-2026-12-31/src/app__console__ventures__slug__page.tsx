import Link from "next/link";
import { notFound } from "next/navigation";
import { QaGallery } from "@/components/QaGallery";
import { VenturePriorities } from "@/components/VenturePriorities";
import { requireConsoleSession } from "@/lib/require-console-session";
import { loadVentureStatus } from "@/lib/venture-status";

export const dynamic = "force-dynamic";

export default async function VentureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireConsoleSession("/ventures");
  const { slug } = await params;
  const venture = loadVentureStatus(slug);
  if (!venture) notFound();

  return (
    <main className="page">
      <header className="page-hero">
        <p className="page-kicker">
          <Link href="/ventures">Ventures</Link>
        </p>
        <h1>{venture.name}</h1>
      </header>
      <article className={`venture-status-card venture-tone-${venture.key}`}>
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
        <p className="venture-summary">{venture.summary}</p>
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
        <div className="venture-priorities-block">
          <p className="meta-label venture-priorities-label">Key priorities</p>
          {venture.priorities.length === 0 ? (
            <p className="venture-empty-priorities">No active priorities</p>
          ) : (
            <VenturePriorities items={venture.priorities} accent={venture.accent} glow={venture.glow} />
          )}
        </div>
        <div className="venture-footer venture-actions">
          <Link className="btn-ghost venture-action-secondary" href={`/crm?venture=${venture.key}`}>
            Open CRM
          </Link>
        </div>
      </article>

      {venture.slug === "happel-digital" ? (
        <section className="section">
          <h2>Happel Digital visual QA gallery</h2>
          <QaGallery />
        </section>
      ) : null}
    </main>
  );
}
