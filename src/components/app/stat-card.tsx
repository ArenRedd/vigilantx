"use client";

import { GlowCard } from "@/components/ui-custom/GlowCard";
import { StatPill, type DeltaDirection, type DeltaTone } from "@/components/ui-custom/StatPill";
import { CountUp } from "@/components/ui-custom/motion";
import { Skeleton } from "@/components/ui-custom/Skeleton";
import { cn } from "@/lib/utils";

/**
 * Generic KPI big-number card in the dashboard pattern: muted label, optional
 * delta pill, large count-up value, sub-copy, and a right-aligned mini-visual.
 * Shares the exact padding/radius/typing across every route.
 */
export function StatCard({
  title,
  target,
  suffix,
  decimals,
  format,
  sub,
  pill,
  visual,
  loading = false,
  className,
}: {
  title: string;
  target: number;
  suffix?: string;
  decimals?: number;
  format?: (value: number) => string;
  sub?: string;
  pill?: { value: string; direction?: DeltaDirection; tone?: DeltaTone };
  visual?: React.ReactNode;
  loading?: boolean;
  className?: string;
}) {
  return (
    <GlowCard className={cn("flex h-40 flex-col p-card", className)}>
      {loading ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-9 w-20" />
          <Skeleton className="mt-2 h-4 w-32" />
          <div className="mt-auto flex justify-end">
            <Skeleton className="h-8 w-[120px]" />
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-medium text-text-muted">
              {title}
            </span>
            {pill && (
              <StatPill
                value={pill.value}
                direction={pill.direction ?? "up"}
                tone={pill.tone ?? "good"}
              />
            )}
          </div>
          <div className="mt-1.5 text-[34px] leading-none font-bold text-text-primary">
            <CountUp
              target={target}
              suffix={suffix ?? ""}
              decimals={decimals ?? 0}
              format={format}
            />
          </div>
          {sub && <p className="mt-1.5 text-[12px] text-text-muted">{sub}</p>}
          {visual && <div className="mt-auto flex justify-end">{visual}</div>}
        </>
      )}
    </GlowCard>
  );
}