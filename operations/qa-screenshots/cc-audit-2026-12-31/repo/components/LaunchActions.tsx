"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import {
  emailBody,
  emailSubject,
  gmailComposeUrl,
  isEmailLead,
  isSocialDmLead,
  liveDemoUrl,
  mailtoUrl,
  phoneDigits,
  smsUrl,
  socialDmUrl,
} from "@/lib/launch";
import type { Lead, OutreachDraft } from "@/lib/types";

export function LaunchActions({
  lead,
  draft,
  compact = false,
}: {
  lead: Lead;
  draft?: OutreachDraft;
  compact?: boolean;
}) {
  const [dmCopied, setDmCopied] = useState(false);
  const demoUrl = liveDemoUrl(lead);
  const digits = phoneDigits(lead.owner_phone);
  const sendBody = emailBody(lead, draft);
  const subject = emailSubject(lead, draft);
  const emailLead = isEmailLead(lead, draft) && Boolean(lead.owner_email.trim());
  const socialLead = Boolean(draft) && isSocialDmLead(lead, draft);
  const dmUrl = socialLead ? socialDmUrl(lead, draft) : "";

  async function copyAndOpenDm() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.sendBody || draft.body);
      setDmCopied(true);
      window.setTimeout(() => setDmCopied(false), 1600);
    } catch {
      setDmCopied(false);
    }
    if (dmUrl) {
      window.open(dmUrl, "_blank", "noopener,noreferrer");
    }
  }

  const primary = emailLead ? "email" : socialLead ? "dm" : digits ? "call" : demoUrl ? "demo" : "";

  return (
    <div className={`launch-actions${compact ? " compact" : ""}`}>
      {emailLead ? (
        <a
          className={primary === "email" ? "btn-primary" : "btn-outline"}
          href={gmailComposeUrl(lead.owner_email, subject, sendBody)}
          target="_blank"
          rel="noopener noreferrer"
          data-launch="gmail"
        >
          Send in Gmail
        </a>
      ) : null}

      {socialLead && primary === "dm" ? (
        <button type="button" className="btn-primary" onClick={copyAndOpenDm} data-launch="dm" data-dm-url={dmUrl}>
          {dmCopied ? "Copied" : "Copy & Open DM"}
        </button>
      ) : null}

      {digits && primary === "call" ? (
        <a className="btn-primary" href={`tel:${digits}`} data-launch="tel">
          Call
        </a>
      ) : null}

      {demoUrl ? (
        <a
          className={primary === "demo" ? "btn-primary" : "btn-outline"}
          href={demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-launch="demo"
        >
          Open Live Demo
        </a>
      ) : null}

      {emailLead ? (
        <a className="btn-outline" href={mailtoUrl(lead.owner_email, subject, sendBody)} data-launch="mailto">
          Mailto
        </a>
      ) : null}

      {digits && primary !== "call" ? (
        <a className="btn-outline" href={`tel:${digits}`} data-launch="tel">
          Call
        </a>
      ) : null}

      {digits ? (
        <a className="btn-outline" href={smsUrl(digits, sendBody)} data-launch="sms">
          Text
        </a>
      ) : null}

      {socialLead && primary !== "dm" ? (
        <button type="button" className="btn-outline" onClick={copyAndOpenDm} data-launch="dm" data-dm-url={dmUrl}>
          {dmCopied ? "Copied" : "Copy & Open DM"}
        </button>
      ) : null}

      {draft ? <CopyButton text={draft.sendBody || draft.body} /> : null}
    </div>
  );
}
