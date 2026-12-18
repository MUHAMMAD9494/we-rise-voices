import { getSession } from "@/lib/auth";
import { ok } from "@/lib/api";
import { permissionsFor } from "@/lib/rbac";

export async function GET() {
  const session = await getSession();
  if (!session) return ok({ authenticated: false, session: null, permissions: [] });
  return ok({ authenticated: true, session, permissions: permissionsFor(session.role) });
}
