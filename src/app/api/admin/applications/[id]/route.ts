import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { applicationUpdateSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("applications:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, applicationUpdateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const updated = await mutateDb((db) => {
    const app = db.applications.find((a) => a.id === id);
    if (!app) return null;
    app.status = parsed.data.status;
    app.admin_notes = parsed.data.admin_notes;
    app.updated_at = new Date().toISOString();
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "application",
      entity_id: id,
      summary: `Updated advocate application for “${app.full_name}” -> ${app.status}.`,
    });
    return app;
  });

  return updated ? ok(updated) : fail("Application not found.", 404);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("applications:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.applications.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    const [app] = db.applications.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "application",
      entity_id: id,
      summary: `Deleted advocate application from “${app.full_name}”.`,
    });
    return app;
  });

  return removed ? ok({ deleted: true }) : fail("Application not found.", 404);
}
