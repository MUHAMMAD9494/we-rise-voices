"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  Globe2,
  Layers,
  MapPin,
  Search,
  Sparkles,
  UserCheck,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import mapData from "@/data/borno-map.json";
import nigeriaMaps from "@/data/nigeria-maps.json";
import type { LgaSummary, StateSummary } from "@/lib/queries";
import { COVERAGE_LABELS, type CoverageStatus } from "@/lib/types";
import { AdvocateAvatar } from "./AdvocateAvatar";
import { SampleBadge } from "./PublicShell";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type MapLevel = "borno" | "northeast" | "national";

interface BornoMapProps {
  lgas: LgaSummary[];
  states?: StateSummary[];
  initialLevel?: MapLevel;
  initialSelected?: string;
  initialState?: string;
  showSampleBadges?: boolean;
  compact?: boolean;
  onSelectLga?: (lga: LgaSummary) => void;
}

const STATUS_STYLE: Record<
  CoverageStatus,
  { fill: string; hover: string; badge: string; dot: string }
> = {
  active: {
    fill: "#0294B2",
    hover: "#17B3D1",
    badge: "bg-teal-500/20 text-teal-200 border-teal-400/40",
    dot: "bg-teal-400",
  },
  developing: {
    fill: "#A67710",
    hover: "#C99316",
    badge: "bg-sun-400/20 text-sun-200 border-sun-400/45",
    dot: "bg-sun-400",
  },
  not_covered: {
    fill: "#11335E",
    hover: "#1B4A85",
    badge: "bg-white/10 text-cobalt-200 border-white/20",
    dot: "bg-cobalt-400/60",
  },
};

function stateStatusLabel(st: StateSummary): string {
  if (st.status === "active") return "Active";
  if (st.status === "developing") return "Developing";
  return "Network Development in Progress";
}

export function BornoMap({
  lgas,
  states = [],
  initialLevel = "borno",
  initialSelected = "maiduguri",
  initialState = "borno",
  showSampleBadges = true,
  compact = false,
  onSelectLga,
}: BornoMapProps) {
  const { t } = useI18n();
  const reduced = useReducedMotion();

  const lgaById = useMemo(() => new Map(lgas.map((l) => [l.id, l])), [lgas]);
  const stateById = useMemo(() => new Map(states.map((s) => [s.id, s])), [states]);

  const [level, setLevel] = useState<MapLevel>(initialLevel);
  const [selectedLgaId, setSelectedLgaId] = useState<string>(
    lgaById.has(initialSelected) ? initialSelected : lgas[0]?.id ?? "maiduguri"
  );
  const [selectedStateId, setSelectedStateId] = useState<string>(
    stateById.has(initialState) ? initialState : "borno"
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | CoverageStatus>("all");
  const [query, setQuery] = useState("");

  const hasMultiLevel = states.length > 0;
  const neStates = useMemo(() => states.filter((s) => s.zone === "North-East"), [states]);

  const switchLevel = (next: MapLevel, focusStateId?: string) => {
    setLevel(next);
    setHoveredId(null);
    setFilter("all");
    setQuery("");
    if (focusStateId && stateById.has(focusStateId)) {
      setSelectedStateId(focusStateId);
    } else if (next === "northeast" && stateById.get(selectedStateId)?.zone !== "North-East") {
      setSelectedStateId("borno");
    }
  };

  const currentList = useMemo(() => {
    if (level === "borno") return lgas;
    if (level === "northeast") return neStates;
    return states;
  }, [level, lgas, neStates, states]);

  const counts = useMemo(() => {
    let active = 0;
    let developing = 0;
    let not_covered = 0;
    for (const item of currentList) {
      if (item.status === "active") active++;
      else if (item.status === "developing") developing++;
      else not_covered++;
    }
    return { total: currentList.length, active, developing, not_covered };
  }, [currentList]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return currentList.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.official_name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [currentList, filter, query]);

  const filteredSet = useMemo(() => new Set(filteredItems.map((i) => i.id)), [filteredItems]);

  const selectedLga = lgaById.get(selectedLgaId) ?? lgas[0];
  const selectedState = stateById.get(selectedStateId) ?? states[0] ?? null;

  const hoveredLga = level === "borno" && hoveredId ? lgaById.get(hoveredId) ?? null : null;
  const hoveredState = level !== "borno" && hoveredId ? stateById.get(hoveredId) ?? null : null;

  const handleSelectLga = (id: string) => {
    setSelectedLgaId(id);
    const found = lgaById.get(id);
    if (found && onSelectLga) onSelectLga(found);
    // Privacy-friendly aggregate LGA exploration count (session-deduplicated)
    try {
      const k = `wrv_lga_${id}`;
      if (!window.sessionStorage.getItem(k)) {
        window.sessionStorage.setItem(k, "1");
        fetch("/api/analytics/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "lga_view", lga_id: id }),
          keepalive: true,
        }).catch(() => undefined);
      }
    } catch {
      /* ignore */
    }
  };

  const handleStateClick = (id: string, fromMapPolygon = false) => {
    setSelectedStateId(id);
    // In North-East view, clicking Borno opens Borno's 27-LGA interactive map directly.
    if (level === "northeast" && id === "borno" && fromMapPolygon) {
      switchLevel("borno", "borno");
    }
  };

  const maiduguriGeo = mapData.lgas.find((g) => g.slug === "maiduguri");
  const fctGeo = nigeriaMaps.national.states.find((s) => s.slug === "fct-abuja");

  return (
    <div className="space-y-5">
      {/* Three-Level Geographical Switcher + Interactive Breadcrumb Trail */}
      {hasMultiLevel && (
        <div className="flex flex-col gap-3.5 rounded-3xl border border-white/15 bg-cobalt-950/70 p-3.5 sm:p-4 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Geographical map view level"
            className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/[0.06] p-1 border border-white/10"
          >
            {(
              [
                { id: "borno", label: t("map.level.borno"), short: t("map.level.borno"), sub: "27 LGAs", icon: MapPin },
                { id: "northeast", label: t("map.level.northeast"), short: t("map.level.northeast"), sub: "6 States", icon: Layers },
                { id: "national", label: t("map.level.national"), short: t("map.level.national"), sub: "36 + FCT", icon: Globe2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = level === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchLevel(tab.id)}
                  className={cn(
                    "relative flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer",
                    active
                      ? "bg-sun-400 text-cobalt-950 shadow-[0_6px_22px_rgba(244,196,48,0.38)]"
                      : "text-cobalt-100/85 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 hidden sm:inline" />
                  <span className="sm:hidden">{tab.short}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span
                    className={cn(
                      "hidden md:inline rounded-full px-1.5 py-0.5 text-[9px] font-extrabold",
                      active ? "bg-cobalt-950/15 text-cobalt-950" : "bg-white/10 text-sun-300"
                    )}
                  >
                    {tab.sub}
                  </span>
                </button>
              );
            })}
          </div>

          <nav
            aria-label="Geographical breadcrumb"
            className="flex flex-wrap items-center gap-1 text-xs font-semibold text-cobalt-200/85 px-1"
          >
            <button
              type="button"
              onClick={() => switchLevel("national")}
              className={cn(
                "rounded-lg px-2 py-1 transition-colors cursor-pointer",
                level === "national" ? "text-sun-300 font-bold bg-white/10" : "hover:text-white hover:bg-white/10"
              )}
            >
              Nigeria
            </button>

            {level === "national" && selectedState && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                {selectedState.zone === "North-East" ? (
                  <button
                    type="button"
                    onClick={() => switchLevel("northeast", selectedState.id)}
                    className="rounded-lg px-2 py-1 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    North-East
                  </button>
                ) : (
                  <span className="px-1.5 text-cobalt-200/70">{selectedState.zone}</span>
                )}
                <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                <span className="rounded-lg bg-sun-400/15 px-2 py-1 font-bold text-sun-300">
                  {selectedState.name}
                </span>
              </>
            )}

            {level === "northeast" && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                <span className="rounded-lg bg-white/10 px-2 py-1 font-bold text-white">
                  North-East
                </span>
                {selectedState && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                    <button
                      type="button"
                      onClick={() =>
                        selectedState.id === "borno"
                          ? switchLevel("borno", "borno")
                          : setSelectedStateId(selectedState.id)
                      }
                      className="rounded-lg bg-sun-400/15 px-2 py-1 font-bold text-sun-300 hover:bg-sun-400/25 cursor-pointer"
                    >
                      {selectedState.name}
                    </button>
                  </>
                )}
              </>
            )}

            {level === "borno" && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                <button
                  type="button"
                  onClick={() => switchLevel("northeast", "borno")}
                  className="rounded-lg px-2 py-1 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  North-East
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                <button
                  type="button"
                  onClick={() => switchLevel("borno")}
                  className="rounded-lg px-2 py-1 text-white font-bold hover:bg-white/10 cursor-pointer"
                >
                  Borno
                </button>
                {selectedLga && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-white/35 shrink-0" />
                    <span className="rounded-lg bg-sun-400/15 px-2 py-1 font-bold text-sun-300">
                      {selectedLga.name}
                    </span>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      )}

      {/* Filter Pills + Live Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {(
            [
              {
                id: "all",
                label:
                  level === "borno"
                    ? "All 27 LGAs"
                    : level === "northeast"
                    ? "All 6 States"
                    : "All 36 States + FCT",
                count: counts.total,
                dot: "bg-white",
              },
              { id: "active", label: t("map.legend.active"), count: counts.active, dot: "bg-teal-400" },
              { id: "developing", label: t("map.legend.developing"), count: counts.developing, dot: "bg-sun-400" },
              {
                id: "not_covered",
                label: level === "borno" ? t("map.legend.none") : "Network Development in Progress",
                count: counts.not_covered,
                dot: "bg-cobalt-400/70",
              },
            ] as const
          ).map((item) => {
            const isOn = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                  isOn
                    ? "border-sun-400 bg-sun-400/15 text-white shadow-[0_0_20px_rgba(244,196,48,0.2)]"
                    : "border-white/15 bg-white/[0.05] text-cobalt-100/85 hover:bg-white/10"
                )}
              >
                <span className={cn("h-2.5 w-2.5 rounded-full", item.dot)} />
                <span>{item.label}</span>
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt-300" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              level === "borno"
                ? t("map.search")
                : level === "northeast"
                ? "Search 6 North-East states…"
                : "Search all 36 states & FCT…"
            }
            aria-label="Search geographical areas"
            className="w-full rounded-full border border-white/15 bg-white/[0.07] py-2 pl-10 pr-9 text-xs text-white placeholder:text-cobalt-200/60 focus:border-sun-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cobalt-200 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 relative rounded-3xl border border-white/12 bg-gradient-to-b from-cobalt-900/80 to-cobalt-950/95 p-4 sm:p-6 shadow-2xl overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid opacity-30" />

          <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 min-h-[34px]">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-cobalt-950/75 px-3 py-1 text-[11px] font-semibold text-cobalt-100 backdrop-blur-md">
                <Compass className="h-3.5 w-3.5 text-sun-400" />
                <span>
                  {level === "borno"
                    ? "Level 1 · Borno State (27 LGAs)"
                    : level === "northeast"
                    ? "Level 2 · North-East Nigeria (6 States)"
                    : "Level 3 · Federal Republic of Nigeria (36 States + FCT)"}
                </span>
              </div>

              {hasMultiLevel && level !== "national" && (
                <button
                  type="button"
                  onClick={() => switchLevel(level === "borno" ? "northeast" : "national", "borno")}
                  title={level === "borno" ? "Zoom out to North-East Nigeria" : "Zoom out to National View"}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[11px] font-bold text-sun-300 hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Zoom Out</span>
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {hoveredLga ? (
                <motion.div
                  key={`hl-${hoveredLga.id}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-2 rounded-full border border-sun-400/50 bg-cobalt-950/90 px-3.5 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-md"
                >
                  <span className={cn("h-2 w-2 rounded-full", STATUS_STYLE[hoveredLga.status].dot)} />
                  <span>{hoveredLga.name}</span>
                  <span className="text-sun-300">
                    · {hoveredLga.count} {hoveredLga.count === 1 ? "Advocate" : "Advocates"}
                  </span>
                </motion.div>
              ) : hoveredState ? (
                <motion.div
                  key={`hs-${hoveredState.id}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-2 rounded-full border border-sun-400/50 bg-cobalt-950/90 px-3.5 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-md"
                >
                  <span className={cn("h-2 w-2 rounded-full", STATUS_STYLE[hoveredState.status].dot)} />
                  <span>{hoveredState.official_name}</span>
                  <span className="text-sun-300">
                    ·{" "}
                    {hoveredState.id === "borno" && level === "northeast"
                      ? "Click to open 27 LGAs"
                      : hoveredState.count > 0
                      ? `${hoveredState.count} Advocates`
                      : "Network Development in Progress"}
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] text-cobalt-200/70 hidden sm:inline"
                >
                  {level === "borno"
                    ? "Hover or tap any LGA to inspect advocates"
                    : level === "northeast"
                    ? "Tap Borno for its 27 LGAs, or any state for details"
                    : "Tap any of Nigeria's 36 states or FCT"}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <AnimatePresence mode="wait">
              {level === "borno" && (
                <motion.div
                  key="map-borno"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <svg
                    viewBox={`${mapData.viewBox[0]} ${mapData.viewBox[1]} ${mapData.viewBox[2]} ${mapData.viewBox[3]}`}
                    role="img"
                    aria-label="Interactive geographical map of Borno State showing all 27 Local Government Areas"
                    className="h-auto w-full drop-shadow-[0_18px_40px_rgba(2,18,40,0.65)] select-none"
                  >
                    <defs>
                      <filter id="lgaGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#F4C430" floodOpacity="0.65" />
                      </filter>
                    </defs>

                    <g opacity="0.22" pointerEvents="none">
                      {mapData.neighbours.map((nb) => (
                        <path
                          key={nb.name}
                          d={nb.d}
                          fill="#092142"
                          stroke="#1D4E89"
                          strokeWidth="1.2"
                          strokeDasharray="6 6"
                        />
                      ))}
                    </g>

                    <g>
                      {mapData.lgas.map((geo) => {
                        const data = lgaById.get(geo.slug);
                        const status: CoverageStatus = data?.status ?? "not_covered";
                        const isSelected = selectedLgaId === geo.slug;
                        const isHovered = hoveredId === geo.slug;
                        const dimmed = !filteredSet.has(geo.slug);

                        const fill = isSelected
                          ? "#F4C430"
                          : isHovered
                          ? STATUS_STYLE[status].hover
                          : STATUS_STYLE[status].fill;

                        return (
                          <g
                            key={geo.slug}
                            role="button"
                            tabIndex={0}
                            aria-label={`${geo.officialName}: ${COVERAGE_LABELS[status]}, ${data?.count ?? 0} advocates`}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectLga(geo.slug)}
                            onMouseEnter={() => setHoveredId(geo.slug)}
                            onMouseLeave={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onFocus={() => setHoveredId(geo.slug)}
                            onBlur={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleSelectLga(geo.slug);
                              }
                            }}
                            className="cursor-pointer outline-none"
                            style={{ opacity: dimmed ? 0.25 : 1, transition: "opacity 220ms ease" }}
                          >
                            <path
                              d={geo.d}
                              fill={fill}
                              stroke={isSelected ? "#FFFFFF" : isHovered ? "#FDE68A" : "#041328"}
                              strokeWidth={isSelected ? 3.2 : isHovered ? 2.4 : 1.4}
                              strokeLinejoin="round"
                              filter={isSelected ? "url(#lgaGlow)" : undefined}
                              style={{ transition: "fill 200ms ease, stroke 200ms ease, stroke-width 200ms ease" }}
                            />

                            {data && data.count > 0 && geo.slug !== "maiduguri" && (
                              <circle
                                cx={geo.cx}
                                cy={geo.cy - 14}
                                r={isSelected ? 7 : 5.5}
                                fill={isSelected ? "#041328" : "#F4C430"}
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                                pointerEvents="none"
                              />
                            )}

                            {geo.slug !== "maiduguri" && (
                              <text
                                x={geo.cx}
                                y={geo.cy + 4}
                                textAnchor="middle"
                                pointerEvents="none"
                                fill={isSelected ? "#041328" : status === "active" ? "#FFFFFF" : "#D6EAFF"}
                                fontSize={geo.area < 12000 ? "13.5" : "15.5"}
                                fontWeight={isSelected || status === "active" ? "800" : "600"}
                                style={{
                                  fontFamily: "var(--font-display)",
                                  paintOrder: "stroke",
                                  stroke: isSelected ? "rgba(255,255,255,0.65)" : "rgba(4,19,40,0.75)",
                                  strokeWidth: "3.5px",
                                  strokeLinejoin: "round",
                                }}
                              >
                                {geo.name}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {maiduguriGeo && (
                      <g
                        role="button"
                        tabIndex={0}
                        aria-label={`Select Maiduguri Metropolitan Council (${lgaById.get("maiduguri")?.count ?? 0} advocates)`}
                        onClick={() => handleSelectLga("maiduguri")}
                        onMouseEnter={() => setHoveredId("maiduguri")}
                        onMouseLeave={() => setHoveredId((p) => (p === "maiduguri" ? null : p))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleSelectLga("maiduguri");
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        <circle cx={maiduguriGeo.cx} cy={maiduguriGeo.cy} r="11" fill="#F4C430" fillOpacity="0.28" />
                        <circle cx={maiduguriGeo.cx} cy={maiduguriGeo.cy} r="6" fill="#F4C430" stroke="#041328" strokeWidth="2" />
                        <line
                          x1={maiduguriGeo.cx}
                          y1={maiduguriGeo.cy}
                          x2={maiduguriGeo.cx - 190}
                          y2={maiduguriGeo.cy - 44}
                          stroke="#F4C430"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                        <rect
                          x={maiduguriGeo.cx - 348}
                          y={maiduguriGeo.cy - 66}
                          width="162"
                          height="40"
                          rx="20"
                          fill={selectedLgaId === "maiduguri" ? "#F4C430" : "#041328"}
                          stroke="#F4C430"
                          strokeWidth="2.2"
                        />
                        <text
                          x={maiduguriGeo.cx - 267}
                          y={maiduguriGeo.cy - 41}
                          textAnchor="middle"
                          fill={selectedLgaId === "maiduguri" ? "#041328" : "#FFFFFF"}
                          fontSize="15"
                          fontWeight="800"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          ★ Maiduguri ({lgaById.get("maiduguri")?.count ?? 0})
                        </text>
                      </g>
                    )}
                  </svg>
                </motion.div>
              )}

              {level === "northeast" && (
                <motion.div
                  key="map-northeast"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <svg
                    viewBox={`${nigeriaMaps.northeast.viewBox[0]} ${nigeriaMaps.northeast.viewBox[1]} ${nigeriaMaps.northeast.viewBox[2]} ${nigeriaMaps.northeast.viewBox[3]}`}
                    role="img"
                    aria-label="Interactive geographical map of North-East Nigeria showing Borno, Adamawa, Yobe, Gombe, Bauchi, and Taraba states"
                    className="h-auto w-full drop-shadow-[0_18px_40px_rgba(2,18,40,0.65)] select-none"
                  >
                    <defs>
                      <filter id="neGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#F4C430" floodOpacity="0.65" />
                      </filter>
                    </defs>

                    <g>
                      {nigeriaMaps.northeast.states.map((geo) => {
                        const data = stateById.get(geo.slug);
                        const status: CoverageStatus = data?.status ?? "not_covered";
                        const isSelected = selectedStateId === geo.slug;
                        const isHovered = hoveredId === geo.slug;
                        const dimmed = !filteredSet.has(geo.slug);

                        const fill = isSelected
                          ? "#F4C430"
                          : isHovered
                          ? STATUS_STYLE[status].hover
                          : STATUS_STYLE[status].fill;

                        return (
                          <g
                            key={geo.slug}
                            role="button"
                            tabIndex={0}
                            aria-label={`${geo.officialName}: ${data ? stateStatusLabel(data) : "Network Development in Progress"}${geo.slug === "borno" ? " — press Enter to open 27 LGAs" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => handleStateClick(geo.slug, true)}
                            onMouseEnter={() => setHoveredId(geo.slug)}
                            onMouseLeave={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onFocus={() => setHoveredId(geo.slug)}
                            onBlur={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleStateClick(geo.slug, true);
                              }
                            }}
                            className="cursor-pointer outline-none"
                            style={{ opacity: dimmed ? 0.25 : 1, transition: "opacity 220ms ease" }}
                          >
                            <path
                              d={geo.d}
                              fill={fill}
                              stroke={isSelected ? "#FFFFFF" : isHovered ? "#FDE68A" : "#041328"}
                              strokeWidth={isSelected ? 3.8 : isHovered ? 2.8 : 2}
                              strokeLinejoin="round"
                              filter={isSelected ? "url(#neGlow)" : undefined}
                              style={{ transition: "fill 200ms ease, stroke 200ms ease" }}
                            />

                            {data && data.status === "active" && (
                              <circle
                                cx={geo.cx}
                                cy={geo.cy - 26}
                                r="9"
                                fill={isSelected ? "#041328" : "#F4C430"}
                                stroke="#FFFFFF"
                                strokeWidth="2.2"
                                pointerEvents="none"
                              />
                            )}

                            <text
                              x={geo.cx}
                              y={geo.cy + 4}
                              textAnchor="middle"
                              pointerEvents="none"
                              fill={isSelected ? "#041328" : "#FFFFFF"}
                              fontSize={geo.slug === "gombe" ? "21" : "26"}
                              fontWeight="800"
                              style={{
                                fontFamily: "var(--font-display)",
                                paintOrder: "stroke",
                                stroke: isSelected ? "rgba(255,255,255,0.65)" : "rgba(4,19,40,0.8)",
                                strokeWidth: "4.5px",
                                strokeLinejoin: "round",
                              }}
                            >
                              {geo.name}
                            </text>

                            <text
                              x={geo.cx}
                              y={geo.cy + 28}
                              textAnchor="middle"
                              pointerEvents="none"
                              fill={isSelected ? "#07203F" : geo.slug === "borno" ? "#FDE68A" : "#B3D8FF"}
                              fontSize="14"
                              fontWeight="700"
                              style={{ fontFamily: "var(--font-sans)" }}
                            >
                              {geo.slug === "borno"
                                ? `★ ${data?.count ?? 0} Advocates · Click for 27 LGAs`
                                : data && data.count > 0
                                ? `${data.count} Advocates`
                                : "In Development"}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </svg>
                </motion.div>
              )}

              {level === "national" && (
                <motion.div
                  key="map-national"
                  initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <svg
                    viewBox={`${nigeriaMaps.national.viewBox[0]} ${nigeriaMaps.national.viewBox[1]} ${nigeriaMaps.national.viewBox[2]} ${nigeriaMaps.national.viewBox[3]}`}
                    role="img"
                    aria-label="Interactive geographical map of Nigeria showing all 36 states and the Federal Capital Territory"
                    className="h-auto w-full drop-shadow-[0_18px_40px_rgba(2,18,40,0.65)] select-none"
                  >
                    <defs>
                      <filter id="natGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#F4C430" floodOpacity="0.7" />
                      </filter>
                    </defs>

                    <g>
                      {nigeriaMaps.national.states.map((geo) => {
                        const data = stateById.get(geo.slug);
                        const status: CoverageStatus = data?.status ?? "not_covered";
                        const isSelected = selectedStateId === geo.slug;
                        const isHovered = hoveredId === geo.slug;
                        const isNorthEast = geo.zone === "North-East";
                        const dimmed = !filteredSet.has(geo.slug);

                        const baseFill =
                          status === "not_covered" && isNorthEast
                            ? "#174275"
                            : STATUS_STYLE[status].fill;
                        const fill = isSelected
                          ? "#F4C430"
                          : isHovered
                          ? STATUS_STYLE[status].hover
                          : baseFill;

                        const showFullName = geo.area > 12500;

                        return (
                          <g
                            key={geo.slug}
                            role="button"
                            tabIndex={0}
                            aria-label={`${geo.officialName} (${geo.zone}): ${data ? stateStatusLabel(data) : "Network Development in Progress"}`}
                            aria-pressed={isSelected}
                            onClick={() => handleStateClick(geo.slug, true)}
                            onMouseEnter={() => setHoveredId(geo.slug)}
                            onMouseLeave={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onFocus={() => setHoveredId(geo.slug)}
                            onBlur={() => setHoveredId((p) => (p === geo.slug ? null : p))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleStateClick(geo.slug, true);
                              }
                            }}
                            className="cursor-pointer outline-none"
                            style={{ opacity: dimmed ? 0.22 : 1, transition: "opacity 220ms ease" }}
                          >
                            <path
                              d={geo.d}
                              fill={fill}
                              stroke={
                                isSelected
                                  ? "#FFFFFF"
                                  : isHovered
                                  ? "#FDE68A"
                                  : isNorthEast
                                  ? "#22B8CF"
                                  : "#041328"
                              }
                              strokeWidth={isSelected ? 3 : isHovered ? 2.2 : isNorthEast ? 1.6 : 1.15}
                              strokeLinejoin="round"
                              filter={isSelected ? "url(#natGlow)" : undefined}
                              style={{ transition: "fill 200ms ease, stroke 200ms ease" }}
                            />

                            {data && data.status === "active" && (
                              <circle
                                cx={geo.cx}
                                cy={geo.cy - 15}
                                r="6"
                                fill={isSelected ? "#041328" : "#F4C430"}
                                stroke="#FFFFFF"
                                strokeWidth="1.5"
                                pointerEvents="none"
                              />
                            )}

                            {geo.slug !== "fct-abuja" && (
                              <text
                                x={geo.cx}
                                y={geo.cy + 4}
                                textAnchor="middle"
                                pointerEvents="none"
                                fill={isSelected ? "#041328" : status === "active" ? "#FFFFFF" : "#D6EAFF"}
                                fontSize={showFullName ? "14" : "11"}
                                fontWeight={isSelected || status === "active" ? "800" : "700"}
                                style={{
                                  fontFamily: "var(--font-display)",
                                  paintOrder: "stroke",
                                  stroke: isSelected ? "rgba(255,255,255,0.65)" : "rgba(4,19,40,0.8)",
                                  strokeWidth: "3px",
                                  strokeLinejoin: "round",
                                }}
                              >
                                {showFullName ? geo.name : geo.abbr}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {fctGeo && (
                      <g
                        role="button"
                        tabIndex={0}
                        aria-label="Select Federal Capital Territory (Abuja)"
                        onClick={() => handleStateClick("fct-abuja", true)}
                        onMouseEnter={() => setHoveredId("fct-abuja")}
                        onMouseLeave={() => setHoveredId((p) => (p === "fct-abuja" ? null : p))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleStateClick("fct-abuja", true);
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        <circle
                          cx={fctGeo.cx}
                          cy={fctGeo.cy}
                          r="7"
                          fill={selectedStateId === "fct-abuja" ? "#F4C430" : "#FFFFFF"}
                          stroke="#041328"
                          strokeWidth="2"
                        />
                        <text
                          x={fctGeo.cx}
                          y={fctGeo.cy - 11}
                          textAnchor="middle"
                          fill="#FDE68A"
                          fontSize="11.5"
                          fontWeight="800"
                          style={{
                            fontFamily: "var(--font-display)",
                            paintOrder: "stroke",
                            stroke: "#041328",
                            strokeWidth: "3px",
                          }}
                        >
                          FCT
                        </text>
                      </g>
                    )}
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="relative z-10 mt-3 text-center text-[10px] text-cobalt-200/55">
            Authentic geographical boundaries: GRID3 Nigeria / geoBoundaries ADM1 &amp; ADM2 (CC BY 4.0) · Live advocate network data
          </p>
        </div>

        {/* Right Interactive Information Panel */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatePresence mode="wait">
            {level === "borno" && selectedLga && (
              <motion.div
                key={`panel-lga-${selectedLga.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 sm:p-7 backdrop-blur-xl shadow-2xl"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-sun-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>Borno State · LGA Profile</span>
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight text-white break-words">
                      {selectedLga.official_name}
                    </h3>
                  </div>
                  <span
                    className={cn(
                      "self-start rounded-full border px-3 py-1 text-[11px] font-bold",
                      STATUS_STYLE[selectedLga.status].badge
                    )}
                  >
                    {COVERAGE_LABELS[selectedLga.status]}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-cobalt-950/55 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cobalt-200/75">
                      {t("map.count")}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-sun-400">
                      {selectedLga.count}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-cobalt-950/55 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cobalt-200/75">
                      {t("map.status")}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-white">
                      <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                      <span>{COVERAGE_LABELS[selectedLga.status]}</span>
                    </p>
                  </div>
                </div>

                {selectedLga.summary && (
                  <p className="mt-4 text-sm leading-relaxed text-cobalt-100/85">
                    {selectedLga.summary}
                  </p>
                )}

                <div className="mt-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-200/70 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-sun-400" />
                    <span>{t("map.lead")}</span>
                  </p>

                  {selectedLga.lead ? (
                    <Link
                      href={`/advocates/${selectedLga.lead.slug}`}
                      className="mt-2.5 group flex items-center gap-3.5 rounded-2xl border border-sun-400/30 bg-sun-400/10 p-3.5 transition-all hover:bg-sun-400/18"
                    >
                      <AdvocateAvatar
                        name={selectedLga.lead.full_name}
                        photoUrl={selectedLga.lead.photo_url}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-display text-sm font-bold text-white group-hover:text-sun-300">
                            {selectedLga.lead.full_name}
                          </p>
                          <SampleBadge show={showSampleBadges && selectedLga.lead.is_sample} />
                        </div>
                        <p className="truncate text-xs text-cobalt-100/75">
                          {selectedLga.lead.position}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-sun-400 transition-transform group-hover:translate-x-1" />
                    </Link>
                  ) : (
                    <div className="mt-2.5 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-xs text-cobalt-200/75">
                      No Lead Advocate assigned yet for {selectedLga.name}.
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-200/70 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-teal-400" />
                    <span>
                      {t("map.additional")} ({selectedLga.advocates.length})
                    </span>
                  </p>

                  {selectedLga.advocates.length > 0 ? (
                    <div className="mt-2.5 space-y-2 max-h-44 overflow-y-auto pr-1">
                      {selectedLga.advocates.map((adv) => (
                        <Link
                          key={adv.slug}
                          href={`/advocates/${adv.slug}`}
                          className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 transition-colors hover:border-teal-400/40 hover:bg-white/[0.09]"
                        >
                          <AdvocateAvatar name={adv.full_name} photoUrl={adv.photo_url} size="xs" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-white group-hover:text-teal-300">
                              {adv.full_name}
                            </p>
                            <p className="truncate text-[11px] text-cobalt-200/70">{adv.position}</p>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-cobalt-300 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-cobalt-200/65">
                      {selectedLga.lead
                        ? "Additional advocates will appear here as they are approved and published."
                        : selectedLga.status === "developing"
                        ? "Outreach and advocate onboarding are currently underway in this LGA."
                        : "WE RISE VOICES is working progressively to establish youth representation across all 27 LGAs."}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href={`/advocates?lga=${selectedLga.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-sun-400 px-5 py-3 text-xs sm:text-sm font-bold text-cobalt-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-sun-300"
                  >
                    <span>{t("map.cta")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/presence/${selectedLga.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                  >
                    <span>Full LGA Page</span>
                  </Link>
                </div>
              </motion.div>
            )}

            {level !== "borno" && selectedState && (
              <motion.div
                key={`panel-state-${level}-${selectedState.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 sm:p-7 backdrop-blur-xl shadow-2xl"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-sun-400">
                      <Globe2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{selectedState.zone} · Nigeria</span>
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight text-white break-words">
                      {selectedState.official_name}
                    </h3>
                  </div>
                  <span
                    className={cn(
                      "self-start rounded-full border px-3 py-1 text-[11px] font-bold leading-snug max-w-full",
                      STATUS_STYLE[selectedState.status].badge
                    )}
                  >
                    {stateStatusLabel(selectedState)}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-cobalt-950/55 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cobalt-200/75">
                      Registered Advocates
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-sun-400">
                      {selectedState.count}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-cobalt-950/55 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cobalt-200/75">
                      Coverage Status
                    </p>
                    <p className="mt-1.5 text-xs font-bold leading-snug text-white">
                      {stateStatusLabel(selectedState)}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-200/70 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-sun-400" />
                    <span>Lead State Advocate / Coordinator</span>
                  </p>
                  {selectedState.coordinator ? (
                    selectedState.coordinator.slug ? (
                      <Link
                        href={`/advocates/${selectedState.coordinator.slug}`}
                        className="mt-2 group flex items-center gap-3 rounded-2xl border border-sun-400/30 bg-sun-400/10 p-3.5 hover:bg-sun-400/18 transition-all"
                      >
                        <AdvocateAvatar
                          name={selectedState.coordinator.name}
                          photoUrl={selectedState.coordinator.photo_url}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-bold text-white group-hover:text-sun-300">
                            {selectedState.coordinator.name}
                          </p>
                          <p className="truncate text-xs text-cobalt-100/75">
                            {selectedState.coordinator.title}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-sun-400" />
                      </Link>
                    ) : (
                      <div className="mt-2 rounded-2xl border border-sun-400/30 bg-sun-400/10 p-3.5">
                        <p className="font-display text-sm font-bold text-white">
                          {selectedState.coordinator.name}
                        </p>
                        <p className="text-xs text-cobalt-100/75">
                          {selectedState.coordinator.title}
                        </p>
                      </div>
                    )
                  ) : (
                    <div className="mt-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-3.5 text-xs text-cobalt-200/75">
                      {selectedState.count === 0
                        ? "Network Development in Progress — no state coordinator appointed yet."
                        : "State coordinator appointment pending announcement."}
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-200/70">
                    Available Local Representation
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-cobalt-100/85">
                    {selectedState.local_representation ||
                      (selectedState.count === 0
                        ? `Network Development in Progress. WE RISE VOICES is building verified youth representation responsibly from Borno State across ${selectedState.zone} and Nigeria.`
                        : `${selectedState.count} published advocates representing ${selectedState.official_name}.`)}
                  </p>
                  {selectedState.summary && (
                    <p className="mt-2 text-xs leading-relaxed text-cobalt-200/75">
                      {selectedState.summary}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  {selectedState.id === "borno" ? (
                    <button
                      type="button"
                      onClick={() => switchLevel("borno", "borno")}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sun-400 px-5 py-3.5 text-xs sm:text-sm font-extrabold text-cobalt-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-sun-300 cursor-pointer"
                    >
                      <ZoomIn className="h-4 w-4" />
                      <span>Explore Borno&apos;s 27 Interactive LGAs</span>
                    </button>
                  ) : (
                    <Link
                      href={`/presence/state/${selectedState.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-sun-400 px-5 py-3.5 text-xs sm:text-sm font-extrabold text-cobalt-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-sun-300"
                    >
                      <span>Explore {selectedState.name} Advocate Network</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {level === "national" && selectedState.zone === "North-East" && (
                      <button
                        type="button"
                        onClick={() => switchLevel("northeast", selectedState.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/15 px-4 py-2.5 text-xs font-bold text-teal-200 hover:bg-teal-500/25 cursor-pointer"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                        <span>North-East View</span>
                      </button>
                    )}
                    <Link
                      href={
                        selectedState.count > 0
                          ? `/advocates?state=${selectedState.id}`
                          : "/support"
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                    >
                      <span>
                        {selectedState.count > 0
                          ? "View State Advocates"
                          : "Partner to Launch Here"}
                      </span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!compact && (
            <div className="rounded-3xl border border-white/12 bg-cobalt-950/65 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cobalt-200/80 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-sun-400" />
                  <span>
                    Quick Select ({filteredItems.length}/{counts.total}{" "}
                    {level === "borno" ? "LGAs" : "States"})
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                {filteredItems.map((item) => {
                  const active =
                    level === "borno" ? item.id === selectedLgaId : item.id === selectedStateId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        level === "borno"
                          ? handleSelectLga(item.id)
                          : handleStateClick(item.id, false)
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all cursor-pointer",
                        active
                          ? "bg-sun-400 text-cobalt-950 font-bold shadow"
                          : "bg-white/[0.06] text-cobalt-100 hover:bg-white/15"
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          active ? "bg-cobalt-950" : STATUS_STYLE[item.status].dot
                        )}
                      />
                      <span>{item.name}</span>
                      {item.count > 0 && (
                        <span className={cn("text-[10px]", active ? "text-cobalt-900" : "text-sun-300")}>
                          ({item.count})
                        </span>
                      )}
                    </button>
                  );
                })}
                {filteredItems.length === 0 && (
                  <p className="text-xs text-cobalt-200/70 py-2">
                    No match for &ldquo;{query}&rdquo;.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
