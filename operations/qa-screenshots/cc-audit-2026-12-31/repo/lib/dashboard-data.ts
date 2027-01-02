import {
  computeBankActuals,
  loadExpenseLedger,
  loadRevenueLedger,
  loadSdeRollup,
} from "./data";
import type { VentureBreakdown } from "./data";
import { loadSignedAgreementsByLead } from "./agreement-store";
import { loadCrmLeads } from "./crm-store";
import type { CrmLead } from "./crm-types";
import type { PortfolioDashboard } from "./dashboard-types";
import { loadLatestFinanceSnapshot } from "./finance-store";
import { ventureFilterValue } from "./venture";

export type { PortfolioDashboard };

const WON_STAGES = new Set(["won", "closed", "closed_won", "signed", "paid", "client", "deal_closed"]);
const INACTIVE_STAGES = new Set(["lost", "closed_lost", "archived"]);

function isLiveDemo(lead: CrmLead): boolean {
  return lead.demo_status === "live" || Boolean(lead.demo_url);
}

function isWonLead(lead: CrmLead, signedIds: Set<string>): boolean {
  if (lead.stage2_unlocked) return true;
  if (signedIds.has(lead.lead_id)) return true;
  if (lead.deposit_status === "cleared") return true;
  return WON_STAGES.has(lead.stage.trim().toLowerCase());
}

function isActiveLead(lead: CrmLead): boolean {
  return !INACTIVE_STAGES.has(lead.stage.trim().toLowerCase());
}

function ventureBreakdownFromCrm(leads: CrmLead[]): VentureBreakdown[] {
  const specs: Array<Omit<VentureBreakdown, "leadCount" | "liveDemos" | "estimatedSetupCents" | "estimatedMrrCents">> = [
    { key: "happel_digital", name: "Happel Digital", brandId: "happel-digital" },
    { key: "parcelmark", name: "ParcelMark", brandId: "parcelmark" },
    { key: "deadstock", name: "Deadstock", brandId: "deadstock" },
  ];

  return specs.map((spec) => {
    const rows = leads.filter((lead) => ventureFilterValue(lead.venture) === spec.key);
    return {
      ...spec,
      leadCount: rows.length,
      liveDemos: rows.filter(isLiveDemo).length,
      estimatedSetupCents: rows.reduce((sum, lead) => sum + lead.est_setup_fee_cents, 0),
      estimatedMrrCents: rows.reduce((sum, lead) => sum + lead.est_mrr_cents, 0),
    };
  });
}

export async function loadPortfolioDashboard(): Promise<PortfolioDashboard> {
  const [{ leads }, agreements] = await Promise.all([loadCrmLeads(), loadSignedAgreementsByLead()]);
  const signedIds = new Set(
    Object.values(agreements)
      .filter((agreement) => agreement.status === "client_signed" || agreement.status === "fully_executed" || Boolean(agreement.client_signed_name))
      .map((agreement) => agreement.lead_id)
      .filter((leadId): leadId is string => Boolean(leadId)),
  );
  const revenue = loadRevenueLedger();
  const expenses = loadExpenseLedger();
  const rollup = loadSdeRollup();
  return {
    finance: await loadLatestFinanceSnapshot(),
    actuals: computeBankActuals(revenue, expenses, rollup),
    estimates: {
      totalLeads: leads.length,
      liveDemos: leads.filter(isLiveDemo).length,
      estimatedSetupCents: leads.reduce((sum, lead) => sum + lead.est_setup_fee_cents, 0),
      estimatedMrrCents: leads.reduce((sum, lead) => sum + lead.est_mrr_cents, 0),
    },
    pipeline: {
      wonLeads: leads.filter((lead) => isWonLead(lead, signedIds)).length,
      activeLeads: leads.filter(isActiveLead).length,
    },
    ventures: ventureBreakdownFromCrm(leads),
    revenue,
    expenses,
    rollup,
  };
}
