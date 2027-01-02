"use client";

import { useEffect, useMemo, useState } from "react";
import { AgreementModal } from "@/components/AgreementModal";
import { CadenceActions } from "@/components/CadenceActions";
import { CloseLeadModal } from "@/components/CloseLeadModal";
import { CopyButton } from "@/components/CopyButton";
import { CustomerPortalButton } from "@/components/CustomerPortalButton";
import { LaunchSignoffModal } from "@/components/LaunchSignoffModal";
import { IconChevron, IconSearch } from "@/components/Icons";
import { useLiveRefresh } from "@/components/LiveRefresh";
import { RollingCents, RollingNumber } from "@/components/RollingOdometer";
import { SyncRepliesButton } from "@/components/SyncRepliesButton";
import { agreementHasSignature, agreementStatusLabel } from "@/lib/agreement";
import { BUILD_CHECKLIST, parseBuildChecklist, type BuildChecklistId } from "@/lib/build-checklist";
import type { SignedAgreement } from "@/lib/agreement-store";
import { CRM_STAGES, crmStageLabel, demoIsBuilt, isCrmStage } from "@/lib/crm-stages";
import type { CrmLead } from "@/lib/crm-types";
import { depositGateTone, depositStatusPillLabel, normalizeDepositStatus } from "@/lib/deposit-status";
import type { InboxMessage } from "@/lib/inbox-sorter";
import { leadActivityLine } from "@/lib/lead-pipeline";
import { WARNING_BADGES } from "@/lib/launch";
import { compactUsd, isHttpUrl, telHref } from "@/lib/money";
import { plainCopy, priorityLabel } from "@/lib/plain-copy";
import { VENTURE_FILTER_KEYS, ventureDisplayName, ventureFilterValue } from "@/lib/venture";

function sortCrmLeads(leads: CrmLead[]): CrmLead[] {
  return [...leads].sort((left, right) => {
    const leftPriority = left.next_action_owner === "wade" && left.stage === "draft_ready" ? 0 : 1;
    const rightPriority = right.next_action_owner === "wade" && right.stage === "draft_ready" ? 0 : 1;
    return leftPriority - rightPriority;
  });
}

function isHighPriority(lead: CrmLead): boolean {
  const value = lead.priority_tier.trim().toUpperCase();
  return value === "P1" || value === "HIGH";
}

function formatCallTime(value: string): string {
  const stamp = Date.parse(value);
  if (!Number.isFinite(stamp)) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(stamp));
}

function toDatetimeLocal(value: string): string {
  const stamp = Date.parse(value);
  if (!Number.isFinite(stamp)) return value.slice(0, 16);
  const date = new Date(stamp);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isReadyToEmail(lead: CrmLead): boolean {
  return Boolean(lead.owner_email.trim()) && lead.lead_id !== "gr-touch-nails-spa";
}

function workflowDot(lead: CrmLead): string {
  if (lead.stage === "replied") return "success";
  if (WARNING_BADGES[lead.lead_id]) return "danger";
  if (lead.stage === "draft_ready") return "accent";
  if (isHighPriority(lead)) return "warning";
  return "muted";
}

function FullBuildChecklist({
  lead,
  agreementStatus,
  previewValue,
  notesValue,
  onPreviewChange,
  onNotesChange,
  onSave,
  onToggle,
  onCloseDeal,
}: {
  lead: CrmLead;
  agreementStatus?: string;
  previewValue: string;
  notesValue: string;
  onPreviewChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onSave: () => void;
  onToggle: (id: BuildChecklistId, checked: boolean) => void;
  onCloseDeal: () => void;
}) {
  const checklist = parseBuildChecklist(lead.build_checklist);
  const agreementSigned = agreementStatus === "client_signed" || agreementStatus === "fully_executed";
  const depositPaid = normalizeDepositStatus(lead.deposit_status) === "cleared" || lead.stage2_unlocked === true;
  const site = (lead.current_website ?? "").trim();

  return (
    <div className="crm-build-checklist">
      <ol>
        {BUILD_CHECKLIST.map((item) => {
          const checked =
            item.id === "agreement_signed"
              ? agreementSigned
              : item.id === "deposit_paid"
                ? depositPaid
                : checklist[item.id] === true;
          return (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={item.auto}
                  onChange={(event) => onToggle(item.id, event.target.checked)}
                />
                <span>{item.label}</span>
              </label>
            </li>
          );
        })}
      </ol>
      <p>
        Current site:{" "}
        {site && isHttpUrl(site) ? (
          <a href={site} target="_blank" rel="noopener noreferrer">
            {site}
          </a>
        ) : site ? (
          site
        ) : (
          "No current site on file"
        )}
      </p>
      <label className="crm-call-field crm-build-field">
        Preview link
        <input value={previewValue} onChange={(event) => onPreviewChange(event.target.value)} />
      </label>
      <label className="crm-call-field crm-build-field">
        Notes
        <textarea value={notesValue} maxLength={280} rows={3} onChange={(event) => onNotesChange(event.target.value)} />
      </label>
      <div className="crm-card-actions">
        <button type="button" className="btn-outline" onClick={onSave}>
          Save build details
        </button>
        <button type="button" className="btn-primary" onClick={onCloseDeal}>
          Mark deal closed
        </button>
      </div>
    </div>
  );
}

function primaryActionLabel(lead: CrmLead): string {
  if (lead.stage === "replied") return "Review reply";
  if (lead.draft_body && lead.stage === "draft_ready") return "Review draft";
  if (lead.draft_body) return "Review draft";
  if (lead.stage === "researched") return "Follow up";
  return "Start outreach";
}

export function CrmBoard({
  leads: initialLeads,
  agreements = {},
  initialVenture = "all",
  initialStage = "researching",
}: {
  leads: CrmLead[];
  agreements?: Record<string, SignedAgreement>;
  initialVenture?: string;
  initialStage?: string;
}) {
  const [leads, setLeads] = useState(initialLeads);
  const [signed, setSigned] = useState(agreements);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState(isCrmStage(initialStage) ? initialStage : "researching");
  const [callDrafts, setCallDrafts] = useState<Record<string, string>>({});
  const [batch, setBatch] = useState("all");
  const [venture, setVenture] = useState(initialVenture || "all");
  const [openDraft, setOpenDraft] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [gmailConnected, setGmailConnected] = useState(false);
  const [compactFilters, setCompactFilters] = useState(false);
  const [closeLeadId, setCloseLeadId] = useState<string | null>(null);
  const [launchLeadId, setLaunchLeadId] = useState<string | null>(null);
  const [agreementLeadId, setAgreementLeadId] = useState<string | null>(null);
  const [previewDrafts, setPreviewDrafts] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const { crm } = useLiveRefresh();

  useEffect(() => {
    if (!crm) return;
    setLeads(crm.leads);
    setSigned(crm.agreements);
  }, [crm]);

  useEffect(() => {
    setStage(isCrmStage(initialStage) ? initialStage : "researching");
  }, [initialStage]);

  useEffect(() => {
    void fetch("/api/crm/import-replies", { method: "POST" })
      .then(async (response) => {
        const body = (await response.json().catch(() => ({}))) as { leads?: CrmLead[]; messages?: InboxMessage[] };
        if (Array.isArray(body.leads)) setLeads(body.leads);
        if (Array.isArray(body.messages)) setMessages(body.messages);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const sync = () => setCompactFilters(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    void fetch("/api/auth/google/status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          setGmailConnected(false);
          return;
        }
        const data = (await response.json()) as { connected?: boolean };
        setGmailConnected(Boolean(data.connected));
      })
      .catch(() => setGmailConnected(false));
  }, []);

  const stages = CRM_STAGES;
  const closeLead = closeLeadId ? leads.find((lead) => lead.lead_id === closeLeadId) : undefined;
  const launchLead = launchLeadId ? leads.find((lead) => lead.lead_id === launchLeadId) : undefined;
  const agreementLead = agreementLeadId ? leads.find((lead) => lead.lead_id === agreementLeadId) : undefined;
  const ventures = useMemo(
    () =>
      Array.from(
        new Set([...VENTURE_FILTER_KEYS, ...leads.map((lead) => ventureFilterValue(lead.venture))]),
      ).sort(),
    [leads],
  );
  const filtersActive = Boolean(query.trim()) || stage !== "researching" || batch !== "all" || venture !== "all";

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = leads.filter((lead) => {
      if (lead.stage !== stage) return false;
      if (batch === "A" && lead.batch !== "A") return false;
      if (batch === "B" && lead.batch !== "B") return false;
      if (batch === "unbatched" && lead.batch !== "unbatched") return false;
      if (venture !== "all" && ventureFilterValue(lead.venture) !== venture) return false;
      if (!needle) return true;
      const haystack = [
        lead.business_name,
        lead.owner_name,
        lead.owner_email,
        lead.owner_phone,
        lead.city,
        lead.next_action,
        lead.notes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
    return sortCrmLeads(matches);
  }, [batch, leads, query, stage, venture]);

  const pipeline = useMemo(() => {
    const setup = leads.reduce((sum, lead) => sum + lead.est_setup_fee_cents, 0);
    const mrr = leads.reduce((sum, lead) => sum + lead.est_mrr_cents, 0);
    return {
      total: leads.length,
      high: leads.filter(isHighPriority).length,
      draft: leads.filter((lead) => lead.stage === "researching" && Boolean(lead.draft_body.trim())).length,
      email: leads.filter(isReadyToEmail).length,
      setup,
      mrr,
    };
  }, [leads]);

  function updateLead(next: CrmLead) {
    setLeads((current) => current.map((lead) => (lead.lead_id === next.lead_id ? { ...lead, ...next } : lead)));
  }

  function toggleExpanded(leadId: string) {
    setExpanded((current) => ({ ...current, [leadId]: !current[leadId] }));
  }

  function openPrimary(lead: CrmLead) {
    setExpanded((current) => ({ ...current, [lead.lead_id]: true }));
    if (lead.draft_body) setOpenDraft(lead.lead_id);
  }

  function leadMessages(leadId: string): InboxMessage[] {
    return messages.filter((message) => message.lead_id === leadId && message.category === "customer_reply");
  }

  async function markReplyRead(messageId: string) {
    const response = await fetch("/api/crm/replies", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message_id: messageId }),
    });
    const body = (await response.json().catch(() => ({}))) as { messages?: InboxMessage[] };
    if (Array.isArray(body.messages)) setMessages(body.messages);
  }

  async function moveStage(lead: CrmLead, stage: string) {
    const response = await fetch("/api/crm/stage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lead_id: lead.lead_id, stage }),
    });
    const body = (await response.json().catch(() => ({}))) as { lead?: CrmLead };
    if (body.lead) updateLead(body.lead);
  }

  async function saveBuild(lead: CrmLead, patch: Record<string, unknown>) {
    const response = await fetch("/api/crm/build", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lead_id: lead.lead_id, ...patch }),
    });
    const body = (await response.json().catch(() => ({}))) as { lead?: CrmLead };
    if (body.lead) updateLead(body.lead);
  }

  async function saveCallTime(lead: CrmLead, book: boolean) {
    const value = callDrafts[lead.lead_id] || lead.call_time || "";
    if (!value) return;
    const response = await fetch("/api/crm/call-time", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lead_id: lead.lead_id, call_time: new Date(value).toISOString(), book }),
    });
    const body = (await response.json().catch(() => ({}))) as { lead?: CrmLead };
    if (body.lead) updateLead(body.lead);
  }

  return (
    <>
      <div className="crm-top-wash" aria-hidden="true" />
      <div className="page crm-page">
      <p className="crm-count-note">Counts include all pipeline leads, the same set as Pipeline Leads.</p>
      <div className="pipeline-strip glass" aria-label="Pipeline summary for all pipeline leads">
        <div className="pipeline-cell">
          <span className="pipeline-label">Total leads</span>
          <span className="pipeline-value num">
            <RollingNumber value={pipeline.total} />
          </span>
        </div>
        <div className="pipeline-cell">
          <span className="pipeline-label">
            <span className="status-dot warning" /> High priority
          </span>
          <span className="pipeline-value num">
            <RollingNumber value={pipeline.high} />
          </span>
        </div>
        <div className="pipeline-cell">
          <span className="pipeline-label">
            <span className="status-dot accent" /> Drafts ready
          </span>
          <span className="pipeline-value num">
            <RollingNumber value={pipeline.draft} />
          </span>
        </div>
        <div className="pipeline-cell">
          <span className="pipeline-label">
            <span className="status-dot success" /> Ready to email
          </span>
          <span className="pipeline-value num">
            <RollingNumber value={pipeline.email} />
          </span>
        </div>
        <div className="pipeline-cell pipeline-cell-value">
          <span className="pipeline-label">Pipeline value</span>
          <span className="pipeline-value-row">
            <span className="pipeline-value num">
              <RollingCents cents={pipeline.setup} />
            </span>
            <span className="pipeline-sub num">
              + <RollingCents cents={pipeline.mrr} />
              /mo
            </span>
          </span>
        </div>
      </div>

      <div className="filters">
        <label className="search-field">
          <IconSearch />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search business, owner, phone, city"
            aria-label="Search leads"
          />
        </label>
        <select
          value={stage}
          onChange={(event) => {
            if (isCrmStage(event.target.value)) setStage(event.target.value);
          }}
          aria-label="Filter by stage"
        >
          {stages.map((value) => (
            <option key={value.id} value={value.id}>
              {value.label}
            </option>
          ))}
        </select>
        <a className="btn-outline" href="/crm/replies">
          Customer replies
        </a>
        <select value={batch} onChange={(event) => setBatch(event.target.value)} aria-label="Filter by batch">
          <option value="all">{compactFilters ? "Batch" : "All batches"}</option>
          <option value="A">Batch A #1 to #5</option>
          <option value="B">Batch B #6 to #8</option>
          <option value="unbatched">Unbatched</option>
        </select>
        <select className="venture-filter" value={venture} onChange={(event) => setVenture(event.target.value)} aria-label="Filter by venture">
          <option value="all">{compactFilters ? "Venture" : "All ventures"}</option>
          {ventures.map((value) => (
            <option key={value} value={value}>
              {ventureDisplayName(value)}
            </option>
          ))}
        </select>
        {filtersActive ? (
          <button
            type="button"
            className="btn-ghost clear-filters"
            onClick={() => {
              setQuery("");
              setStage("researching");
              setBatch("all");
              setVenture("all");
            }}
          >
            Reset
          </button>
        ) : (
          <span />
        )}
        <SyncRepliesButton
          gmailConnected={gmailConnected}
          onSynced={(nextLeads) => {
            if (nextLeads.length) setLeads(nextLeads);
          }}
        />
      </div>

      <div className="crm-lead-list">
        {filtered.map((lead) => {
          const phoneHref = telHref(lead.owner_phone);
          const warning = WARNING_BADGES[lead.lead_id];
          const isOpen = Boolean(expanded[lead.lead_id]);
          const demoUrl = isHttpUrl(lead.demo_url) ? lead.demo_url : "";
          const depositStatus = normalizeDepositStatus(lead.deposit_status);
          const paymentUrl = lead.deposit_checkout_url || "";
          const replies = leadMessages(lead.lead_id);
          const unread = replies.some((message) => !message.read_at);
          const callValue = callDrafts[lead.lead_id] ?? (lead.call_time ? toDatetimeLocal(lead.call_time) : "");
          return (
            <article
              className={`crm-lead-row crm-stage-${lead.stage}${isOpen ? " is-expanded" : ""}`}
              key={lead.lead_id}
              data-lead-id={lead.lead_id}
              data-stage={lead.stage}
              data-expanded={isOpen ? "true" : "false"}
            >
              {lead.stage === "contacted" ? (
                <div className="crm-stage-card">
                  <div className="lead-title-row">
                    <h3>{lead.business_name}</h3>
                    {replies.length ? (
                      <span className={`status-pill ${unread ? "status-pill-accent" : "status-pill-success"}`}>
                        {unread ? "New reply" : "Reply received"}
                      </span>
                    ) : (
                      <span className="status-pill">Waiting on a reply</span>
                    )}
                  </div>
                  {replies.length ? (
                    <>
                      {replies.map((message) => (
                        <div className="crm-reply-inline" key={message.message_id}>
                          <p>{message.subject || "No subject"}</p>
                          <p className="muted">{message.summary || "No summary"}</p>
                          <div className="crm-card-actions">
                            <button type="button" className="btn-outline" onClick={() => void markReplyRead(message.message_id)}>
                              Open reply
                            </button>
                            {message.gmail_link ? (
                              <a className="btn-outline" href={message.gmail_link} target="_blank" rel="noopener noreferrer">
                                Open in Gmail
                              </a>
                            ) : null}
                          </div>
                        </div>
                      ))}
                      <label className="crm-call-field">
                        Call time
                        <input
                          type="datetime-local"
                          value={callValue}
                          onChange={(event) => setCallDrafts((current) => ({ ...current, [lead.lead_id]: event.target.value }))}
                        />
                      </label>
                      <div className="crm-card-actions">
                        <button type="button" className="btn-outline" onClick={() => void saveCallTime(lead, false)}>
                          Save call time
                        </button>
                        <button type="button" className="btn-primary" onClick={() => void saveCallTime(lead, true)}>
                          Mark call booked
                        </button>
                        {lead.call_time ? (
                          <a
                            className="btn-primary"
                            href={`/api/crm/call-time?lead_id=${encodeURIComponent(lead.lead_id)}`}
                            download={`${lead.lead_id}-call.ics`}
                          >
                            Add call time to calendar
                          </a>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                </div>
              ) : lead.stage === "deal_in_progress" ? (
                <div className="crm-stage-card">
                  <div className="lead-title-row">
                    <h3>{lead.business_name}</h3>
                    <span className="status-pill">Deal in progress</span>
                  </div>
                  <p>{lead.call_time ? `Call time ${formatCallTime(lead.call_time)}` : "Call time not set"}</p>
                  {lead.follow_up_draft ? <p>{lead.follow_up_draft}</p> : null}
                  <label className="crm-call-field">
                    Call time
                    <input
                      type="datetime-local"
                      value={callValue}
                      onChange={(event) => setCallDrafts((current) => ({ ...current, [lead.lead_id]: event.target.value }))}
                    />
                  </label>
                  <div className="crm-card-actions">
                    <button type="button" className="btn-outline" onClick={() => void saveCallTime(lead, false)}>
                      Save call time
                    </button>
                    {lead.call_time ? (
                      <a
                        className="btn-primary"
                        href={`/api/crm/call-time?lead_id=${encodeURIComponent(lead.lead_id)}`}
                        download={`${lead.lead_id}-call.ics`}
                      >
                        Add call time to calendar
                      </a>
                    ) : null}
                    <button type="button" className="btn-primary" onClick={() => void moveStage(lead, "full_website_build")}>
                      Start full build
                    </button>
                  </div>
                </div>
              ) : lead.stage === "full_website_build" || lead.stage === "deal_closed" ? (
                <div className="crm-stage-card">
                  <div className="lead-title-row">
                    <h3>{lead.business_name}</h3>
                    <span className="status-pill">{crmStageLabel(lead.stage)}</span>
                  </div>
                  {lead.stage === "full_website_build" ? (
                    <FullBuildChecklist
                      lead={lead}
                      agreementStatus={signed[lead.lead_id]?.status}
                      previewValue={previewDrafts[lead.lead_id] ?? lead.preview_url ?? ""}
                      notesValue={noteDrafts[lead.lead_id] ?? lead.build_notes ?? ""}
                      onPreviewChange={(value) => setPreviewDrafts((current) => ({ ...current, [lead.lead_id]: value }))}
                      onNotesChange={(value) => setNoteDrafts((current) => ({ ...current, [lead.lead_id]: value }))}
                      onSave={() =>
                        void saveBuild(lead, {
                          preview_url: previewDrafts[lead.lead_id] ?? lead.preview_url ?? "",
                          build_notes: noteDrafts[lead.lead_id] ?? lead.build_notes ?? "",
                          build_checklist: parseBuildChecklist(lead.build_checklist),
                        })
                      }
                      onToggle={(id, checked) => {
                        const next = { ...parseBuildChecklist(lead.build_checklist), [id]: checked };
                        if (!checked) delete next[id];
                        void saveBuild(lead, { build_checklist: next });
                      }}
                      onCloseDeal={() => void saveBuild(lead, { mark_closed: true })}
                    />
                  ) : (
                    <p>
                      {lead.owner_name || "Owner not verified"}
                      {lead.owner_email ? ` · ${lead.owner_email}` : ""}
                      {lead.owner_phone ? ` · ${lead.owner_phone}` : ""}
                    </p>
                  )}
                  <div className="crm-build-actions">
                    <span className={`status-pill status-pill-${depositGateTone(depositStatus)} deposit-gate-pill`}>
                      {depositStatusPillLabel(depositStatus)}
                    </span>
                    <div className="crm-build-buttons">
                      <button type="button" className="btn-outline lead-agreement-btn" onClick={() => setAgreementLeadId(lead.lead_id)}>
                        Agreement
                        {agreementHasSignature(signed[lead.lead_id]?.status) ? (
                          <span className="status-pill status-pill-accent agreement-status-badge">
                            {agreementStatusLabel(signed[lead.lead_id]?.status)}
                          </span>
                        ) : null}
                      </button>
                      <button type="button" className="btn-primary" onClick={() => setCloseLeadId(lead.lead_id)}>
                        Close & Bill Deposit
                      </button>
                      <button
                        type="button"
                        className={lead.stage2_unlocked ? "btn-primary" : "btn-ghost is-locked"}
                        onClick={() => setLaunchLeadId(lead.lead_id)}
                        title={lead.stage2_unlocked ? "Launch Sign-Off Billing" : "Stage 2 Locked"}
                      >
                        Launch Sign-Off Billing
                      </button>
                      {paymentUrl ? <CopyButton text={paymentUrl} label="Copy payment URL" copiedLabel="Copied" /> : null}
                      {lead.stripe_customer_id ? <CustomerPortalButton leadId={lead.lead_id} /> : null}
                      {agreementHasSignature(signed[lead.lead_id]?.status) ? (
                        <a className="btn-ghost" href={`/api/agreements/${signed[lead.lead_id].id}/pdf`}>
                          Download PDF
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="crm-stage-card">
                    <div className="crm-research-head">
                      <div>
                        <div className="lead-title-row">
                          <span className={`status-dot ${workflowDot(lead)}`} />
                          <h3>{lead.business_name}</h3>
                        </div>
                        <p className="crm-lead-facts">
                          {[lead.city, lead.state].filter(Boolean).join(", ") || "Location not set"}
                          {lead.owner_name ? ` · ${lead.owner_name}` : ""}
                          {lead.owner_phone ? ` · ${lead.owner_phone}` : ""}
                        </p>
                        {lead.missing_demo_flag ? <p className="crm-missing-demo">Missing demo. Outreach was sent.</p> : null}
                      </div>
                      <div className="lead-deal">
                        <span className="num">{compactUsd(lead.est_setup_fee_cents)}</span>
                        <span className="lead-deal-mrr num">+ {compactUsd(lead.est_mrr_cents)}/mo</span>
                      </div>
                    </div>
                    <p className="lead-next lead-description">
                      {plainCopy(leadActivityLine(lead))}
                      {warning ? ` · ${plainCopy(warning)}` : ""}
                    </p>
                    <div className="crm-card-actions">
                      {demoUrl ? (
                        <>
                          <a className="btn-outline" href={demoUrl} target="_blank" rel="noopener noreferrer">
                            View demo
                          </a>
                          <a className="btn-outline" href={demoUrl} target="_blank" rel="noopener noreferrer">
                            Open Live Demo
                          </a>
                          <CopyButton text={demoUrl} label="Copy demo URL" copiedLabel="Copied" />
                        </>
                      ) : null}
                      <button type="button" className="btn-primary" onClick={() => openPrimary(lead)}>
                        {lead.draft_body ? "Review draft" : "Start outreach"}
                      </button>
                      <button
                        type="button"
                        className={`icon-btn lead-chevron${isOpen ? " is-open" : ""}`}
                        aria-expanded={isOpen}
                        aria-label={isOpen ? "Collapse lead" : "Expand lead"}
                        onClick={() => toggleExpanded(lead.lead_id)}
                      >
                        <IconChevron />
                      </button>
                    </div>
                  </div>
                  {isOpen ? (
                    <div className="lead-expand">
                      <div className="lead-meta-grid">
                        <p>
                          <span className="meta-label">Contact</span>
                          <span>{lead.owner_name || "Owner not verified"}</span>
                        </p>
                        <p>
                          <span className="meta-label">Phone</span>
                          <span>{phoneHref ? <a href={phoneHref}>{lead.owner_phone}</a> : "Phone not verified"}</span>
                        </p>
                        <p>
                          <span className="meta-label">Email</span>
                          <span>
                            {lead.owner_email ? <a href={`mailto:${lead.owner_email}`}>{lead.owner_email}</a> : "Email not verified"}
                          </span>
                        </p>
                        <p>
                          <span className="meta-label">Location</span>
                          <span>{[lead.city, lead.state].filter(Boolean).join(", ") || "Location not set"}</span>
                        </p>
                        <p>
                          <span className="meta-label">Demo</span>
                          <span>{demoIsBuilt(lead) ? "Demo built" : "Demo not built"}</span>
                        </p>
                        <p>
                          <span className="meta-label">Priority</span>
                          <span>{priorityLabel(lead.priority_tier)}</span>
                        </p>
                      </div>
                      <CadenceActions lead={lead} gmailConnected={gmailConnected} onLeadUpdate={updateLead} />
                      {lead.draft_body && openDraft === lead.lead_id ? (
                        <div className="draft-panel">
                          {lead.draft_subject ? (
                            <p>
                              <span className="meta-label">Subject</span>
                              {plainCopy(lead.draft_subject)}
                            </p>
                          ) : null}
                          <pre>{plainCopy(lead.draft_body)}</pre>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </article>
          );
        })}
      </div>
      </div>
      {closeLead ? (
        <CloseLeadModal lead={closeLead} onClose={() => setCloseLeadId(null)} onLeadUpdate={updateLead} />
      ) : null}
      {agreementLead ? (
        <AgreementModal
          lead={agreementLead}
          initial={signed[agreementLead.lead_id]}
          onClose={() => setAgreementLeadId(null)}
          onAgreementUpdate={(agreement) => {
            if (!agreement.lead_id) return;
            setSigned((current) => ({ ...current, [agreement.lead_id as string]: agreement }));
          }}
        />
      ) : null}
      {launchLead ? (
        <LaunchSignoffModal
          lead={launchLead}
          onClose={() => setLaunchLeadId(null)}
          onLeadUpdate={updateLead}
          onBillDeposit={() => {
            setCloseLeadId(launchLead.lead_id);
            setLaunchLeadId(null);
          }}
        />
      ) : null}
    </>
  );
}
