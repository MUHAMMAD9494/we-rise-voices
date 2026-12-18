import { z } from "zod";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { lgaSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";

const patchLgaSchema = lgaSchema.extend({
  assign_advocate_ids: z.array(z.string().trim().max(60)).max(100).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("map:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, patchLgaSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const input = parsed.data;

  let errMsg: { msg: string; status: number } | null = null;
  const updated = await mutateDb((db) => {
    const lga = db.lgas.find((l) => l.id === id);
    if (!lga) {
      errMsg = { msg: "LGA not found.", status: 404 };
      return null;
    }

    const ts = new Date().toISOString();

    if (input.assign_advocate_ids) {
      for (const advId of input.assign_advocate_ids) {
        const adv = db.advocates.find((a) => a.id === advId);
        if (adv && adv.lga_id !== id) {
          const prevLga = db.lgas.find((l) => l.id === adv.lga_id);
          if (prevLga && prevLga.lead_advocate_id === adv.id) {
            prevLga.lead_advocate_id = null;
            prevLga.updated_at = ts;
          }
          adv.lga_id = id;
          adv.updated_at = ts;
        }
      }
    }

    if (input.lead_advocate_id) {
      const lead = db.advocates.find((a) => a.id === input.lead_advocate_id);
      if (!lead) {
        errMsg = { msg: "Selected lead advocate does not exist.", status: 422 };
        return null;
      }
      if (lead.lga_id !== id) {
        const prevLga = db.lgas.find((l) => l.id === lead.lga_id);
        if (prevLga && prevLga.lead_advocate_id === lead.id) {
          prevLga.lead_advocate_id = null;
          prevLga.updated_at = ts;
        }
        lead.lga_id = id;
      }
      lead.leadership = "lead";
      lead.updated_at = ts;
    }

    lga.coverage_override = input.coverage_override;
    lga.lead_advocate_id = input.lead_advocate_id;
    lga.summary = input.summary;
    lga.is_sample_override = false;
    lga.updated_at = ts;

    audit(db, auth.session, {
      action: "UPDATE",
      entity: "lga",
      entity_id: id,
      summary: `Updated map settings for ${lga.name} (coverage: ${lga.coverage_override}).`,
    });

    return lga;
  });

  if (errMsg) return fail((errMsg as { msg: string; status: number }).msg, (errMsg as { msg: string; status: number }).status);
  revalidateSite();
  return ok(updated);
}
