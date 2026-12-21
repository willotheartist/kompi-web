import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, getActiveWorkspace, requireOwner } from "@/lib/auth";
import { apiError, ApiError } from "@/lib/api-errors";
import { getStripe } from "@/lib/stripe";
import { ensureConnectAccount } from "@/lib/store-server";

export const dynamic = "force-dynamic";

/**
 * Client secret for Stripe's embedded Connect components, so payout setup happens
 * inside Kompi instead of on a Stripe-hosted page.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const workspace = await getActiveWorkspace(user.id);
    if (!workspace) throw new ApiError("Workspace not found", 404);
    requireOwner(user.id, workspace);
    const { country } = z.object({ country: z.string().length(2).toUpperCase().optional() }).parse(await req.json().catch(() => ({})));
    let accountId: string;
    try {
      accountId = await ensureConnectAccount(workspace, user.email, country);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (/connect/i.test(msg) && /sign(ed)? up|enable|platform/i.test(msg)) throw new ApiError("Payouts aren't switched on for Kompi yet. Please try again soon.", 503);
      throw e;
    }
    const session = await getStripe().accountSessions.create({
      account: accountId,
      components: {
        account_onboarding: { enabled: true, features: { external_account_collection: true } },
        notification_banner: { enabled: true, features: { external_account_collection: true } },
      },
    });
    return NextResponse.json({ clientSecret: session.client_secret });
  } catch (e) {
    return apiError(e);
  }
}
