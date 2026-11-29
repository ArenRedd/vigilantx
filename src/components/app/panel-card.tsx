"use client";

import { Skeleton } from "@/components/ui-custom/Skeleton";
import { cn } from "@/lib/utils";

/**
 * Generic glass panel in the dashboard pattern: rounded glass surface, hairline
 * top highlight, header with optional badge + right controls, and a scrollable
 * body. Used by every list/feed panel across routes for a consistent rhythm.
 */
export function PanelCard({
  title,
  badge,
  controls,
  children,
  loading = false,
  className,
  bodyClassName,
}: {
  title: string;
  badge?: React.ReactNode;
  controls?: React.ReactNode;
  children?: React.ReactNode;
  loading?: boolean;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "group relative isolate flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] glass-surface",
        className,
      )}
    >
      {/* top glass highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-b from-white/[0.12] to-transparent"
      />

      <div className="flex items-center justify-between gap-3 px-panel pt-5 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-[16px] font-semibold text-text-primary">
            {title}
          </h2>
          {badge}
        </div>
        {controls && <div className="flex shrink-0 items-center gap-2">{controls}</div>}
      </div>

      <div
        className={cn(
          "relative min-h-0 flex-1 overflow-y-auto px-panel pb-panel pr-1",
          bodyClassName,
        )}
      >
        {loading ? (
          <ul className="space-y-2">
            {/* Skeleton rows so a fetch never flashes blank */}
            {Array.from({ length: 7 }, (_, i) => (
              <li key={i} className="flex items-center gap-3 px-2 py-2">
                <Skeleton className="size-8 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-3/5" />
                  <Skeleton className="mt-1.5 h-3.5 w-2/5" />
                </div>
                <Skeleton className="h-3.5 w-10 shrink-0" />
              </li>
            ))}
          </ul>
        ) : (
          children
        )}
      </div>
    </section>
  );
}