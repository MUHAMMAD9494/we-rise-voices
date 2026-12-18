import { requireApi } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { userUpdateSchema } from "@/lib/validators";
import { hashPassword, passwordPolicyError } from "@/lib/password";
import { fail, ok, parseJson } from "@/lib/api";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("users:manage", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  const parsed = await parseJson(req, userUpdateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  let nextHash: string | null = null;
  if (parsed.data.password && parsed.data.password.length > 0) {
    const pwErr = passwordPolicyError(parsed.data.password);
    if (pwErr) return fail(pwErr, 422);
    nextHash = await hashPassword(parsed.data.password);
  }

  let errMsg: { msg: string; status: number } | null = null;
  const updated = await mutateDb((db) => {
    const u = db.users.find((x) => x.id === id);
    if (!u) {
      errMsg = { msg: "User not found.", status: 404 };
      return null;
    }

    // Prevent locking out the last active super admin
    const otherActiveAdmins = db.users.filter(
      (x) => x.id !== id && x.role === "super_admin" && x.is_active
    );
    if (u.role === "super_admin" && (!parsed.data.is_active || parsed.data.role !== "super_admin") && otherActiveAdmins.length === 0) {
      errMsg = { msg: "At least one active Super Administrator is required.", status: 422 };
      return null;
    }

    u.full_name = parsed.data.full_name;
    u.role = parsed.data.role;
    u.is_active = parsed.data.is_active;
    if (nextHash) u.password_hash = nextHash;

    audit(db, auth.session, {
      action: "UPDATE",
      entity: "user",
      entity_id: id,
      summary: `Updated admin account ${u.email} (role: ${u.role}, active: ${u.is_active}${nextHash ? ", password rotated" : ""}).`,
    });

    const { password_hash: _ph, ...pub } = u;
    return pub;
  });

  if (errMsg) return fail((errMsg as { msg: string; status: number }).msg, (errMsg as { msg: string; status: number }).status);
  return ok(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireApi("users:manage", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);
  const { id } = await ctx.params;

  if (id === auth.session.userId) return fail("You cannot delete your own active account.", 422);

  let errMsg: { msg: string; status: number } | null = null;
  await mutateDb((db) => {
    const idx = db.users.findIndex((x) => x.id === id);
    if (idx < 0) {
      errMsg = { msg: "User not found.", status: 404 };
      return;
    }
    const target = db.users[idx];
    if (target.role === "super_admin") {
      const others = db.users.filter((x) => x.id !== id && x.role === "super_admin" && x.is_active);
      if (others.length === 0) {
        errMsg = { msg: "Cannot delete the last active Super Administrator.", status: 422 };
        return;
      }
    }
    db.users.splice(idx, 1);
    audit(db, auth.session, {
      action: "DELETE",
      entity: "user",
      entity_id: id,
      summary: `Deleted admin account ${target.email}.`,
    });
  });

  if (errMsg) return fail((errMsg as { msg: string; status: number }).msg, (errMsg as { msg: string; status: number }).status);
  return ok({ deleted: true });
}
