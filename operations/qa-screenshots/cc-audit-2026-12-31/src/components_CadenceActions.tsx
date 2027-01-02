"use client";

import { useState } from "react";
import { IconCopy } from "@/components/Icons";
import type { CrmLead } from "@/lib/crm-types";
import { gmailComposeUrl, mailtoUrl, phoneDigits, smsUrl } from "@/lib/launch";

function socialChannel(lead: CrmLead): "ig_dm" | "fb_dm" {
  const blob = `${lead.next_action} ${lead.contact_source} ${lead.notes}`.toLowerCase();
  return blob.includes("instagram") || blob.includes("ig ") || blob.includes("@") ? "ig_dm" : "fb_dm";
}

function socialUrl(lead: CrmLead): string {
  const blob = `${lead.contact_source} ${lead.notes} ${lead.next_action}`;
  const ig = blob.match(/@([A-Za-z0-9._]+)/);
  if (ig && /instagram|\bIG\b/i.test(blob)) return `https://www.instagram.com/${ig[1]}/`;
  const fb = blob.match(/Facebook\s+([A-Za-z0-9._-]+(?:-[A-Za-z0-9._-]+)+)/i) || blob.match(/\b([A-Za-z0-9._]+-\d{6,})\b/);
  if (fb?.[1]) return `https://www.facebook.com/${fb[1]}`;
  const query = encodeURIComponent([lead.business_name, lead.city].filter(Boolean).join(" "));
  if (/instagram|\bIG\b/i.test(blob)) return `https://www.instagram.com/explore/search/keyword/?q=${query}`;
  return `https://www.facebook.com/search/top?q=${query}`;
}

function stamp(value: string | null): string {
  if (!value) return "";
  return `Sent ${value.replace("T", " ").replace(/\.\d+Z$/, "Z")}`;
}

export function CadenceActions({
  lead,
  gmailConnected,
  onLeadUpdate,
}: {
  lead: CrmLead;
  gmailConnected: boolean;
  onLeadUpdate: (lead: CrmLead) => void;
}) {
  const [dmCopied, setDmCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [outcome, setOutcome] = useState(lead.touch_3_outcome ?? "");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const digits = phoneDigits(lead.owner_phone);
  const emailBlocked = lead.lead_id === "gr-touch-nails-spa";
  const ownerEmail = savedEmail || lead.owner_email;
  const canEmail = Boolean(ownerEmail) && !emailBlocked;
  const subject = lead.draft_subject || `Free sample website for ${lead.business_name}`;
  const body = lead.draft_body;
  const dmUrl = socialUrl(lead);
  const step1Done = Boolean(lead.touch_1_sent_at);
  const step2Done = Boolean(lead.touch_2_sent_at);
  const step3Done = Boolean(lead.touch_3_sent_at);
  const activeStep = !step1Done ? 1 : !step2Done ? 2 : 3;

  async function copyMessage() {
    if (!body) return false;
    try {
      await navigator.clipboard.writeText(body);
      setDmCopied(true);
      window.setTimeout(() => setDmCopied(false), 1600);
      return true;
    } catch {
      setDmCopied(false);
      return false;
    }
  }

  async function copyAndOpenDm() {
    if (!body) return;
    await copyMessage();
    window.open(dmUrl, "_blank", "noopener,noreferrer");
  }

  async function markTouch(touchStep: 1 | 3, channel: string) {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch("/api/crm/touch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead_id: lead.lead_id,
          touch_step: touchStep,
          channel,
          outcome: touchStep === 3 ? outcome : undefined,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { lead?: CrmLead; error?: string };
      if (!response.ok) {
        setActionError(data.error ?? `Touch failed (${response.status})`);
        return;
      }
      if (data.lead) onLeadUpdate(data.lead);
    } finally {
      setBusy(false);
    }
  }

  async function sendOutreach() {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch("/api/crm/send-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lead_id: lead.lead_id,
          to: ownerEmail,
          subject,
          body,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { lead?: CrmLead; error?: string };
      if (!response.ok) {
        setActionError(data.error ?? `Send failed (${response.status})`);
        return;
      }
      if (data.lead) onLeadUpdate(data.lead);
      setPreviewOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function saveEmailAndSend() {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch("/api/crm/lead-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lead_id: lead.lead_id, owner_email: emailDraft }),
      });
      const data = (await response.json().catch(() => ({}))) as { lead?: CrmLead; error?: string };
      if (!response.ok || !data.lead) {
        setActionError(data.error ?? `Email save failed (${response.status})`);
        return;
      }
      setSavedEmail(data.lead.owner_email);
      onLeadUpdate(data.lead);
      if (gmailConnected) setPreviewOpen(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cadence-actions">
      <div className="cadence-grid">
        <section className={`cadence-col${step1Done ? " is-complete" : activeStep === 1 ? " is-active" : ""}`}>
          <span className="meta-label">Facebook / Instagram</span>
          {body ? (
            <div className="cadence-primary-row">
              <button type="button" className="btn-primary" onClick={() => void copyAndOpenDm()} data-launch="dm" data-dm-url={dmUrl}>
                {dmCopied ? "Copied" : "Copy message & open chat"}
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Copy message"
                aria-label="Copy message"
                onClick={() => void copyMessage()}
              >
                <IconCopy />
              </button>
            </div>
          ) : (
            <p className="muted">No social message draft</p>
          )}
          <button type="button" className="btn-outline" disabled={busy} onClick={() => void markTouch(1, socialChannel(lead))}>
            Mark message as sent
          </button>
          {lead.touch_1_sent_at ? <span className="num sent-stamp">{stamp(lead.touch_1_sent_at)}</span> : null}
        </section>

        <section className={`cadence-col${step2Done ? " is-complete" : activeStep === 2 ? " is-active" : ""}`}>
          <span className="meta-label">Email</span>
          {emailBlocked ? <span className="chip warning-badge">Channel switch, no Email #3</span> : null}
          {canEmail ? <p>{ownerEmail}</p> : null}
          {canEmail && gmailConnected ? (
            <button type="button" className="btn-primary" onClick={() => setPreviewOpen(true)} data-launch="send-outreach">
              Send outreach
            </button>
          ) : null}
          {canEmail && !gmailConnected ? (
            <>
              <a
                className="btn-outline"
                href={gmailComposeUrl(ownerEmail, subject, body)}
                target="_blank"
                rel="noopener noreferrer"
                data-launch="gmail"
              >
                Send in Gmail
              </a>
              <a className="btn-outline" href={mailtoUrl(ownerEmail, subject, body)} data-launch="mailto">
                Mailto
              </a>
            </>
          ) : null}
          {!canEmail && !emailBlocked ? (
            <div className="email-capture">
              <input
                className="email-input"
                type="email"
                value={emailDraft}
                onChange={(event) => setEmailDraft(event.target.value)}
                placeholder="owner@business.com"
                aria-label={`Add email for ${lead.business_name}`}
              />
              <button
                type="button"
                className="btn-outline"
                disabled={busy || !emailDraft.trim()}
                onClick={() => void saveEmailAndSend()}
              >
                {gmailConnected ? "Save and send outreach" : "Save email"}
              </button>
            </div>
          ) : null}
          {lead.touch_2_sent_at ? <span className="num sent-stamp">{stamp(lead.touch_2_sent_at)}</span> : null}
        </section>

        <section className={`cadence-col${step3Done ? " is-complete" : activeStep === 3 ? " is-active" : ""}`}>
          <span className="meta-label">Text / Call</span>
          {digits ? (
            <>
              <a className="btn-outline" href={smsUrl(digits, body)} data-launch="sms">
                Text
              </a>
              <a className="btn-outline" href={`tel:${digits}`} data-launch="tel">
                Call
              </a>
            </>
          ) : (
            <p className="muted">No verified phone</p>
          )}
          <input
            className="outcome-input"
            value={outcome}
            onChange={(event) => setOutcome(event.target.value)}
            placeholder="Outcome note"
            aria-label={`Step 3 outcome for ${lead.business_name}`}
          />
          <button
            type="button"
            className="btn-outline"
            disabled={busy || !digits}
            onClick={() => void markTouch(3, "phone")}
          >
            Mark text or call as sent
          </button>
          {lead.touch_3_sent_at ? <span className="num sent-stamp">{stamp(lead.touch_3_sent_at)}</span> : null}
        </section>
      </div>
      {actionError && !previewOpen ? <p>{actionError}</p> : null}

      {previewOpen ? (
        <div className="preview-modal" role="dialog" aria-modal="true">
          <div className="card preview-card">
            <h3 className="display">Confirm outreach</h3>
            <p>
              <span className="meta-label">To</span>
              {ownerEmail}
            </p>
            <p>
              <span className="meta-label">Subject</span>
              {subject}
            </p>
            <pre>{body.replaceAll("\u2014", ", ").replaceAll("\u2013", " to ")}</pre>
            {actionError ? <p>{actionError}</p> : null}
            <div className="launch-actions">
              <button type="button" className="btn-primary" disabled={busy} onClick={() => void sendOutreach()}>
                Send outreach
              </button>
              <button type="button" className="btn-outline" onClick={() => setPreviewOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
