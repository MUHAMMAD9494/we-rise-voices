import React from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import type { SiteSettings } from "@/lib/types";

export function PublicShell({
  settings,
  darkHero = false,
  children,
}: {
  settings: SiteSettings;
  darkHero?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-sun-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-cobalt-950 focus:shadow-xl"
      >
        Skip to main content
      </a>
      <SiteHeader darkHero={darkHero} />
      <main id="main-content" className={darkHero ? "flex-1" : "flex-1 pt-[68px]"}>
        {children}
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

export function SampleBadge({ show, className = "" }: { show?: boolean; className?: string }) {
  if (!show) return null;
  return (
    <span
      title="Illustrative placeholder record — replace or remove from Admin Dashboard"
      className={`inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Sample Placeholder
    </span>
  );
}
