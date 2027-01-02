import { redirect } from "next/navigation";
import { requireConsoleSession } from "@/lib/require-console-session";

export default async function BrandRedirectPage() {
  await requireConsoleSession("/brand");
  redirect("/ventures");
}
