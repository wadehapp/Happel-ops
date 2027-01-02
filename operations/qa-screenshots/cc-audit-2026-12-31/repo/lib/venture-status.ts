import { computeVentureBreakdown, loadLeads } from "@/lib/data";
import { formatCents } from "@/lib/money";
import type { Lead } from "@/lib/types";
import { ventureFilterValue } from "@/lib/venture";

export type VentureSlug =
  | "happel-digital"
  | "parcelmark"
  | "deadstock"
  | "artex_deal_systems"
  | "amazon_fba_private_label";

export type VentureKey =
  | "happel_digital"
  | "parcelmark"
  | "deadstock"
  | "artex_deal_systems"
  | "amazon_fba_private_label";

export type VentureStatus = {
  slug: VentureSlug;
  key: VentureKey;
  name: string;
  accent: string;
  glow: string;
  stage: string;
  tabled: boolean;
  summary: string;
  leadCount: number;
  liveDemos: number;
  draftReady: number;
  demoRequested: number;
  estimatedSetup: string;
  estimatedMrr: string;
  priorities: string[];
};

const SPECS: Array<
  Pick<VentureStatus, "slug" | "key" | "name" | "accent" | "glow"> & {
    tabled?: boolean;
    stage?: string;
    summary?: string;
    priorities?: string[];
  }
> = [
  {
    slug: "happel-digital",
    key: "happel_digital",
    name: "Happel Digital",
    accent: "#E36252",
    glow: "rgba(227, 98, 82, 0.7)",
  },
  {
    slug: "parcelmark",
    key: "parcelmark",
    name: "ParcelMark",
    accent: "#47B390",
    glow: "rgba(71, 179, 144, 0.7)",
    tabled: true,
    stage: "Tabled",
    summary: "Commercial real estate and land parcel intelligence platform.",
  },
  {
    slug: "deadstock",
    key: "deadstock",
    name: "Deadstock",
    accent: "#EC8C3E",
    glow: "rgba(236, 140, 62, 0.7)",
    tabled: true,
    stage: "Tabled",
    summary: "Surplus hardware and slow-moving inventory liquidation marketplace.",
  },
  {
    slug: "artex_deal_systems",
    key: "artex_deal_systems",
    name: "ARTEX Deal Systems",
    accent: "#4285F4",
    glow: "rgba(66, 133, 244, 0.7)",
    tabled: true,
    stage: "Tabled",
    summary: "AI diligence, buyer-screening, and pre-exit digital systems for lower-middle-market M&A brokerages.",
    priorities: [
      "Tabled until Happel Digital cash engine is live and generating revenue",
      "Venture brief logged (Dec 25, 2026); pitch deck v2 drafted for Generational Group-style brokerages",
    ],
  },
  {
    slug: "amazon_fba_private_label",
    key: "amazon_fba_private_label",
    name: "Amazon FBA Private Label",
    accent: "#4285F4",
    glow: "rgba(66, 133, 244, 0.7)",
    tabled: true,
    stage: "Tabled",
    summary:
      "Private-label Amazon FBA consumer products: Jungle Scout demand research, Verified Alibaba bulk sourcing, custom branding, and Amazon FBA fulfillment.",
    priorities: [
      "Tabled until Happel Digital generates surplus inventory capital",
      "Source benchmark (@project.ecom1): $22.49 retail, ~$4.00 landed COGS, $10.38 pre-PPC unit profit; model PPC ad spend and returns before funding",
    ],
  },
];

function countStage(rows: Lead[], stage: string): number {
  return rows.filter((lead) => lead.stage === stage).length;
}

function happelPriorities(rows: Lead[]): string[] {
  const draftReady = countStage(rows, "draft_ready");
  const demoRequested = countStage(rows, "demo_requested");
  const researched = countStage(rows, "researched");
  const liveNames = rows.filter((lead) => lead.demo_status === "live").map((lead) => lead.business_name);
  const liveDemos = liveNames.length;
  const livePreview = liveNames.slice(0, 3).join(", ");
  const priorities = [
    `${draftReady} draft-ready leads are waiting on send approval`,
    livePreview
      ? `${liveDemos} live demos are up, including ${livePreview}`
      : `${liveDemos} live demos are up`,
    `${demoRequested} leads are queued for the next demo wave`,
    "Touch Nails & Spa stays on a channel switch after two unanswered emails",
  ];
  if (researched > 0) {
    priorities.splice(
      3,
      0,
      `${researched} researched ${researched === 1 ? "lead is" : "leads are"} ready for a walk-in or phone pitch`,
    );
  }
  return priorities;
}

export function loadVentureStatuses(): VentureStatus[] {
  const leads = loadLeads();
  const breakdown = computeVentureBreakdown(leads);

  return SPECS.map((spec) => {
    const rows = leads.filter((lead) => ventureFilterValue(lead.venture) === spec.key);
    const stats = breakdown.find((item) => item.key === spec.key);
    const leadCount = stats?.leadCount ?? 0;
    const liveDemos = stats?.liveDemos ?? 0;
    const draftReady = countStage(rows, "draft_ready");
    const demoRequested = countStage(rows, "demo_requested");
    const estimatedSetup = formatCents(stats?.estimatedSetupCents ?? 0);
    const estimatedMrr = formatCents(stats?.estimatedMrrCents ?? 0);

    if (spec.tabled) {
      return {
        slug: spec.slug,
        key: spec.key,
        name: spec.name,
        accent: spec.accent,
        glow: spec.glow,
        stage: spec.stage ?? "Tabled",
        tabled: true,
        summary: spec.summary ?? "",
        leadCount,
        liveDemos,
        draftReady,
        demoRequested,
        estimatedSetup,
        estimatedMrr,
        priorities: spec.priorities ?? [],
      };
    }

    if (leadCount === 0) {
      return {
        ...spec,
        stage: "No active pipeline",
        tabled: false,
        summary: "No Sprint 1 leads are tagged to this venture.",
        leadCount,
        liveDemos,
        draftReady,
        demoRequested,
        estimatedSetup,
        estimatedMrr,
        priorities: ["No active priorities"],
      };
    }

    return {
      ...spec,
      stage: "Sprint 1 outreach",
      tabled: false,
      summary: "Sprint 1 outreach is active, with drafts waiting on send approval.",
      leadCount,
      liveDemos,
      draftReady,
      demoRequested,
      estimatedSetup,
      estimatedMrr,
      priorities: happelPriorities(rows),
    };
  });
}

export function loadVentureStatus(slug: string): VentureStatus | null {
  return loadVentureStatuses().find((venture) => venture.slug === slug) ?? null;
}
