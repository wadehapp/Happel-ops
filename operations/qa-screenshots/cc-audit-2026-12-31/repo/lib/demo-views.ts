import { ensureDatabase, sql } from "./db";

export const DEMO_SLUGS = [
  "taqueria-san-jose",
  "sandys-donuts",
  "touch-nails-spa",
  "rayos-taqueria",
  "nails-and-spa",
  "jv-nails-spa",
  "broadway-bar",
  "dvine-nails",
  "uniquecutz-barbershop",
  "taquero-mucho",
  "fabulous-nails",
  "dream-cut-barber-shop",
  "lush-nail-bar",
  "serenity-nails",
  "aguila-real",
  "forest-nails",
  "los-portales",
] as const;

const DEMO_SET = new Set<string>(DEMO_SLUGS);

const BOT_MARKERS = [
  "facebookexternalhit",
  "facebot",
  "slackbot",
  "twitterbot",
  "whatsapp",
  "discordbot",
  "linkedinbot",
  "telegrambot",
  "googlebot",
  "bingbot",
  "applebot",
  "imessage",
  "preview",
  "bot",
  "crawler",
  "spider",
  "curl",
  "python-requests",
];

export function isDemoSlug(value: string): boolean {
  return DEMO_SET.has(value);
}

export function demoOriginAllowed(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (!host.endsWith(".apps.grok.bot")) return false;
    const slug = host.slice(0, -".apps.grok.bot".length);
    return DEMO_SET.has(slug);
  } catch {
    return false;
  }
}

export function isIgnoredDemoAgent(userAgent: string): boolean {
  const value = userAgent.toLowerCase();
  if (!value) return true;
  return BOT_MARKERS.some((marker) => value.includes(marker));
}

export async function recordDemoView(demo: string, isTest: boolean): Promise<void> {
  await ensureDatabase();
  await sql("insert into demo_views (demo, is_test) values ($1, $2)", [demo, isTest]);
}

export async function loadDemoViewCounts(): Promise<
  Record<string, { views: number; test_views: number; last_viewed_at: string | null }>
> {
  await ensureDatabase();
  const rows = await sql<{
    demo: string;
    views: string | number;
    test_views: string | number;
    last_viewed_at: Date | string | null;
  }>(
    `select demo,
            count(*) filter (where is_test = false) as views,
            count(*) filter (where is_test = true) as test_views,
            max(viewed_at) as last_viewed_at
     from demo_views
     group by demo`,
  );
  const counts: Record<string, { views: number; test_views: number; last_viewed_at: string | null }> = {};
  for (const slug of DEMO_SLUGS) {
    counts[slug] = { views: 0, test_views: 0, last_viewed_at: null };
  }
  for (const row of rows) {
    if (!DEMO_SET.has(row.demo)) continue;
    counts[row.demo] = {
      views: Number(row.views) || 0,
      test_views: Number(row.test_views) || 0,
      last_viewed_at: row.last_viewed_at ? new Date(row.last_viewed_at).toISOString() : null,
    };
  }
  return counts;
}
