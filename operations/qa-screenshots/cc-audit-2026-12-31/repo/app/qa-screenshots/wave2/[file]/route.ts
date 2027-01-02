import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { requestHasValidSession } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "broadway-desktop-fold.png",
  "broadway-desktop-full.png",
  "broadway-mobile-fold.png",
  "jennys-desktop-fold.png",
  "jennys-desktop-full.png",
  "jennys-mobile-fold.png",
  "jv-desktop-fold.png",
  "jv-desktop-full.png",
  "jv-mobile-fold.png",
]);

export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  if (!(await requestHasValidSession(request))) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  const { file } = await context.params;
  if (!ALLOWED.has(file)) {
    return Response.json({ error: "not found" }, { status: 404, headers: { "cache-control": "private, no-store" } });
  }
  const bytes = await readFile(join(process.cwd(), "data/qa-screenshots/wave2", file));
  return new Response(bytes, {
    headers: {
      "content-type": "image/png",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-frame-options": "DENY",
    },
  });
}
