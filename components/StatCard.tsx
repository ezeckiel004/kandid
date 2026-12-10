"use client";

import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "flat";
  trendLabel?: string;
  hint?: string;
  delay?: number;
}

export function StatCard({
  label,
  value,
  suffix,
  icon: Icon,
  trend,
  trendLabel,
  hint,
  delay = 0,
}: StatCardProps) {
  const TrendIcon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  return (
    <div
      className="glass glass-hover stat-card"
      style={{
        animation: `fade-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}ms both`,
      }}
    >
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-ico">
          <Icon size={14} strokeWidth={1.9} />
        </span>
      </div>
      <div className="stat-value">
        <AnimatedCounter value={value} />
        {suffix ? <span className="suffix">{suffix}</span> : null}
      </div>
      <div className="stat-foot">
        {trend ? (
          <span className={`trend ${trend}`}>
            <TrendIcon size={11} strokeWidth={2.4} />
            {trendLabel}
          </span>
        ) : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </div>
  );
}
