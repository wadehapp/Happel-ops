import { redirect } from "next/navigation";
import { currentRequestHasValidSession, safeNextPath } from "./dashboard-auth";

export async function requireConsoleSession(nextPath = "/"): Promise<void> {
  const ok = await currentRequestHasValidSession();
  if (!ok) {
    redirect(`/login?next=${encodeURIComponent(safeNextPath(nextPath))}`);
  }
}
