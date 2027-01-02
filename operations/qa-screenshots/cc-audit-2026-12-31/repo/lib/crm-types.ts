export type CrmLead = {
  lead_id: string;
  venture: string;
  raw_venture: string;
  priority_tier: string;
  stage: string;
  business_name: string;
  city: string;
  state: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  contact_source: string;
  demo_url: string;
  est_setup_fee_cents: number;
  est_mrr_cents: number;
  next_action: string;
  next_action_owner: string;
  last_contacted_at: string | null;
  batch: string;
  notes: string;
  google_rating: string;
  review_count: number | null;
  draft_subject: string;
  draft_body: string;
  touch_1_sent_at: string | null;
  touch_2_sent_at: string | null;
  touch_3_sent_at: string | null;
  touch_3_outcome: string | null;
  replied_at: string | null;
  gmail_thread_id: string | null;
  gmail_message_id: string | null;
  updated_at: string;
  category?: string;
  demo_status?: string;
  stripe_customer_id?: string | null;
  deposit_status?: string;
  deposit_payment_intent_id?: string | null;
  deposit_amount_cents?: number | null;
  deposit_checkout_url?: string | null;
  stage2_unlocked?: boolean;
  legacy_stage?: string | null;
  call_time?: string | null;
  follow_up_draft?: string | null;
  missing_demo_flag?: boolean;
  reply_intent?: string | null;
  current_website?: string;
  preview_url?: string | null;
  build_notes?: string | null;
  build_checklist?: Record<string, boolean>;
};

export type OutreachEvent = {
  id: number;
  lead_id: string;
  venture: string;
  touch_step: number;
  channel: string;
  direction: string;
  status: string;
  gmail_message_id: string | null;
  gmail_thread_id: string | null;
  note: string | null;
  created_at: string;
};

export const CANONICAL_LEAD_COLUMNS = [
  "lead_id",
  "venture",
  "business_name",
  "category",
  "city",
  "state",
  "address",
  "google_rating",
  "review_count",
  "current_website",
  "website_status",
  "owner_name",
  "owner_email",
  "owner_phone",
  "contact_source",
  "priority_tier",
  "stage",
  "next_action",
  "next_action_owner",
  "last_contacted_at",
  "brand_offer_angle",
  "demo_needed",
  "demo_status",
  "demo_url",
  "est_setup_fee_cents",
  "est_mrr_cents",
  "closed_setup_fee_cents",
  "closed_mrr_cents",
  "financial_status",
  "notes",
  "created_at",
  "updated_at",
  "updated_by",
] as const;
