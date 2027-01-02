import { readFileSync } from "node:fs";
import { join } from "node:path";
import { csvHeaders, parseCsv } from "./csv";
import { parseOutreachDrafts } from "./drafts";
import { parseCents } from "./money";
import type {
  BrandKit,
  BrandKitId,
  BrandTokens,
  Lead,
  LedgerTable,
  OutreachDraft,
  SlackDashboardState,
  SyncManifest,
} from "./types";
import { ventureFilterValue } from "./venture";

const ROOT = process.cwd();

function readText(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

function readJson<T>(relativePath: string): T {
  return JSON.parse(readText(relativePath)) as T;
}

export function loadLeads(): Lead[] {
  return parseCsv(readText("data/pipeline/leads.csv")) as Lead[];
}

export function loadDrafts(): OutreachDraft[] {
  return parseOutreachDrafts(readText("data/sprint1-outreach-drafts.md"));
}

export function loadLedger(relativePath: string): LedgerTable {
  const text = readText(relativePath);
  return {
    headers: csvHeaders(text),
    rows: parseCsv(text),
  };
}

export function loadRevenueLedger(): LedgerTable {
  return loadLedger("data/finance/revenue_ledger.csv");
}

export function loadExpenseLedger(): LedgerTable {
  return loadLedger("data/finance/expense_ledger.csv");
}

export function loadSdeRollup(): LedgerTable {
  return loadLedger("data/finance/monthly_sde_rollup.csv");
}

export function loadSlackState(): SlackDashboardState {
  return readJson<SlackDashboardState>("data/pipeline/slack_dashboard_state.json");
}

export function loadSyncManifest(): SyncManifest {
  return readJson<SyncManifest>("data/sync-manifest.json");
}

const BRAND_IDS: BrandKitId[] = ["artex-data", "happel-digital", "parcelmark", "deadstock"];

export function loadBrandKits(): BrandKit[] {
  return BRAND_IDS.map((id) => ({
    id,
    folder: id,
    tokens: readJson<BrandTokens>(`public/brand-kits/${id}/tokens.json`),
    usage: readText(`public/brand-kits/${id}/BRAND-USAGE.md`),
  }));
}

export function loadBrandKit(id: BrandKitId): BrandKit {
  return {
    id,
    folder: id,
    tokens: readJson<BrandTokens>(`public/brand-kits/${id}/tokens.json`),
    usage: readText(`public/brand-kits/${id}/BRAND-USAGE.md`),
  };
}

export type PipelineEstimates = {
  totalLeads: number;
  liveDemos: number;
  estimatedSetupCents: number;
  estimatedMrrCents: number;
};

export function computePipelineEstimates(leads: Lead[]): PipelineEstimates {
  return {
    totalLeads: leads.length,
    liveDemos: leads.filter((lead) => lead.demo_status === "live").length,
    estimatedSetupCents: leads.reduce((sum, lead) => sum + parseCents(lead.est_setup_fee_cents), 0),
    estimatedMrrCents: leads.reduce((sum, lead) => sum + parseCents(lead.est_mrr_cents), 0),
  };
}

export type BankActuals = {
  mrrCents: number;
  setupCents: number;
  expenseCents: number;
  sdeCents: number;
  reconciledPct: number;
  preRevenue: boolean;
};

function usdToCents(value: string | undefined): number {
  if (!value) return 0;
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

function isReconciled(value: string | undefined): boolean {
  const normalized = (value ?? "").trim().toLowerCase();
  return normalized === "true" || normalized === "yes" || normalized === "1";
}

export function computeBankActuals(
  revenue: LedgerTable,
  expenses: LedgerTable,
  rollup: LedgerTable,
): BankActuals {
  const reconciledRevenue = revenue.rows.filter((row) => isReconciled(row.bank_reconciled));
  const reconciledExpenses = expenses.rows.filter((row) => isReconciled(row.bank_reconciled));

  const setupCents = reconciledRevenue
    .filter((row) => (row.revenue_type ?? "").toLowerCase().includes("setup"))
    .reduce((sum, row) => sum + usdToCents(row.net_cash_usd || row.gross_amount_usd), 0);

  const mrrCents = reconciledRevenue
    .filter((row) => {
      const type = (row.revenue_type ?? "").toLowerCase();
      return type.includes("mrr") || type.includes("recurring") || type.includes("retainer");
    })
    .reduce((sum, row) => sum + usdToCents(row.net_cash_usd || row.gross_amount_usd), 0);

  const expenseCents = reconciledExpenses.reduce((sum, row) => sum + usdToCents(row.amount_usd), 0);

  const latestRollup = rollup.rows.at(-1);
  const sdeCents = latestRollup ? usdToCents(latestRollup.sde) : mrrCents + setupCents - expenseCents;

  const totalMoneyRows = revenue.rows.length + expenses.rows.length;
  const reconciledRows = reconciledRevenue.length + reconciledExpenses.length;
  const reconciledPct = totalMoneyRows === 0 ? 0 : Math.round((reconciledRows / totalMoneyRows) * 100);

  return {
    mrrCents,
    setupCents,
    expenseCents,
    sdeCents: rollup.rows.length === 0 ? 0 : sdeCents,
    reconciledPct,
    preRevenue: revenue.rows.length === 0 && expenses.rows.length === 0 && rollup.rows.length === 0,
  };
}

export type VentureBreakdown = {
  key: "happel_digital" | "parcelmark" | "deadstock";
  name: string;
  brandId: BrandKitId;
  leadCount: number;
  liveDemos: number;
  estimatedSetupCents: number;
  estimatedMrrCents: number;
};

export function computeVentureBreakdown(leads: Lead[]): VentureBreakdown[] {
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
      liveDemos: rows.filter((lead) => lead.demo_status === "live").length,
      estimatedSetupCents: rows.reduce((sum, lead) => sum + parseCents(lead.est_setup_fee_cents), 0),
      estimatedMrrCents: rows.reduce((sum, lead) => sum + parseCents(lead.est_mrr_cents), 0),
    };
  });
}

export const BATCH_A_NETLIFY_IDS = [
  "gr-taqueria-san-jose",
  "gr-touch-nails-spa",
  "gr-sandys-donuts",
  "dfw-rayos-taqueria",
] as const;
