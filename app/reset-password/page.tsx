"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthShell from "@/components/AuthShell";
import FormMessage from "@/components/FormMessage";
import PasswordInput from "@/components/PasswordInput";

export default function ResetPassword() {
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setIsError(true);
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setIsError(true);
      setMessage(error.message);
    } else {
      setIsError(false);
      setSuccess(true);
      setMessage("Password updated successfully!");
    }

    setLoading(false);
  }

  return (
    <AuthShell title="Choose a new password">
      <form onSubmit={handleReset} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className="label">
            New password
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

        <div>
          <label htmlFor="confirmPassword" className="label">
            Confirm password
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || success}
          className="btn-dark w-full"
        >
          {loading ? "Updating…" : "Update password"}
        </button>

        <FormMessage message={message} tone={isError ? "error" : "success"} />

        {success && (
          <Link href="/signin" className="btn-brand w-full">
            Go to sign in
          </Link>
        )}
      </form>
    </AuthShell>
  );
}
