import "server-only";
import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, Session } from "./types";
import { readDb } from "./db/store";
import { can, type Permission } from "./rbac";

export const SESSION_COOKIE = "wrv_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8-hour working session

function secret(): string {
  const s = process.env.WRV_SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production" && !s) {
    console.warn("[WE RISE VOICES] WRV_SESSION_SECRET is not set — using an insecure development secret.");
  }
  return "wrv-local-development-session-secret-change-me-in-production";
}

function sign(payloadB64: string): string {
  return crypto.createHmac("sha256", secret()).update(payloadB64).digest("base64url");
}

interface TokenPayload {
  uid: string;
  exp: number;
  v: number; // token version (password hash fingerprint) — invalidates on password change
}

function pwFingerprint(hash: string): number {
  return crypto.createHash("sha256").update(hash).digest().readUInt32BE(0);
}

export function createSessionToken(userId: string, passwordHash: string): string {
  const payload: TokenPayload = { uid: userId, exp: Date.now() + SESSION_TTL_MS, v: pwFingerprint(passwordHash) };
  const b64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${b64}.${sign(b64)}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = Buffer.from(sign(b64));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(b64, "base64url").toString()) as TokenPayload;
    if (!p.uid || !p.exp || p.exp < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

/** Resolves the current administrator session (re-validated against the live user record). */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const payload = verifyToken(store.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const db = await readDb();
  const user = db.users.find((u) => u.id === payload.uid && u.is_active);
  if (!user || pwFingerprint(user.password_hash) !== payload.v) return null;
  return { userId: user.id, email: user.email, fullName: user.full_name, role: user.role };
}

export async function setSessionCookie(userId: string, passwordHash: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId, passwordHash), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
}

/** For server components/pages inside /admin. */
export async function requireAdminPage(permission: Permission = "dashboard:view"): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!can(session.role, permission)) redirect("/admin?denied=1");
  return session;
}

/**
 * Same-origin check for state-changing requests (defence-in-depth against CSRF,
 * in addition to SameSite=Strict cookies).
 */
export async function isSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin) return true; // same-origin fetches from older browsers / server tools
  try {
    const originHost = new URL(origin).host;
    if (originHost === host) return true;
    const configured = process.env.NEXT_PUBLIC_SITE_URL;
    if (configured) {
      return originHost === new URL(configured).host;
    }
    return false;
  } catch {
    return false;
  }
}

export type ApiAuth = { session: Session } | { error: string; status: number };

export async function requireApi(permission: Permission, opts: { mutation?: boolean } = {}): Promise<ApiAuth> {
  if (opts.mutation && !(await isSameOrigin())) return { error: "Cross-origin request rejected.", status: 403 };
  const session = await getSession();
  if (!session) return { error: "Authentication required.", status: 401 };
  if (!can(session.role, permission)) return { error: "You do not have permission to perform this action.", status: 403 };
  return { session };
}

export function roleCan(role: Role, p: Permission) {
  return can(role, p);
}
