import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { eventSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify } from "@/lib/utils";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("events:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, eventSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const updated = await mutateDb((db) => {
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const existing = db.events[idx];
    const desiredSlug = slugify(d.slug || existing.slug || d.title);
    const slug =
      desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.events.filter((e) => e.id !== id).map((e) => e.slug)
          );
    const next = {
      ...existing,
      slug,
      title: d.title,
      summary: d.summary,
      description: d.description,
      category: d.category,
      start_date: d.start_date,
      end_date: d.end_date,
      location_label: d.location_label,
      state_id: d.state_id || "borno",
      lga_id: d.lga_id,
      cover_image: d.cover_image,
      registration_open: d.registration_open,
      registration_url: d.registration_url,
      attendance_count: d.attendance_count,
      status: d.status,
      is_published: d.is_published,
      advocate_ids: d.advocate_ids ?? [],
      summary_ha: d.summary_ha ?? "",
      summary_kr: d.summary_kr ?? "",
      updated_at: new Date().toISOString(),
    };
    db.events[idx] = next;
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "event",
      entity_id: id,
      summary: `Updated community event “${next.title}” (${next.status}).`,
    });
    return next;
  });

  if (!updated) return fail("Event not found.", 404);
  revalidateSite();
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("events:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const [ev] = db.events.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "event",
      entity_id: id,
      summary: `Deleted community event “${ev.title}”.`,
    });
    return ev;
  });

  if (!removed) return fail("Event not found.", 404);
  revalidateSite();
  return ok({ deleted: true });
}
