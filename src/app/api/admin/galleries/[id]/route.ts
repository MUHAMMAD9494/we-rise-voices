import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { gallerySchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify, uid } from "@/lib/utils";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("galleries:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, gallerySchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const updated = await mutateDb((db) => {
    const idx = db.galleries.findIndex((g) => g.id === id);
    if (idx < 0) return null;
    const existing = db.galleries[idx];
    const desiredSlug = slugify(d.slug || existing.slug || d.title);
    const slug =
      desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.galleries.filter((g) => g.id !== id).map((g) => g.slug)
          );
    const next = {
      ...existing,
      slug,
      title: d.title,
      summary: d.summary,
      event_date: d.event_date,
      lga_id: d.lga_id,
      programme_id: d.programme_id,
      advocate_ids: d.advocate_ids,
      photos: d.photos.map((p) => ({
        id: p.id || uid("ph"),
        url: p.url,
        caption: p.caption,
        credit: p.credit,
      })),
      is_published: d.is_published,
      updated_at: new Date().toISOString(),
    };
    db.galleries[idx] = next;
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "gallery",
      entity_id: id,
      summary: `Updated photo gallery “${next.title}” (${next.photos.length} photos).`,
    });
    return next;
  });

  if (!updated) return fail("Photo gallery not found.", 404);
  revalidateSite();
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("galleries:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.galleries.findIndex((g) => g.id === id);
    if (idx < 0) return null;
    const [album] = db.galleries.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "gallery",
      entity_id: id,
      summary: `Deleted photo gallery “${album.title}”.`,
    });
    return album;
  });

  if (!removed) return fail("Photo gallery not found.", 404);
  revalidateSite();
  return ok({ deleted: true });
}
