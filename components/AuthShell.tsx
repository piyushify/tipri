type AuthShellProps = {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

/**
 * Shared frame for sign-in / sign-up / password screens.
 * Scrolls naturally on short screens (landscape phones, open keyboards)
 * instead of clipping like a fixed-height overlay.
 */
export default function AuthShell({ title, children, footer }: AuthShellProps) {
  return (
    <main
      id="main"
      className="auth-shell relative grid min-h-dvh place-items-center overflow-hidden bg-[#f3f7f4] px-4 pb-safe-or-4 pt-safe-or-4 sm:py-10"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-line bg-surface p-6 shadow-xl sm:p-10"><div className="absolute -right-16 -top-16 size-40 rounded-full bg-brand/10 blur-2xl" />
        <div className="relative text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Tipri</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-ink">Know your roots.</p>
          <p className="mt-1 pb-3 text-sm leading-6 text-muted">A community knowledge archive for Meghalaya.</p>
        </div>

        <h1 className="relative py-2 text-center text-2xl font-semibold text-ink sm:text-3xl">
          {title}
        </h1>

        {children}

        {footer && (
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        )}
      </div>
    </main>
  );
}
