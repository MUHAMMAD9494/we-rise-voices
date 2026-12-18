import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { executiveDirectorSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.executive_director);
}

export async function PATCH(req: Request) {
  const auth = await requireApi("content:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, executiveDirectorSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const updated = await mutateDb((db) => {
    db.executive_director = {
      ...parsed.data,
      updated_at: new Date().toISOString(),
    };
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "executive_director",
      entity_id: "profile",
      summary: `Updated Executive Director profile (${parsed.data.full_name}) and welcome popup (${parsed.data.popup_enabled ? `enabled, once per ${parsed.data.popup_frequency}` : "disabled"}).`,
    });
    return db.executive_director;
  });

  revalidateSite();
  return ok(updated);
}
