"use client";

import { useSyncExternalStore } from "react";

/**
 * Cross-link between the Command Dashboard's compact threat map and the
 * activity/alert list: clicking a marker focuses its alert in the list, and
 * clicking an alert pans the map to its marker. Dirty-implementation of a
 * tiny pub/sub a few clients subscribe to.
 */

type FocusState = { id: string | null; ts: number };

let state: FocusState = { id: null, ts: 0 };
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function publishPipelineFocus(id: string | null) {
  state = { id, ts: Date.now() };
  emit();
}

export function subscribePipelineFocus(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getPipelineFocus(): FocusState {
  return state;
}

export function usePipelineFocus(): FocusState {
  return useSyncExternalStore(subscribePipelineFocus, getPipelineFocus, getPipelineFocus);
}