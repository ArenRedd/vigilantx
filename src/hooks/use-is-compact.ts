"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 1023px)";

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

/** SSR renders the expanded shell; the store swaps after hydration. */
function getServerSnapshot() {
  return false;
}

/**
 * True while the viewport is below the lg breakpoint (1024px). Drives the
 * icon-only sidebar collapse and any compact layouts.
 */
export function useIsCompact() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}