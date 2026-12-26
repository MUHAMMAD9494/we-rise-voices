import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { advocateSchema } from "@/lib/validators";
import { fail, ok, parseJson, uniqueSlug } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { publicationBlockers } from "@/lib/queries";
import { slugify } from "@/lib/utils";
import type { Advocate } from "@/lib/types";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("advocates:read");
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  const db = await readDb();
  const adv = db.advocates.find((a) => a.id === id);
  return adv ? ok(adv) : fail("Advocate not found.", 404);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("advocates:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, advocateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const input = parsed.data;

  if (input.is_published) {
    const blockers = publicationBlockers(input);
    if (blockers.length > 0) {
      return fail(`Cannot publish profile: ${blockers.join(" ")}`, 422);
    }
  }

  let errorMsg: { msg: string; status: number } | null = null;
  const updated = await mutateDb((db) => {
    const idx = db.advocates.findIndex((a) => a.id === id);
    if (idx < 0) {
      errorMsg = { msg: "Advocate not found.", status: 404 };
      return null;
    }
    const stateRec = db.states.find((s) => s.id === (input.state_id || "borno"));
    if (!stateRec) {
      errorMsg = { msg: "Selected State is invalid.", status: 422 };
      return null;
    }
    const lga = stateRec.id === "borno" ? db.lgas.find((l) => l.id === input.lga_id) : null;
    if (stateRec.id === "borno" && !lga) {
      errorMsg = { msg: "Selected Borno LGA is invalid.", status: 422 };
      return null;
    }

    const existing = db.advocates[idx];
    const desiredSlug = slugify(input.slug || existing.slug || input.full_name);
    const slug =
      desiredSlug === existing.slug
        ? existing.slug
        : uniqueSlug(
            desiredSlug,
            db.advocates.filter((a) => a.id !== id).map((a) => a.slug)
          );

    const ts = new Date().toISOString();
    const next: Advocate = {
      ...existing,
      slug,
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
      updated_at: ts,
    };

    db.advocates[idx] = next;

    // If advocate moved LGAs or left Borno, clear lead assignment on old LGA
    if (existing.lga_id !== next.lga_id || (existing.state_id || "borno") !== next.state_id) {
      const oldLga = db.lgas.find((l) => l.id === existing.lga_id);
      if (oldLga && oldLga.lead_advocate_id === id) {
        oldLga.lead_advocate_id = null;
        oldLga.updated_at = ts;
      }
    }
    if (lga && next.leadership === "lead" && !lga.lead_advocate_id) {
      lga.lead_advocate_id = next.id;
      lga.updated_at = ts;
    }

    audit(db, auth.session, {
      action: "UPDATE",
      entity: "advocate",
      entity_id: id,
      summary: `Updated advocate “${next.full_name}” (${next.code}) — ${next.is_published ? "published" : "unpublished"}.`,
    });

    return next;
  });

  if (errorMsg) return fail((errorMsg as { msg: string; status: number }).msg, (errorMsg as { msg: string; status: number }).status);
  revalidateSite();
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("advocates:delete", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const removed = await mutateDb((db) => {
    const idx = db.advocates.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    const [adv] = db.advocates.splice(idx, 1);
    for (const l of db.lgas) {
      if (l.lead_advocate_id === id) {
        l.lead_advocate_id = null;
        l.updated_at = new Date().toISOString();
      }
    }
    for (const s of db.states) {
      if (s.coordinator_advocate_id === id) {
        s.coordinator_advocate_id = null;
        s.updated_at = new Date().toISOString();
      }
    }
    for (const m of db.media) {
      m.advocate_ids = m.advocate_ids.filter((aid) => aid !== id);
    }
    audit(db, auth.session, {
      action: "DELETE",
      entity: "advocate",
      entity_id: id,
      summary: `Deleted advocate “${adv.full_name}” (${adv.code}).`,
    });
    return adv;
  });

  if (!removed) return fail("Advocate not found.", 404);
  revalidateSite();
  return ok({ deleted: true });
}
