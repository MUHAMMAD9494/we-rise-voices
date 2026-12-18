import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { statsSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { computeStats } from "@/lib/queries";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok({ stats: db.stats, resolved: computeStats(db) });
}

export async function PATCH(req: Request) {
  const auth = await requireApi("stats:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, statsSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const result = await mutateDb((db) => {
    db.stats = parsed.data;
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "stats",
      entity_id: "impact",
      summary: "Updated homepage impact statistics configuration.",
    });
    return { stats: db.stats, resolved: computeStats(db) };
  });

  revalidateSite();
  return ok(result);
}
