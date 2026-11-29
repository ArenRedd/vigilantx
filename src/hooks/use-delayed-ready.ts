"use client";

import { useEffect, useState } from "react";

/**
 * Simulates the first data fetch on a page: returns `false` (loading) for
 * `delay` ms after mount, then `true`. Load states render skeletons instead of
 * a blank flash until this flips.
 */
export function useDelayedReady(delay = 700) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), delay);
    return () => window.clearTimeout(t);
  }, [delay]);
  return ready;
}