import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { BootSplash } from "@/components/BootSplash";
import { BootSplashCleanup } from "@/components/BootSplashCleanup";
import { loadCrmLeads } from "@/lib/crm-store";
import { OWNER_EMAIL } from "@/lib/dashboard-auth";
import { requireConsoleSession } from "@/lib/require-console-session";
import { loadVentureStatuses } from "@/lib/venture-status";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  await requireConsoleSession("/");
  const [{ leads }, ventures] = await Promise.all([loadCrmLeads(), Promise.resolve(loadVentureStatuses())]);
  const pulse = {
    activeVentures: ventures.filter((venture) => !venture.tabled).length,
    pipelineLeads: leads.length,
    stripeLive: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
  };
  return (
    <>
      <BootSplash />
      <BootSplashCleanup />
      <AppShell viewerName="Wade" viewerEmail={OWNER_EMAIL} viewerInitials="WA" pulse={pulse}>
        {children}
      </AppShell>
    </>
  );
}
