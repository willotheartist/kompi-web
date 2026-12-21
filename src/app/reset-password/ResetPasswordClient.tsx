// src/app/reset-password/page.tsx
"use client";

import { FormEvent, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AuthFrame, authInput, authButton } from "@/components/auth/auth-frame";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
const token = searchParams.get("token") ?? "";
  const emailFromUrl = searchParams.get("email") ?? "";

  const [email] = useState(emailFromUrl);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "Could not reset password.");
        setLoading(false);
        return;
      }

      setDone(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthFrame terms={false} title="Choose a new password." description="Use at least 8 characters. You'll sign in with it next time.">
      {!token || !email ? (
        <div className="space-y-5">
          <p className="text-base">This reset link is missing some information or has expired. Request a new one to carry on.</p>
          <Link className={authButton} href="/forgot-password">Request a new link</Link>
        </div>
      ) : done ? (
        <div className="space-y-5">
          <p className="text-base">Your password has been updated.</p>
          <button className={authButton} type="button" onClick={() => router.push("/signin")}>Back to sign in</button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={onSubmit}>
          {error && <p role="alert" className="p-4 text-sm text-red-800">{error}</p>}
          <label>New password<input className={authInput} type="password" autoComplete="new-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <label>Confirm password<input className={authInput} type="password" autoComplete="new-password" required maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
          <button className={authButton} type="submit" disabled={loading}>{loading ? "Updating password…" : "Update password"}</button>
        </form>
      )}
    </AuthFrame>
  );
}
