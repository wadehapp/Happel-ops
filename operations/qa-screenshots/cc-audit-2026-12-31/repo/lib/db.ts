import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbReady?: Promise<void>;
};

export function hasDatabaseUrl(): boolean {
  return databaseUrl !== "";
}

export type SqlFn = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }

  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }

  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files.filter((name) => !done.has(name))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

export async function ensureDatabase(): Promise<boolean> {
  try {
    cache.dbReady ??= (async () => {
      await sql("select 1 as ok");
      const tables = await sql<{
        leads: boolean;
        finance: boolean;
        stripe: boolean;
        auth: boolean;
        movements: boolean;
        agreements: boolean;
        audit: boolean;
        deposit_status: boolean;
        two_party: boolean;
        sign_token: boolean;
        checkout_self_test: boolean;
        demo_views: boolean;
        crm_stages: boolean;
        build_checklist: boolean;
      }>(
        `select
           exists (select 1 from information_schema.tables where table_name = 'leads') as leads,
           exists (select 1 from information_schema.tables where table_name = 'finance_snapshots') as finance,
           exists (select 1 from information_schema.tables where table_name = 'stripe_webhook_events') as stripe,
           exists (select 1 from information_schema.tables where table_name = 'auth_sessions') as auth,
           exists (select 1 from information_schema.tables where table_name = 'stripe_financial_movements') as movements,
           exists (select 1 from information_schema.tables where table_name = 'signed_agreements') as agreements,
           exists (select 1 from information_schema.tables where table_name = 'stripe_audit_log') as audit,
           exists (
             select 1 from information_schema.columns
             where table_name = 'leads' and column_name = 'deposit_status'
           ) as deposit_status,
           exists (
             select 1 from information_schema.columns
             where table_name = 'signed_agreements' and column_name = 'document_hash'
           ) as two_party,
           exists (
             select 1 from information_schema.columns
             where table_name = 'leads' and column_name = 'sign_token'
           ) as sign_token,
           exists (select 1 from information_schema.tables where table_name = 'checkout_self_test') as checkout_self_test,
           exists (select 1 from information_schema.tables where table_name = 'demo_views') as demo_views,
           exists (
             select 1 from information_schema.columns
             where table_name = 'leads' and column_name = 'demo_status'
           ) as crm_stages,
           exists (
             select 1 from information_schema.columns
             where table_name = 'leads' and column_name = 'build_checklist'
           ) as build_checklist`,
      );
      const pending: string[] = [];
      if (!tables[0]?.leads) pending.push("migrations/001_crm.sql");
      if (!tables[0]?.finance) pending.push("migrations/002_finance_snapshots.sql");
      if (!tables[0]?.stripe) pending.push("migrations/003_stripe_webhook_events.sql");
      if (!tables[0]?.auth) pending.push("migrations/004_auth_and_stripe_keys.sql");
      if (!tables[0]?.movements || !tables[0]?.agreements) pending.push("migrations/005_webhook_v21_and_agreements.sql");
      if (!tables[0]?.audit || !tables[0]?.deposit_status) pending.push("migrations/006_stripe_os_wave1.sql");
      if (tables[0]?.agreements && !tables[0]?.two_party) pending.push("migrations/008_two_party_agreements.sql");
      if (tables[0]?.leads && !tables[0]?.sign_token) pending.push("migrations/009_lead_sign_tokens.sql");
      if (!tables[0]?.checkout_self_test || !tables[0]?.demo_views) {
        pending.push("migrations/010_checkout_self_test_and_demo_views.sql");
      }
      if (tables[0]?.leads && !tables[0]?.crm_stages) {
        pending.push("migrations/011_crm_stages_and_replies.sql");
      }
      if (tables[0]?.leads && !tables[0]?.build_checklist) {
        pending.push("migrations/012_full_website_build.sql");
      }
      for (const file of pending) {
        const migration = await readFile(file, "utf8");
        if (databaseUrl !== "") {
          cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
          await cache.dbPool.query(migration);
        } else {
          const db = await cache.dbLocal;
          await db?.exec(migration);
        }
      }
    })().catch((error: unknown) => {
      cache.dbReady = undefined;
      throw error;
    });
    await cache.dbReady;
    return true;
  } catch {
    return false;
  }
}

export async function withTransaction<T>(fn: (tx: SqlFn) => Promise<T>): Promise<T> {
  const ready = await ensureDatabase();
  if (!ready) throw new Error("database unavailable");

  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    const client = await cache.dbPool.connect();
    try {
      await client.query("BEGIN");
      const tx: SqlFn = async (text, params = []) => (await client.query(text, params)).rows;
      const result = await fn(tx);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  const db = await cache.dbLocal;
  if (!db) throw new Error("database unavailable");
  return db.transaction(async (tx) => {
    const sqlTx: SqlFn = async (text, params = []) => (await tx.query(text, params)).rows as never;
    return fn(sqlTx);
  });
}
