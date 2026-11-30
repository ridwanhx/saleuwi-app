/**
 * Tujuan setelah login dari ?next=. Hanya path internal yang diterima; selain itu -> fallback.
 * Mencegah open redirect (mis. ?next=//evil.com, ?next=https://evil.com).
 */
export function safeNextPath(value: string | string[] | undefined, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\x00-\x1F\x7F]/.test(value)) return fallback; // backslash & karakter kontrol

  // jangan mendarat di halaman auth (berputar) atau endpoint API (JSON)
  const path = value.split(/[?#]/)[0];
  if (["/auth", "/api"].some((base) => path === base || path.startsWith(`${base}/`))) return fallback;

  return value;
}
