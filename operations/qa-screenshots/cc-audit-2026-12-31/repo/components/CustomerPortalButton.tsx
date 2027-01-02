"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

export function CustomerPortalButton({ leadId }: { leadId: string }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function createPortal() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/stripe/customer-portal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lead_id: leadId }),
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) throw new Error(body.error || "Could not create the Customer Portal link");
      setUrl(body.url);
      try {
        await navigator.clipboard.writeText(body.url);
      } catch {
        // Clipboard can fail in some browsers; the copy button remains available.
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the Customer Portal link");
    } finally {
      setBusy(false);
    }
  }

  if (url) {
    return <CopyButton text={url} label="Copy Customer Portal Link" copiedLabel="Copied" />;
  }

  return (
    <span className="portal-button-wrap">
      <button type="button" className="btn-ghost" onClick={() => void createPortal()} disabled={busy}>
        {busy ? "Creating portal link" : "Customer Portal Link"}
      </button>
      {error ? <span className="launch-lock-note">{error}</span> : null}
    </span>
  );
}
