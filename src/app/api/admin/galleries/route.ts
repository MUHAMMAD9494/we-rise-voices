import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { gallerySchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify, uid } from "@/lib/utils";
import type { GalleryAlbum } from "@/lib/types";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.galleries ?? []);
}

export async function POST(req: Request) {
  const auth = await requireApi("galleries:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, gallerySchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const created = await mutateDb((db) => {
    const ts = new Date().toISOString();
    const slug = uniqueSlug(
      slugify(d.slug || d.title) || uid("gal"),
      (db.galleries ?? []).map((g) => g.slug)
    );
    const album: GalleryAlbum = {
      id: uid("gal"),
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
      created_at: ts,
      updated_at: ts,
    };
    db.galleries.unshift(album);
    audit(db, auth.session, {
      action: "CREATE",
      entity: "gallery",
      entity_id: album.id,
      summary: `Created photo gallery “${album.title}” (${album.photos.length} photos).`,
    });
    return album;
  });

  revalidateSite();
  return ok(created, 201);
}
