import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { siteImagesUpdateSchema } from "@/lib/validators";
import { DEFAULT_SITE_IMAGES, resolveSiteImages } from "@/lib/site-images";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(resolveSiteImages(db.settings));
}

/**
 * Updates all editable site-wide editorial photographs (replacing AI default images).
 * Keeps `settings.hero.background_image` automatically synced with `images.hero_background`,
 * and optionally updates any existing media/programme items still pointing to legacy AI paths.
 */
export async function PATCH(req: Request) {
  const auth = await requireApi("content:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, siteImagesUpdateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const { images: incoming, sync_legacy_ai_refs } = parsed.data;

  const result = await mutateDb((db) => {
    const clean = {
      hero_background: incoming.hero_background || DEFAULT_SITE_IMAGES.hero_background,
      hero_spotlight: incoming.hero_spotlight || DEFAULT_SITE_IMAGES.hero_spotlight,
      home_storytelling: incoming.home_storytelling || DEFAULT_SITE_IMAGES.home_storytelling,
      home_workshop: incoming.home_workshop || DEFAULT_SITE_IMAGES.home_workshop,
      home_dialogue: incoming.home_dialogue || DEFAULT_SITE_IMAGES.home_dialogue,
      about_banner: incoming.about_banner || DEFAULT_SITE_IMAGES.about_banner,
      support_banner: incoming.support_banner || DEFAULT_SITE_IMAGES.support_banner,
      default_media_thumbnail:
        incoming.default_media_thumbnail || DEFAULT_SITE_IMAGES.default_media_thumbnail,
      default_programme_cover:
        incoming.default_programme_cover || DEFAULT_SITE_IMAGES.default_programme_cover,
    };

    db.settings.images = clean;
    db.settings.hero.background_image = clean.hero_background;

    let syncedItems = 0;
    if (sync_legacy_ai_refs) {
      const legacyMap: Record<string, string> = {
        "/images/hero-voices.jpg": clean.hero_background,
        "/images/recording.jpg": clean.hero_spotlight,
        "/images/storytelling.jpg": clean.home_storytelling,
        "/images/workshop.jpg": clean.home_workshop,
        "/images/dialogue.jpg":
          clean.about_banner !== "/images/dialogue.jpg"
            ? clean.about_banner
            : clean.home_dialogue,
        "/images/mentorship.jpg": clean.support_banner,
        "/images/studio.jpg": clean.default_media_thumbnail,
        "/images/borno-sunrise.jpg": clean.default_programme_cover,
      };

      for (const m of db.media) {
        if (m.thumbnail_url && legacyMap[m.thumbnail_url] && legacyMap[m.thumbnail_url] !== m.thumbnail_url) {
          m.thumbnail_url = legacyMap[m.thumbnail_url];
          m.updated_at = new Date().toISOString();
          syncedItems++;
        }
      }
      for (const p of db.programmes) {
        if (p.cover_image && legacyMap[p.cover_image] && legacyMap[p.cover_image] !== p.cover_image) {
          p.cover_image = legacyMap[p.cover_image];
          p.updated_at = new Date().toISOString();
          syncedItems++;
        }
      }
    }

    audit(db, auth.session, {
      action: "UPDATE",
      entity: "settings",
      entity_id: "site_images",
      summary: `Updated site editorial photographs${syncedItems > 0 ? ` (and replaced ${syncedItems} legacy AI thumbnails)` : ""}.`,
    });

    return { images: clean, synced_items: syncedItems };
  });

  revalidateSite();
  return ok(result);
}
