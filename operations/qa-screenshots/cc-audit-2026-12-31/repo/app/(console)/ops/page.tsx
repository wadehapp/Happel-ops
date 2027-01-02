import { redirect } from "next/navigation";
import { requireConsoleSession } from "@/lib/require-console-session";

export default async function OpsRedirectPage() {
  await requireConsoleSession("/ops");
  redirect("/ventures");
}
