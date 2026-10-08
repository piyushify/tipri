export function getSafeNext(value: string | null | undefined, fallback = "/profile") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function getAuthRedirectUrl(next?: string | null) {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const target = getSafeNext(next);
  return `${base}/auth/callback?next=${encodeURIComponent(target)}`;
}
