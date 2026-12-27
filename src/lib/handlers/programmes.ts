import { makeCollectionHandlers } from "@/lib/crud";
import { programmeSchema } from "@/lib/validators";
import { uniqueSlug } from "@/lib/api";
import { slugify } from "@/lib/utils";
import type { Programme } from "@/lib/types";

export const programmeCrud = makeCollectionHandlers<
  typeof programmeSchema._output,
  Programme
>({
  collection: "programmes",
  entity: "programme",
  permission: "programmes:write",
  idPrefix: "prg",
  schema: programmeSchema,
  label: (r) => r.name,
  apply: (db, input, existing) => {
    const desiredSlug = slugify(input.slug || existing?.slug || input.name);
    const slug =
      existing && desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.programmes.filter((p) => p.id !== existing?.id).map((p) => p.slug)
          );
    const prevRevisions = Array.isArray(existing?.revisions) ? existing.revisions : [];
    const note =
      input.revision_note?.trim() ||
      (existing
        ? `Updated programme (${input.is_published ? "published" : "draft"}).`
        : `Created programme (${input.is_published ? "published" : "draft"}).`);
    const revisions = [
      { at: new Date().toISOString(), by: "Administrator", note },
      ...prevRevisions,
    ].slice(0, 40);

    return {
      slug,
      name: input.name,
      tagline: input.tagline,
      category: input.category || existing?.category || "",
      status_label: input.status_label || existing?.status_label || "",
      geographical_focus: input.geographical_focus || existing?.geographical_focus || "",
      cta_label: input.cta_label || existing?.cta_label || "Explore Programme",
      description: input.description,
      objectives: input.objectives,
      target_audience: input.target_audience,
      cover_image: input.cover_image,
      gallery: input.gallery,
      media_ids: input.media_ids,
      activities: input.activities,
      partner_ids: input.partner_ids,
      lga_ids: input.lga_ids,
      status: input.status,
      accent: input.accent,
      published_at: input.published_at,
      is_published: input.is_published,
      is_sample: false,
      lura_profile: input.lura_profile ?? existing?.lura_profile,
      revisions,
    };
  },
  onDelete: (db, rec) => {
    for (const m of db.media) {
      if (m.programme_id === rec.id) m.programme_id = null;
    }
  },
  revalidate: ["/", "/programmes", "/media"],
});
