import "server-only";
import { revalidatePath } from "next/cache";
import type { ZodType, ZodTypeDef } from "zod";
import { audit, mutateDb, readDb } from "./db/store";
import { requireApi } from "./auth";
import { fail, ok, parseJson } from "./api";
import type { Database, Session } from "./types";
import type { Permission } from "./rbac";
import { uid } from "./utils";

type Collection = "media" | "programmes" | "partners";

interface CrudConfig<Input, Rec extends { id: string; created_at: string; updated_at: string }> {
  collection: Collection;
  entity: string;
  permission: Permission;
  idPrefix: string;
  schema: ZodType<Input, ZodTypeDef, unknown>;
  label: (r: Rec) => string;
  /** Build/patch the stored record from validated input. */
  apply: (db: Database, input: Input, existing: Rec | null) => Omit<Rec, "id" | "created_at" | "updated_at"> & Partial<Rec>;
  onDelete?: (db: Database, rec: Rec) => void;
  revalidate: string[];
}

function revalidateAll(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p, p.includes("[") ? "page" : "layout");
    } catch {
      /* ignore */
    }
  }
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function makeCollectionHandlers<Input, Rec extends { id: string; created_at: string; updated_at: string }>(
  cfg: CrudConfig<Input, Rec>
) {
  const list = (db: Database) => db[cfg.collection] as unknown as Rec[];

  async function POST(req: Request) {
    const auth = await requireApi(cfg.permission, { mutation: true });
    if ("error" in auth) return fail(auth.error, auth.status);
    const parsed = await parseJson(req, cfg.schema);
    if ("error" in parsed) return fail(parsed.error, 422);
    try {
      const rec = await mutateDb((db) => {
        const ts = new Date().toISOString();
        const built = cfg.apply(db, parsed.data, null);
        const record = { ...built, id: uid(cfg.idPrefix), created_at: ts, updated_at: ts } as unknown as Rec;
        list(db).unshift(record);
        audit(db, auth.session, { action: "CREATE", entity: cfg.entity, entity_id: record.id, summary: `Created ${cfg.entity} “${cfg.label(record)}”.` });
        return record;
      });
      revalidateAll(cfg.revalidate);
      return ok(rec, 201);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      throw e;
    }
  }

  async function GET_ONE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
    const auth = await requireApi("dashboard:view");
    if ("error" in auth) return fail(auth.error, auth.status);
    const { id } = await ctx.params;
    const db = await readDb();
    const rec = list(db).find((r) => r.id === id);
    return rec ? ok(rec) : fail("Not found.", 404);
  }

  async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
    const auth = await requireApi(cfg.permission, { mutation: true });
    if ("error" in auth) return fail(auth.error, auth.status);
    const { id } = await ctx.params;
    const parsed = await parseJson(req, cfg.schema);
    if ("error" in parsed) return fail(parsed.error, 422);
    try {
      const rec = await mutateDb((db) => {
        const arr = list(db);
        const idx = arr.findIndex((r) => r.id === id);
        if (idx < 0) throw new HttpError(404, "Not found.");
        const existing = arr[idx];
        const built = cfg.apply(db, parsed.data, existing);
        const updated = { ...existing, ...built, id, updated_at: new Date().toISOString() } as Rec;
        arr[idx] = updated;
        audit(db, auth.session, { action: "UPDATE", entity: cfg.entity, entity_id: id, summary: `Updated ${cfg.entity} “${cfg.label(updated)}”.` });
        return updated;
      });
      revalidateAll(cfg.revalidate);
      return ok(rec);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      throw e;
    }
  }

  async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
    const auth = await requireApi(cfg.permission, { mutation: true });
    if ("error" in auth) return fail(auth.error, auth.status);
    const { id } = await ctx.params;
    try {
      await mutateDb((db) => {
        const arr = list(db);
        const idx = arr.findIndex((r) => r.id === id);
        if (idx < 0) throw new HttpError(404, "Not found.");
        const [rec] = arr.splice(idx, 1);
        cfg.onDelete?.(db, rec);
        audit(db, auth.session, { action: "DELETE", entity: cfg.entity, entity_id: id, summary: `Deleted ${cfg.entity} “${cfg.label(rec)}”.` });
      });
      revalidateAll(cfg.revalidate);
      return ok({ deleted: true });
    } catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      throw e;
    }
  }

  return { POST, GET_ONE, PATCH, DELETE };
}

export function revalidateSite() {
  revalidateAll(["/"]);
}

export type { Session };
