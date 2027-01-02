export type SidebarPulseData = {
  activeVentures: number;
  pipelineLeads: number;
  stripeLive: boolean;
};

export function SidebarPulse({ pulse }: { pulse: SidebarPulseData }) {
  return (
    <div className="sidebar-fill">
      <section className="sidebar-pulse" aria-label="Live Pulse">
        <p className="sidebar-kicker">Live Pulse</p>
        <p>
          <span>Active Ventures</span>
          <strong className="num">{pulse.activeVentures}</strong>
        </p>
        <p>
          <span>Pipeline Leads</span>
          <strong className="num">{pulse.pipelineLeads}</strong>
        </p>
        <p className={pulse.stripeLive ? "sidebar-stripe is-live" : "sidebar-stripe"}>
          <span className="status-dot success" />
          <span>{pulse.stripeLive ? "Stripe Live" : "Stripe Offline"}</span>
        </p>
      </section>
      <nav className="sidebar-links" aria-label="Quick Links">
        <p className="sidebar-kicker">Quick Links</p>
        <a href="https://artex-data.apps.grok.bot" target="_blank" rel="noopener noreferrer">
          ARTEX Data Site
        </a>
        <a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer">
          Stripe Dashboard
        </a>
        <a href="/sign" target="_blank" rel="noopener noreferrer">
          Public Sign Page
        </a>
      </nav>
    </div>
  );
}
