export const VENTURE_FILTER_KEYS = [
  "happel_digital",
  "parcelmark",
  "deadstock",
  "artex_deal_systems",
  "amazon_fba_private_label",
] as const;

export function ventureDisplayName(raw: string): string {
  switch (raw) {
    case "cash_engine":
    case "happel_digital":
      return "Happel Digital";
    case "parcelmark":
    case "estatescout":
      return "ParcelMark";
    case "deadstock":
      return "Deadstock";
    case "artex_deal_systems":
      return "ARTEX Deal Systems";
    case "amazon_fba_private_label":
      return "Amazon FBA Private Label";
    case "shared_ops":
      return "Shared Ops";
    default:
      return raw || "Unspecified";
  }
}

export function ventureFilterValue(raw: string): string {
  if (raw === "cash_engine" || raw === "happel_digital") return "happel_digital";
  if (raw === "estatescout") return "parcelmark";
  return raw;
}
