import { createHash, randomBytes } from "node:crypto";
import { ensureDatabase, sql } from "./db";
import {
  AGREEMENT_TEXT,
  AGREEMENT_VERSION,
  WADE_SIGNED_TITLE,
  type AgreementStatus,
  type AgreementTier,
  type SigningOrder,
} from "./agreement";

export const AGREEMENT_SHA256 = createHash("sha256").update(AGREEMENT_TEXT).digest("hex");

export type SignedAgreement = {
  id: string;
  lead_id: string | null;
  business_name: string;
  signer_name: string;
  signer_email: string;
  tier: AgreementTier;
  deposit_cents: number;
  payment_method_pref: "card" | "ach";
  agreement_version: string;
  agreement_sha256: string;
  signed_at_utc: string;
  signer_ip: string;
  user_agent: string;
  pdf_download_token: string;
  wade_signed_name: string;
  wade_signed_title: string;
  wade_signature_data: string;
  wade_signed_at: string;
  wade_signed_ip: string;
  client_signed_name: string;
  client_signed_email: string;
  client_signature_data: string;
  client_signed_at: string;
  client_signed_ip: string;
  signing_order: SigningOrder;
  status: AgreementStatus;
  document_hash: string;
};

type Row = {
  id: string;
  lead_id: string | null;
  business_name: string;
  signer_name: string;
  signer_email: string;
  tier: AgreementTier;
  deposit_cents: string | number;
  payment_method_pref: "card" | "ach";
  agreement_version: string;
  agreement_sha256: string;
  signed_at_utc: Date | string | null;
  signer_ip: string | null;
  user_agent: string | null;
  pdf_download_token: string;
  wade_signed_name: string | null;
  wade_signed_title: string | null;
  wade_signature_data: string | null;
  wade_signed_at: Date | string | null;
  wade_signed_ip: string | null;
  client_signed_name: string | null;
  client_signed_email: string | null;
  client_signature_data: string | null;
  client_signed_at: Date | string | null;
  client_signed_ip: string | null;
  signing_order: string | null;
  status: string | null;
  document_hash: string | null;
};

function iso(value: Date | string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function asStatus(value: string | null | undefined): AgreementStatus {
  if (value === "wade_signed" || value === "client_signed" || value === "fully_executed" || value === "draft") {
    return value;
  }
  return "draft";
}

function asOrder(value: string | null | undefined): SigningOrder {
  return value === "wade_first" ? "wade_first" : "client_first";
}

export function canonicalDocumentHash(input: {
  tier: string;
  leadId: string;
  wadeSignedAt: string;
  clientSignedAt: string;
}): string {
  return createHash("sha256")
    .update([AGREEMENT_TEXT, input.tier, input.leadId, input.wadeSignedAt, input.clientSignedAt].join("\n"))
    .digest("hex");
}

function mapRow(row: Row): SignedAgreement {
  const clientName = row.client_signed_name || row.signer_name || "";
  const clientEmail = row.client_signed_email || row.signer_email || "";
  const clientAt = iso(row.client_signed_at) || (clientName ? iso(row.signed_at_utc) : "");
  const clientIp = row.client_signed_ip || row.signer_ip || "";
  const wadeAt = iso(row.wade_signed_at);
  const leadId = row.lead_id ?? "";
  const status = asStatus(row.status);
  return {
    id: row.id,
    lead_id: row.lead_id,
    business_name: row.business_name,
    signer_name: clientName,
    signer_email: clientEmail,
    tier: row.tier,
    deposit_cents: Number(row.deposit_cents),
    payment_method_pref: row.payment_method_pref === "ach" ? "ach" : "card",
    agreement_version: row.agreement_version,
    agreement_sha256: row.agreement_sha256,
    signed_at_utc: clientAt || wadeAt,
    signer_ip: clientIp,
    user_agent: row.user_agent ?? "",
    pdf_download_token: row.pdf_download_token,
    wade_signed_name: row.wade_signed_name ?? "",
    wade_signed_title: row.wade_signed_title || WADE_SIGNED_TITLE,
    wade_signature_data: row.wade_signature_data ?? "",
    wade_signed_at: wadeAt,
    wade_signed_ip: row.wade_signed_ip ?? "",
    client_signed_name: clientName,
    client_signed_email: clientEmail,
    client_signature_data: row.client_signature_data ?? "",
    client_signed_at: clientAt,
    client_signed_ip: clientIp,
    signing_order: asOrder(row.signing_order),
    status,
    document_hash:
      row.document_hash ||
      canonicalDocumentHash({
        tier: row.tier,
        leadId,
        wadeSignedAt: wadeAt,
        clientSignedAt: clientAt,
      }),
  };
}

export function publicAgreementView(agreement: SignedAgreement) {
  return {
    id: agreement.id,
    lead_id: agreement.lead_id,
    business_name: agreement.business_name,
    tier: agreement.tier,
    status: agreement.status,
    signing_order: agreement.signing_order,
    wade_signed_name: agreement.wade_signed_name,
    wade_signed_title: agreement.wade_signed_title,
    wade_signature_data: agreement.wade_signature_data,
    wade_signed_at: agreement.wade_signed_at,
    client_signed_name: agreement.client_signed_name,
    client_signed_at: agreement.client_signed_at,
    document_hash: agreement.document_hash,
  };
}

async function readyDb(): Promise<void> {
  const ready = await ensureDatabase();
  if (!ready) throw new Error("database unavailable");
}

export async function loadSignedAgreement(id: string): Promise<SignedAgreement | null> {
  const ready = await ensureDatabase();
  if (!ready) return null;
  const rows = await sql<Row>("select * from signed_agreements where id = $1", [id]);
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function loadAgreementForLead(leadId: string, tier?: AgreementTier): Promise<SignedAgreement | null> {
  const ready = await ensureDatabase();
  if (!ready || !leadId) return null;
  const rows = tier
    ? await sql<Row>(
        `select * from signed_agreements
         where lead_id = $1 and tier = $2
         order by coalesce(client_signed_at, wade_signed_at, signed_at_utc) desc
         limit 1`,
        [leadId, tier],
      )
    : await sql<Row>(
        `select * from signed_agreements
         where lead_id = $1
         order by coalesce(client_signed_at, wade_signed_at, signed_at_utc) desc
         limit 1`,
        [leadId],
      );
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function loadSignedAgreementsByLead(): Promise<Record<string, SignedAgreement>> {
  const ready = await ensureDatabase();
  if (!ready) return {};
  const rows = await sql<Row>(
    `select distinct on (lead_id) *
     from signed_agreements
     where lead_id is not null and lead_id <> ''
     order by lead_id, coalesce(client_signed_at, wade_signed_at, signed_at_utc) desc`,
  );
  return Object.fromEntries(rows.map((row) => [row.lead_id as string, mapRow(row)]));
}

async function insertDraft(input: {
  leadId: string;
  businessName: string;
  tier: AgreementTier;
  depositCents: number;
  signingOrder: SigningOrder;
}): Promise<SignedAgreement> {
  const id = randomBytes(16).toString("hex");
  const token = randomBytes(32).toString("hex");
  const rows = await sql<Row>(
    `insert into signed_agreements (
       id, lead_id, business_name, signer_name, signer_email, tier, deposit_cents,
       payment_method_pref, agreement_version, agreement_sha256, signed_at_utc,
       signer_ip, user_agent, pdf_download_token, signing_order, status, wade_signed_title
     ) values ($1, $2, $3, '', '', $4, $5, 'card', $6, $7, NOW(), null, null, $8, $9, 'draft', $10)
     returning *`,
    [
      id,
      input.leadId,
      input.businessName,
      input.tier,
      input.depositCents,
      AGREEMENT_VERSION,
      AGREEMENT_SHA256,
      token,
      input.signingOrder,
      WADE_SIGNED_TITLE,
    ],
  );
  return mapRow(rows[0]);
}

export async function ensureAgreementDraft(input: {
  leadId: string;
  businessName: string;
  tier: AgreementTier;
  depositCents: number;
  signingOrder: SigningOrder;
}): Promise<SignedAgreement> {
  await readyDb();
  const existing = await loadAgreementForLead(input.leadId, input.tier);
  if (existing) return existing;
  return insertDraft(input);
}

function nextStatus(wadeSigned: boolean, clientSigned: boolean): AgreementStatus {
  if (wadeSigned && clientSigned) return "fully_executed";
  if (wadeSigned) return "wade_signed";
  if (clientSigned) return "client_signed";
  return "draft";
}

export async function applyWadeSignature(input: {
  leadId: string;
  businessName: string;
  tier: AgreementTier;
  depositCents: number;
  signedName: string;
  signedTitle: string;
  signatureData: string;
  signedIp: string;
}): Promise<SignedAgreement> {
  await readyDb();
  const current = await ensureAgreementDraft({
    leadId: input.leadId,
    businessName: input.businessName,
    tier: input.tier,
    depositCents: input.depositCents,
    signingOrder: "wade_first",
  });
  if (current.wade_signed_at) return current;

  const signedAt = new Date().toISOString();
  const clientSigned = Boolean(current.client_signed_at && current.client_signed_name);
  const status = nextStatus(true, clientSigned);
  const signingOrder = clientSigned ? current.signing_order : "wade_first";
  const documentHash = canonicalDocumentHash({
    tier: input.tier,
    leadId: input.leadId,
    wadeSignedAt: signedAt,
    clientSignedAt: current.client_signed_at,
  });
  const rows = await sql<Row>(
    `update signed_agreements
     set wade_signed_name = $2,
         wade_signed_title = $3,
         wade_signature_data = $4,
         wade_signed_at = $5,
         wade_signed_ip = $6,
         signing_order = $7,
         status = $8,
         document_hash = $9,
         business_name = CASE WHEN COALESCE(business_name, '') = '' THEN $10 ELSE business_name END
     where id = $1
     returning *`,
    [
      current.id,
      input.signedName,
      input.signedTitle || WADE_SIGNED_TITLE,
      input.signatureData,
      signedAt,
      input.signedIp || null,
      signingOrder,
      status,
      documentHash,
      input.businessName,
    ],
  );
  return mapRow(rows[0]);
}

export async function applyClientSignature(input: {
  leadId: string;
  businessName: string;
  signerName: string;
  signerEmail: string;
  signatureData: string;
  tier: AgreementTier;
  depositCents: number;
  paymentMethod: "card" | "ach";
  signerIp: string;
  userAgent: string;
}): Promise<SignedAgreement> {
  await readyDb();
  const current = input.leadId
    ? await ensureAgreementDraft({
        leadId: input.leadId,
        businessName: input.businessName,
        tier: input.tier,
        depositCents: input.depositCents,
        signingOrder: "client_first",
      })
    : await insertDraft({
        leadId: "",
        businessName: input.businessName,
        tier: input.tier,
        depositCents: input.depositCents,
        signingOrder: "client_first",
      });

  if (current.client_signed_at && current.client_signed_name) return current;

  const signedAt = new Date().toISOString();
  const wadeSigned = Boolean(current.wade_signed_at && current.wade_signed_name);
  const status = nextStatus(wadeSigned, true);
  const signingOrder = wadeSigned ? "wade_first" : "client_first";
  const documentHash = canonicalDocumentHash({
    tier: input.tier,
    leadId: input.leadId,
    wadeSignedAt: current.wade_signed_at,
    clientSignedAt: signedAt,
  });
  const rows = await sql<Row>(
    `update signed_agreements
     set business_name = $2,
         signer_name = $3,
         signer_email = $4,
         client_signed_name = $3,
         client_signed_email = $4,
         client_signature_data = $5,
         client_signed_at = $6,
         client_signed_ip = $7,
         signer_ip = $7,
         user_agent = $8,
         payment_method_pref = $9,
         signed_at_utc = $6,
         signing_order = $10,
         status = $11,
         document_hash = $12,
         tier = $13,
         deposit_cents = $14
     where id = $1
     returning *`,
    [
      current.id,
      input.businessName,
      input.signerName,
      input.signerEmail,
      input.signatureData,
      signedAt,
      input.signerIp || null,
      input.userAgent || null,
      input.paymentMethod,
      signingOrder,
      status,
      documentHash,
      input.tier,
      input.depositCents,
    ],
  );
  return mapRow(rows[0]);
}

export async function createSignedAgreement(input: {
  leadId: string;
  businessName: string;
  signerName: string;
  signerEmail: string;
  tier: AgreementTier;
  depositCents: number;
  paymentMethod: "card" | "ach";
  signerIp: string;
  userAgent: string;
}): Promise<SignedAgreement> {
  return applyClientSignature({
    ...input,
    signatureData: `typed:${input.signerName}`,
  });
}

export async function deleteSignedAgreement(id: string): Promise<void> {
  const ready = await ensureDatabase();
  if (!ready) return;
  await sql("delete from signed_agreements where id = $1", [id]);
}

export function signatureIsValid(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("typed:")) return trimmed.slice(6).trim().length > 1;
  if (trimmed.startsWith("data:image/png;base64,")) return trimmed.length < 280000;
  return false;
}
