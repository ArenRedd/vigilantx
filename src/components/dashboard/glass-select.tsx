"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Glass-styled native select with a chevron. */
export function GlassSelect({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-full cursor-pointer appearance-none rounded-lg bg-white/[0.04] py-0 pr-7 pl-2.5 text-[12px] text-text-muted ring-1 ring-white/[0.06] transition-colors outline-none hover:text-text-primary hover:ring-white/[0.12] focus:ring-accent-primary/40"
        aria-label="Select option"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-bg-card text-text-muted">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-text-faint" />
    </div>
  );
}