import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main"
      className="page flex min-h-[60svh] flex-col items-center justify-center py-12 text-center"
    >
      <p className="gradient-text text-6xl font-bold">404</p>
      <h1 className="mt-2 text-3xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-muted">
        The place may have been removed, or the link is incorrect.
      </p>
      <Link href="/" className="btn-brand mt-6">
        Back to home
      </Link>
    </main>
  );
}
