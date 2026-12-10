"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import type { MonthPoint } from "@/lib/format";

interface ActivityChartProps {
  points: MonthPoint[];
}

const SEGMENTS = [
  { key: "emploi" as const, label: "Emploi", color: "#22d3ee" },
  { key: "bourse" as const, label: "Bourse", color: "#a78bfa" },
  { key: "programme" as const, label: "Programme", color: "#34d399" },
];

export function ActivityChart({ points }: ActivityChartProps) {
  const reduce = useReducedMotion();
  const max = useMemo(
    () => Math.max(4, ...points.map((point) => point.total)),
    [points],
  );
  const total = points.reduce((sum, point) => sum + point.total, 0);
  const best = points.reduce<MonthPoint | null>(
    (top, point) => (top === null || point.total > top.total ? point : top),
    null,
  );

  return (
    <div className="glass card-block">
      <div className="card-head">
        <div>
          <h3>Évolution des candidatures</h3>
          <p>Envois des 6 derniers mois · tous types confondus</p>
        </div>
        <div className="chart-legend">
          {SEGMENTS.map((segment) => (
            <span key={segment.key}>
              <i style={{ background: segment.color }} />
              {segment.label}
            </span>
          ))}
        </div>
      </div>

      <div className="chart-wrap">
        <div className="chart-y" aria-hidden="true">
          {[max, Math.ceil((max * 2) / 3), Math.ceil(max / 3), 0].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="chart-area">
          <div className="chart-grid" aria-hidden="true">
            {[0, 1, 2, 3].map((line) => (
              <i key={line} />
            ))}
          </div>

          <div className="chart-bars">
            {points.map((point, index) => {
              const height = point.total === 0 ? 3 : Math.max(7, (point.total / max) * 100);
              return (
                <div
                  className="bar-col"
                  key={`${point.label}-${point.year}`}
                  aria-label={`${point.label} ${point.year} : ${point.total} candidatures`}
                >
                  <div className="bar-stack" style={{ height: `${height}%` }}>
                    {point.total > 0
                      ? SEGMENTS.map((segment) =>
                          point[segment.key] > 0 ? (
                            <motion.span
                              key={segment.key}
                              className={`bar-seg ${segment.key}`}
                              style={{ flexGrow: point[segment.key] }}
                              initial={reduce ? false : { scaleY: 0 }}
                              whileInView={reduce ? undefined : { scaleY: 1 }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.7,
                                delay: 0.1 + index * 0.06,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                          ) : null,
                        )
                      : null}
                    <span className="bar-tip">
                      {point.total} candidature{point.total > 1 ? "s" : ""}
                    </span>
                  </div>
                  <span className="bar-month">{point.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="chart-foot">
        <span>
          <b>{total}</b> candidatures envoyées sur la période
        </span>
        <span>
          Meilleur mois : <b>{best ? `${best.label} (${best.total})` : "—"}</b>
        </span>
      </div>
    </div>
  );
}
