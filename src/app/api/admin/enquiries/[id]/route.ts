import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { enquiryUpdateSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("enquiries:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, enquiryUpdateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const updated = await mutateDb((db) => {
    const enq = db.enquiries.find((e) => e.id === id);
    if (!enq) return null;
    enq.status = parsed.data.status;
    enq.internal_notes = parsed.data.internal_notes;
    enq.updated_at = new Date().toISOString();
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "enquiry",
      entity_id: id,
      summary: `Marked enquiry from ${enq.full_name} as ${enq.status}.`,
    });
    return enq;
  });

  if (!updated) return fail("Enquiry not found.", 404);
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("enquiries:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.enquiries.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const [enq] = db.enquiries.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "enquiry",
      entity_id: id,
      summary: `Deleted enquiry from ${enq.full_name}.`,
    });
    return enq;
  });

  if (!removed) return fail("Enquiry not found.", 404);
  return ok({ deleted: true });
}
