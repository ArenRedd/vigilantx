"use client";

import { motion } from "framer-motion";
import { prefersReducedMotion } from "@/components/ui-custom/motion";

type Sample = number[];

const normalize = (data: Sample) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  return data.map((v) => (v - min) / span);
};

/** Mini bar sparkline (EKG/pulse feel). Green or amber, fills in on mount. */
export function BarSparkline({
  data,
  color = "#4ade80",
  width = 120,
  height = 32,
  className,
}: {
  data: Sample;
  color?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const normalized = normalize(data);
  const step = width / (data.length - 1);
  const baseline = height * 0.9;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={className}
      aria-hidden
    >
      {normalized.map((v, i) => {
        const h = Math.max(2, (1 - v) * height * 0.8);
        const x = i * step;
        return (
          <motion.rect
            key={i}
            x={x}
            y={baseline - h}
            width={Math.max(2, step * 0.55)}
            height={h}
            rx="1"
            fill={color}
            fillOpacity={0.85}
            initial={{ scaleY: prefersReducedMotion ? 1 : 0, originY: baseline }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 + i * 0.05 }}
          />
        );
      })}
    </svg>
  );
}

/**
 * Circular progress ring with a partial fill (orange "confirmed exploitable"
 * style). Animates the stroke from empty on mount.
 */
export function ProgressRing({
  value,
  color = "#f59e0b",
  size = 54,
  strokeWidth = 6,
  className,
}: {
  value: number; // 0-100
  color?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={className} aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - filled }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 1.1, ease: "easeOut", delay: 0.25 }}
      />
    </svg>
  );
}

/**
 * Radial gauge arc, near-complete fill (green "pipeline health" style), with a
 * small tick at the end of the arc.
 */
export function RadialArc({
  value,
  color = "#4ade80",
  size = 54,
  strokeWidth = 6,
  className,
}: {
  value: number; // 0-100
  color?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className={className} aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - filled }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 1.1, ease: "easeOut", delay: 0.25 }}
      />
    </svg>
  );
}