"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      className="page flex min-h-[60svh] flex-col items-center justify-center py-12 text-center"
    >
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-muted">
        We couldn&apos;t load this page. Check your connection and try again.
      </p>
      <button type="button" onClick={reset} className="btn-dark mt-6">
        Try again
      </button>
    </main>
  );
}
