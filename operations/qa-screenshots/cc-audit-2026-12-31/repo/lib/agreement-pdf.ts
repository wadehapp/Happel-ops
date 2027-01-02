import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { AGREEMENT_TEXT, TIERS } from "./agreement";
import type { SignedAgreement } from "./agreement-store";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 72;
const TEXT = rgb(0, 0, 0);
const MUTED = rgb(0.4, 0.4, 0.4);
const RULE = rgb(0.83, 0.83, 0.83);

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }
    const words = paragraph.split(/\s+/);
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width) {
        if (line) lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function formatEt(iso: string): string {
  if (!iso) return "Pending";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Detroit",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

function pngBytes(dataUrl: string): Uint8Array | null {
  const prefix = "data:image/png;base64,";
  if (!dataUrl.startsWith(prefix)) return null;
  return Uint8Array.from(Buffer.from(dataUrl.slice(prefix.length), "base64"));
}

class PdfWriter {
  pdf: PDFDocument;
  page: PDFPage;
  y: number;
  font: PDFFont;
  bold: PDFFont;
  italic: PDFFont;

  constructor(pdf: PDFDocument, page: PDFPage, font: PDFFont, bold: PDFFont, italic: PDFFont) {
    this.pdf = pdf;
    this.page = page;
    this.font = font;
    this.bold = bold;
    this.italic = italic;
    this.y = PAGE_HEIGHT - MARGIN;
  }

  ensure(space: number) {
    if (this.y - space >= MARGIN) return;
    this.page = this.pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.y = PAGE_HEIGHT - MARGIN;
  }

  text(value: string, options?: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; gap?: number }) {
    const size = options?.size ?? 10;
    const font = options?.font ?? this.font;
    const lines = wrap(value, font, size, PAGE_WIDTH - MARGIN * 2);
    for (const line of lines) {
      this.ensure(size + 4);
      this.page.drawText(line || " ", {
        x: MARGIN,
        y: this.y,
        size,
        font,
        color: options?.color ?? TEXT,
      });
      this.y -= size + 4;
    }
    this.y -= options?.gap ?? 0;
  }

  rule() {
    this.ensure(12);
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: PAGE_WIDTH - MARGIN, y: this.y },
      thickness: 1,
      color: RULE,
    });
    this.y -= 14;
  }
}

async function drawSignature(
  pdf: PDFDocument,
  writer: PdfWriter,
  label: string,
  name: string,
  detail: string,
  signatureData: string,
  signedAt: string,
) {
  writer.ensure(92);
  writer.text(label, { size: 11, font: writer.bold, gap: 2 });
  const png = pngBytes(signatureData);
  if (png) {
    try {
      const image = await pdf.embedPng(png);
      const dims = image.scale(Math.min(180 / image.width, 48 / image.height));
      writer.ensure(dims.height + 8);
      writer.page.drawImage(image, {
        x: MARGIN,
        y: writer.y - dims.height,
        width: dims.width,
        height: dims.height,
      });
      writer.y -= dims.height + 8;
    } catch {
      writer.text(name || "Signed", { size: 16, font: writer.italic });
    }
  } else if (signatureData.startsWith("typed:") || name) {
    writer.text(signatureData.startsWith("typed:") ? signatureData.slice(6) : name, {
      size: 18,
      font: writer.italic,
      color: TEXT,
    });
  } else {
    writer.text("Pending Signature", { size: 12, font: writer.italic, color: MUTED });
  }
  writer.text(name || "Pending Signature", { size: 10, font: writer.bold });
  writer.text(detail, { size: 9, color: MUTED });
  writer.text(signedAt ? `Signed ${signedAt} UTC / ${formatEt(signedAt)}` : "Pending Signature", {
    size: 9,
    color: MUTED,
    gap: 8,
  });
}

export async function renderAgreementPdf(agreement: SignedAgreement): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.TimesRoman);
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const italic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const writer = new PdfWriter(pdf, page, font, bold, italic);
  const tier = TIERS[agreement.tier];
  const deposit = agreement.tier === "starter" ? "$750" : agreement.tier === "flagship" ? "$1,250" : "$1,000";

  writer.text("HAPPEL DIGITAL", { size: 10, font: bold, color: MUTED });
  writer.text("SERVICE AGREEMENT", { size: 16, font: bold, gap: 4 });
  writer.text(`Agreement ID: ${agreement.id}`, { size: 9, color: MUTED });
  writer.text(`Status: ${agreement.status.replaceAll("_", " ")}`, { size: 9, color: MUTED, gap: 6 });
  writer.rule();
  writer.text(`Client business: ${agreement.business_name || "Pending"}`, { size: 10 });
  writer.text(`Tier: ${tier.label} ${tier.setup}`, { size: 10 });
  writer.text(`50% deposit: ${deposit}`, { size: 10 });
  writer.text(`Final 50% due on launch: ${deposit}`, { size: 10 });
  writer.text("Care Plan: $90/mo starting on launch day", { size: 10, gap: 6 });
  writer.rule();

  for (const line of wrap(AGREEMENT_TEXT, font, 9, PAGE_WIDTH - MARGIN * 2)) {
    writer.ensure(13);
    writer.page.drawText(line || " ", { x: MARGIN, y: writer.y, size: 9, font, color: TEXT });
    writer.y -= 12;
  }

  writer.y -= 8;
  writer.rule();
  writer.text("IN WITNESS WHEREOF, the parties have executed this Agreement as of the date set forth below.", {
    size: 10,
    font: bold,
    gap: 6,
  });
  await drawSignature(
    pdf,
    writer,
    "Provider",
    agreement.wade_signed_name || "Wade Happel",
    agreement.wade_signed_title,
    agreement.wade_signature_data,
    agreement.wade_signed_at,
  );
  await drawSignature(
    pdf,
    writer,
    "Client",
    agreement.client_signed_name,
    agreement.client_signed_email || "Email pending",
    agreement.client_signature_data || (agreement.client_signed_name ? `typed:${agreement.client_signed_name}` : ""),
    agreement.client_signed_at,
  );

  writer.rule();
  writer.text("Audit Certificate", { size: 12, font: bold, gap: 4 });
  writer.text(`Agreement ID: ${agreement.id}`, { size: 9 });
  writer.text(`Provider signed UTC: ${agreement.wade_signed_at || "Pending"}`, { size: 9 });
  writer.text(`Provider signed ET: ${formatEt(agreement.wade_signed_at)}`, { size: 9 });
  writer.text(`Provider IP: ${agreement.wade_signed_ip || "Pending"}`, { size: 9 });
  writer.text(`Client signed UTC: ${agreement.client_signed_at || "Pending"}`, { size: 9 });
  writer.text(`Client signed ET: ${formatEt(agreement.client_signed_at)}`, { size: 9 });
  writer.text(`Client IP: ${agreement.client_signed_ip || "Pending"}`, { size: 9 });
  writer.text(`SHA-256 document hash: ${agreement.document_hash}`, { size: 8, gap: 2 });
  writer.text(`Agreement version: ${agreement.agreement_version}`, { size: 8 });

  return pdf.save();
}
