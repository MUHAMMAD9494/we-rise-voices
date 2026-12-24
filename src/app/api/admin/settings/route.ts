import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { settingsSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.settings);
}

export async function PATCH(req: Request) {
  const auth = await requireApi("content:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, settingsSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const updated = await mutateDb((db) => {
    const mergedImages = {
      ...(db.settings.images ?? {}),
      ...(parsed.data.images ?? {}),
      hero_background:
        parsed.data.hero.background_image ||
        parsed.data.images?.hero_background ||
        db.settings.images?.hero_background ||
        "/images/hero-voices.jpg",
    };
    db.settings = {
      ...db.settings,
      ...parsed.data,
      notifications: parsed.data.notifications ?? db.settings.notifications,
      whatsapp: parsed.data.whatsapp ?? db.settings.whatsapp,
      images: mergedImages as typeof db.settings.images,
    };
    audit(db, auth.session, {
      action: "UPDATE",
      entity: "settings",
      entity_id: "site",
      summary: "Updated website content, branding and configuration.",
    });
    return db.settings;
  });

  revalidateSite();
  return ok(updated);
}
