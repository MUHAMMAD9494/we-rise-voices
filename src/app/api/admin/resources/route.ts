import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { resourceSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify, uid } from "@/lib/utils";
import type { ResourceItem } from "@/lib/types";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.resources ?? []);
}

export async function POST(req: Request) {
  const auth = await requireApi("resources:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, resourceSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const created = await mutateDb((db) => {
    const ts = new Date().toISOString();
    const slug = uniqueSlug(
      slugify(d.slug || d.title) || uid("res"),
      (db.resources ?? []).map((r) => r.slug)
    );
    const item: ResourceItem = {
      id: uid("res"),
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
      download_count: 0,
      featured: d.featured,
      is_published: d.is_published,
      created_at: ts,
      updated_at: ts,
    };
    db.resources.unshift(item);
    audit(db, auth.session, {
      action: "CREATE",
      entity: "resource",
      entity_id: item.id,
      summary: `Published resource “${item.title}” (${item.category}).`,
    });
    return item;
  });

  revalidateSite();
  return ok(created, 201);
}
