import { makeCollectionHandlers } from "@/lib/crud";
import { mediaSchema } from "@/lib/validators";
import { detectPlatform, getEmbed } from "@/lib/embeds";
import { uniqueSlug } from "@/lib/api";
import { slugify } from "@/lib/utils";
import type { MediaItem } from "@/lib/types";

export const mediaCrud = makeCollectionHandlers<
  typeof mediaSchema._output,
  MediaItem
>({
  collection: "media",
  entity: "media",
  permission: "media:write",
  idPrefix: "med",
  schema: mediaSchema,
  label: (r) => r.title,
  apply: (db, input, existing) => {
    const platform = detectPlatform(input.video_url);
    const embed = getEmbed(input.video_url);
    const desiredSlug = slugify(input.slug || existing?.slug || input.title);
    const slug =
      existing && desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.media.filter((m) => m.id !== existing?.id).map((m) => m.slug)
          );
    return {
      slug,
      title: input.title,
      description: input.description,
      thumbnail_url: input.thumbnail_url || embed.thumbnail || existing?.thumbnail_url || null,
      video_url: input.video_url,
      platform,
      category: input.category,
      language: input.language || "English",
      format: input.format,
      published_at: input.published_at,
      programme_id: input.programme_id,
      lga_id: input.lga_id,
      advocate_ids: input.advocate_ids,
      summary_ha: input.summary_ha ?? "",
      summary_kr: input.summary_kr ?? "",
      featured: input.featured,
      is_published: input.is_published,
      is_sample: false,
    };
  },
  revalidate: ["/", "/media", "/programmes", "/advocates"],
});
