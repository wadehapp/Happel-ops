const USD_PATTERN = /^-?\d+\.\d{2}$/;

export function isUsdString(value: unknown): value is string {
  return typeof value === "string" && USD_PATTERN.test(value);
}

export function usdToCents(value: string): number {
  if (!isUsdString(value)) {
    throw new Error(`invalid usd string: ${value}`);
  }
  const negative = value.startsWith("-");
  const raw = negative ? value.slice(1) : value;
  const [dollars, cents] = raw.split(".");
  const total = Number.parseInt(dollars, 10) * 100 + Number.parseInt(cents, 10);
  return negative ? -total : total;
}

export function centsToUsd(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${negative ? "-" : ""}${dollars}.${String(remainder).padStart(2, "0")}`;
}

export function formatUsdString(value: string): string {
  const cents = usdToCents(value);
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${sign}$${dollars.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
}

export function isZeroUsd(value: string): boolean {
  return usdToCents(value) === 0;
}

export function usdToCentsBig(value: string): bigint {
  return BigInt(usdToCents(value));
}

export function centsBigToUsd(cents: bigint): string {
  const negative = cents < 0n;
  const abs = negative ? -cents : cents;
  const dollars = abs / 100n;
  const remainder = abs % 100n;
  return `${negative ? "-" : ""}${dollars.toString()}.${remainder.toString().padStart(2, "0")}`;
}

export function addUsd(left: string, rightCents: bigint): string {
  return centsBigToUsd(usdToCentsBig(left) + rightCents);
}

export function pctFromCents(part: bigint, total: bigint): string {
  if (total === 0n) return "0.00";
  const hundredths = (part * 10000n) / total;
  return centsBigToUsd(hundredths);
}

export function asCentsBig(value: unknown): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number" && Number.isInteger(value)) return BigInt(value);
  if (typeof value === "string" && /^-?\d+$/.test(value)) return BigInt(value);
  return 0n;
}
