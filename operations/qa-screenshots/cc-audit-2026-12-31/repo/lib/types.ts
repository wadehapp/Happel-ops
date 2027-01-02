export type Lead = {
  lead_id: string;
  venture: string;
  business_name: string;
  category: string;
  city: string;
  state: string;
  address: string;
  google_rating: string;
  review_count: string;
  current_website: string;
  website_status: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  contact_source: string;
  priority_tier: string;
  stage: string;
  next_action: string;
  next_action_owner: string;
  last_contacted_at: string;
  brand_offer_angle: string;
  demo_needed: string;
  demo_status: string;
  demo_url: string;
  est_setup_fee_cents: string;
  est_mrr_cents: string;
  closed_setup_fee_cents: string;
  closed_mrr_cents: string;
  financial_status: string;
  notes: string;
  created_at: string;
  updated_at: string;
  updated_by: string;
};

export type OutreachDraft = {
  leadId: string;
  batch: "A" | "B";
  index: number;
  heading: string;
  meta: string[];
  body: string;
  subject: string;
  sendBody: string;
  isEmailDraft: boolean;
};

export type BrandKitId = "artex-data" | "happel-digital" | "parcelmark" | "deadstock";

export type BrandTokens = {
  brand: {
    name: { $value: string };
    parent: { $value: string };
    endorsement: { $value: string };
  };
  color: {
    light: {
      surface: { base: TokenColor; elevated: TokenColor };
      ink: { primary: TokenColor; muted: TokenColor };
      border: { default: TokenColor };
      accent: { primary: TokenColor; onPrimary: TokenColor };
    };
    dark: {
      surface: { base: TokenColor; elevated: TokenColor };
      ink: { primary: TokenColor; muted: TokenColor };
      border: { default: TokenColor };
      accent: { primary: TokenColor; onPrimary: TokenColor };
    };
  };
  typography: {
    fontFamily: {
      display: { $value: string[] };
      sans: { $value: string[] };
      mono: { $value: string[] };
    };
  };
};

export type TokenColor = {
  $value: string;
  $description?: string;
};

export type BrandKit = {
  id: BrandKitId;
  folder: string;
  tokens: BrandTokens;
  usage: string;
};

export type SyncManifest = {
  synced_at: string;
  source: string;
  file_count: number;
  files: Array<{ path: string; sha256: string; bytes: number }>;
};

export type SlackDashboardState = {
  channel_id: string;
  channel_name: string;
  mode: string;
  note: string;
  message_ts: string;
  message_link: string;
  content_sha256: string;
  updated_at: string;
};

export type LedgerTable = {
  headers: string[];
  rows: Record<string, string>[];
};
