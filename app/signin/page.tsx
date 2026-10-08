"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthShell from "@/components/AuthShell";
import FormMessage from "@/components/FormMessage";
import PasswordInput from "@/components/PasswordInput";
import { getAuthRedirectUrl, getSafeNext } from "@/lib/auth";

export default function Page() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignin() {
    setLoading(true);
    const next = getSafeNext(new URLSearchParams(window.location.search).get("next"));
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: getAuthRedirectUrl(next),
      },
    });
    if (error) {
      setIsError(true);
      setMessage(error.message);
      setLoading(false);
    }
  }

  async function handleSignin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setIsError(true);
      setMessage(error.message);
      setLoading(false);
      return;
    }

    // Confirm that the browser client actually has the new session before
    // navigating. This avoids the protected-route middleware winning a race
    // with the Supabase cookie/session persistence.
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      setIsError(true);
      setMessage("Sign-in succeeded, but the session could not be saved. Please try again.");
      setLoading(false);
      return;
    }

    setMessage("Signed in successfully! Opening Tipri AI…");

    // Use a full navigation so Next.js Proxy receives the freshly persisted
    // Supabase auth cookies on the very next request.
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.replace(next?.startsWith("/") ? next : "/profile");
  }

  return (
    <AuthShell
      title="Welcome back"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="link">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSignin} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field mt-1.5"
            required
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className="label">Password</label>
            <Link href="/forgot-password" className="link text-sm">Forgot password?</Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-brand w-full text-lg">
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <FormMessage message={message} tone={isError ? "error" : "success"} />
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-muted" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignin}
        disabled={loading}
        className="btn-outline w-full"
      >
        Continue with Google
      </button>
    </AuthShell>
  );
}
