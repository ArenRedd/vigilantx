/**
 * Tiny external store tracking which alert (if any) has its detail panel open
 * right now. ZyronChat subscribes so a first-open while scoped to an alert can
 * pre-fill chat context. Plain module state — no React involved — so it can be
 * set/read from any event handler without re-render concerns.
 */

let focusedAlertId: string | null = null;
const listeners = new Set<() => void>();

export function subscribeAlertFocus(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getFocusedAlertId(): string | null {
  return focusedAlertId;
}

export function setFocusedAlertId(id: string | null): void {
  if (focusedAlertId === id) return;
  focusedAlertId = id;
  listeners.forEach((l) => l());
}