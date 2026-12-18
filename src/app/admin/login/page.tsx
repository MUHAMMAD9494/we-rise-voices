"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { MbgLogo, WeRiseVoicesLogo } from "@/components/BrandLogos";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed. Please check your credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-mesh text-white flex flex-col justify-between px-4 py-10">
      <div className="mx-auto w-full max-w-md flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-cobalt-200 hover:text-sun-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Website</span>
        </Link>
        <MbgLogo variant="dark" size="sm" className="h-6 opacity-80" />
      </div>

      <div className="mx-auto w-full max-w-md my-10">
        <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <WeRiseVoicesLogo variant="dark" size="md" />
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-sun-400/35 bg-sun-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-sun-300">
              <Lock className="h-3 w-3" />
              <span>Administration Portal</span>
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-white">
              Sign in to Dashboard
            </h1>
            <p className="mt-1.5 text-xs text-cobalt-200/80">
              Authorised WE RISE VOICES & MBG Dynamic personnel only.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="adm-email" className="block text-xs font-bold text-cobalt-100 mb-1.5">
                Email Address
              </label>
              <input
                id="adm-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@werisevoices.local"
                className="w-full rounded-xl border border-white/15 bg-cobalt-950/70 px-4 py-3 text-sm text-white placeholder:text-cobalt-300/45 focus:border-sun-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-xs font-bold text-cobalt-100 mb-1.5">
                Password
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/15 bg-cobalt-950/70 px-4 py-3 text-sm text-white placeholder:text-cobalt-300/45 focus:border-sun-400 focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-coral-400/40 bg-coral-500/20 px-4 py-3 text-xs font-semibold text-rose-100"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-sun-400 px-6 py-3.5 text-sm font-extrabold text-cobalt-950 shadow-lg hover:bg-sun-300 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying…</span>
                </>
              ) : (
                <span>Sign In Securely</span>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-white/10 bg-cobalt-950/55 p-3.5 text-[11px] text-cobalt-200/75 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
            <span>
              Protected by scrypt password hashing, HttpOnly signed sessions, RBAC, and full audit logging. Default local setup credentials are configured in <code className="text-sun-300">.env.example</code>.
            </span>
          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-cobalt-200/55">
        WE RISE VOICES · Parent Organisation: MBG Dynamic Production Limited
      </p>
    </div>
  );
}
