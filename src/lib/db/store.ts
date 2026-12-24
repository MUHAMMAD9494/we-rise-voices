import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { AuditLog, Database, Session } from "../types";
import { buildInitialExecutiveDirector, buildInitialStates, buildSeed } from "./seed";
import { hashPassword } from "../password";
import {
  getBackendSupabase,
  isSupabaseConfigured,
  resetBackendSupabaseCache,
} from "../supabase/server";

/**
 * Dual-mode persistent datastore:
 *  - Production / Cloud mode (when SUPABASE_URL + backend credentials are set):
 *    Persists atomically to Supabase PostgreSQL (`public.wrv_app_state`) with
 *    Row-Level Security and optimistic concurrency (`revision` check).
 *  - Local fallback mode (when Supabase env vars are absent):
 *    Single-writer mutex + atomic tmp-file rename to `data/wrv-db.json`.
 */

const DATA_DIR = process.env.WRV_DATA_DIR
  ? path.resolve(process.env.WRV_DATA_DIR)
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "wrv-db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const SCHEMA_VERSION = 2;
const SUPA_ROW_ID = "main";

type FileCache = { db: Database; mtimeMs: number } | null;
type SupaCache = { db: Database; revision: number; fetchedAt: number } | null;
const g = globalThis as unknown as {
  __wrvCache?: FileCache;
  __wrvSupaState?: SupaCache;
  __wrvLock?: Promise<unknown>;
};

function migrate(db: Database): Database {
  if (!db.version) db.version = 1;
  db.counters ??= { advocate_code: db.advocates.length };
  if (!Array.isArray(db.states) || db.states.length < 37) {
    const existing = new Map((db.states ?? []).map((s) => [s.id, s]));
    db.states = buildInitialStates().map((s) => existing.get(s.id) ?? s);
  }
  if (!db.executive_director) {
    db.executive_director = buildInitialExecutiveDirector();
  }
  if (!Array.isArray(db.applications)) {
    db.applications = [];
  }
  if (!Array.isArray(db.events)) {
    db.events = [];
  }
  if (!Array.isArray(db.resources)) {
    db.resources = [];
  }
  if (!Array.isArray(db.galleries)) {
    db.galleries = [];
  }
  if (!db.analytics) {
    db.analytics = {
      qr_scans_total: 0,
      qr_scans_by_code: {},
      lga_views: {},
      resource_downloads_total: 0,
      updated_at: new Date().toISOString(),
    };
  }
  if (!db.settings.notifications) {
    db.settings.notifications = {
      enabled: false,
      recipient_email: db.settings.contact?.general_email || "",
      notify_on_enquiries: true,
      notify_on_applications: true,
      notify_on_event_rsvps: false,
      webhook_url: "",
    };
  }
  if (!db.settings.whatsapp) {
    db.settings.whatsapp = {
      enabled: false,
      channel_url: "",
      title: "Follow WE RISE VOICES on WhatsApp",
      description:
        "Get official advocacy campaigns, town hall invitations, and youth opportunities across Borno State directly on WhatsApp.",
    };
  }
  db.settings.images = {
    hero_background:
      db.settings.hero?.background_image ||
      db.settings.images?.hero_background ||
      "/images/hero-voices.jpg",
    hero_spotlight: db.settings.images?.hero_spotlight || "/images/recording.jpg",
    home_storytelling: db.settings.images?.home_storytelling || "/images/storytelling.jpg",
    home_workshop: db.settings.images?.home_workshop || "/images/workshop.jpg",
    home_dialogue: db.settings.images?.home_dialogue || "/images/dialogue.jpg",
    about_banner: db.settings.images?.about_banner || "/images/dialogue.jpg",
    support_banner: db.settings.images?.support_banner || "/images/mentorship.jpg",
    default_media_thumbnail:
      db.settings.images?.default_media_thumbnail || "/images/studio.jpg",
    default_programme_cover:
      db.settings.images?.default_programme_cover || "/images/borno-sunrise.jpg",
  };
  for (const ev of db.events) {
    if (!Array.isArray(ev.advocate_ids)) ev.advocate_ids = [];
    ev.summary_ha ??= "";
    ev.summary_kr ??= "";
  }
  for (const m of db.media) {
    if (!Array.isArray(m.advocate_ids)) m.advocate_ids = [];
    m.summary_ha ??= "";
    m.summary_kr ??= "";
  }
  for (const adv of db.advocates) {
    if (!adv.state_id) adv.state_id = "borno";
  }
  db.version = SCHEMA_VERSION;
  return db;
}

async function createInitialSeed(): Promise<Database> {
  const email = (process.env.WRV_ADMIN_EMAIL || "admin@werisevoices.local").toLowerCase();
  const password = process.env.WRV_ADMIN_PASSWORD || "ChangeMe-WRV-2026!";
  return buildSeed({ email, passwordHash: await hashPassword(password) });
}

/* ============================================================================
   SUPABASE POSTGRESQL ADAPTER
============================================================================ */

async function supaFetchRow(retry = true): Promise<{ db: Database; revision: number }> {
  const client = await getBackendSupabase();
  const { data, error } = await client
    .from("wrv_app_state")
    .select("data, revision")
    .eq("id", SUPA_ROW_ID)
    .maybeSingle();

  if (error) {
    if (retry && /jwt|expired|401|auth/i.test(error.message)) {
      resetBackendSupabaseCache();
      return supaFetchRow(false);
    }
    throw new Error(`Supabase read failed: ${error.message}`);
  }

  if (data) {
    const db = migrate(data.data as Database);
    const revision = Number(data.revision) || 1;
    g.__wrvSupaState = { db, revision, fetchedAt: Date.now() };
    return { db, revision };
  }

  // First-run seed into Supabase Postgres
  const seed = await createInitialSeed();
  const { error: insertErr } = await client.from("wrv_app_state").insert({
    id: SUPA_ROW_ID,
    schema_version: SCHEMA_VERSION,
    data: seed,
    revision: 1,
  });

  if (insertErr) {
    // Another serverless instance may have seeded simultaneously — re-read
    const again = await client
      .from("wrv_app_state")
      .select("data, revision")
      .eq("id", SUPA_ROW_ID)
      .single();
    if (again.error || !again.data) {
      throw new Error(`Supabase initial seed failed: ${insertErr.message}`);
    }
    const db = migrate(again.data.data as Database);
    const revision = Number(again.data.revision) || 1;
    g.__wrvSupaState = { db, revision, fetchedAt: Date.now() };
    return { db, revision };
  }

  g.__wrvSupaState = { db: seed, revision: 1, fetchedAt: Date.now() };
  return { db: seed, revision: 1 };
}

async function supaReadDb(): Promise<Database> {
  // Short 1.5s read-through cache for bursts of parallel queries in a single page render
  if (g.__wrvSupaState && Date.now() - g.__wrvSupaState.fetchedAt < 1500) {
    return g.__wrvSupaState.db;
  }
  const { db } = await supaFetchRow();
  return db;
}

async function supaMutateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const MAX_RETRIES = 4;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const { db: current, revision } = await supaFetchRow();
    const draft = structuredClone(current);
    const result = await fn(draft);

    const client = await getBackendSupabase();
    const nextRevision = revision + 1;
    const { data, error } = await client
      .from("wrv_app_state")
      .update({
        schema_version: SCHEMA_VERSION,
        data: draft,
        revision: nextRevision,
        updated_at: new Date().toISOString(),
      })
      .eq("id", SUPA_ROW_ID)
      .eq("revision", revision)
      .select("revision");

    if (error) {
      if (attempt === 0 && /jwt|expired|401|auth/i.test(error.message)) {
        resetBackendSupabaseCache();
        continue;
      }
      throw new Error(`Supabase write failed: ${error.message}`);
    }

    if (data && data.length > 0) {
      g.__wrvSupaState = { db: draft, revision: nextRevision, fetchedAt: Date.now() };
      return result;
    }
    // Optimistic lock conflict — retry with latest state
  }
  throw new Error("Could not save changes due to concurrent edits. Please try again.");
}

/* ============================================================================
   LOCAL JSON FILE ADAPTER (Offline Development Fallback)
============================================================================ */

async function writeAtomic(db: Database) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
  try {
    await fs.rename(tmp, DB_FILE);
  } catch (err) {
    await fs.unlink(tmp).catch(() => undefined);
    throw err;
  }
  const stat = await fs.stat(DB_FILE);
  g.__wrvCache = { db, mtimeMs: stat.mtimeMs };
}

async function initialiseLocal(): Promise<Database> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const db = await createInitialSeed();
  try {
    await writeAtomic(db);
    return db;
  } catch {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return migrate(JSON.parse(raw) as Database);
  }
}

async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = g.__wrvLock ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((r) => (release = r));
  g.__wrvLock = prev.then(() => next);
  await prev.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
  }
}

async function localReadDb(): Promise<Database> {
  try {
    const stat = await fs.stat(DB_FILE);
    if (g.__wrvCache && g.__wrvCache.mtimeMs === stat.mtimeMs) return g.__wrvCache.db;
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const db = migrate(JSON.parse(raw) as Database);
    g.__wrvCache = { db, mtimeMs: stat.mtimeMs };
    return db;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      return withLock(async () => {
        try {
          const raw = await fs.readFile(DB_FILE, "utf-8");
          return migrate(JSON.parse(raw) as Database);
        } catch {
          return initialiseLocal();
        }
      });
    }
    throw err;
  }
}

async function localMutateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  await localReadDb();
  return withLock(async () => {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const draft = migrate(JSON.parse(raw) as Database);
    const result = await fn(draft);
    await writeAtomic(draft);
    return result;
  });
}

/* ============================================================================
   PUBLIC REPOSITORY API
============================================================================ */

export async function readDb(): Promise<Database> {
  if (isSupabaseConfigured()) return supaReadDb();
  return localReadDb();
}

export async function mutateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  if (isSupabaseConfigured()) return supaMutateDb(fn);
  return localMutateDb(fn);
}

export function audit(
  db: Database,
  session: Session | null,
  entry: { action: string; entity: string; entity_id?: string | null; summary: string }
): AuditLog {
  const log: AuditLog = {
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    user_id: session?.userId ?? null,
    user_email: session?.email ?? "system",
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entity_id ?? null,
    summary: entry.summary,
  };
  db.audit_logs.unshift(log);
  if (db.audit_logs.length > 2000) db.audit_logs.length = 2000;
  return log;
}
