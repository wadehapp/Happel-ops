import { FinancesLive } from "@/components/FinancesLive";
import { loadPortfolioDashboard } from "@/lib/dashboard-data";
import { requireConsoleSession } from "@/lib/require-console-session";

export const dynamic = "force-dynamic";

export default async function FinancesPage() {
  await requireConsoleSession("/finances");
  const dashboard = await loadPortfolioDashboard();
  return (
    <main>
      <FinancesLive initial={dashboard} />
    </main>
  );
}
