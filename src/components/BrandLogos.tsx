import React from "react";
import { cn } from "@/lib/utils";

/**
 * Official WE RISE VOICES lockup.
 * Uses the authentic cropped globe-and-rising-rays emblem from the official logo,
 * paired with the complete programme name "WE RISE VOICES".
 */
export function WeRiseVoicesLogo({
  variant = "light",
  size = "md",
  showTagline = false,
  className,
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}) {
  const isDark = variant === "dark";
  const imgSizes = { sm: "h-9 w-9", md: "h-11 w-11", lg: "h-16 w-16" };
  const titleSizes = { sm: "text-base", md: "text-lg sm:text-xl", lg: "text-2xl sm:text-3xl" };

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <img
        src={isDark ? "/brand/wrv-emblem-dark.png" : "/brand/wrv-emblem-light.png"}
        alt="WE RISE VOICES emblem"
        className={cn(imgSizes[size], "shrink-0 object-contain")}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-extrabold tracking-tight flex items-baseline gap-1.5",
            titleSizes[size],
            isDark ? "text-white" : "text-cobalt-700"
          )}
        >
          <span>WE RISE</span>
          <span
            className={cn(
              "font-bold tracking-[0.06em]",
              isDark ? "text-sun-400" : "text-teal-500"
            )}
          >
            VOICES
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[10px] font-semibold uppercase tracking-[0.18em]",
              isDark ? "text-cobalt-200/80" : "text-cobalt-600/75"
            )}
          >
            From Local Voices to Global Impact
          </span>
        )}
      </span>
    </span>
  );
}

/** Official parent organisation identity: MBG Dynamic Production Limited */
export function MbgLogo({
  variant = "light",
  size = "md",
  className,
}: {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const heights = { sm: "h-7", md: "h-9", lg: "h-12" };
  return (
    <img
      src={variant === "dark" ? "/brand/mbg-logo-dark.png" : "/brand/mbg-logo-light.png"}
      alt="MBG Dynamic Production Limited"
      className={cn(heights[size], "w-auto object-contain", className)}
    />
  );
}
