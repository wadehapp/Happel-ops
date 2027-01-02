import { PortfolioLive } from "@/components/PortfolioLive";
import { loadPortfolioDashboard } from "@/lib/dashboard-data";
import { requireConsoleSession } from "@/lib/require-console-session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; gmail?: string }>;
}) {
  await requireConsoleSession("/");
  const params = await searchParams;
  if (params.tab === "crm") {
    redirect(params.gmail ? `/crm?gmail=${encodeURIComponent(params.gmail)}` : "/crm");
  }
  const dashboard = await loadPortfolioDashboard();

  return (
    <main>
      <PortfolioLive initial={dashboard} />
      <div className="page page-tail">
        <a className="pe-link" href="https://m-a-bot.apps.grok.bot" target="_blank" rel="noreferrer">
          <span>
            <span className="page-kicker">External desk</span>
            <strong className="display">Open PE Research Desk</strong>
          </span>
          <span className="btn-ghost">Open desk</span>
        </a>
      </div>
    </main>
  );
}
