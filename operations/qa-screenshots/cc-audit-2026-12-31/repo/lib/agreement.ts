export const AGREEMENT_VERSION = "2026-12-25-v1";

export const AGREEMENT_TEXT = `Happel Digital Website Build & Care Plan Service Agreement

Provider: Wade Happel d/b/a Happel Digital (an ARTEX Data venture)
Contact: wade@artexdata.co | artexdata.co

Review this 1-page agreement alongside your 50% deposit link. To accept, sign below (via mobile PDF markup, e-signature, or printed photo) and return the signed copy by email before Stage 2 build work begins. A standalone text or email reply of "Agreed" does not replace a signed agreement.

1. Scope & Packages
Starter ($1,500 setup + $90/mo Care Plan): Mobile-first 1-page website (up to 5 sections), click-to-call/SMS, Google Maps embed, verified local copy, custom domain setup, SSL, and managed hosting.
Growth ($2,000 setup + $90/mo Care Plan, Recommended): Multi-section conversion website (services/menu, gallery, reviews), booking or lead-capture form, Google Business Profile optimization, local SEO schema, and analytics.
Flagship ($2,500 setup + $90/mo Care Plan): Everything in Growth plus custom motion hero loop (commercial rights included), custom photo curation, priority turnaround, and quarterly refresh.
Revisions: Includes up to 2 rounds of reasonable revisions prior to launch sign-off. Major feature additions outside the selected package are quoted separately in writing.

2. Payment Schedule, Methods & Taxes
50% Deposit: Strictly 50/50 billing. The 50% deposit ($750 Starter / $1,000 Growth / $1,250 Flagship) is due upfront before Stage 2 onboarding and custom build work begins.
50% Launch Balance: Due upon preview approval, strictly prior to custom domain DNS cutover and launch handover.
Payment Methods: Pay via Credit/Debit Card (preferred for immediate kickoff) or ACH Direct Debit through Stripe (subject to bank verification, authorization, processing time, and applicable return rights). A submitted or processing ACH payment does not start Stage 2; work begins only after Stripe confirms the deposit has succeeded.
Separate Billing & Taxes: The one-time setup fee and the $90/mo Care Plan are always billed separately. Prices exclude applicable sales, use, or data-processing taxes, which will be itemized separately if required by law.

3. Refunds, Materials & Timeline
Stage 2 Commencement & Refunds: Stage 2 begins when Provider sends written commencement confirmation and starts documented project-specific work. If you cancel within 48 hours of payment and before commencement, the deposit is refundable less actual unrecovered processing fees where permitted by law. After commencement, Provider may retain reasonable compensation for documented work performed and approved non-recoverable costs; any unearned prepaid amounts will be refunded.
Client Materials: Please provide requested onboarding materials (logo, photos, hours, menu/services, domain access) within 14 days. If a project stalls for 30+ days due to missing client materials or feedback, work pauses and the delivery clock stops. Projects paused more than 60 days may require a restart fee.

4. Domain Ownership & Renewal
100% Client Ownership: Once the setup fee is paid in full, you retain 100% ownership of your domain name.
Year 1: If Happel Digital registers a new standard .com domain for you, Year 1 registration (up to $15) is included in your setup fee.
Year 2+: While your $90/mo Care Plan is active, Happel Digital covers standard .com renewal (up to $20/yr). If you cancel the Care Plan, we transfer the domain to your preferred registrar at $0 transfer fee (standard registrar renewal rates apply thereafter).

5. $90/mo Hosting & Care Plan
Billing Start: Begins on launch day as a separate auto-renewing monthly Stripe subscription (month-to-month, no long-term lock-in).
Included: Managed hosting, SSL certificate, uptime monitoring, security and platform maintenance, and minor monthly text, photo, or hours updates (up to 30 minutes per month).
Cancellation: Either party may cancel with 15 days' written notice before the next billing date (no partial-month refunds). Upon cancellation and full payment of the setup fee, Happel Digital will deliver a clean export of your website files and cooperate with DNS/domain handover within 7 business days.

6. Intellectual Property, Liability & Assignment
Client Content & IP: You confirm all photos, logos, and copy you supply are owned by or licensed to your business. Upon full payment of the setup fee, you own your custom website deliverables; Provider retains ownership of pre-existing code, reusable templates, scripts, and tooling.
Limitation of Liability: Provider's total liability under this agreement is limited to the fees actually paid by you in the prior 3 months. Neither party is liable for indirect, incidental, or consequential damages.
Independent Contractor & Assignment: Provider operates as an independent contractor and may assign this agreement to an affiliate, successor entity (including a future LLC), or acquirer in connection with a restructuring or sale of the business.

7. Signed Acceptance
Business Name, Authorized Signer, Selected Package, and Setup Payment Method are captured with this electronic signature. The Provider and the Client may sign in either order. The agreement is fully executed when both parties have signed.
`;

export const TIERS = {
  starter: {
    label: "Starter",
    setup: "$1,500",
    deposit: "$750 deposit",
    depositCents: 75000,
    checkout: "https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00",
  },
  growth: {
    label: "Growth",
    setup: "$2,000",
    deposit: "$1,000 deposit",
    depositCents: 100000,
    checkout: "https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01",
  },
  flagship: {
    label: "Flagship",
    setup: "$2,500",
    deposit: "$1,250 deposit",
    depositCents: 125000,
    checkout: "https://buy.stripe.com/aFacN435ubwNaiu7kub7y03",
  },
} as const;

export type AgreementTier = keyof typeof TIERS;

export const WADE_SIGNED_TITLE = "Founder & CEO, Happel Digital / ARTEX Data";

export type AgreementStatus = "draft" | "wade_signed" | "client_signed" | "fully_executed";

export type SigningOrder = "wade_first" | "client_first";

export function agreementStatusLabel(status: AgreementStatus | string | null | undefined): string {
  if (status === "wade_signed") return "Wade Signed";
  if (status === "client_signed") return "Client Signed";
  if (status === "fully_executed") return "Fully Executed";
  return "Draft";
}

export function agreementHasSignature(status: AgreementStatus | string | null | undefined): boolean {
  return status === "wade_signed" || status === "client_signed" || status === "fully_executed";
}

export function formatSignedDate(value: string | null | undefined): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const stamp = Date.parse(raw);
  if (!Number.isFinite(stamp)) return raw;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(stamp));
}

export function parseTier(value: string | null | undefined): AgreementTier {
  if (value === "starter" || value === "growth" || value === "flagship") return value;
  return "growth";
}

export function depositCheckoutUrl(tier: AgreementTier, email: string): string {
  const url = new URL(TIERS[tier].checkout);
  url.searchParams.set("prefilled_email", email);
  return url.toString();
}

export type AgreementClause = {
  number: string;
  heading: string;
  items: Array<{ number: string; text: string }>;
};

export function agreementClauses(): AgreementClause[] {
  const lines = AGREEMENT_TEXT.split("\n");
  const clauses: AgreementClause[] = [];
  let current: AgreementClause | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    const section = line.match(/^(\d+)\.\s+(.*)$/);
    if (section) {
      current = { number: `${section[1]}.`, heading: section[2], items: [] };
      clauses.push(current);
      continue;
    }
    if (!current || !line) continue;
    current.items.push({ number: `${current.number}${current.items.length + 1}`, text: line });
  }
  return clauses;
}

export function agreementIntro(): string {
  const marker = "1. Scope & Packages";
  const start = AGREEMENT_TEXT.indexOf(marker);
  const body = start >= 0 ? AGREEMENT_TEXT.slice(0, start) : AGREEMENT_TEXT;
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("Happel Digital Website") && !line.startsWith("Provider:") && !line.startsWith("Contact:"))
    .join(" ");
}

export function signLink(leadId: string, tier: AgreementTier = "growth", code = ""): string {
  const url = new URL("https://artex-command-center.apps.grok.bot/sign");
  url.searchParams.set("tier", tier);
  if (leadId) url.searchParams.set("lead", leadId);
  if (code) url.searchParams.set("code", code);
  return url.toString();
}
