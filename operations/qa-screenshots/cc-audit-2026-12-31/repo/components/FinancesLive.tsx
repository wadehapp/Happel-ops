"use client";

import { FinancesPanels } from "@/components/FinancePanels";
import { useLiveRefresh } from "@/components/LiveRefresh";
import type { PortfolioDashboard } from "@/lib/dashboard-types";

export function FinancesLive({ initial }: { initial: PortfolioDashboard }) {
  const { portfolio } = useLiveRefresh();
  const data = portfolio ?? initial;
  return <FinancesPanels snapshot={data.finance} />;
}
