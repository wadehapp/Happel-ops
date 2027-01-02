import { CrmBoard } from "@/components/CrmBoard";
import { loadSignedAgreementsByLead } from "@/lib/agreement-store";
import { loadCrmLeads } from "@/lib/crm-store";
import { requireConsoleSession } from "@/lib/require-console-session";

export const dynamic = "force-dynamic";

export default async function CrmPage({
  searchParams,
}: {
  searchParams: Promise<{ venture?: string; stage?: string }>;
}) {
  await requireConsoleSession("/crm");
  const params = await searchParams;
  const [{ leads }, agreements] = await Promise.all([loadCrmLeads(), loadSignedAgreementsByLead()]);

  return (
    <main>
      <CrmBoard
        leads={leads}
        agreements={agreements}
        initialVenture={params.venture || "all"}
        initialStage={params.stage || "researching"}
      />
    </main>
  );
}
