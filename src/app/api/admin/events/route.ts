import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { eventSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify, uid } from "@/lib/utils";
import type { CommunityEvent } from "@/lib/types";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.events);
}

export async function POST(req: Request) {
  const auth = await requireApi("events:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, eventSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const d = parsed.data;

  const created = await mutateDb((db) => {
    const ts = new Date().toISOString();
    const slug = uniqueSlug(
      slugify(d.slug || d.title) || uid("evt"),
      db.events.map((e) => e.slug)
    );
    const ev: CommunityEvent = {
      id: uid("evt"),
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
      rsvps: [],
      created_at: ts,
      updated_at: ts,
    };
    db.events.unshift(ev);
    audit(db, auth.session, {
      action: "CREATE",
      entity: "event",
      entity_id: ev.id,
      summary: `Created community event “${ev.title}”.`,
    });
    return ev;
  });

  revalidateSite();
  return ok(created, 201);
}
