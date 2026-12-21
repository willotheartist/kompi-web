import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { findInvite } from "@/lib/team";
import { AcceptInvite } from "@/components/team/accept-invite";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Join a team on Kompi", robots: { index: false, follow: false } };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await findInvite(token);
  const session = await auth();
  const email = session?.user?.email?.toLowerCase() ?? null;
  const back = encodeURIComponent(`/invite/${token}`);
  const btn = "inline-flex h-12 w-full items-center justify-center rounded-[12px] px-5 text-[15px] font-semibold transition-transform active:scale-[0.99]";

  return (
    <main className="grid min-h-dvh place-items-center bg-[#F6F6F4] px-4 py-10 text-[#151619]">
      <div className="w-full max-w-[440px]">
        <p className="mb-6 text-center text-[26px] font-medium tracking-[-0.06em]">Kompi.</p>
        <div className="rounded-[24px] border border-[#E6E7E9] bg-white p-7 sm:p-8">
          {!invite ? (
            <>
              <h1 className="text-[24px] font-semibold tracking-[-0.03em]">This invite has expired</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[#696C72]">Invites last 7 days and work once. Ask whoever invited you to send a new one.</p>
              <Link href="/dashboard" className={`${btn} mt-6 border border-[#E3E5E7]`}>
                Go to Kompi
              </Link>
            </>
          ) : (
            <>
              <span className="grid size-12 place-items-center rounded-[14px] bg-[#151619] text-[20px] font-semibold text-white">{invite.workspace.name.slice(0, 1).toUpperCase()}</span>
              <h1 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.03em]">Join {invite.workspace.name}</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[#696C72]">
                {invite.workspace.owner.name || invite.workspace.owner.email} invited you as {invite.role === "admin" ? "an admin" : "an editor"}. You&apos;ll be able to work on their Cards, QR codes, links and store.
              </p>
              {!email ? (
                <div className="mt-6 grid gap-2">
                  <Link href={`/signup?callbackUrl=${back}&email=${encodeURIComponent(invite.email)}`} className={`${btn} bg-[#151619] text-white`}>
                    Create an account
                  </Link>
                  <Link href={`/signin?callbackUrl=${back}`} className={`${btn} border border-[#E3E5E7]`}>
                    I already have one
                  </Link>
                  <p className="mt-2 text-center text-[13px] text-[#80858C]">Use {invite.email}, the address this invite was sent to.</p>
                </div>
              ) : email !== invite.email ? (
                <div className="mt-6 rounded-[14px] border border-[#F1D9B5] bg-[#FDF6EC] p-4 text-[14px] leading-relaxed text-[#7A4B12]">
                  This invite is for {invite.email}, but you&apos;re signed in as {email}. Sign out, then sign in with {invite.email} to accept it.
                </div>
              ) : (
                <AcceptInvite token={token} />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
