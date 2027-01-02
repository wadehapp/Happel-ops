export const BUILD_CHECKLIST = [
  { id: "agreement_sent", label: "Agreement sent", auto: false },
  { id: "agreement_signed", label: "Agreement signed", auto: true },
  { id: "deposit_paid", label: "50% deposit paid", auto: true },
  { id: "intake_received", label: "Intake received", auto: false },
  { id: "build_in_progress", label: "Build in progress", auto: false },
  { id: "preview_sent", label: "Preview sent", auto: false },
  { id: "revisions_done", label: "Revisions done", auto: false },
  { id: "final_payment_care_plan", label: "Final payment and Care Plan", auto: false },
] as const;

export type BuildChecklistId = (typeof BUILD_CHECKLIST)[number]["id"];

export type BuildChecklist = Partial<Record<BuildChecklistId, boolean>>;

const MANUAL_IDS = new Set<string>(BUILD_CHECKLIST.filter((item) => !item.auto).map((item) => item.id));

export function parseBuildChecklist(value: unknown): BuildChecklist {
  let raw: unknown = value;
  if (typeof value === "string" && value.trim()) {
    try {
      raw = JSON.parse(value);
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const next: BuildChecklist = {};
  for (const item of BUILD_CHECKLIST) {
    if ((raw as Record<string, unknown>)[item.id] === true) next[item.id] = true;
  }
  return next;
}

export function manualChecklistPatch(value: unknown): BuildChecklist {
  const parsed = parseBuildChecklist(value);
  const next: BuildChecklist = {};
  for (const id of MANUAL_IDS) {
    if (parsed[id as BuildChecklistId]) next[id as BuildChecklistId] = true;
  }
  return next;
}
