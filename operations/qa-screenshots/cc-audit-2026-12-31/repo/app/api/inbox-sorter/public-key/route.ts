import { publicSorterKey } from "@/lib/inbox-sorter";

export const dynamic = "force-dynamic";

export async function GET() {
  const key = await publicSorterKey();
  return Response.json(key, {
    headers: {
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
