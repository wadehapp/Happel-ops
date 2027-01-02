"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LiveDataSyncRow } from "@/components/LiveRefresh";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AccountMenu({
  name,
  email,
  initials,
}: {
  name: string;
  email: string;
  initials: string;
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="account-chip"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="account-initials" aria-hidden="true">
          {initials}
        </span>
        <span className="account-name">{initials}</span>
      </button>
      {open ? (
        <div className="settings-modal" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="card settings-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            ref={panelRef}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="settings-head">
              <div>
                <p className="page-kicker">Account</p>
                <h2 className="display" id={titleId}>
                  Settings
                </h2>
              </div>
              <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <p className="settings-identity">
              <strong>{name}</strong>
              {email ? <span className="muted">{email}</span> : null}
            </p>
            <LiveDataSyncRow />
            <div className="settings-row">
              <span className="meta-label">Appearance</span>
              <ThemeToggle />
            </div>
            <form method="POST" action="/api/auth/logout">
              <button type="submit" className="btn-outline">
                Sign out
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
