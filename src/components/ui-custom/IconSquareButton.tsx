"use client";

import { cn } from "@/lib/utils";

/** Square dark button with icon only, sits next to primary buttons (e.g. "+"). */
export function IconSquareButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex size-9 shrink-0 select-none items-center justify-center rounded-lg border border-white/[0.06] bg-bg-card text-text-muted transition outline-none hover:bg-white/[0.06] hover:text-text-primary active:scale-[0.97] active:brightness-95 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
