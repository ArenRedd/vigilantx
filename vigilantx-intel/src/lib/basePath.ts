/**
 * VIGILANTX — basePath-aware client URL helper.
 *
 * The engine is mounted at /intel (see next.config basePath). Relative client
 * fetches like `/api/stats` would 404 — the app lives under `/intel/api/stats`.
 * `apiUrl()` prefixes those with NEXT_PUBLIC_BASE_PATH; absolute URLs (external
 * providers) pass through untouched.
 */

export const apiBasePrefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path) || path.startsWith('blob:') || path.startsWith('data:')) return path;
  return `${apiBasePrefix}${path}`;
}

export function apiWsUrl(path: string): string {
  const base = apiBasePrefix;
  if (typeof window === 'undefined') return base + path;
  return `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}${base}${path}`;
}