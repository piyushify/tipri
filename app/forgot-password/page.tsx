"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthShell from "@/components/AuthShell";
import FormMessage from "@/components/FormMessage";

export default function ForgotPassword() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setIsError(true);
      setMessage(error.message);
    } else {
      setIsError(false);
      setMessage("Check your email for the password reset link.");
    }

    setLoading(false);
  }

  return (
    <AuthShell
      title="Reset password"
      footer={
        <>
          Remember your password?{" "}
          <Link href="/signin" className="link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleReset} className="mt-6 space-y-4">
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

        <button type="submit" disabled={loading} className="btn-dark w-full">
          {loading ? "Sending…" : "Send reset link"}
        </button>

        <FormMessage message={message} tone={isError ? "error" : "success"} />
      </form>
    </AuthShell>
  );
}
