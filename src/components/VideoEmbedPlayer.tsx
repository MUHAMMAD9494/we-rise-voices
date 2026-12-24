"use client";

import React, { useState } from "react";
import { ExternalLink, Play, Video } from "lucide-react";
import { getEmbed, PLATFORM_LABELS } from "@/lib/embeds";
import type { MediaItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function VideoEmbedPlayer({
  item,
  autoExpand = false,
  fallbackThumb = "/images/studio.jpg",
  className,
}: {
  item: MediaItem;
  autoExpand?: boolean;
  fallbackThumb?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(autoExpand);
  const embed = getEmbed(item.video_url, { autoplay: true });
  const thumb = item.thumbnail_url || embed.thumbnail || fallbackThumb;
  const hasVideo = Boolean(item.video_url && embed.embedUrl);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl bg-cobalt-950 shadow-2xl border border-white/10",
        embed.vertical ? "aspect-[9/16] max-h-[560px] mx-auto" : "aspect-video w-full",
        className
      )}
    >
      {playing && hasVideo && embed.embedUrl ? (
        <iframe
          src={embed.embedUrl}
          title={item.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="h-full w-full border-0"
        />
      ) : (
        <div className="group relative h-full w-full">
          <img
            src={thumb}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cobalt-950/90 via-cobalt-950/35 to-cobalt-950/20" />

          {/* Platform & Category Pill */}
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sun-400 px-3 py-1 text-[11px] font-bold text-cobalt-950">
              {item.category}
            </span>
            <span className="rounded-full bg-cobalt-950/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md border border-white/15">
              {PLATFORM_LABELS[embed.platform]}
            </span>
          </div>

          {/* Centre Play Trigger */}
          <div className="absolute inset-0 flex items-center justify-center">
            {hasVideo ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`Play video: ${item.title}`}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-sun-400 text-cobalt-950 shadow-[0_0_40px_rgba(244,196,48,0.6)] transition-all duration-300 hover:scale-110 hover:bg-sun-300 cursor-pointer"
              >
                <Play className="h-8 w-8 fill-cobalt-950 ml-1" />
              </button>
            ) : item.video_url ? (
              <a
                href={item.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-6 py-3 text-sm font-bold text-cobalt-950 shadow-xl hover:bg-sun-300 transition-transform hover:scale-105"
              >
                <span>Watch on {PLATFORM_LABELS[embed.platform]}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-cobalt-950/75 px-5 py-3 text-center backdrop-blur-md">
                <Video className="h-6 w-6 text-sun-400" />
                <p className="text-xs font-semibold text-white">
                  Video link pending publication
                </p>
                <p className="text-[11px] text-cobalt-200/80">
                  Add a YouTube, Facebook, Instagram or TikTok URL in Admin → Media
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
