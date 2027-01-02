import { processStripeEvent } from "@/lib/stripe-webhook";
import { verifyStripeSignature } from "@/lib/stripe-signature";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) {
    return Response.json({ error: "STRIPE_WEBHOOK_SECRET not configured" }, { status: 503, headers: NO_STORE });
  }

  const rawBody = await request.text();
  const verified = verifyStripeSignature(rawBody, request.headers.get("stripe-signature"), secret);
  if (!verified.ok) {
    return Response.json({ error: verified.error }, { status: verified.status, headers: NO_STORE });
  }

  try {
    const event = JSON.parse(rawBody) as {
      id?: string;
      type?: string;
      created?: number;
      account?: string;
      livemode?: boolean;
      data?: { object?: Record<string, unknown> };
    };
    const result = await processStripeEvent({
      id: String(event.id ?? ""),
      type: String(event.type ?? ""),
      created: typeof event.created === "number" ? event.created : undefined,
      account: typeof event.account === "string" ? event.account : "",
      livemode: Boolean(event.livemode),
      data: event.data,
    });
    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "invalid stripe event" },
      { status: 400, headers: NO_STORE },
    );
  }
}
