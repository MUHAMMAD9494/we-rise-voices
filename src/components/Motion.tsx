"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, MotionConfig } from "framer-motion";
import { cn, formatNumber } from "@/lib/utils";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: number;
}

export function Reveal({ children, className, delay = 0, y = 24, scale = 0.985 }: RevealProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : 0.08,
            delayChildren: reduced ? 0 : delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={
        reduced
          ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
          : {
              hidden: { opacity: 0, y: 22, scale: 0.97 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  className,
}: {
  value: number | null;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === null) return;
    if (!inView) return;
    if (reduced || value === 0) {
      setDisplay(value);
      return;
    }

    const duration = 1250;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced]);

  if (value === null) {
    return (
      <span ref={ref} className={cn("font-display tracking-tight", className)}>
        —
      </span>
    );
  }

  return (
    <span ref={ref} className={cn("font-display tabular-nums tracking-tight", className)}>
      {formatNumber(display)}
      {suffix}
    </span>
  );
}

/** Branded loading visual with rising sun rays and WE RISE VOICES identity */
export function BrandLoader({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-5 bg-hero-mesh text-white",
        fullScreen ? "fixed inset-0 z-50" : "min-h-[60vh] w-full rounded-3xl"
      )}
      role="status"
      aria-label="Loading WE RISE VOICES"
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute h-28 w-28 rounded-full bg-sun-400/20 blur-2xl animate-pulse" />
        <img
          src="/brand/wrv-emblem-dark.png"
          alt="WE RISE VOICES emblem"
          className="relative h-20 w-20 object-contain drop-shadow-[0_0_24px_rgba(244,196,48,0.45)]"
        />
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-extrabold tracking-[0.18em] text-white">
          WE RISE <span className="text-sun-400">VOICES</span>
        </p>
        <p className="mt-1 text-xs tracking-widest text-cobalt-200/80 uppercase">
          From Local Voices to Global Impact
        </p>
      </div>
      <div className="h-1 w-36 overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full w-1/2 rounded-full bg-sun-gradient"
          initial={{ x: "-100%" }}
          animate={{ x: "220%" }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
