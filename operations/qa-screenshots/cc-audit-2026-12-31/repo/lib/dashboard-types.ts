import type { BankActuals, PipelineEstimates, VentureBreakdown } from "./data";
import type { FinanceSnapshot } from "./finance-types";
import type { LedgerTable } from "./types";

export type LivePipelineCounts = {
  wonLeads: number;
  activeLeads: number;
};

export type PortfolioDashboard = {
  finance: FinanceSnapshot;
  actuals: BankActuals;
  estimates: PipelineEstimates;
  pipeline: LivePipelineCounts;
  ventures: VentureBreakdown[];
  revenue: LedgerTable;
  expenses: LedgerTable;
  rollup: LedgerTable;
};
