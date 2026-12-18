import { z } from "zod";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";
import { buildSeed } from "@/lib/db/seed";

const systemActionSchema = z.object({
  action: z.enum(["clear_samples", "restore_samples"]),
});

export async function POST(req: Request) {
  const auth = await requireApi("system:manage", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, systemActionSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  if (parsed.data.action === "clear_samples") {
    const counts = await mutateDb((db) => {
      const removedAdvIds = new Set(db.advocates.filter((a) => a.is_sample).map((a) => a.id));
      const removed = {
        advocates: removedAdvIds.size,
        media: db.media.filter((m) => m.is_sample).length,
        programmes: db.programmes.filter((p) => p.is_sample).length,
        partners: db.partners.filter((p) => p.is_sample).length,
      };
      db.advocates = db.advocates.filter((a) => !a.is_sample);
      db.media = db.media.filter((m) => !m.is_sample);
      db.programmes = db.programmes.filter((p) => !p.is_sample);
      db.partners = db.partners.filter((p) => !p.is_sample);
      for (const l of db.lgas) {
        if (l.lead_advocate_id && removedAdvIds.has(l.lead_advocate_id)) {
          l.lead_advocate_id = null;
        }
        if (l.is_sample_override) {
          l.coverage_override = "auto";
          l.is_sample_override = false;
        }
      }
      audit(db, auth.session, {
        action: "CLEAR_SAMPLES",
        entity: "system",
        summary: `Cleared all sample placeholder records (${removed.advocates} advocates, ${removed.media} media, ${removed.programmes} programmes, ${removed.partners} partners).`,
      });
      return removed;
    });
    revalidateSite();
    return ok({ cleared: true, counts });
  }

  await mutateDb((db) => {
    const fresh = buildSeed({ email: "unused@local", passwordHash: "" });
    const existingAdvSlugs = new Set(db.advocates.map((a) => a.slug));
    for (const a of fresh.advocates) {
      if (!existingAdvSlugs.has(a.slug)) db.advocates.push(a);
    }
    const existingMedSlugs = new Set(db.media.map((m) => m.slug));
    for (const m of fresh.media) {
      if (!existingMedSlugs.has(m.slug)) db.media.push(m);
    }
    const existingPrgSlugs = new Set(db.programmes.map((p) => p.slug));
    for (const p of fresh.programmes) {
      if (!existingPrgSlugs.has(p.slug)) db.programmes.push(p);
    }
    const existingPrtIds = new Set(db.partners.map((p) => p.id));
    for (const p of fresh.partners) {
      if (!existingPrtIds.has(p.id)) db.partners.push(p);
    }
    for (const fl of fresh.lgas) {
      const l = db.lgas.find((x) => x.id === fl.id);
      if (l && !l.lead_advocate_id && fl.lead_advocate_id) l.lead_advocate_id = fl.lead_advocate_id;
      if (l && fl.is_sample_override && l.coverage_override === "auto") {
        l.coverage_override = fl.coverage_override;
        l.is_sample_override = true;
      }
    }
    audit(db, auth.session, {
      action: "RESTORE_SAMPLES",
      entity: "system",
      summary: "Restored demonstration sample records.",
    });
  });

  revalidateSite();
  return ok({ restored: true });
}
