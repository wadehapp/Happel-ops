export function plainCopy(value: string): string {
  return value.replaceAll("\u2014", ", ").replaceAll("\u2013", " to ").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ").trim();
}

export function sentenceCaseLabel(value: string): string {
  const cleaned = plainCopy(value.replaceAll("_", " ").toLowerCase());
  if (!cleaned) return "";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function priorityLabel(value: string): string {
  const normalized = value.trim().toUpperCase();
  if (normalized === "P1" || normalized === "HIGH") return "High priority";
  if (normalized === "P2" || normalized === "MEDIUM") return "Medium priority";
  if (normalized === "P3" || normalized === "LOW") return "Low priority";
  return sentenceCaseLabel(value) || "Priority not set";
}

export function formatMonthLabel(month: string): string {
  const stamp = Date.parse(`${month}-01T00:00:00Z`);
  if (!Number.isFinite(stamp)) return month;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(stamp));
}

export function formatLongDate(value: string): string {
  const stamp = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(stamp)) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(stamp));
}
