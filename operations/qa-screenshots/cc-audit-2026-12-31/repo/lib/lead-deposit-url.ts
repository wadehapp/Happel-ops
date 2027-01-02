import { TIERS, type AgreementTier } from "./agreement";
import { getLead } from "./crm-store";
import { sql } from "./db";

export function bindDepositUrl(tier: AgreementTier, leadId: string, email: string, existing?: string | null): string {
  const stored = existing?.trim() ?? "";
  if (stored) {
    try {
      const url = new URL(stored);
      if (url.hostname === "buy.stripe.com" && !url.searchParams.get("client_reference_id")) {
        url.searchParams.set("client_reference_id", leadId);
      }
      return url.toString();
    } catch {
      return stored;
    }
  }
  const url = new URL(TIERS[tier].checkout);
  url.searchParams.set("client_reference_id", leadId);
  if (email) url.searchParams.set("prefilled_email", email);
  return url.toString();
}

export async function depositUrlForSignedLead(leadId: string, tier: AgreementTier, email: string): Promise<string> {
  const lead = await getLead(leadId);
  const url = bindDepositUrl(tier, leadId, email || lead?.owner_email || "", lead?.deposit_checkout_url);
  if (lead && !lead.deposit_checkout_url) {
    await sql(
      `update leads
       set deposit_checkout_url = $2, updated_at = NOW()
       where lead_id = $1 and (deposit_checkout_url is null or deposit_checkout_url = '')`,
      [leadId, url],
    );
  }
  return url;
}
