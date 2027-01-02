"use client";

import { useState } from "react";
import { IconRefresh } from "@/components/Icons";
import type { CrmLead } from "@/lib/crm-types";
import { isReadyToRoute } from "@/lib/lead-pipeline";

export function SyncRepliesButton({
  onSynced,
}: {
  gmailConnected?: boolean;
  onSynced?: (leads: CrmLead[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [tone, setTone] = useState<"ok" | "warn">("ok");

  async function syncInbox() {
    setBusy(true);
    setResult("");
    try {
      const statusResponse = await fetch("/api/auth/google/status", { cache: "no-store" });
      const statusData = (await statusResponse.json().catch(() => ({}))) as { connected?: boolean };
      const connected = statusResponse.ok && Boolean(statusData.connected);

      const crmResponse = await fetch("/api/dashboard/crm", { cache: "no-store" });
      const crmData = (await crmResponse.json().catch(() => ({}))) as { leads?: CrmLead[]; error?: string };
      const leads = Array.isArray(crmData.leads) ? crmData.leads : [];
      if (crmResponse.ok) onSynced?.(leads);

      const routed = leads.filter(isReadyToRoute).length;
      const routedLabel = routed === 1 ? "1 email ready to send" : `${routed} emails ready to send`;

      if (!connected) {
        setTone("warn");
        setResult(`Gmail is not connected. Routed inbox: ${routedLabel}.`);
        return;
      }

      const replyResponse = await fetch("/api/crm/sync-replies", { method: "POST" });
      const replyData = (await replyResponse.json().catch(() => ({}))) as {
        checked?: number;
        new_replies?: number;
        error?: string;
      };

      if (!replyResponse.ok) {
        setTone("warn");
        setResult(`${replyData.error ?? "Could not check replies"}. Routed inbox: ${routedLabel}.`);
        return;
      }

      const replies = replyData.new_replies ?? 0;
      const checked = replyData.checked ?? 0;
      const replyLabel = replies === 1 ? "1 new reply" : `${replies} new replies`;
      setTone("ok");
      setResult(`Checked ${checked} threads. ${replyLabel}. Routed inbox: ${routedLabel}.`);
    } catch {
      setTone("warn");
      setResult("Could not sync replies and inbox.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sync-replies">
      <button
        type="button"
        className="btn-primary crm-check-replies"
        onClick={() => void syncInbox()}
        disabled={busy}
      >
        <IconRefresh className={busy ? "is-spinning" : undefined} />
        {busy ? "Syncing replies and inbox" : "Sync Replies & Inbox"}
      </button>
      {result ? (
        <p className={`crm-sync-toast${tone === "warn" ? " is-warn" : ""}`} role="status">
          {result}
        </p>
      ) : null}
    </div>
  );
}
