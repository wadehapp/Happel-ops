export function parseCents(value: string | number | undefined): number {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (!value) return 0;
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(cents));
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${sign}$${dollars.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
}

export function formatUsd(value: string | number | undefined): string {
  if (value === undefined || value === "") return "$0.00";
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "$0.00";
  const cents = Math.round(amount * 100);
  return formatCents(cents);
}

export function formatSetupMrr(setupCents: number, mrrCents: number): string {
  return `${formatCents(setupCents)} + ${formatCents(mrrCents)}/mo`;
}

export function compactUsd(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(cents));
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  if (remainder === 0) return `${sign}$${dollars.toLocaleString("en-US")}`;
  return `${sign}$${dollars.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
}

export function formatDealValue(setupCents: number, mrrCents: number): string {
  return `${compactUsd(setupCents)} + ${compactUsd(mrrCents)}/mo`;
}

export function telHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
