import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { stateSchema } from "@/lib/validators";
import { fail, ok, parseJson } from "@/lib/api";
import { revalidateSite } from "@/lib/crud";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("map:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, stateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);
  const input = parsed.data;

  let errMsg: { msg: string; status: number } | null = null;
  const updated = await mutateDb((db) => {
    const state = db.states.find((s) => s.id === id);
    if (!state) {
      errMsg = { msg: "State not found.", status: 404 };
      return null;
    }

    const ts = new Date().toISOString();

    if (input.coordinator_advocate_id) {
      const adv = db.advocates.find((a) => a.id === input.coordinator_advocate_id);
      if (!adv) {
        errMsg = { msg: "Selected State Coordinator advocate does not exist.", status: 422 };
        return null;
      }
      if ((adv.state_id || "borno") !== id) {
        adv.state_id = id;
        adv.state = state.official_name;
      }
      adv.leadership = "coordinator";
      adv.updated_at = ts;
    }

    state.coverage_override = input.coverage_override;
    state.coordinator_advocate_id = input.coordinator_advocate_id;
    state.coordinator_name = input.coordinator_name;
    state.coordinator_title = input.coordinator_title || "State Coordinator";
    state.summary = input.summary;
    state.local_representation = input.local_representation;
    state.updated_at = ts;

    audit(db, auth.session, {
      action: "UPDATE",
      entity: "state",
      entity_id: id,
      summary: `Updated geographical settings for ${state.official_name} (coverage: ${state.coverage_override}).`,
    });

    return state;
  });

  if (errMsg) {
    const e = errMsg as { msg: string; status: number };
    return fail(e.msg, e.status);
  }
  revalidateSite();
  return ok(updated);
}
