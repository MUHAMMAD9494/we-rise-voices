import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { resourceSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify } from "@/lib/utils";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("resources:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, resourceSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const updated = await mutateDb((db) => {
    const idx = db.resources.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    const existing = db.resources[idx];
    const desiredSlug = slugify(d.slug || existing.slug || d.title);
    const slug =
      desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.resources.filter((r) => r.id !== id).map((r) => r.slug)
          );
    const next = {
      ...existing,
      slug,
      title: d.title,
      summary: d.summary,
      summary_ha: d.summary_ha ?? "",
      summary_kr: d.summary_kr ?? "",
      category: d.category,
      language: d.language || "English",
      file_url: d.file_url,
      file_type: d.file_type,
      file_size_label: d.file_size_label,
      published_at: d.published_at,
      featured: d.featured,
      is_published: d.is_published,
      updated_at: new Date().toISOString(),
    };
    db.resources[idx] = next;
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "resource",
      entity_id: id,
      summary: `Updated resource “${next.title}”.`,
    });
    return next;
  });

  if (!updated) return fail("Resource not found.", 404);
  revalidateSite();
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("resources:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.resources.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    const [resItem] = db.resources.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "resource",
      entity_id: id,
      summary: `Deleted resource “${resItem.title}”.`,
    });
    return resItem;
  });

  if (!removed) return fail("Resource not found.", 404);
  revalidateSite();
  return ok({ deleted: true });
}
