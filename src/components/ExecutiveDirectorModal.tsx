"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Quote, Sparkles, UserRound, X } from "lucide-react";
import type { ExecutiveDirectorProfile } from "@/lib/types";
import { WeRiseVoicesLogo } from "./BrandLogos";

const SESSION_KEY = "wrv_ed_welcome_session_v2";
const VISITOR_KEY = "wrv_ed_welcome_forever_v2";

export function triggerExecutiveDirectorWelcome() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("wrv:open-director-welcome"));
  }
}

export function ExecutiveDirectorModal({
  director,
}: {
  director: ExecutiveDirectorProfile;
}) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onManualOpen = () => setOpen(true);
    window.addEventListener("wrv:open-director-welcome", onManualOpen);
    return () => window.removeEventListener("wrv:open-director-welcome", onManualOpen);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const params = new URLSearchParams(window.location.search);
    const forced = params.get("welcome") === "1";

    if (!forced) {
      if (!director.popup_enabled) return;
      try {
        if (window.localStorage.getItem(VISITOR_KEY) === "1") return;
        if (
          director.popup_frequency === "session" &&
          window.sessionStorage.getItem(SESSION_KEY) === "1"
        ) {
          return;
        }
      } catch {
        /* storage unavailable */
      }
    }

    const delay = forced ? 150 : Math.max(250, Math.min(director.popup_delay_ms || 900, 4000));
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [mounted, director.popup_enabled, director.popup_frequency, director.popup_delay_ms]);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      if (dontShowAgain || director.popup_frequency === "visitor") {
        window.localStorage.setItem(VISITOR_KEY, "1");
      }
    } catch {
      /* ignore */
    }
    setOpen(false);
  }, [dontShowAgain, director.popup_frequency]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dismiss]);

  if (!mounted) return null;

  const paragraphs = director.welcome_message
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ed-welcome-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.05 : 0.28 }}
          onClick={dismiss}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/75 p-4 sm:p-6 backdrop-blur-md"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] bg-white shadow-[0_32px_90px_rgba(2,18,40,0.55)] border border-white/20"
          >
            {/* Accessible Close Button */}
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close Executive Director welcome message"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cobalt-900/15 bg-white/95 text-cobalt-900 shadow-md transition-colors hover:bg-cobalt-50 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid md:grid-cols-12">
              {/* Left / Top Portrait Column */}
              <div className="md:col-span-5 relative overflow-hidden bg-hero-mesh p-7 sm:p-8 text-white flex flex-col justify-between">
                <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-sun-400/20 blur-3xl"
                />

                <div className="relative space-y-6">
                  <WeRiseVoicesLogo variant="dark" size="sm" />

                  <div className="relative mx-auto w-40 sm:w-48 md:w-full max-w-[235px]">
                    <div className="aspect-[4/5] overflow-hidden rounded-3xl border-2 border-sun-400/55 bg-cobalt-900/80 shadow-2xl">
                      {director.photo_url ? (
                        <img
                          src={director.photo_url}
                          alt={`Portrait of ${director.full_name}, ${director.designation}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-cobalt-800/80 to-cobalt-950 p-5 text-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-sun-400/40 bg-sun-400/15 text-sun-300">
                            <UserRound className="h-10 w-10" />
                          </div>
                          <p className="text-[11px] font-semibold leading-snug text-cobalt-200/80">
                            Executive Director portrait placeholder — upload in Admin
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="relative mt-6 border-t border-white/15 pt-4 text-center md:text-left">
                  <p className="font-display text-lg font-extrabold leading-snug text-white">
                    {director.full_name}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-sun-300">
                    {director.designation}
                  </p>
                </div>
              </div>

              {/* Right / Bottom Personal Welcome Letter */}
              <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-canvas/40">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/15 bg-cobalt-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-700">
                    <Sparkles className="h-3.5 w-3.5 text-sun-500" />
                    <span>Institutional Welcome</span>
                  </span>

                  <h2
                    id="ed-welcome-heading"
                    className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-cobalt-950 pr-8"
                  >
                    {director.welcome_heading}
                  </h2>

                  <div className="relative space-y-3 text-sm leading-relaxed text-cobalt-900/80 max-h-[38vh] md:max-h-[42vh] overflow-y-auto pr-2">
                    <Quote className="h-6 w-6 text-sun-500/50 mb-1" />
                    {paragraphs.map((para, idx) => (
                      <p
                        key={idx}
                        className={
                          idx === paragraphs.length - 1
                            ? "font-serif italic text-base sm:text-lg text-cobalt-800 pt-1"
                            : ""
                        }
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="mt-6 space-y-4 border-t border-cobalt-900/10 pt-5">
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={dismiss}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-sun-400 px-6 py-3.5 text-xs sm:text-sm font-extrabold text-cobalt-950 shadow-[0_10px_25px_rgba(244,196,48,0.38)] transition-all hover:-translate-y-0.5 hover:bg-sun-300 cursor-pointer"
                    >
                      <span>Explore WE RISE VOICES</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <Link
                      href="/about/executive-director"
                      onClick={dismiss}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-cobalt-700/20 bg-white px-5 py-3.5 text-xs sm:text-sm font-bold text-cobalt-800 hover:bg-cobalt-50 transition-colors"
                    >
                      <BookOpen className="h-4 w-4 text-teal-600" />
                      <span>Read Executive Director&apos;s Biography</span>
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-cobalt-900/60">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={dontShowAgain}
                        onChange={(e) => setDontShowAgain(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-cobalt-700"
                      />
                      <span>Do not show this welcome message again</span>
                    </label>
                    <span className="font-semibold text-cobalt-900/50">
                      MBG Dynamic Production Limited
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
