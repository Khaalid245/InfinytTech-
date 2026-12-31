// ─── imageHelper.ts ──────────────────────────────────────────────────────────
// Utility to resolve relative image URLs by prepending the API base URL.
// Handles both relative paths from Django and fully-qualified URLs, including
// internal container hostnames (e.g. ACA *.internal.* or Docker Compose backend).
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL =
  (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_BASE_URL : undefined) ??
  'http://localhost:8000';

const INTERNAL_ORIGIN_PATTERN = /^https?:\/\/(?:[^/]+\.internal\.[^/]+|backend(?::\d+)?|localhost|127\.0\.0\.1)(\/.*)$/i;

export function resolveImageUrl(
  url: string | null | undefined,
  baseUrl: string = BASE_URL
): string | undefined {
  if (!url) return undefined;

  // Rewrite internal-only backend origins (and port-less localhost) to public/configured baseUrl
  const internalMatch = url.match(INTERNAL_ORIGIN_PATTERN);
  if (internalMatch) {
    const isLocalhostWithPort = /^https?:\/\/(?:localhost|127\.0\.0\.1):\d+\//i.test(url);
    if (!isLocalhostWithPort) {
      return `${baseUrl}${internalMatch[1]}`;
    }
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Clean slash mapping for relative URLs
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl}${cleanUrl}`;
}
