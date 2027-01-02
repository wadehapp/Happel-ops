export const DEPOSIT_STATUSES = ["none", "link_sent", "processing_ach", "cleared", "failed"] as const;

export type DepositStatus = (typeof DEPOSIT_STATUSES)[number];

export const DEPOSIT_TIERS = {
  starter: {
    priceId: "price_1UqczgCB0SVsvppdXs6t7mQ7",
    amountCents: 75000,
    label: "Starter $750",
  },
  growth: {
    priceId: "price_1UqcziCB0SVsvppdw0aMuGxc",
    amountCents: 100000,
    label: "Growth $1,000",
  },
  flagship: {
    priceId: "price_1UqczjCB0SVsvppdn4FKgagq",
    amountCents: 125000,
    label: "Flagship $1,250",
  },
} as const;

export type DepositTier = keyof typeof DEPOSIT_TIERS;

export function isDepositStatus(value: string): value is DepositStatus {
  return (DEPOSIT_STATUSES as readonly string[]).includes(value);
}

export function normalizeDepositStatus(value: unknown): DepositStatus {
  const raw = String(value ?? "none").trim();
  return isDepositStatus(raw) ? raw : "none";
}

export function isDepositTier(value: string): value is DepositTier {
  return value === "starter" || value === "growth" || value === "flagship";
}

export function depositGateLabel(status: DepositStatus): string {
  if (status === "link_sent") return "Link Sent";
  if (status === "processing_ach") return "Pending ACH - Stage 2 Locked";
  if (status === "cleared") return "Deposit Cleared - Stage 2 Unlocked";
  if (status === "failed") return "Payment Failed";
  return "No Deposit";
}

export function depositStatusPillLabel(status: DepositStatus): string {
  if (status === "link_sent" || status === "processing_ach") return "Deposit Pending";
  if (status === "cleared") return "50% Deposit Paid";
  if (status === "failed") return "Payment Failed";
  return "No Deposit";
}

export function depositGateTone(status: DepositStatus): "neutral" | "accent" | "warning" | "success" | "danger" {
  if (status === "link_sent") return "accent";
  if (status === "processing_ach") return "warning";
  if (status === "cleared") return "success";
  if (status === "failed") return "danger";
  return "neutral";
}

export const FINAL_SETUP_CENTS = {
  starter: 75000,
  growth: 100000,
  flagship: 125000,
} as const;

export const CARE_PLAN_PRICE_ID = "price_1UqczlCB0SVsvppdFdkBiWiP";
export const CARE_PLAN_CENTS = 9000;

export function formatDepositUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
