import { CrmRepliesView } from "@/components/CrmRepliesView";
import { listInboxMessages } from "@/lib/inbox-sorter";
import { requireConsoleSession } from "@/lib/require-console-session";

export const dynamic = "force-dynamic";

export default async function CrmRepliesPage() {
  await requireConsoleSession("/crm/replies");
  const messages = await listInboxMessages();
  return (
    <main>
      <CrmRepliesView initialMessages={messages} />
    </main>
  );
}
