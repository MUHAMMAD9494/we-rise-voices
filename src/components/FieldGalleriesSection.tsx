"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Camera, ChevronLeft, ChevronRight, MapPin, Users, X } from "lucide-react";
import type { PublicGalleryAlbum } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export function FieldGalleriesSection({ galleries }: { galleries: PublicGalleryAlbum[] }) {
  const [active, setActive] = useState<{ album: PublicGalleryAlbum; index: number } | null>(null);

  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") {
        setActive((prev) =>
          prev
            ? { album: prev.album, index: (prev.index + 1) % prev.album.photos.length }
            : null
        );
      }
      if (e.key === "ArrowLeft") {
        setActive((prev) =>
          prev
            ? {
                album: prev.album,
                index: (prev.index - 1 + prev.album.photos.length) % prev.album.photos.length,
              }
            : null
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (galleries.length === 0) return null;

  return (
    <section id="field-galleries" className="pt-14 border-t border-cobalt-900/10 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-sun-400/50 bg-sun-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-950">
          <Camera className="h-3.5 w-3.5 text-amber-700" />
          <span>Field Documentation</span>
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-cobalt-950">
          Field Photo Galleries
        </h2>
        <p className="text-sm text-cobalt-900/70 max-w-2xl">
          Verified community dialogues, youth workshops, and grassroots storytelling moments documented across Borno State — click any photograph to expand.
        </p>
      </div>

      <div className="space-y-8">
        {galleries.map((album) => (
          <article
            key={album.id}
            id={`gallery-${album.slug}`}
            className="rounded-[2rem] border border-cobalt-900/10 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-cobalt-900/65">
                  <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(album.event_date)}
                  </span>
                  {album.lga_name && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-cobalt-50 px-2.5 py-0.5 text-[11px] font-bold text-cobalt-800">
                      <MapPin className="h-3 w-3 text-sun-500" />
                      {album.lga_name}, Borno State
                    </span>
                  )}
                  {album.programme_name && (
                    <span className="rounded-full bg-sun-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                      {album.programme_name}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-2xl font-extrabold text-cobalt-950">
                  {album.title}
                </h3>
                {album.summary && (
                  <p className="text-sm text-cobalt-900/75 max-w-3xl">{album.summary}</p>
                )}
              </div>

              <span className="rounded-full bg-canvas border border-cobalt-900/10 px-3.5 py-1 text-xs font-extrabold text-cobalt-800">
                {album.photos.length} {album.photos.length === 1 ? "Photo" : "Photos"}
              </span>
            </div>

            {/* Responsive Photo Grid */}
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {album.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActive({ album, index: idx })}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-cobalt-900/10 bg-canvas text-left cursor-pointer"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || `${album.title} photo ${idx + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cobalt-950/85 via-cobalt-950/40 to-transparent p-2.5">
                      <p className="line-clamp-2 text-[11px] font-semibold text-white">
                        {photo.caption}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Tagged Advocates */}
            {album.tagged_advocates.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-cobalt-900/10">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-cobalt-900/60 mr-1">
                  <Users className="h-3.5 w-3.5 text-cobalt-600" />
                  <span>Advocates Featured:</span>
                </span>
                {album.tagged_advocates.map((adv) => (
                  <Link
                    key={adv.id}
                    href={`/advocates/${adv.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cobalt-600/20 bg-cobalt-50 px-3 py-1 text-xs font-bold text-cobalt-800 hover:bg-cobalt-700 hover:text-white transition-colors"
                  >
                    <span>{adv.full_name}</span>
                  </Link>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Interactive Lightbox Modal */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cobalt-950/92 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label={active.album.title}
        >
          <div
            className="relative w-full max-w-5xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <div>
                <p className="font-display text-base font-extrabold">{active.album.title}</p>
                <p className="text-xs text-cobalt-200">
                  Photo {active.index + 1} of {active.album.photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close lightbox"
                className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-black/50 flex items-center justify-center max-h-[75vh]">
              <img
                src={active.album.photos[active.index].url}
                alt={active.album.photos[active.index].caption || active.album.title}
                className="max-h-[75vh] w-auto object-contain"
              />

              {active.album.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActive({
                        album: active.album,
                        index:
                          (active.index - 1 + active.album.photos.length) %
                          active.album.photos.length,
                      })
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-cobalt-950/80 p-2.5 text-white hover:bg-cobalt-800 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActive({
                        album: active.album,
                        index: (active.index + 1) % active.album.photos.length,
                      })
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-cobalt-950/80 p-2.5 text-white hover:bg-cobalt-800 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(active.album.photos[active.index].caption || active.album.photos[active.index].credit) && (
              <div className="rounded-2xl bg-white/10 px-4 py-3 text-xs text-white flex flex-wrap items-center justify-between gap-2">
                <span>{active.album.photos[active.index].caption}</span>
                {active.album.photos[active.index].credit && (
                  <span className="text-cobalt-200">
                    Credit: {active.album.photos[active.index].credit}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
