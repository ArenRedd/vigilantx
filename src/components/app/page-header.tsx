"use client";

import { Search } from "lucide-react";

/**
 * Slim header row above page content: current page title + right-aligned
 * reserved area (glass search placeholder for future actions/search).
 */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4 px-8 pt-8 pb-6">
      <div className="min-w-0">
        <h1 className="text-[24px] font-semibold tracking-tight text-text-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-[12px] text-text-muted">{subtitle}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {actions}
        <div className="glass-surface hidden w-64 items-center gap-2.5 rounded-lg px-3 py-2 md:flex">
          <Search className="size-4 shrink-0 text-text-faint" />
          <span className="text-[13px] text-text-faint">
            Search, filters, actions…
          </span>
        </div>
      </div>
    </header>
  );
}