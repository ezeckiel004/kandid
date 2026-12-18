"use client";

import { useId } from "react";
import { capitalize } from "@/lib/board";
import { formatMonth, formatMonthLong } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";

export interface MonthPointX {
  label: string;
  short: string;
  sent: number;
  due: number;
  interviews: number;
  answered: number;
}

export function buildMonths(
  applications: Application[],
  count: number,
  today: Date,
): MonthPointX[] {
  const list: MonthPointX[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
    const inSent = applications.filter((application) => application.sentDate?.startsWith(key));
    const answeredStatuses: ApplicationStatus[] = ["entretien", "offre", "refus"];
    list.push({
      label: capitalize(formatMonthLong(date.getMonth())),
      short: capitalize(formatMonth(date.getMonth()).replace(".", "")),
      sent: inSent.length,
      due: applications.filter((application) => application.deadline?.startsWith(key)).length,
      interviews: inSent.filter((application) => application.status === "entretien").length,
      answered: inSent.filter((application) => answeredStatuses.includes(application.status)).length,
    });
  }
  return list;
}

function smoothPath(points: Array<[number, number]>): string {
  if (points.length === 0) return "";
  const first = points[0]!;
  if (points.length === 1) return `M ${first[0]} ${first[1]}`;
  let d = `M ${first[0]} ${first[1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x0, y0] = points[index]!;
    const [x1, y1] = points[index + 1]!;
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

export type SparkTone = "lime" | "royal" | "navy" | "ink";

const SPARK_STROKE: Record<SparkTone, string> = {
  lime: "#D4F53C",
  royal: "#2F5BFF",
  navy: "#0B1A5C",
  ink: "#0B0F14",
};

export function Sparkline({ values, tone }: { values: number[]; tone: SparkTone }) {
  const rawId = useId();
  const gradId = `spark-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const width = 96;
  const height = 44;
  const pad = 4;
  const max = Math.max(1, ...values);
  const points: Array<[number, number]> = values.map((value, index) => {
    const x = pad + (index * (width - pad * 2)) / Math.max(1, values.length - 1);
    const y = height - pad - (value / max) * (height - pad * 2 - 6);
    return [x, y];
  });
  const line = smoothPath(points);
  const firstPoint = points[0];
  const last = points[points.length - 1];
  const area =
    firstPoint && last ? `${line} L ${last[0]} ${height} L ${firstPoint[0]} ${height} Z` : "";

  return (
    <svg
      className="kb-dh-spark"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SPARK_STROKE[tone]} stopOpacity="0.35" />
          <stop offset="100%" stopColor={SPARK_STROKE[tone]} stopOpacity="0" />
        </linearGradient>
      </defs>
      {area ? <path d={area} fill={`url(#${gradId})`} /> : null}
      {line ? (
        <path
          d={line}
          fill="none"
          stroke={SPARK_STROKE[tone]}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {last ? <circle cx={last[0]} cy={last[1]} r="2.6" fill={SPARK_STROKE[tone]} /> : null}
      {tone === "lime" ? (
        <path
          d={line}
          fill="none"
          stroke="rgba(11,15,20,.35)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  );
}

export function OverviewChart({ data, compact }: { data: MonthPointX[]; compact: boolean }) {
  const rawId = useId();
  const gradId = `area-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const W = compact ? 360 : 680;
  const H = compact ? 222 : 236;
  const L = compact ? 26 : 34;
  const R = compact ? 10 : 14;
  const T = compact ? 34 : 32;
  const B = compact ? 26 : 28;
  const maxVal = Math.max(2, ...data.map((point) => Math.max(point.sent, point.due)));
  const baseY = H - B;
  const stepX = (W - L - R) / Math.max(1, data.length - 1);
  const xAt = (index: number) => L + index * stepX;
  const yAt = (value: number) => T + (1 - value / maxVal) * (baseY - T);

  const sentPoints = data.map((point, index) => [xAt(index), yAt(point.sent)] as [number, number]);
  const duePoints = data.map((point, index) => [xAt(index), yAt(point.due)] as [number, number]);
  const sentLine = smoothPath(sentPoints);
  const sentFirst = sentPoints[0];
  const sentLast = sentPoints[sentPoints.length - 1];
  const sentArea =
    sentFirst && sentLast
      ? `${sentLine} L ${sentLast[0]} ${baseY} L ${sentFirst[0]} ${baseY} Z`
      : "";
  const dueLine = smoothPath(duePoints);
  const ticks = Array.from(
    new Set([maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0]),
  ).sort((a, b) => b - a);

  const bestIndex = data.reduce(
    (best, point, index) => (point.sent > (data[best]?.sent ?? -1) ? index : best),
    0,
  );
  const best = data[bestIndex] ?? { label: "", short: "", sent: 0, due: 0, interviews: 0, answered: 0 };
  const tickFont = compact ? 11 : 10;
  const xFont = compact ? 11.5 : 10.5;
  const tipFont = compact ? 11.5 : 10.5;
  const tipH = compact ? 26 : 24;
  const tipText = `${best.sent} envoi${best.sent > 1 ? "s" : ""}`;
  const tipW = Math.max(56, tipText.length * (compact ? 6.8 : 6.2) + 18);
  const tipX = Math.min(W - R - tipW, Math.max(L, xAt(bestIndex) - tipW / 2));
  const tipY = Math.max(2, yAt(best.sent) - tipH - 12);
  const labelStep = data.length > 6 ? 2 : 1;

  return (
    <svg
      className="kb-dh-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Candidatures envoyées et échéances par mois : ${data
        .map((point) => `${point.label} ${point.sent}`)
        .join(", ")}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f5bff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#2f5bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={L}
            x2={W - R}
            y1={yAt(tick)}
            y2={yAt(tick)}
            stroke="rgba(11,15,20,.08)"
            strokeWidth="1"
            strokeDasharray={tick === 0 ? "0" : "3 4"}
          />
          <text x={L - 8} y={yAt(tick) + 3.5} textAnchor="end" fontSize={tickFont} fontWeight="600" fill="#7c8697">
            {tick}
          </text>
        </g>
      ))}

      {dueLine ? (
        <path
          d={dueLine}
          fill="none"
          stroke="#0b1a5c"
          strokeWidth={compact ? 1.8 : 2}
          strokeDasharray="5 5"
          strokeLinecap="round"
          opacity="0.5"
        />
      ) : null}
      {sentArea ? <path d={sentArea} fill={`url(#${gradId})`} /> : null}
      {sentLine ? (
        <path
          d={sentLine}
          fill="none"
          stroke="#2f5bff"
          strokeWidth={compact ? 2.2 : 2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {data.map((point, index) => {
        const show = index % labelStep === 0 || index === data.length - 1;
        if (!show) return null;
        const anchor = index === 0 ? "start" : index === data.length - 1 ? "end" : "middle";
        return (
          <text
            key={`${point.label}-${index}`}
            x={xAt(index)}
            y={H - 8}
            textAnchor={anchor}
            fontSize={xFont}
            fontWeight="600"
            fill="#5b6474"
          >
            {point.short}
          </text>
        );
      })}

      {best.sent > 0 ? (
        <g>
          <line
            x1={xAt(bestIndex)}
            x2={xAt(bestIndex)}
            y1={yAt(best.sent) + 6}
            y2={baseY}
            stroke="rgba(11,15,20,.18)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle cx={xAt(bestIndex)} cy={yAt(best.sent)} r={compact ? 5 : 6} fill="#ffffff" stroke="#2f5bff" strokeWidth="3" />
          <rect x={tipX} y={tipY} width={tipW} height={tipH} rx="8" fill="#0b0f14" />
          <text
            x={tipX + tipW / 2}
            y={tipY + tipH / 2 + 3.8}
            textAnchor="middle"
            fontSize={tipFont}
            fontWeight="700"
            fill="#ffffff"
          >
            {tipText}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
