"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type DeltaDirection = "up" | "down" | "flat";
export type DeltaTone = "good" | "bad";

/**
 * `direction` describes the movement of the metric (up/down).
 * `tone` maps that movement to a color:
 *   - "good" => green for up, red for down (e.g. "resolutions up" is good)
 *   - "bad"  => red for up, green for down (e.g. "threats up" is bad)
 *
 * Defaults to context-aware: green when `direction === "up"` and tone good.
 */
export function StatPill({
  value,
  direction = "up",
  tone = "good",
  className,
}: {
  value: string;
  direction?: DeltaDirection;
  tone?: DeltaTone;
  className?: string;
}) {
  const isPositive =
    tone === "good" ? direction === "up" : direction === "down";
  const color =
    direction === "flat"
      ? "text-text-muted"
      : isPositive
        ? "text-accent-success"
        : "text-accent-primary";

  const Icon =
    direction === "up"
      ? ChevronUp
      : direction === "down"
        ? ChevronDown
        : null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[11px] font-medium leading-none",
        color,
        className,
      )}
    >
      {Icon && <Icon className="size-3" strokeWidth={2.5} />}
      {value}
    </span>
  );
}
