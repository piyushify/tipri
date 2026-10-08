export default function Loading() {
  return (
    <main
      id="main"
      role="status"
      aria-live="polite"
      className="flex min-h-[60svh] items-center justify-center"
    >
      <svg className="size-14 animate-spin" viewBox="0 0 100 100" aria-hidden>
        <defs>
          <linearGradient id="loaderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "var(--color-brand)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-sky)" }} />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="url(#loaderGradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="180 251"
        />
      </svg>
      <span className="sr-only">Loading…</span>
    </main>
  );
}
