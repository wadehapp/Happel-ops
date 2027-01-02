import type { OutreachDraft } from "./types";

const HEADING = /^###\s+(\d+)\.\s+(.+)$/;
const LEAD_ID = /`([a-z0-9]+(?:-[a-z0-9]+)*)`/;

export function parseOutreachDrafts(markdown: string): OutreachDraft[] {
  const lines = markdown.split(/\r?\n/);
  const drafts: OutreachDraft[] = [];
  let batch: "A" | "B" | null = null;
  let current: { index: number; heading: string; leadId: string; lines: string[] } | null = null;

  const flush = () => {
    if (!current || !batch) return;
    const block = current.lines.join("\n").trim();
    const meta = current.lines
      .filter((line) => line.startsWith("- **"))
      .map((line) => line.replace(/^- /, "").trim());
    const quoted = current.lines
      .filter((line) => line.startsWith(">"))
      .map((line) => line.replace(/^>\s?/, ""));
    const rawBody = (quoted.length > 0 ? quoted.join("\n") : block).trim();
    const body = rawBody
      .replace(/\*\*/g, "")
      .replace(/`/g, "")
      .trim();
    const subjectMatch = body.match(/^Subject:\s*(.+)$/m);
    const subject = subjectMatch?.[1]?.trim() ?? "";
    const sendBody = body
      .replace(/^Subject:\s*.+$/m, "")
      .replace(/^Body:\s*$/m, "")
      .replace(/^Draft (?:FB DM|IG DM|DM \/ Walk-In Opener|Phone \/ Text Follow-Up|[^:\n]+):\s*$/m, "")
      .replace(/^\s+/, "")
      .trim();
    drafts.push({
      leadId: current.leadId,
      batch,
      index: current.index,
      heading: current.heading,
      meta,
      body,
      subject,
      sendBody,
      isEmailDraft: Boolean(subject && sendBody),
    });
    current = null;
  };

  for (const line of lines) {
    if (line.startsWith("## Batch A")) {
      flush();
      batch = "A";
      continue;
    }
    if (line.startsWith("## Batch B")) {
      flush();
      batch = "B";
      continue;
    }
    if (line.startsWith("## ") && !line.startsWith("## Batch")) {
      flush();
      batch = null;
      continue;
    }

    const headingMatch = line.match(HEADING);
    if (headingMatch && batch) {
      flush();
      const heading = headingMatch[2].trim();
      const idMatch = heading.match(LEAD_ID);
      current = {
        index: Number(headingMatch[1]),
        heading,
        leadId: idMatch?.[1] ?? "",
        lines: [],
      };
      continue;
    }

    if (current) current.lines.push(line);
  }

  flush();
  return drafts.filter((draft) => draft.leadId);
}

export function batchForLead(leadId: string, drafts: OutreachDraft[]): "A" | "B" | "unbatched" {
  const match = drafts.find((draft) => draft.leadId === leadId);
  if (!match) return "unbatched";
  return match.batch;
}
