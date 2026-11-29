"use client";

import { cn } from "@/lib/utils";

/** Solid #e8442c CTA button, bold white text, rounded-lg. */
export function PrimaryButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "inline-flex h-9 shrink-0 select-none items-center justify-center gap-1.5 rounded-lg bg-accent-primary px-4 text-sm font-bold text-white transition outline-none hover:brightness-110 active:scale-[0.97] active:brightness-95 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
