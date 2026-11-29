"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { APP_ROUTES } from "@/lib/navigation";

/** Resolve which app route id the current pathname represents. */
export function routeIdFromPath(pathname: string): string {
  const match = APP_ROUTES.find(
    (r) => pathname === r.href || pathname.startsWith(`${r.href}/`),
  );
  return match?.id ?? APP_ROUTES[0].id;
}

/**
 * The active route, derived from the pathname, with an optimistic override so
 * the sliding pill glides the instant a nav item is clicked (while the route
 * navigation is still in flight). When the pathname commits and matches the
 * optimistic pick, the override is cleared during render — no effects needed.
 * Falls back to the pathname-derived route for back/forward and deep links.
 */
export function useActiveRoute() {
  const pathname = usePathname();
  const resolved = routeIdFromPath(pathname ?? "/");
  const [optimistic, setOptimistic] = useState<string | null>(null);

  if (optimistic !== null && optimistic === resolved) {
    setOptimistic(null);
  }

  return {
    activeId: optimistic ?? resolved,
    setActiveId: setOptimistic,
  };
}