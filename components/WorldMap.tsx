"use client";

import { Plane } from "lucide-react";

type MapVariant = "sidebar" | "detail";

/*
 * Carte du monde en points (grille 40 × 17).
 * Chaque ligne donne les plages de colonnes occupées par les terres.
 */
const LAND: Array<Array<[number, number]>> = [
  [[15, 18]],
  [
    [1, 3],
    [5, 13],
    [15, 18],
    [21, 23],
    [26, 37],
  ],
  [
    [1, 2],
    [4, 13],
    [15, 18],
    [20, 24],
    [26, 39],
  ],
  [
    [3, 13],
    [20, 24],
    [25, 38],
  ],
  [
    [4, 12],
    [19, 24],
    [25, 36],
  ],
  [
    [6, 11],
    [18, 25],
    [26, 31],
    [33, 36],
    [37, 38],
  ],
  [
    [8, 11],
    [18, 25],
    [26, 30],
    [32, 35],
  ],
  [
    [10, 15],
    [19, 25],
    [28, 29],
    [31, 34],
  ],
  [
    [11, 16],
    [20, 25],
    [28, 29],
    [32, 35],
  ],
  [
    [11, 16],
    [20, 25],
    [33, 36],
  ],
  [
    [12, 15],
    [21, 24],
    [33, 36],
  ],
  [
    [12, 15],
    [22, 24],
    [33, 36],
  ],
  [
    [12, 14],
    [23, 24],
    [34, 35],
  ],
  [[12, 14]],
  [[12, 13]],
  [[12, 13]],
  [[12, 12]],
];

const STEP = 10;
const COLS = 40;
const ROWS = LAND.length;

const DOTS: Array<{ x: number; y: number }> = [];
LAND.forEach((ranges, row) => {
  const cols = new Set<number>();
  for (const [start, end] of ranges) {
    for (let col = start; col <= Math.min(end, COLS - 1); col++) cols.add(col);
  }
  for (const col of cols) {
    DOTS.push({ x: col * STEP + STEP / 2, y: row * STEP + STEP / 2 });
  }
});

export function WorldMap({ variant = "detail" }: { variant?: MapVariant }) {
  const isSide = variant === "sidebar";
  const dotRadius = isSide ? 2.3 : 1.8;
  const arc = isSide ? "M118 72 C 158 26, 248 26, 300 98" : "M118 72 C 150 8, 250 6, 300 98";
  const second = isSide
    ? "M92 122 C 150 88, 232 86, 296 124"
    : "M70 126 C 132 100, 236 106, 318 128";

  return (
    <div className={`wm${isSide ? " wm-side" : " wm-detail"}`} aria-hidden="true">
      <svg
        viewBox={`0 0 ${COLS * STEP} ${ROWS * STEP}`}
        focusable="false"
        role="presentation"
      >
        {DOTS.map((dot) => (
          <circle
            key={`${dot.x}-${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            r={dotRadius}
            fill="rgba(232, 244, 234, 0.25)"
          />
        ))}
        <path
          d={second}
          fill="none"
          stroke="rgba(198, 240, 60, 0.42)"
          strokeWidth={isSide ? 1.6 : 1.5}
          strokeLinecap="round"
          strokeDasharray="2 6"
        />
        <path
          d={arc}
          fill="none"
          stroke="rgba(198, 240, 60, 0.26)"
          strokeWidth={isSide ? 8 : 9}
          strokeLinecap="round"
        />
        <path
          d={arc}
          fill="none"
          stroke="#c6f03c"
          strokeWidth={isSide ? 2.4 : 2.2}
          strokeLinecap="round"
        />
        <circle
          cx="118"
          cy="72"
          r={isSide ? 4.6 : 5}
          fill="#1b2b23"
          stroke="#c6f03c"
          strokeWidth="2.6"
        />
        <circle cx="118" cy="72" r="1.6" fill="#c6f03c" />
        <circle cx="300" cy="98" r={isSide ? 4.8 : 5.2} fill="#c6f03c" />
        {!isSide ? (
          <>
            <text x="118" y="91" textAnchor="middle" className="wm-label">
              Votre envoi
            </text>
            <text x="300" y="117" textAnchor="middle" className="wm-label">
              Leur réponse
            </text>
          </>
        ) : null}
      </svg>
      <span className={`wm-plane${isSide ? " is-side" : ""}`}>
        <Plane size={isSide ? 15 : 24} strokeWidth={1.8} />
      </span>
    </div>
  );
}
