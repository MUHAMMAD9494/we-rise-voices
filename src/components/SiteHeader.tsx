"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Heart, Menu, X, ChevronRight } from "lucide-react";
import { WeRiseVoicesLogo } from "./BrandLogos";
import { LOCALE_META, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", key: "nav.home" },
  { href: "/about", key: "nav.about" },
  { href: "/presence", key: "nav.presence" },
  { href: "/advocates", key: "nav.advocates" },
  { href: "/alumni", key: "nav.alumni" },
  { href: "/programmes", key: "nav.programmes" },
  { href: "/events", key: "nav.events" },
  { href: "/media", key: "nav.media" },
  { href: "/resources", key: "nav.resources" },
  { href: "/partners", key: "nav.partners" },
  { href: "/contact", key: "nav.contact" },
];

const MOBILE_EXTRA = [
  { href: "/join", key: "nav.join" },
  { href: "/verify", key: "nav.verify" },
];

export function SiteHeader({ darkHero = false }: { darkHero?: boolean }) {
  const pathname = usePathname();
  const { locale, cycleLocale, t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const overDark = darkHero && !scrolled && !menuOpen;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-300",
          overDark
            ? "bg-cobalt-950/35 backdrop-blur-md border-b border-white/10"
            : "bg-white/90 backdrop-blur-xl border-b border-cobalt-900/10 shadow-[0_8px_30px_rgba(4,19,40,0.06)]"
        )}
      >
        {locale !== "en" && (
          <div className="bg-sun-400 text-cobalt-950 text-xs font-medium text-center py-1 px-4">
            {t("lang.notice")}
          </div>
        )}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="WE RISE VOICES — Home"
            className="shrink-0 focus-visible:rounded-xl"
          >
            <WeRiseVoicesLogo variant={overDark ? "dark" : "light"} size="sm" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5 min-w-0">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-2 py-1.5 text-[12px] font-semibold transition-colors",
                    overDark
                      ? active
                        ? "text-sun-300 bg-white/10"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                      : active
                      ? "text-cobalt-700 bg-cobalt-50"
                      : "text-cobalt-900/75 hover:text-cobalt-700 hover:bg-cobalt-50/70"
                  )}
                >
                  {t(item.key)}
                  {active && (
                    <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-sun-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={cycleLocale}
              aria-label={`Switch interface language (current: ${LOCALE_META[locale].name}; cycles English, Hausa, Kanuri)`}
              title="Switch language: English (EN) · Hausa (HA) · Kanuri (KR)"
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-bold tracking-wide transition-all cursor-pointer",
                overDark
                  ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  : "border-cobalt-900/12 bg-cobalt-50/80 text-cobalt-800 hover:bg-cobalt-100"
              )}
            >
              <Globe className="h-3.5 w-3.5 text-sun-500" />
              <span>{LOCALE_META[locale].short}</span>
            </button>

            <Link
              href="/support"
              className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-sun-400 px-3.5 py-2 text-xs font-bold text-cobalt-950 shadow-[0_6px_20px_rgba(244,196,48,0.35)] transition-all hover:-translate-y-0.5 hover:bg-sun-300 active:translate-y-0"
            >
              <Heart className="h-3.5 w-3.5 fill-cobalt-950/15" />
              <span>{t("nav.support")}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={cn(
                "xl:hidden inline-flex items-center justify-center rounded-full p-2.5 transition-colors cursor-pointer",
                overDark
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-cobalt-50 text-cobalt-800 hover:bg-cobalt-100"
              )}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 bg-cobalt-950/95 backdrop-blur-xl pt-24 pb-8 px-6 overflow-y-auto xl:hidden"
          >
            <motion.nav
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              aria-label="Mobile navigation"
              className="mx-auto max-w-md space-y-2"
            >
              {[...NAV_ITEMS, ...MOBILE_EXTRA].map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-5 py-3.5 text-lg font-display font-bold transition-colors",
                      active
                        ? "bg-cobalt-600 text-sun-300"
                        : "bg-white/5 text-white hover:bg-white/10"
                    )}
                  >
                    <span>{t(item.key)}</span>
                    <ChevronRight className="h-4 w-4 opacity-60" />
                  </Link>
                );
              })}

              <div className="pt-4">
                <Link
                  href="/support"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sun-400 px-6 py-4 text-base font-bold text-cobalt-950 shadow-lg"
                >
                  <Heart className="h-4 w-4" />
                  <span>{t("nav.support")}</span>
                </Link>
              </div>

              <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-cobalt-200/75">
                <span>Borno State, Nigeria</span>
                <Link href="/admin" prefetch={false} className="underline hover:text-sun-300">
                  Admin Portal
                </Link>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
