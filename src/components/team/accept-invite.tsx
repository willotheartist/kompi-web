"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export function AcceptInvite({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function accept() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/team/accept", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return window.location.assign("/dashboard");
    setError(data.error || "Couldn't join. Try again.");
    setBusy(false);
  }
  return (
    <div className="mt-6">
      <button type="button" onClick={accept} disabled={busy} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#151619] px-5 text-[15px] font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-60">
        {busy && <Loader2 size={17} className="animate-spin" />} Join the team
      </button>
      {error && <p className="mt-3 text-[13.5px] text-[#9B3E35]">{error}</p>}
    </div>
  );
}
