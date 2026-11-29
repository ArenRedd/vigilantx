"use client";

import { cn } from "@/lib/utils";

export type StatusTone = "good" | "warn" | "bad" | "muted";

const toneClasses: Record<StatusTone, string> = {
  good: "bg-accent-success/10 text-accent-success ring-accent-success/25",
  warn: "bg-accent-warning/10 text-accent-warning ring-accent-warning/25",
  bad: "bg-accent-primary/10 text-accent-primary ring-accent-primary/25",
  muted: "bg-white/[0.04] text-text-muted ring-white/[0.06]",
};

/** Small colored status chip used across the layer panels. */
export function StatusChip({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}