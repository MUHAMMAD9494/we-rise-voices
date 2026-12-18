import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

interface CachedAuth {
  client: SupabaseClient;
  expiresAt: number; // unix ms
}

const g = globalThis as unknown as {
  __wrvSupa?: CachedAuth;
  __wrvSupaInflight?: Promise<SupabaseClient>;
};

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return false;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return true;
  return Boolean(
    (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
      process.env.WRV_SUPABASE_SERVICE_EMAIL &&
      process.env.WRV_SUPABASE_SERVICE_PASSWORD
  );
}

export function getSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("SUPABASE_URL is not configured.");
  return url.replace(/\/$/, "");
}

/**
 * Returns an authenticated server-only Supabase client authorized by RLS
 * (`app_metadata.wrv_backend = 'true'`) or `SUPABASE_SERVICE_ROLE_KEY`.
 * Never import this module from client components.
 */
export async function getBackendSupabase(): Promise<SupabaseClient> {
  const url = getSupabaseUrl();

  // Direct service-role mode (if explicitly provided by operator)
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    if (!g.__wrvSupa) {
      g.__wrvSupa = {
        client: createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
          auth: { persistSession: false, autoRefreshToken: false },
        }),
        expiresAt: Number.MAX_SAFE_INTEGER,
      };
    }
    return g.__wrvSupa.client;
  }

  // Scoped RLS-enforced backend service account mode (uses publishable key + server JWT)
  const now = Date.now();
  if (g.__wrvSupa && g.__wrvSupa.expiresAt - now > 120_000) {
    return g.__wrvSupa.client;
  }

  if (g.__wrvSupaInflight) return g.__wrvSupaInflight;

  g.__wrvSupaInflight = (async () => {
    const key =
      process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    const email = process.env.WRV_SUPABASE_SERVICE_EMAIL || "";
    const password = process.env.WRV_SUPABASE_SERVICE_PASSWORD || "";

    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      throw new Error(`Supabase backend authentication failed: ${error?.message || "no session"}`);
    }

    const expiresAt = (data.session.expires_at ?? Math.floor(Date.now() / 1000) + 3300) * 1000;
    g.__wrvSupa = { client, expiresAt };
    return client;
  })();

  try {
    return await g.__wrvSupaInflight;
  } finally {
    g.__wrvSupaInflight = undefined;
  }
}

export function resetBackendSupabaseCache() {
  g.__wrvSupa = undefined;
}
