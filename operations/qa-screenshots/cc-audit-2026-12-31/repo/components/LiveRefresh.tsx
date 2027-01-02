"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { IconRefresh } from "@/components/Icons";
import type { SignedAgreement } from "@/lib/agreement-store";
import type { CrmLead } from "@/lib/crm-types";
import type { PortfolioDashboard } from "@/lib/dashboard-types";

type CrmDashboard = {
  leads: CrmLead[];
  agreements: Record<string, SignedAgreement>;
};

type LiveRefreshValue = {
  lastSyncedAt: Date | null;
  paused: boolean;
  refreshing: boolean;
  refreshNow: () => void;
  portfolio: PortfolioDashboard | null;
  crm: CrmDashboard | null;
};

const LiveRefreshContext = createContext<LiveRefreshValue | null>(null);
const POLL_MS = 2_000;

function formatDetroitTime(value: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Detroit",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

export function LiveRefreshProvider({ children }: { children: ReactNode }) {
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [paused, setPaused] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [portfolio, setPortfolio] = useState<PortfolioDashboard | null>(null);
  const [crm, setCrm] = useState<CrmDashboard | null>(null);
  const inFlight = useRef(false);
  const timer = useRef<number | null>(null);

  const refreshNow = useCallback(async (manual = false) => {
    if (inFlight.current) return;
    if (typeof document !== "undefined" && (document.hidden || document.visibilityState !== "visible")) return;
    inFlight.current = true;
    if (manual) setRefreshing(true);
    try {
      const [portfolioResponse, crmResponse] = await Promise.all([
        fetch("/api/dashboard/portfolio", { cache: "no-store", credentials: "same-origin" }),
        fetch("/api/dashboard/crm", { cache: "no-store", credentials: "same-origin" }),
      ]);
      if (portfolioResponse.ok) {
        setPortfolio((await portfolioResponse.json()) as PortfolioDashboard);
      }
      if (crmResponse.ok) {
        setCrm((await crmResponse.json()) as CrmDashboard);
      }
      if (portfolioResponse.ok || crmResponse.ok) {
        setLastSyncedAt(new Date());
      }
    } catch {
      // Keep the current view in place if a background poll fails.
    } finally {
      inFlight.current = false;
      if (manual) {
        window.setTimeout(() => setRefreshing(false), 600);
      }
    }
  }, []);

  useEffect(() => {
    setLastSyncedAt(new Date());
    setPaused(document.hidden || document.visibilityState !== "visible");

    const clearTimer = () => {
      if (timer.current !== null) {
        window.clearInterval(timer.current);
        timer.current = null;
      }
    };

    const startTimer = () => {
      clearTimer();
      timer.current = window.setInterval(() => {
        void refreshNow();
      }, POLL_MS);
    };

    const onVisibility = () => {
      const hidden = document.hidden || document.visibilityState !== "visible";
      setPaused(hidden);
      if (hidden) {
        clearTimer();
        return;
      }
      void refreshNow();
      startTimer();
    };

    if (!document.hidden && document.visibilityState === "visible") {
      void refreshNow();
      startTimer();
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refreshNow]);

  const value = useMemo(
    () => ({ lastSyncedAt, paused, refreshing, refreshNow: () => void refreshNow(true), portfolio, crm }),
    [crm, lastSyncedAt, paused, portfolio, refreshNow, refreshing],
  );

  return <LiveRefreshContext.Provider value={value}>{children}</LiveRefreshContext.Provider>;
}

export function useLiveRefresh(): LiveRefreshValue {
  const value = useContext(LiveRefreshContext);
  if (!value) {
    return {
      lastSyncedAt: null,
      paused: false,
      refreshing: false,
      refreshNow: () => undefined,
      portfolio: null,
      crm: null,
    };
  }
  return value;
}

function stripeChip(syncedAt: string | null | undefined, externalAccounts: number | undefined): { stale: boolean; label: string } {
  if (!syncedAt) return { stale: false, label: "Stripe sync pending" };
  if (!externalAccounts) return { stale: true, label: "Sync stale" };
  const stamp = Date.parse(syncedAt);
  if (!Number.isFinite(stamp) || Date.now() - stamp > 60 * 60 * 1000) return { stale: true, label: "Sync stale" };
  return { stale: false, label: "Stripe synced" };
}

export function LiveDataSyncRow() {
  const { lastSyncedAt, paused, refreshing, refreshNow, portfolio } = useLiveRefresh();
  const stamp = lastSyncedAt ? formatDetroitTime(lastSyncedAt) : "";
  const stripe = portfolio?.finance.stripe_live;
  const freshness = stripeChip(stripe?.synced_at_utc, stripe?.external_accounts_count);
  const tooltip = stamp
    ? `Last successful refresh at ${stamp} ET. Refreshes automatically every 2 seconds.`
    : "Refreshes automatically every 2 seconds.";

  return (
    <div
      className={`settings-row live-data-sync${paused ? " is-paused" : ""}${freshness.stale ? " is-stale" : ""}`}
      data-live-status={paused ? "paused" : "live"}
    >
      <span className="meta-label">Live Data Sync</span>
      <div className="live-data-sync-status">
        <span className="live-dot" aria-hidden="true" />
        <span className="live-status-label">{paused ? "Paused" : "Live"}</span>
        <span className="live-synced num" title={tooltip}>
          {stamp ? `${stamp} ET` : "Waiting"}
        </span>
        <button
          type="button"
          className={`icon-btn live-refresh-btn${refreshing ? " is-spinning" : ""}`}
          onClick={refreshNow}
          aria-label="Refresh now"
          title="Refresh now"
        >
          <IconRefresh />
        </button>
      </div>
    </div>
  );
}
