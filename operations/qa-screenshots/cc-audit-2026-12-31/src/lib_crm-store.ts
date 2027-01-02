import { manualChecklistPatch, parseBuildChecklist } from "./build-checklist";
import { loadDrafts, loadLeads } from "./data";
import { ensureDatabase, sql } from "./db";
import { parseCents } from "./money";
import type { CrmLead, OutreachEvent } from "./crm-types";
import { CANONICAL_LEAD_COLUMNS } from "./crm-types";
import { normalizeDepositStatus } from "./deposit-status";
import {
  canMoveToContacted,
  isCrmStage,
  mapLegacyStage,
  missingDemoFlag,
  resolveStageWrite,
} from "./crm-stages";
import { ventureFilterValue } from "./venture";

function asIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapLead(row: Record<string, unknown>): CrmLead {
  return {
    lead_id: String(row.lead_id ?? ""),
    venture: String(row.venture ?? ""),
    raw_venture: String(row.raw_venture ?? row.venture ?? ""),
    priority_tier: String(row.priority_tier ?? ""),
    stage: String(row.stage ?? ""),
    business_name: String(row.business_name ?? ""),
    city: String(row.city ?? ""),
    state: String(row.state ?? ""),
    owner_name: String(row.owner_name ?? ""),
    owner_email: String(row.owner_email ?? ""),
    owner_phone: String(row.owner_phone ?? ""),
    contact_source: String(row.contact_source ?? ""),
    demo_url: String(row.demo_url ?? ""),
    est_setup_fee_cents: Number(row.est_setup_fee_cents ?? 0),
    est_mrr_cents: Number(row.est_mrr_cents ?? 0),
    next_action: String(row.next_action ?? ""),
    next_action_owner: String(row.next_action_owner ?? ""),
    last_contacted_at: asIso(row.last_contacted_at),
    batch: String(row.batch ?? "unbatched"),
    notes: String(row.notes ?? ""),
    google_rating: String(row.google_rating ?? ""),
    review_count: row.review_count == null || row.review_count === "" ? null : Number(row.review_count),
    draft_subject: String(row.draft_subject ?? ""),
    draft_body: String(row.draft_body ?? ""),
    touch_1_sent_at: asIso(row.touch_1_sent_at),
    touch_2_sent_at: asIso(row.touch_2_sent_at),
    touch_3_sent_at: asIso(row.touch_3_sent_at),
    touch_3_outcome: row.touch_3_outcome == null ? null : String(row.touch_3_outcome),
    replied_at: asIso(row.replied_at),
    gmail_thread_id: row.gmail_thread_id == null ? null : String(row.gmail_thread_id),
    gmail_message_id: row.gmail_message_id == null ? null : String(row.gmail_message_id),
    updated_at: asIso(row.updated_at) ?? new Date().toISOString(),
    stripe_customer_id: row.stripe_customer_id == null || row.stripe_customer_id === "" ? null : String(row.stripe_customer_id),
    deposit_status: normalizeDepositStatus(row.deposit_status),
    deposit_payment_intent_id:
      row.deposit_payment_intent_id == null || row.deposit_payment_intent_id === ""
        ? null
        : String(row.deposit_payment_intent_id),
    deposit_amount_cents: row.deposit_amount_cents == null || row.deposit_amount_cents === "" ? null : Number(row.deposit_amount_cents),
    deposit_checkout_url:
      row.deposit_checkout_url == null || row.deposit_checkout_url === "" ? null : String(row.deposit_checkout_url),
    stage2_unlocked: row.stage2_unlocked === true || row.stage2_unlocked === "t" || row.stage2_unlocked === "true",
    demo_status: row.demo_status == null ? "" : String(row.demo_status),
    legacy_stage: row.legacy_stage == null || row.legacy_stage === "" ? null : String(row.legacy_stage),
    call_time: asIso(row.call_time),
    follow_up_draft: row.follow_up_draft == null || row.follow_up_draft === "" ? null : String(row.follow_up_draft),
    missing_demo_flag: row.missing_demo_flag === true || row.missing_demo_flag === "t" || row.missing_demo_flag === "true",
    reply_intent: row.reply_intent == null || row.reply_intent === "" ? null : String(row.reply_intent),
    current_website: row.current_website == null ? "" : String(row.current_website),
    preview_url: row.preview_url == null || row.preview_url === "" ? null : String(row.preview_url),
    build_notes: row.build_notes == null || row.build_notes === "" ? null : String(row.build_notes),
    build_checklist: parseBuildChecklist(row.build_checklist),
  };
}

function withCsvFallback(mapped: CrmLead, csv?: CrmLead): CrmLead {
  const storedStatus = mapped.demo_status?.trim() ?? "";
  const storedUrl = mapped.demo_url?.trim() ?? "";
  const demoStatus = storedStatus || storedUrl ? storedStatus : csv?.demo_status;
  const legacy = mapped.legacy_stage || (isCrmStage(mapped.stage) ? mapped.legacy_stage : mapped.stage) || null;
  const next = {
    ...mapped,
    category: csv?.category,
    demo_status: demoStatus ?? "",
    legacy_stage: legacy,
    current_website: mapped.current_website || csv?.current_website || "",
  };
  const stage = isCrmStage(next.stage) ? next.stage : mapLegacyStage(next.stage, next);
  return { ...next, stage, missing_demo_flag: missingDemoFlag({ ...next, stage }) };
}

export function csvLeadsAsCrm(): CrmLead[] {
  const drafts = loadDrafts();
  return loadLeads().map((lead) => {
    const draft = drafts.find((item) => item.leadId === lead.lead_id);
    return {
      lead_id: lead.lead_id,
      venture: ventureFilterValue(lead.venture),
      raw_venture: lead.venture,
      priority_tier: lead.priority_tier,
      stage: lead.stage,
      business_name: lead.business_name,
      city: lead.city,
      state: lead.state,
      owner_name: lead.owner_name,
      owner_email: lead.owner_email,
      owner_phone: lead.owner_phone,
      contact_source: lead.contact_source,
      demo_url: lead.demo_url,
      est_setup_fee_cents: parseCents(lead.est_setup_fee_cents),
      est_mrr_cents: parseCents(lead.est_mrr_cents),
      next_action: lead.next_action,
      next_action_owner: lead.next_action_owner,
      last_contacted_at: lead.last_contacted_at || null,
      batch: draft?.batch ?? "unbatched",
      notes: lead.notes,
      google_rating: lead.google_rating,
      review_count: lead.review_count ? Number(lead.review_count) : null,
      draft_subject: draft?.subject ?? "",
      draft_body: draft?.sendBody || draft?.body || "",
      touch_1_sent_at: null,
      touch_2_sent_at: null,
      touch_3_sent_at: null,
      touch_3_outcome: null,
      replied_at: null,
      gmail_thread_id: null,
      gmail_message_id: null,
      updated_at: lead.updated_at,
      category: lead.category,
      demo_status: lead.demo_status,
      stripe_customer_id: null,
      deposit_status: "none",
      deposit_payment_intent_id: null,
      deposit_amount_cents: null,
      deposit_checkout_url: null,
      stage2_unlocked: false,
      legacy_stage: lead.stage,
      call_time: null,
      follow_up_draft: null,
      missing_demo_flag: false,
      reply_intent: null,
      current_website: lead.current_website,
      preview_url: null,
      build_notes: null,
      build_checklist: {},
    };
  });
}

async function clearStaleJennyReply(): Promise<void> {
  await sql(
    `update leads
     set replied_at = null,
         reply_intent = null,
         updated_at = NOW()
     where lead_id = 'gr-jennys-nails-spa'
       and not exists (
         select 1 from inbox_messages
         where lead_id = 'gr-jennys-nails-spa'
           and category = 'customer_reply'
       )
       and (replied_at is not null or reply_intent is not null)`,
  );
}

export function isSimulationLead(lead: { lead_id?: string; business_name?: string; company?: string }): boolean {
  const name = String(lead.business_name ?? lead.company ?? "");
  const id = String(lead.lead_id ?? "");
  return name.startsWith("[SIM]") || id.startsWith("SIM-");
}

export async function deleteSimulationLeads(): Promise<number> {
  const ready = await ensureDatabase();
  if (!ready) return 0;
  const rows = await sql<{ lead_id: string }>(
    `delete from leads
     where business_name like $1
        or lead_id like $2
     returning lead_id`,
    ["[SIM]%", "SIM-%"],
  );
  return rows.length;
}

export async function seedCrmFromCanonical(): Promise<void> {
  const leads = csvLeadsAsCrm();
  for (const lead of leads) {
    await sql(
      `insert into leads (
        lead_id, venture, raw_venture, priority_tier, stage, business_name, city, state,
        owner_name, owner_email, owner_phone, contact_source, demo_url, est_setup_fee_cents,
        est_mrr_cents, next_action, next_action_owner, last_contacted_at, batch, notes,
        google_rating, review_count, draft_subject, draft_body, updated_at
      ) values (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,NOW()
      ) on conflict (lead_id) do nothing`,
      [
        lead.lead_id,
        lead.venture,
        lead.raw_venture,
        lead.priority_tier,
        lead.stage,
        lead.business_name,
        lead.city,
        lead.state,
        lead.owner_name,
        lead.owner_email,
        lead.owner_phone,
        lead.contact_source,
        lead.demo_url,
        lead.est_setup_fee_cents,
        lead.est_mrr_cents,
        lead.next_action,
        lead.next_action_owner,
        lead.last_contacted_at,
        lead.batch,
        lead.notes,
        lead.google_rating,
        lead.review_count,
        lead.draft_subject,
        lead.draft_body,
      ],
    );
  }
}

export async function migrateCrmStages(): Promise<void> {
  // Production stages stay as stored. Mapping to the five CRM stages happens on read.
}

export async function loadCrmLeads(): Promise<{ leads: CrmLead[]; source: "postgres" | "csv" }> {
  const ready = await ensureDatabase();
  if (!ready) return { leads: csvLeadsAsCrm().filter((lead) => !isSimulationLead(lead)), source: "csv" };
  try {
    await seedCrmFromCanonical();
    await deleteSimulationLeads();
    await migrateCrmStages();
    await clearStaleJennyReply();
    const rows = await sql<Record<string, unknown>>("select * from leads order by business_name asc");
    const csvById = new Map(csvLeadsAsCrm().map((lead) => [lead.lead_id, lead]));
    return {
      source: "postgres",
      leads: rows
        .map((row) => withCsvFallback(mapLead(row), csvById.get(String(row.lead_id ?? ""))))
        .filter((lead) => !isSimulationLead(lead)),
    };
  } catch {
    return { leads: csvLeadsAsCrm(), source: "csv" };
  }
}

export async function listLeads(filters: { venture?: string; stage?: string; batch?: string }): Promise<CrmLead[]> {
  const { leads } = await loadCrmLeads();
  return leads.filter((lead) => {
    if (filters.venture && lead.venture !== filters.venture && lead.raw_venture !== filters.venture) return false;
    if (filters.stage) {
      const wanted = filters.stage.trim();
      const matches =
        lead.stage === wanted ||
        lead.legacy_stage === wanted ||
        (!isCrmStage(wanted) && lead.stage === mapLegacyStage(wanted, lead));
      if (!matches) return false;
    }
    if (filters.batch && lead.batch !== filters.batch) return false;
    return true;
  });
}

export async function getLead(leadId: string): Promise<CrmLead | null> {
  const ready = await ensureDatabase();
  if (!ready) {
    return csvLeadsAsCrm().find((lead) => lead.lead_id === leadId && !isSimulationLead(lead)) ?? null;
  }
  await seedCrmFromCanonical();
  await migrateCrmStages();
  await clearStaleJennyReply();
  const row = await readLeadRow(leadId);
  if (!row) return null;
  const mapped = mapLead(row);
  if (isSimulationLead(mapped)) return null;
  const csv = csvLeadsAsCrm().find((lead) => lead.lead_id === mapped.lead_id);
  return withCsvFallback(mapped, csv);
}

export async function setLeadEmail(leadId: string, ownerEmail: string): Promise<CrmLead> {
  await ensureDatabase();
  await seedCrmFromCanonical();
  const lead = await getLead(leadId);
  if (!lead) throw new Error("lead not found");
  await sql(`update leads set owner_email = $2, updated_at = NOW() where lead_id = $1`, [lead.lead_id, ownerEmail]);
  const updated = await getLead(lead.lead_id);
  if (!updated) throw new Error("email update failed");
  return updated;
}

function requireCents(value: unknown, field: string): number {
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`${field} must be a non-negative integer`);
  }
  return parsed;
}

const MUTABLE_LEAD_FIELDS = [
  "venture",
  "raw_venture",
  "priority_tier",
  "stage",
  "business_name",
  "city",
  "state",
  "owner_name",
  "owner_email",
  "owner_phone",
  "contact_source",
  "demo_url",
  "est_setup_fee_cents",
  "est_mrr_cents",
  "next_action",
  "next_action_owner",
  "last_contacted_at",
  "batch",
  "notes",
  "google_rating",
  "review_count",
  "draft_subject",
  "draft_body",
  "touch_1_sent_at",
  "touch_2_sent_at",
  "touch_3_sent_at",
  "touch_3_outcome",
  "replied_at",
  "gmail_thread_id",
  "gmail_message_id",
  "demo_status",
  "call_time",
  "follow_up_draft",
  "reply_intent",
  "preview_url",
  "build_notes",
  "build_checklist",
] as const;

function hasOwn(input: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(input, key) && input[key] !== undefined;
}

function mutableValue(field: (typeof MUTABLE_LEAD_FIELDS)[number], value: unknown): unknown {
  if (field === "est_setup_fee_cents" || field === "est_mrr_cents") {
    return requireCents(value ?? 0, field);
  }
  if (field === "review_count") {
    if (value == null || value === "") return null;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 0) throw new Error("review_count must be a non-negative integer");
    return parsed;
  }
  if (field === "build_checklist") return JSON.stringify(manualChecklistPatch(value));
  if (value == null) return null;
  return String(value);
}

async function readLeadRow(leadId: string): Promise<Record<string, unknown> | null> {
  const rows = await sql<Record<string, unknown>>("select * from leads where lead_id = $1", [leadId]);
  return rows[0] ?? null;
}

async function readMappedLead(leadId: string): Promise<CrmLead | null> {
  const row = await readLeadRow(leadId);
  if (!row) return null;
  const mapped = mapLead(row);
  const csv = csvLeadsAsCrm().find((lead) => lead.lead_id === mapped.lead_id);
  return withCsvFallback(mapped, csv);
}

async function updateLeadFields(leadId: string, input: Record<string, unknown>): Promise<void> {
  const assignments: string[] = [];
  const params: unknown[] = [];

  if (hasOwn(input, "venture") || hasOwn(input, "raw_venture")) {
    const rawVenture = String(input.raw_venture ?? input.venture ?? "");
    const venture = ventureFilterValue(rawVenture === "cash_engine" ? "cash_engine" : rawVenture);
    params.push(venture);
    assignments.push(`venture = $${params.length}`);
    params.push(rawVenture);
    assignments.push(`raw_venture = $${params.length}`);
  }

  for (const field of MUTABLE_LEAD_FIELDS) {
    if (field === "venture" || field === "raw_venture") continue;
    if (!hasOwn(input, field)) continue;
    params.push(mutableValue(field, input[field]));
    assignments.push(field === "build_checklist" ? `${field} = $${params.length}::jsonb` : `${field} = $${params.length}`);
  }

  params.push(leadId);
  await sql(
    `update leads set ${assignments.length ? `${assignments.join(", ")}, ` : ""}updated_at = NOW() where lead_id = $${params.length}`,
    params,
  );
}

async function applyLeadWrite(leadId: string, input: Record<string, unknown>, strictStage: boolean): Promise<CrmLead | null> {
  const existingRow = await readLeadRow(leadId);
  if (!existingRow) return null;
  const existing = (await readMappedLead(leadId)) ?? withCsvFallback(mapLead(existingRow));
  const storedStage = String(existingRow.stage ?? existing.stage);
  const nextInput = { ...input };
  const preview: CrmLead = {
    ...existing,
    demo_status: hasOwn(input, "demo_status") ? String(input.demo_status ?? "") : existing.demo_status,
    demo_url: hasOwn(input, "demo_url") ? String(input.demo_url ?? "") : existing.demo_url,
    touch_1_sent_at: hasOwn(input, "touch_1_sent_at") ? (input.touch_1_sent_at == null ? null : String(input.touch_1_sent_at)) : existing.touch_1_sent_at,
    touch_2_sent_at: hasOwn(input, "touch_2_sent_at") ? (input.touch_2_sent_at == null ? null : String(input.touch_2_sent_at)) : existing.touch_2_sent_at,
    touch_3_sent_at: hasOwn(input, "touch_3_sent_at") ? (input.touch_3_sent_at == null ? null : String(input.touch_3_sent_at)) : existing.touch_3_sent_at,
    last_contacted_at: hasOwn(input, "last_contacted_at")
      ? (input.last_contacted_at == null ? null : String(input.last_contacted_at))
      : existing.last_contacted_at,
  };
  if (hasOwn(input, "stage")) {
    nextInput.stage = resolveStageWrite(storedStage, String(input.stage ?? ""), preview, strictStage);
  }
  await updateLeadFields(leadId, nextInput);
  const updated = await readMappedLead(leadId);
  if (!updated) return null;
  const flag = missingDemoFlag(updated);
  if (Boolean(updated.missing_demo_flag) !== flag) {
    await sql(`update leads set missing_demo_flag = $2, updated_at = NOW() where lead_id = $1`, [leadId, flag]);
    return readMappedLead(leadId);
  }
  return updated;
}

export async function patchLead(leadId: string, input: Record<string, unknown>): Promise<CrmLead | null> {
  await ensureDatabase();
  await seedCrmFromCanonical();
  await migrateCrmStages();
  return applyLeadWrite(leadId, input, false);
}

export async function moveLeadStage(leadId: string, stage: string): Promise<CrmLead> {
  await ensureDatabase();
  await seedCrmFromCanonical();
  await migrateCrmStages();
  const updated = await applyLeadWrite(leadId, { stage }, true);
  if (!updated) throw new Error("lead not found");
  return updated;
}

export async function upsertLead(input: Record<string, unknown>): Promise<CrmLead> {
  await ensureDatabase();
  await seedCrmFromCanonical();
  const leadId = String(input.lead_id ?? "").trim();
  if (!leadId) throw new Error("lead_id is required");

  const existing = await readLeadRow(leadId);
  if (existing) {
    await migrateCrmStages();
    const updated = await applyLeadWrite(leadId, input, false);
    if (!updated) throw new Error("upsert failed");
    return updated;
  }

  const rawVenture = String(input.raw_venture ?? input.venture ?? "happel_digital");
  const venture = ventureFilterValue(rawVenture === "cash_engine" ? "cash_engine" : rawVenture);
  const setup = requireCents(input.est_setup_fee_cents ?? 0, "est_setup_fee_cents");
  const mrr = requireCents(input.est_mrr_cents ?? 0, "est_mrr_cents");

  await sql(
    `insert into leads (
      lead_id, venture, raw_venture, priority_tier, stage, business_name, city, state,
      owner_name, owner_email, owner_phone, contact_source, demo_url, est_setup_fee_cents,
      est_mrr_cents, next_action, next_action_owner, last_contacted_at, batch, notes,
      google_rating, review_count, draft_subject, draft_body, updated_at
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,NOW()
    )`,
    [
      leadId,
      venture,
      rawVenture,
      input.priority_tier ?? null,
      input.stage ? mapLegacyStage(String(input.stage), {
        lead_id: leadId,
        demo_status: String(input.demo_status ?? ""),
        demo_url: String(input.demo_url ?? ""),
        touch_1_sent_at: input.touch_1_sent_at == null ? null : String(input.touch_1_sent_at),
        touch_2_sent_at: input.touch_2_sent_at == null ? null : String(input.touch_2_sent_at),
        touch_3_sent_at: input.touch_3_sent_at == null ? null : String(input.touch_3_sent_at),
        last_contacted_at: input.last_contacted_at == null ? null : String(input.last_contacted_at),
      } as CrmLead) : "researching",
      String(input.business_name ?? leadId),
      input.city ?? null,
      input.state ?? null,
      input.owner_name ?? null,
      input.owner_email ?? null,
      input.owner_phone ?? null,
      input.contact_source ?? null,
      input.demo_url ?? null,
      setup,
      mrr,
      input.next_action ?? null,
      input.next_action_owner ?? null,
      input.last_contacted_at ?? null,
      input.batch ?? null,
      input.notes ?? null,
      input.google_rating ?? null,
      input.review_count == null || input.review_count === "" ? null : Number(input.review_count),
      input.draft_subject ?? null,
      input.draft_body ?? null,
    ],
  );
  if (hasOwn(input, "demo_status")) {
    await sql(`update leads set demo_status = $2, legacy_stage = $3, updated_at = NOW() where lead_id = $1`, [
      leadId,
      input.demo_status == null ? null : String(input.demo_status),
      input.stage == null ? null : String(input.stage),
    ]);
  }
  const lead = await readMappedLead(leadId);
  if (!lead) throw new Error("upsert failed");
  return lead;
}

export async function listEvents(filters: { lead_id?: string; venture?: string }): Promise<OutreachEvent[]> {
  await ensureDatabase();
  await seedCrmFromCanonical();
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (filters.lead_id) {
    params.push(filters.lead_id);
    clauses.push(`lead_id = $${params.length}`);
  }
  if (filters.venture) {
    params.push(filters.venture);
    clauses.push(`venture = $${params.length}`);
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const rows = await sql<Record<string, unknown>>(
    `select * from outreach_events ${where} order by created_at desc, id desc`,
    params,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    lead_id: String(row.lead_id),
    venture: String(row.venture),
    touch_step: Number(row.touch_step),
    channel: String(row.channel),
    direction: String(row.direction),
    status: String(row.status),
    gmail_message_id: row.gmail_message_id == null ? null : String(row.gmail_message_id),
    gmail_thread_id: row.gmail_thread_id == null ? null : String(row.gmail_thread_id),
    note: row.note == null ? null : String(row.note),
    created_at: asIso(row.created_at) ?? new Date().toISOString(),
  }));
}

export async function insertOutreachEvent(input: {
  lead_id: string;
  venture: string;
  touch_step: number;
  channel: string;
  direction?: string;
  status: string;
  gmail_message_id?: string | null;
  gmail_thread_id?: string | null;
  note?: string | null;
}): Promise<void> {
  await sql(
    `insert into outreach_events (
      lead_id, venture, touch_step, channel, direction, status, gmail_message_id, gmail_thread_id, note
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      input.lead_id,
      input.venture,
      input.touch_step,
      input.channel,
      input.direction ?? "outbound",
      input.status,
      input.gmail_message_id ?? null,
      input.gmail_thread_id ?? null,
      input.note ?? null,
    ],
  );
}

export async function recordTouch(input: {
  lead_id: string;
  touch_step: 1 | 2 | 3;
  channel: string;
  outcome?: string;
  gmail_message_id?: string;
  gmail_thread_id?: string;
}): Promise<CrmLead> {
  const lead = await getLead(input.lead_id);
  if (!lead) throw new Error("lead not found");

  await insertOutreachEvent({
    lead_id: lead.lead_id,
    venture: lead.venture,
    touch_step: input.touch_step,
    channel: input.channel,
    status: "sent",
    gmail_message_id: input.gmail_message_id,
    gmail_thread_id: input.gmail_thread_id,
    note: input.outcome ?? null,
  });

  if (input.touch_step === 1) {
    await sql(
      `update leads set touch_1_sent_at = NOW(), last_contacted_at = NOW(), updated_at = NOW() where lead_id = $1`,
      [lead.lead_id],
    );
  } else if (input.touch_step === 2) {
    await sql(
      `update leads set touch_2_sent_at = NOW(), last_contacted_at = NOW(),
        gmail_message_id = coalesce($2, gmail_message_id),
        gmail_thread_id = coalesce($3, gmail_thread_id),
        updated_at = NOW()
      where lead_id = $1`,
      [lead.lead_id, input.gmail_message_id ?? null, input.gmail_thread_id ?? null],
    );
  } else {
    await sql(
      `update leads set touch_3_sent_at = NOW(), last_contacted_at = NOW(), touch_3_outcome = $2, updated_at = NOW()
       where lead_id = $1`,
      [lead.lead_id, input.outcome ?? null],
    );
  }

  const touched = await getLead(lead.lead_id);
  if (!touched) throw new Error("touch update failed");
  const nextStage = canMoveToContacted(touched) && touched.stage === "researching" ? "contacted" : touched.stage;
  await sql(
    `update leads set stage = $2, missing_demo_flag = $3, updated_at = NOW() where lead_id = $1`,
    [touched.lead_id, nextStage, missingDemoFlag(touched)],
  );
  const updated = await getLead(lead.lead_id);
  if (!updated) throw new Error("touch update failed");
  return updated;
}

export async function markLeadReplied(
  leadId: string,
  gmailMessageId: string,
  gmailThreadId: string,
  notice?: { from?: string; subject?: string },
): Promise<void> {
  const { isBounceNotice } = await import("./bounce");
  if (isBounceNotice({ from: notice?.from, subject: notice?.subject })) return;
  const existing = await sql<{ id: number }>(
    "select id from outreach_events where gmail_message_id = $1 limit 1",
    [gmailMessageId],
  );
  if (existing.length > 0) return;
  const lead = await getLead(leadId);
  if (!lead) return;
  await insertOutreachEvent({
    lead_id: leadId,
    venture: lead.venture,
    touch_step: 2,
    channel: "gmail",
    direction: "inbound",
    status: "replied",
    gmail_message_id: gmailMessageId,
    gmail_thread_id: gmailThreadId,
  });
  const nextStage = lead.stage === "researching" && canMoveToContacted({ ...lead, replied_at: new Date().toISOString() })
    ? "contacted"
    : lead.stage;
  await sql(
    `update leads set stage = $2, replied_at = coalesce(replied_at, NOW()), updated_at = NOW() where lead_id = $1`,
    [leadId, nextStage],
  );
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export async function exportCanonicalCsv(): Promise<string> {
  const sourceLeads = loadLeads();
  const { leads } = await loadCrmLeads();
  const byId = new Map(leads.map((lead) => [lead.lead_id, lead]));
  const lines = [CANONICAL_LEAD_COLUMNS.join(",")];
  for (const source of sourceLeads) {
    const crm = byId.get(source.lead_id);
    const row: Record<string, string> = { ...source };
    if (crm) {
      row.venture = crm.raw_venture || source.venture;
      row.stage = crm.stage || source.stage;
      row.last_contacted_at = crm.last_contacted_at ?? source.last_contacted_at;
      row.est_setup_fee_cents = String(crm.est_setup_fee_cents);
      row.est_mrr_cents = String(crm.est_mrr_cents);
      row.next_action = crm.next_action || source.next_action;
      row.next_action_owner = crm.next_action_owner || source.next_action_owner;
      row.notes = crm.notes || source.notes;
      row.updated_at = crm.updated_at || source.updated_at;
    }
    lines.push(CANONICAL_LEAD_COLUMNS.map((column) => csvEscape(row[column] ?? "")).join(","));
  }
  return `${lines.join("\n")}\n`;
}
