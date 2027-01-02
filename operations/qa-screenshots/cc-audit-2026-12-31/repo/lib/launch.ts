import { isHttpUrl } from "./money";
import type { Lead, OutreachDraft } from "./types";

export const WARNING_BADGES: Record<string, string> = {
  "gr-touch-nails-spa": "Channel switch, no Email #3",
  "gr-southwest-auto-service": "Mobile upgrade, not no-site",
  "dfw-rayos-taqueria": "Dallas / SMU gate",
};

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function isWadeDraftReady(lead: Lead): boolean {
  return lead.next_action_owner === "wade" && lead.stage === "draft_ready";
}

export function sortCrmLeads(leads: Lead[]): Lead[] {
  return [...leads].sort((left, right) => {
    const leftPriority = isWadeDraftReady(left) ? 0 : 1;
    const rightPriority = isWadeDraftReady(right) ? 0 : 1;
    return leftPriority - rightPriority;
  });
}

function channelBlob(lead: Lead, draft?: OutreachDraft): string {
  return [lead.next_action, lead.contact_source, lead.notes, draft?.heading, ...(draft?.meta ?? [])]
    .filter(Boolean)
    .join(" ");
}

export function isChannelSwitchEmailBlocked(lead: Lead): boolean {
  const blob = `${lead.next_action} ${lead.notes} ${lead.brand_offer_angle}`.toLowerCase();
  return lead.lead_id === "gr-touch-nails-spa" || blob.includes("do not send email") || blob.includes("channel switch");
}

export function isEmailLead(lead: Lead, draft?: OutreachDraft): boolean {
  if (isChannelSwitchEmailBlocked(lead)) return false;
  return Boolean(lead.owner_email.trim()) || Boolean(draft?.isEmailDraft);
}

export function isSocialDmLead(lead: Lead, draft?: OutreachDraft): boolean {
  const blob = channelBlob(lead, draft).toLowerCase();
  return (
    blob.includes("facebook") ||
    blob.includes("fb dm") ||
    blob.includes("instagram") ||
    blob.includes("ig dm") ||
    /\big\b/.test(blob) ||
    blob.includes(" fb ")
  );
}

export function emailSubject(lead: Lead, draft?: OutreachDraft): string {
  if (draft?.subject) return draft.subject;
  return `Free sample website for ${lead.business_name}`;
}

export function emailBody(lead: Lead, draft?: OutreachDraft): string {
  if (draft?.sendBody) return draft.sendBody;
  if (draft?.body) return draft.body;
  return "";
}

export function gmailComposeUrl(to: string, subject: string, body: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function mailtoUrl(to: string, subject: string, body: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function smsUrl(digits: string, draftBody: string): string {
  return `sms:${digits}?&body=${encodeURIComponent(draftBody)}`;
}

function instagramHandle(blob: string): string {
  const match = blob.match(/@([A-Za-z0-9._]+)/);
  return match?.[1] ?? "";
}

function facebookSlug(blob: string): string {
  const labeled = blob.match(/Facebook\s+([A-Za-z0-9._-]+(?:-[A-Za-z0-9._-]+)+)/i);
  if (labeled?.[1]) return labeled[1];
  const numeric = blob.match(/\b([A-Za-z0-9._]+-\d{6,})\b/);
  return numeric?.[1] ?? "";
}

export function socialDmUrl(lead: Lead, draft?: OutreachDraft): string {
  const blob = channelBlob(lead, draft);
  const prefersInstagram = /instagram|\bIG\b|IG DM/i.test(blob) && !/facebook dm|fb dm/i.test(lead.next_action);
  const handle = instagramHandle(blob);
  if (prefersInstagram && handle) {
    return `https://www.instagram.com/${handle}/`;
  }

  const slug = facebookSlug(blob);
  if (slug) {
    return `https://www.facebook.com/${slug}`;
  }

  const query = encodeURIComponent([lead.business_name, lead.city].filter(Boolean).join(" "));
  if (prefersInstagram) {
    return `https://www.instagram.com/explore/search/keyword/?q=${query}`;
  }
  return `https://www.facebook.com/search/top?q=${query}`;
}

export function liveDemoUrl(lead: Lead): string {
  return isHttpUrl(lead.demo_url) ? lead.demo_url : "";
}
