"use client";

import { cn } from "@/lib/utils";

/**
 * Base application shell: full-height dark background with the warm rust
 * radial glow applied at the top corners, behind all content. Ready to
 * receive a sidebar + main content area.
 */
export function AppShell({
  sidebar,
  children,
  className,
}: {
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="relative isolate flex h-screen w-full overflow-hidden bg-bg-base text-text-primary">
      {/* Warm rust glow, top-left + top-right, low opacity, behind everything */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-bg-glow opacity-70"
      />
      {sidebar}
      <main
        className={cn(
          "relative flex flex-1 flex-col overflow-y-auto",
          className,
        )}
      >
        {children}
      </main>
    </div>
  );
}
