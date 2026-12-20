import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { fail, ok, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { slugify, uid } from "@/lib/utils";
import type { Advocate } from "@/lib/types";

/**
 * Converts an approved Advocate Application into a Draft Advocate profile.
 * Safeguarding: private phone/email are NEVER copied onto the public advocate record,
 * and the new profile starts unpublished until an admin uploads the approved portrait
 * and verifies final consent.
 */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("advocates:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  let errState: { msg: string; status: number } | null = null;

  const created = await mutateDb((db) => {
    const app = db.applications.find((a) => a.id === id);
    if (!app) {
      errState = { msg: "Application not found.", status: 404 };
      return null;
    }
    if (app.converted_advocate_id) {
      errState = { msg: "This application has already been converted into an advocate profile.", status: 409 };
      return null;
    }

    const st = db.states.find((s) => s.id === (app.state_id || "borno")) ?? db.states.find((s) => s.id === "borno");
    const stateId = st?.id ?? "borno";
    const stateAbbr = st?.abbr || "BO";
    const lga = stateId === "borno" ? db.lgas.find((l) => l.id === app.lga_id) ?? db.lgas[0] : null;

    db.counters.advocate_code = (db.counters.advocate_code || db.advocates.length) + 1;
    const code = `WRV-${stateAbbr}-${String(db.counters.advocate_code).padStart(4, "0")}`;
    const slug = uniqueSlug(
      slugify(app.full_name) || code.toLowerCase(),
      db.advocates.map((a) => a.slug)
    );
    const ts = new Date().toISOString();

    const advocate: Advocate = {
      id: uid("adv"),
      slug,
      code,
      full_name: app.full_name,
      position: "Youth Advocate",
      leadership: "advocate",
      state_id: stateId,
      lga_id: stateId === "borno" ? lga?.id ?? "maiduguri" : app.lga_id,
      state: st?.official_name ?? "Borno State",
      short_bio: app.motivation.slice(0, 220),
      biography: [app.motivation, app.experience].filter(Boolean).join("\n\n"),
      education_stage: app.education_stage,
      interests: app.interests,
      languages: app.languages,
      show_languages: app.languages.length > 0,
      photo_url: null,
      photo_public: true,
      contributions: [],
      socials: [],
      socials_approved: false,
      status: "active",
      is_published: false, // Starts as draft until admin verifies final consent & photo
      is_restricted: false,
      featured: false,
      joined_on: ts.slice(0, 10),
      consent: {
        consent_obtained: false,
        consent_date: null,
        is_minor: app.is_minor,
        guardian_consent: false,
        notes: app.is_minor
          ? `Converted from application ${app.id}. Guardian listed: ${app.guardian_name}. Verify signed guardian consent before publishing.`
          : `Converted from application ${app.id}. Confirm signed publication consent before publishing.`,
      },
      is_sample: false,
      created_at: ts,
      updated_at: ts,
    };

    db.advocates.unshift(advocate);
    app.status = "converted";
    app.converted_advocate_id = advocate.id;
    app.updated_at = ts;

    audit(db, auth.session, {
      action: "CREATE",
      entity: "advocate",
      entity_id: advocate.id,
      summary: `Converted application from “${app.full_name}” into draft advocate ${advocate.code}.`,
    });

    return { advocate, application: app };
  });

  if (errState) return fail((errState as { msg: string; status: number }).msg, (errState as { msg: string; status: number }).status);
  revalidateSite();
  return ok(created, 201);
}
