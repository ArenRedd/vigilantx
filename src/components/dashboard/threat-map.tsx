"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Globe2 } from "lucide-react";
import { GlassSelect } from "./glass-select";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { prefersReducedMotion } from "@/components/ui-custom/motion";

const TOP_SOURCES = [
  { range: "185.220.101.0/24", count: 1204 },
  { range: "103.75.201.0/24", count: 862 },
  { range: "45.155.204.0/24", count: 640 },
  { range: "91.241.1.0/24", count: 511 },
  { range: "196.251.0.0/16", count: 302 },
  { range: "170.106.72.0/20", count: 187 },
];
const MAX_SOURCE = Math.max(...TOP_SOURCES.map((s) => s.count));

function formatCount(n: number): string {
  return n.toLocaleString();
}

export function ThreatMapPanel({
  range,
  setRange,
  loading = false,
}: {
  range: string;
  setRange: (v: string) => void;
  loading?: boolean;
}) {
  return (
    <section
      aria-label="Global Threat Map"
      className="group relative isolate flex min-h-[480px] flex-col overflow-hidden rounded-[14px] glass-surface"
    >
      {/* top glass highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
      />

      <div className="flex items-center justify-between px-panel pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[16px] font-semibold text-text-primary">
            Global Threat Map
          </h2>
          <span className="rounded-full bg-accent-primary/15 px-2 py-0.5 text-[11px] font-semibold text-accent-primary">
            Live
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/intel"
            className="flex items-center gap-1.5 rounded-lg bg-accent-primary/10 px-3 py-1.5 text-[12px] font-medium text-accent-primary ring-1 ring-accent-primary/20 transition-colors hover:bg-accent-primary/15"
          >
            <Globe2 className="size-3.5" />
            Open Full Threat Map
            <ArrowUpRight className="size-3.5" />
          </Link>
          <GlassSelect
            value={range}
            onChange={setRange}
            className="w-36"
            options={[
              { value: "7d", label: "Last 7 Days" },
              { value: "24h", label: "Last 24 Hours" },
              { value: "30d", label: "Last 30 Days" },
            ]}
          />
        </div>
      </div>

      {/* Live interactive map — same SSE stream the full /intel map uses */}
      {loading ? (
        <div className="flex flex-1 flex-col px-panel py-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-48 w-full rounded-xl" />
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-4 shrink-0 rounded" />
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-2 flex-1 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : (
      <div className="px-panel pt-4 pb-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[12px] font-semibold tracking-wide text-text-muted uppercase">
            Top Source Ranges
          </h3>
          <span className="text-[11px] text-text-faint">events · 7d</span>
        </div>
        <ul className="space-y-2">
          {TOP_SOURCES.map((s, i) => (
            <li key={s.range} className="flex items-center gap-3">
              <span className="w-5 shrink-0 text-right font-mono text-[11px] text-text-faint">
                {i + 1}
              </span>
              <span className="w-32 shrink-0 truncate font-mono text-[12px] text-text-muted">
                {s.range}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                <motion.div
                  className="h-full rounded-full bg-accent-primary"
                  initial={{ width: prefersReducedMotion ? `${(s.count / MAX_SOURCE) * 100}%` : 0 }}
                  animate={{ width: `${(s.count / MAX_SOURCE) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 + i * 0.06 }}
                />
              </div>
              <span className="w-12 shrink-0 text-right font-mono text-[12px] text-text-primary">
                {formatCount(s.count)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      )}
    </section>
  );
}