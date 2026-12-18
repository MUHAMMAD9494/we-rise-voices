import React from "react";
import { cn, initials } from "@/lib/utils";

const TONES = [
  "from-cobalt-600 to-teal-500",
  "from-cobalt-700 to-cobalt-500",
  "from-teal-600 to-cobalt-600",
  "from-cobalt-800 to-sun-500",
  "from-cobalt-600 to-coral-500",
];

function toneFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return TONES[hash % TONES.length];
}

export function AdvocateAvatar({
  name,
  photoUrl,
  size = "md",
  className,
}: {
  name: string;
  photoUrl: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sizes = {
    xs: "h-8 w-8 text-xs",
    sm: "h-10 w-10 text-xs",
    md: "h-14 w-14 text-base",
    lg: "h-24 w-24 text-2xl",
    xl: "h-40 w-40 text-4xl",
  };

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={`Portrait of ${name}`}
        className={cn(
          "rounded-2xl object-cover ring-2 ring-white/80 shadow-md shrink-0",
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br font-display font-extrabold text-white shadow-inner ring-2 ring-white/25 select-none",
        toneFor(name),
        sizes[size],
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
