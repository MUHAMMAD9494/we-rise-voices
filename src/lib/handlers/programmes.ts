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
    return {
      slug,
      name: input.name,
      tagline: input.tagline,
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
    };
  },
  onDelete: (db, rec) => {
    for (const m of db.media) {
      if (m.programme_id === rec.id) m.programme_id = null;
    }
  },
  revalidate: ["/", "/programmes", "/media"],
});
