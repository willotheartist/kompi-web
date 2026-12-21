// src/app/forgot-password/page.tsx
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AuthFrame, authInput, authButton } from "@/components/auth/auth-frame";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      setSent(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame terms={false} title="Reset your password." description="Enter the email you use for Kompi and we'll send you a reset link.">
      {error && <p role="alert" className="mb-5 p-4 text-sm text-red-800">{error}</p>}
      {sent ? (
        <div className="space-y-5">
          <p className="text-base">If an account exists for <strong>{email}</strong>, you&apos;ll get an email with a reset link in a few minutes.</p>
          <Link className={authButton} href="/signin">Back to sign in</Link>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={onSubmit}>
          <label>Email<input className={authInput} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className={authButton} type="submit" disabled={loading}>{loading ? "Sending link…" : "Send reset link"}</button>
        </form>
      )}
      {!sent && <p className="mt-6 text-sm">Remember your password? <Link className="font-medium underline" href="/signin">Back to sign in</Link></p>}
    </AuthFrame>
  );
}
