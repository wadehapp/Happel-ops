"use client";

import { useMemo, useState } from "react";
import type { InboxMessage } from "@/lib/inbox-sorter";

function formatWhen(value: string | null): string {
  if (!value) return "Time not set";
  const stamp = Date.parse(value);
  if (!Number.isFinite(stamp)) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(stamp));
}

function ReplyCard({ message }: { message: InboxMessage }) {
  return (
    <article className="crm-reply-card">
      <div className="crm-reply-top">
        <strong>{message.business_name || "Unmatched"}</strong>
        <span className="status-pill">{message.category === "bounce" ? "Bounce" : "Customer reply"}</span>
      </div>
      <p>{message.sender || "Sender not set"}</p>
      <p className="muted">{formatWhen(message.received_at)}</p>
      <p>{message.subject || "No subject"}</p>
      <p>{message.summary || "No summary"}</p>
      {message.gmail_link ? (
        <a className="btn-outline" href={message.gmail_link} target="_blank" rel="noopener noreferrer">
          Open in Gmail
        </a>
      ) : null}
    </article>
  );
}

export function CrmRepliesView({ initialMessages }: { initialMessages: InboxMessage[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const matched = useMemo(() => messages.filter((message) => message.lead_id), [messages]);
  const unmatched = useMemo(() => messages.filter((message) => !message.lead_id), [messages]);

  async function refresh() {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/crm/import-replies", { method: "POST" });
      const body = (await response.json().catch(() => ({}))) as { messages?: InboxMessage[]; error?: string | null };
      if (Array.isArray(body.messages)) setMessages(body.messages);
      setStatus(body.error ? body.error : "Replies refreshed");
    } catch {
      setStatus("Could not refresh replies");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page crm-page">
      <div className="crm-replies-head">
        <h1>Customer replies</h1>
        <button type="button" className="btn-primary" onClick={() => void refresh()} disabled={busy}>
          {busy ? "Refreshing" : "Refresh replies"}
        </button>
      </div>
      {status ? <p className="crm-sync-toast" role="status">{status}</p> : null}
      <section className="crm-reply-list" aria-label="Matched replies">
        {matched.length ? matched.map((message) => <ReplyCard key={message.message_id} message={message} />) : <p className="muted">No matched replies yet.</p>}
      </section>
      <section className="crm-reply-list" aria-label="Unmatched replies">
        <h2>Unmatched</h2>
        {unmatched.length ? unmatched.map((message) => <ReplyCard key={message.message_id} message={message} />) : <p className="muted">No unmatched replies.</p>}
      </section>
    </div>
  );
}
