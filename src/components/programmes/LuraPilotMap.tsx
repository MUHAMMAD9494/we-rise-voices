"use client";

import React, { useState } from "react";
import { MapPin, Info } from "lucide-react";
import mapData from "@/data/borno-map.json";

const PILOT_SLUGS = new Set(["maiduguri", "jere"]);

interface BornoLgaShape {
  slug: string;
  name: string;
  officialName: string;
  d: string;
  cx: number;
  cy: number;
}

const LGAS = mapData.lgas as BornoLgaShape[];

/**
 * Authentic GRID3 Borno State boundary map highlighting ONLY LURA's proposed
 * initial field pilot areas: Maiduguri Metropolitan Council (MMC) and Jere LGA.
 * All other 25 LGAs remain clearly muted to preserve strict geographical accuracy.
 */
export function LuraPilotMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [vbX, vbY, vbW, vbH] = mapData.viewBox;

  const mmc = LGAS.find((l) => l.slug === "maiduguri");
  const jere = LGAS.find((l) => l.slug === "jere");

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-teal-500/25 bg-gradient-to-br from-[#051830] via-[#082647] to-[#083847] p-5 sm:p-7 text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#E6B84C]">
            Borno State · Proposed Pilot Geography
          </p>
          <h3 className="mt-0.5 font-display text-lg font-extrabold text-white">
            Maiduguri Metropolitan Council &amp; Jere LGA
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-[11px] font-bold text-teal-200">
          <MapPin className="h-3.5 w-3.5 text-[#E6B84C]" />
          <span>2 Proposed Pilot LGAs</span>
        </span>
      </div>

      {/* Authentic Borno SVG Map */}
      <div className="relative mx-auto max-w-[390px] aspect-[1000/1190]">
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          className="h-full w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
          role="img"
          aria-label="Map of Borno State, Nigeria highlighting Maiduguri Metropolitan Council and Jere LGA as LURA proposed initial pilot areas"
        >
          {/* Borno State outer halo */}
          <path
            d={mapData.outline}
            fill="#071C36"
            stroke="#1E4B7A"
            strokeWidth={4}
            strokeLinejoin="round"
          />

          {/* Render all 27 authentic LGA polygons — only MMC & Jere highlighted */}
          {LGAS.map((lga) => {
            const isPilot = PILOT_SLUGS.has(lga.slug);
            const isHov = hovered === lga.slug;
            return (
              <path
                key={lga.slug}
                d={lga.d}
                onMouseEnter={() => setHovered(lga.slug)}
                onMouseLeave={() => setHovered(null)}
                fill={
                  isPilot
                    ? lga.slug === "maiduguri"
                      ? isHov
                        ? "#F4C430"
                        : "#E6B84C"
                      : isHov
                      ? "#14B8A6"
                      : "#0D9488"
                    : isHov
                    ? "#14345A"
                    : "#0D2747"
                }
                stroke={isPilot ? "#FFFFFF" : "#1D446E"}
                strokeWidth={isPilot ? 3.2 : 1.4}
                strokeLinejoin="round"
                className="transition-colors duration-200"
              >
                <title>
                  {isPilot
                    ? `${lga.officialName} — Proposed LURA Initial Pilot LGA`
                    : `${lga.officialName} — Not currently an active LURA field location`}
                </title>
              </path>
            );
          })}

          {/* Crisp Callout Leader Lines & Labels for MMC & Jere */}
          {jere && (
            <g className="pointer-events-none">
              <circle cx={jere.cx} cy={jere.cy} r={8} fill="#FFFFFF" stroke="#0B6B74" strokeWidth={3} />
              <line x1={jere.cx} y1={jere.cy} x2={730} y2={492} stroke="#5EEAD4" strokeWidth={2.5} strokeDasharray="6 4" />
              <rect x={718} y={450} width={250} height={64} rx={14} fill="#06203B" stroke="#14B8A6" strokeWidth={2.5} />
              <text x={738} y={479} fill="#5EEAD4" fontSize="22" fontWeight="800" fontFamily="sans-serif">
                JERE LGA
              </text>
              <text x={738} y={502} fill="#CBD5E1" fontSize="15" fontWeight="600" fontFamily="sans-serif">
                Proposed Pilot Area
              </text>
            </g>
          )}

          {mmc && (
            <g className="pointer-events-none">
              <circle cx={mmc.cx} cy={mmc.cy} r={8} fill="#FFFFFF" stroke="#B47704" strokeWidth={3} />
              <line x1={mmc.cx} y1={mmc.cy} x2={265} y2={690} stroke="#F4C430" strokeWidth={2.5} strokeDasharray="6 4" />
              <rect x={16} y={662} width={270} height={74} rx={14} fill="#06203B" stroke="#E6B84C" strokeWidth={2.5} />
              <text x={34} y={692} fill="#FCD34D" fontSize="21" fontWeight="800" fontFamily="sans-serif">
                MAIDUGURI (MMC)
              </text>
              <text x={34} y={718} fill="#CBD5E1" fontSize="15" fontWeight="600" fontFamily="sans-serif">
                Proposed Pilot Area
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 grid gap-2 sm:grid-cols-3 border-t border-white/10 pt-4 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-[#E6B84C] ring-1 ring-white/50 shrink-0" />
          <span className="text-slate-100 font-semibold">Maiduguri (MMC) Pilot</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-[#0D9488] ring-1 ring-white/50 shrink-0" />
          <span className="text-slate-100 font-semibold">Jere LGA Pilot</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-[#0D2747] ring-1 ring-[#1D446E] shrink-0" />
          <span className="text-slate-300">Not active pilot LGAs</span>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-300/85">
        <Info className="h-3.5 w-3.5 text-teal-300 shrink-0 mt-0.5" />
        <span>
          Authentic Borno State LGA boundaries (GRID3 / geoBoundaries). Highlighting reflects proposed initial pilot scope only — not completed statewide coverage.
        </span>
      </p>
    </div>
  );
}
