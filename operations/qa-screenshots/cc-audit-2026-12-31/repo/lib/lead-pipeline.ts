import type { CrmLead } from "@/lib/crm-types";
import { normalizeDepositStatus } from "@/lib/deposit-status";

export const PIPELINE_STEPS = [
  { id: "draft_ready", label: "Draft Ready", shortLabel: "Draft" },
  { id: "sent", label: "Sent", shortLabel: "Sent" },
  { id: "replied", label: "Replied", shortLabel: "Reply" },
  { id: "call_booked", label: "Call Booked", shortLabel: "Call" },
  { id: "deposit", label: "Deposit", shortLabel: "Dep" },
  { id: "closed", label: "Closed", shortLabel: "Close" },
] as const;

export type PipelineStepState = "done" | "current" | "todo";

function blob(lead: CrmLead): string {
  return `${lead.stage} ${lead.next_action} ${lead.notes} ${lead.contact_source} ${lead.touch_3_outcome ?? ""}`.toLowerCase();
}

function hasDraft(lead: CrmLead): boolean {
  return lead.stage === "draft_ready" || Boolean(lead.draft_body.trim());
}

function hasSent(lead: CrmLead): boolean {
  return Boolean(lead.touch_1_sent_at || lead.touch_2_sent_at || lead.touch_3_sent_at || lead.last_contacted_at);
}

function hasReplied(lead: CrmLead): boolean {
  return lead.stage === "replied" || Boolean(lead.replied_at);
}

function hasCallBooked(lead: CrmLead): boolean {
  const text = blob(lead);
  return (
    lead.stage === "call_booked" ||
    lead.stage === "call_scheduled" ||
    /\bcall booked\b|\bcall scheduled\b|\bbooked a call\b/.test(text)
  );
}

function hasDeposit(lead: CrmLead): boolean {
  return normalizeDepositStatus(lead.deposit_status) !== "none" || Boolean(lead.stage2_unlocked);
}

function isClosed(lead: CrmLead): boolean {
  const stage = lead.stage.trim().toLowerCase();
  return stage === "closed" || stage === "won" || stage === "approved" || stage === "customer";
}

export function pipelineIndex(lead: CrmLead): number {
  if (isClosed(lead)) return 5;
  if (hasDeposit(lead)) return normalizeDepositStatus(lead.deposit_status) === "cleared" || lead.stage2_unlocked ? 5 : 4;
  if (hasCallBooked(lead)) return 3;
  if (hasReplied(lead)) return 2;
  if (hasSent(lead)) return 1;
  if (hasDraft(lead)) return 0;
  return -1;
}

export function pipelineStates(lead: CrmLead): PipelineStepState[] {
  const current = pipelineIndex(lead);
  return PIPELINE_STEPS.map((_, index) => {
    if (current < 0) return "todo";
    if (index < current) return "done";
    if (index === current) return isClosed(lead) ? "done" : "current";
    return "todo";
  });
}

function channelLabel(lead: CrmLead): string {
  const text = blob(lead);
  if (lead.gmail_thread_id || /\bemail\b|\bgmail\b/.test(text)) return "Email";
  if (/facebook|\bfb\b|messenger/.test(text)) return "Facebook Messenger";
  if (/instagram|\big\b/.test(text)) return "Instagram";
  if (/\bsms\b|\btext\b|\bphone\b|\bcall\b/.test(text)) return "Phone";
  if (lead.contact_source.trim()) return lead.contact_source.trim();
  return "outreach";
}

function formatEt(value: string | null): string {
  if (!value) return "";
  const stamp = Date.parse(value);
  if (!Number.isFinite(stamp)) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(stamp)) + " ET";
}

export function leadActivityLine(lead: CrmLead): string {
  const channel = channelLabel(lead);
  if (lead.replied_at || lead.stage === "replied") {
    const when = formatEt(lead.replied_at || lead.updated_at);
    return when ? `Replied via ${channel} · ${when}` : `Replied via ${channel}`;
  }
  const sentAt = lead.touch_3_sent_at || lead.touch_2_sent_at || lead.touch_1_sent_at || lead.last_contacted_at;
  if (sentAt) {
    const when = formatEt(sentAt);
    return when ? `Sent via ${channel} · ${when}` : `Sent via ${channel}`;
  }
  if (lead.legacy_stage === "outreach_sent" || lead.stage === "contacted") return "Outreach sent";
  if (lead.stage === "draft_ready" || lead.draft_body.trim()) return "Awaiting Day 1 send";
  const next = lead.next_action.trim();
  return next || "Awaiting Day 1 send";
}

export function isReadyToRoute(lead: CrmLead): boolean {
  return Boolean(lead.owner_email.trim()) && lead.lead_id !== "gr-touch-nails-spa" && !lead.touch_1_sent_at;
}
