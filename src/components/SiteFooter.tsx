import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck, Lock } from "lucide-react";
import { MbgLogo, WeRiseVoicesLogo } from "./BrandLogos";
import { PwaInstallButton } from "./PwaRegistrar";
import type { SiteSettings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-cobalt-950 text-white border-t border-white/10">
      {/* Decorative sunlit gradient bloom */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-36 right-1/4 h-72 w-72 rounded-full bg-sun-400/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Primary identity */}
          <div className="lg:col-span-5 space-y-6">
            <WeRiseVoicesLogo variant="dark" size="lg" showTagline />
            <p className="max-w-md text-sm leading-relaxed text-cobalt-100/80">
              {settings.mission}
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-sun-400/30 bg-sun-400/10 px-4 py-1.5 text-xs font-semibold text-sun-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Philosophy: &ldquo;{settings.philosophy.title}&rdquo;</span>
            </div>

            {settings.contact.location && (
              <p className="flex items-center gap-2 text-xs text-cobalt-200/75">
                <MapPin className="h-4 w-4 text-teal-400 shrink-0" />
                <span>{settings.contact.location}</span>
              </p>
            )}

            {settings.socials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {settings.socials.map((s) => (
                  <a
                    key={s.platform + s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/90 hover:border-sun-400/60 hover:text-sun-300 transition-colors"
                  >
                    <span>{s.platform}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-cobalt-100/80">
              {[
                { href: "/about", label: "About Us" },
                { href: "/about/executive-director", label: "Executive Director" },
                { href: "/presence", label: "Geographic Presence" },
                { href: "/advocates", label: "Meet Our Advocates" },
                { href: "/alumni", label: "Alumni Network" },
                { href: "/programmes", label: "Our Programmes" },
                { href: "/events", label: "Events Calendar" },
                { href: "/media", label: "Media & Stories" },
                { href: "/resources", label: "Resources & Press Kit" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-sun-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Engage & Governance */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">
              Engage
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-cobalt-100/80">
              {[
                { href: "/join", label: "Become an Advocate" },
                { href: "/verify", label: "Verify ID Card" },
                { href: "/partners", label: "Our Partners" },
                { href: "/support", label: "Support Our Work" },
                { href: "/contact", label: "Contact Us" },
                { href: "/legal/privacy", label: "Privacy Policy" },
                { href: "/legal/safeguarding", label: "Safeguarding Policy" },
                { href: "/legal/terms", label: "Terms of Use" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-sun-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Parent Organisation */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-300">
                Parent Organisation
              </p>
              <div className="mt-3">
                <MbgLogo variant="dark" size="md" />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-cobalt-100/75">
                {settings.parent_org.name} provides institutional stewardship, production expertise, and operational governance for WE RISE VOICES.
              </p>
              {settings.parent_org.website && (
                <a
                  href={settings.parent_org.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-sun-300"
                >
                  <span>Visit parent website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-cobalt-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} WE RISE VOICES · A programme of {settings.parent_org.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <PwaInstallButton />
            <Link href="/verify" className="hover:text-white transition-colors">
              Verify ID
            </Link>
            <Link href="/legal/safeguarding" className="hover:text-white transition-colors">
              Youth Safeguarding
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
            <Link
              href="/admin"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold text-cobalt-100 hover:border-sun-400/50 hover:text-sun-300 transition-colors"
            >
              <Lock className="h-3 w-3" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
