import { cn } from "@/lib/utils";

/**
 * Glass skeleton placeholder used by every loading state in the app: a muted
 * translucent card with a swept gradient shimmer. Reduced-motion users get a
 * static placeholder (animation durations are zeroed globally).
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "glass-shimmer rounded-md bg-white/[0.045] ring-1 ring-white/[0.035]",
        className,
      )}
    />
  );
}