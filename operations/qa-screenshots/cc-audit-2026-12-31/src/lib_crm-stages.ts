import type { CrmLead } from "./crm-types";

export const CRM_STAGES = [
  { id: "researching", label: "Researching", number: 1 },
  { id: "contacted", label: "Contacted", number: 2 },
  { id: "deal_in_progress", label: "Deal in progress", number: 3 },
  { id: "full_website_build", label: "Full Website build", number: 4 },
  { id: "deal_closed", label: "Deal closed", number: 5 },
] as const;

export type CrmStageId = (typeof CRM_STAGES)[number]["id"];

const STAGE_IDS = new Set<string>(CRM_STAGES.map((stage) => stage.id));

const STAGE_RANK: Record<CrmStageId, number> = {
  researching: 1,
  contacted: 2,
  deal_in_progress: 3,
  full_website_build: 4,
  deal_closed: 5,
};

const LEGACY_STAGE_MAP: Record<string, CrmStageId> = {
  new: "researching",
  researched: "researching",
  demo_requested: "researching",
  demo_ready: "researching",
  draft_ready: "researching",
  outreach_sent: "contacted",
  contacted: "contacted",
  replied: "contacted",
  call_booked: "deal_in_progress",
  call_scheduled: "deal_in_progress",
  proposal_sent: "full_website_build",
  won: "deal_closed",
  closed: "deal_closed",
  closed_won: "deal_closed",
  signed: "deal_closed",
  paid: "deal_closed",
  client: "deal_closed",
  approved: "deal_closed",
  customer: "deal_closed",
  lost: "researching",
  closed_lost: "researching",
  disqualified: "researching",
  archived: "researching",
};

export const EMAILED_WITHOUT_DEMO = new Set(["gr-southwest-auto-service"]);

export function isCrmStage(value: string): value is CrmStageId {
  return STAGE_IDS.has(value);
}

export function crmStageLabel(value: string): string {
  return CRM_STAGES.find((stage) => stage.id === value)?.label ?? value;
}

export function stageRank(value: string): number {
  return isCrmStage(value) ? STAGE_RANK[value] : 0;
}

const DEMO_MISSING_OR_FAILED = new Set(["missing", "failed", "broken", "error", "fail"]);

export function demoIsBuilt(lead: Pick<CrmLead, "demo_status" | "demo_url">): boolean {
  const status = String(lead.demo_status ?? "").trim().toLowerCase();
  if (status === "live") return true;
  if (!String(lead.demo_url ?? "").trim()) return false;
  return !DEMO_MISSING_OR_FAILED.has(status);
}

const OUTREACH_SENT_STAGES = new Set(["outreach_sent", "contacted", "replied", "call_booked", "call_scheduled"]);

export function outreachWasSent(
  lead: Pick<
    CrmLead,
    "touch_1_sent_at" | "touch_2_sent_at" | "touch_3_sent_at" | "last_contacted_at" | "lead_id" | "stage" | "legacy_stage"
  >,
): boolean {
  if (EMAILED_WITHOUT_DEMO.has(lead.lead_id)) return true;
  const stage = String(lead.stage ?? "").trim().toLowerCase();
  const legacy = String(lead.legacy_stage ?? "").trim().toLowerCase();
  if (OUTREACH_SENT_STAGES.has(stage) || OUTREACH_SENT_STAGES.has(legacy)) return true;
  return Boolean(lead.touch_1_sent_at || lead.touch_2_sent_at || lead.touch_3_sent_at || lead.last_contacted_at);
}

export function canMoveToContacted(lead: CrmLead): boolean {
  return demoIsBuilt(lead) && outreachWasSent(lead);
}

export function contactedGateError(lead: CrmLead): string | null {
  const missingDemo = !demoIsBuilt(lead);
  const missingOutreach = !outreachWasSent(lead);
  if (!missingDemo && !missingOutreach) return null;
  if (missingDemo && missingOutreach) return "Contacted requires a built demo and sent outreach.";
  if (missingDemo) return "Contacted requires a built demo.";
  return "Contacted requires sent outreach.";
}

export function mapLegacyStage(stage: string, lead: CrmLead): CrmStageId {
  const raw = stage.trim().toLowerCase();
  if (isCrmStage(raw)) return raw;
  const mapped = LEGACY_STAGE_MAP[raw] ?? "researching";
  if (mapped === "contacted" && !canMoveToContacted(lead)) return "researching";
  return mapped;
}

export function resolveStageWrite(
  current: string,
  incoming: string,
  lead: CrmLead,
  strict: boolean,
): string {
  const raw = incoming.trim().toLowerCase();
  if (!raw) return isCrmStage(current) ? current : mapLegacyStage(current, lead);
  const mapped = isCrmStage(raw) ? raw : mapLegacyStage(raw, lead);
  if (mapped === "contacted") {
    const error = contactedGateError(lead);
    if (error) {
      if (strict) throw new Error(error);
      return isCrmStage(current) ? current : mapLegacyStage(current, lead);
    }
  }
  const currentStage = isCrmStage(current) ? current : mapLegacyStage(current, lead);
  if (!isCrmStage(raw) && stageRank(currentStage) > stageRank(mapped)) return currentStage;
  if (strict && mapped === "full_website_build" && currentStage !== "deal_in_progress" && currentStage !== "full_website_build") {
    throw new Error("Full Website build starts from Deal in progress.");
  }
  if (strict && mapped === "deal_closed" && currentStage !== "full_website_build" && currentStage !== "deal_closed") {
    throw new Error("Deal closed starts from Full Website build.");
  }
  return mapped;
}

export function missingDemoFlag(lead: CrmLead): boolean {
  if (demoIsBuilt(lead)) return false;
  return outreachWasSent(lead) || EMAILED_WITHOUT_DEMO.has(lead.lead_id);
}
