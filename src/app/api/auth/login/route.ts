import { z } from "zod";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { setSessionCookie, isSameOrigin } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { fail, ok, parseJson } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export async function POST(req: Request) {
  if (!(await isSameOrigin())) return fail("Cross-origin request rejected.", 403);

  const ip = clientIp(req.headers);
  const limit = rateLimit(`login:${ip}`, 12, 15 * 60 * 1000);
  if (!limit.ok) {
    return fail(`Too many login attempts. Please wait ${limit.retryAfter} seconds.`, 429);
  }

  const parsed = await parseJson(req, loginSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const db = await readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email);
  if (!user || !user.is_active) {
    return fail("Invalid email address or password.", 401);
  }

  const valid = await verifyPassword(parsed.data.password, user.password_hash);
  if (!valid) {
    return fail("Invalid email address or password.", 401);
  }

  await setSessionCookie(user.id, user.password_hash);

  await mutateDb((draft) => {
    const u = draft.users.find((x) => x.id === user.id);
    if (u) u.last_login_at = new Date().toISOString();
    audit(
      draft,
      { userId: user.id, email: user.email, fullName: user.full_name, role: user.role },
      { action: "LOGIN", entity: "auth", entity_id: user.id, summary: `${user.email} signed in to the administration dashboard.` }
    );
  });

  return ok({
    user: {
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
  });
}
