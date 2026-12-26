import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { advocateSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { publicationBlockers } from "@/lib/queries";
import { slugify, uid } from "@/lib/utils";
import type { Advocate } from "@/lib/types";

export async function GET() {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.advocates);
}

export async function POST(req: Request) {
  const auth = await requireApi("advocates:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, advocateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const input = parsed.data;

  if (input.is_published) {
    const blockers = publicationBlockers(input);
    if (blockers.length > 0) {
      return fail(`Cannot publish profile: ${blockers.join(" ")}`, 422);
    }
  }

  const created = await mutateDb((db) => {
    const stateRec = db.states.find((s) => s.id === (input.state_id || "borno"));
    if (!stateRec) throw new Error("INVALID_STATE");

    const lga = stateRec.id === "borno" ? db.lgas.find((l) => l.id === input.lga_id) : null;
    if (stateRec.id === "borno" && !lga) throw new Error("INVALID_LGA");

    db.counters.advocate_code = (db.counters.advocate_code || db.advocates.length) + 1;
    const code = `WRV-${stateRec.abbr}-${String(db.counters.advocate_code).padStart(4, "0")}`;
    const slug = uniqueSlug(
      slugify(input.slug || input.full_name),
      db.advocates.map((a) => a.slug)
    );
    const ts = new Date().toISOString();

    const advocate: Advocate = {
      id: uid("adv"),
      slug,
      code,
      full_name: input.full_name,
      position: input.position,
      leadership: input.leadership,
      state_id: stateRec.id,
      lga_id: stateRec.id === "borno" ? lga!.id : input.lga_id,
      state: stateRec.official_name,
      short_bio: input.short_bio,
      biography: input.biography,
      education_stage: input.education_stage,
      interests: input.interests,
      languages: input.languages,
      show_languages: input.show_languages,
      photo_url: input.photo_url,
      photo_public: input.photo_public,
      contributions: input.contributions,
      socials: input.socials,
      socials_approved: input.socials_approved,
      status: input.status,
      cohort: input.cohort ?? "",
      is_published: input.is_published,
      is_restricted: input.is_restricted,
      featured: input.featured,
      joined_on: input.joined_on,
      consent: input.consent,
      is_sample: false,
      created_at: ts,
      updated_at: ts,
    };

    db.advocates.unshift(advocate);

    if (lga && advocate.leadership === "lead" && !lga.lead_advocate_id) {
      lga.lead_advocate_id = advocate.id;
      lga.updated_at = ts;
    }

    audit(db, auth.session, {
      action: "CREATE",
      entity: "advocate",
      entity_id: advocate.id,
      summary: `Created advocate “${advocate.full_name}” (${code}) in ${lga ? `${lga.name}, ` : ""}${stateRec.official_name}.`,
    });

    return advocate;
  }).catch((e) => {
    if (e instanceof Error && (e.message === "INVALID_LGA" || e.message === "INVALID_STATE")) return null;
    throw e;
  });

  if (!created) return fail("Selected State or Local Government Area is invalid.", 422);
  revalidateSite();
  return ok(created, 201);
}
