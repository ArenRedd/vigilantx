"use client";

import { cn } from "@/lib/utils";

export type SeverityLevel = "critical" | "medium" | "low";

const severityColor: Record<SeverityLevel, string> = {
  critical: "bg-accent-primary",
  medium: "bg-accent-warning",
  low: "bg-accent-success",
};

/** Small colored status dot: red (critical), amber (medium), green (low/resolved). */
export function SeverityDot({
  level,
  className,
  pulse = false,
}: {
  level: SeverityLevel;
  className?: string;
  pulse?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex size-2.5 shrink-0 rounded-full align-middle",
        severityColor[level],
        className,
      )}
    >
      {pulse && (
        <span
          className={cn(
            "absolute inset-0 animate-ping rounded-full opacity-60",
            severityColor[level],
          )}
        />
      )}
    </span>
  );
}
