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

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignup() {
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

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      setIsError(true);
      setMessage(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      setIsError(false);
      setMessage(
        "Account created! Check your email if email confirmation is enabled.",
      );
    }

    setLoading(false);
  }

  return (
    <AuthShell
      title="Create account"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSignup} className="mt-6 space-y-4">
        <div>
          <label htmlFor="fname" className="label">
            Full name
          </label>
          <input
            id="fname"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="field mt-1.5"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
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
          <label htmlFor="password" className="label">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            minLength={6}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-brand w-full text-lg">
          {loading ? "Creating account…" : "Sign up"}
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
        onClick={handleGoogleSignup}
        disabled={loading}
        className="btn-outline w-full"
      >
        Continue with Google
      </button>
    </AuthShell>
  );
}
