"use client";

import { useState } from "react";
import { loadConnectAndInitialize, type StripeConnectInstance } from "@stripe/connect-js";
import { ConnectAccountOnboarding, ConnectComponentsProvider, ConnectNotificationBanner } from "@stripe/react-connect-js";

export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

// Stripe's embedded components, styled to match the Kompi dashboard: flat, bordered, ink buttons.
const appearance = {
  overlays: "dialog" as const,
  variables: {
    fontFamily: "Inter Tight",
    fontSizeBase: "15px",
    spacingUnit: "10px",
    borderRadius: "10px",
    colorPrimary: "#151619",
    colorBackground: "#FFFFFF",
    colorText: "#151619",
    colorSecondaryText: "#696C72",
    colorBorder: "#E3E5E7",
    colorDanger: "#D93036",
    offsetBackgroundColor: "#F7F7F8",
    formBackgroundColor: "#FFFFFF",
    formHighlightColorBorder: "#151619",
    formAccentColor: "#151619",
    formPlaceholderTextColor: "#A3A7AD",
    buttonPrimaryColorBackground: "#151619",
    buttonPrimaryColorBorder: "#151619",
    buttonPrimaryColorText: "#FFFFFF",
    buttonSecondaryColorBackground: "#FFFFFF",
    buttonSecondaryColorBorder: "#E3E5E7",
    buttonSecondaryColorText: "#151619",
    buttonLabelFontWeight: "500",
    actionPrimaryColorText: "#151619",
    actionPrimaryTextDecorationLine: "underline",
    actionSecondaryColorText: "#696C72",
    badgeNeutralColorBackground: "#F3F4F5",
    badgeNeutralColorText: "#3C4045",
    badgeNeutralColorBorder: "#EDEEF0",
    buttonBorderRadius: "10px",
    formBorderRadius: "10px",
    badgeBorderRadius: "999px",
    overlayBorderRadius: "18px",
    overlayBackdropColor: "rgba(21, 22, 25, 0.4)",
    headingXlFontWeight: "500",
    headingLgFontWeight: "500",
    headingMdFontWeight: "500",
    headingSmFontWeight: "500",
    labelMdFontWeight: "500",
  },
};

function useConnect(country?: string) {
  const [instance] = useState<StripeConnectInstance | null>(() =>
    typeof window === "undefined" || !STRIPE_PUBLISHABLE_KEY
      ? null
      : loadConnectAndInitialize({
          publishableKey: STRIPE_PUBLISHABLE_KEY,
          fetchClientSecret: async () => {
            const res = await fetch("/api/store/connect/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(country ? { country } : {}) });
            const json = await res.json();
            if (!res.ok || !json.clientSecret) throw new Error(json.error || "Couldn't start payout setup");
            return json.clientSecret as string;
          },
          appearance,
          fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap" }],
          locale: "en-GB",
        }),
  );
  return instance;
}

/** Stripe's onboarding form, rendered inside Kompi. */
export function EmbeddedOnboarding({ country, onExit, onError, onReady }: { country?: string; onExit: () => void; onError: (message: string) => void; onReady?: () => void }) {
  const instance = useConnect(country);
  if (!instance) return null;
  return (
    <ConnectComponentsProvider connectInstance={instance}>
      <ConnectAccountOnboarding onExit={onExit} onLoaderStart={() => onReady?.()} onLoadError={({ error }) => onError(error.message || "Couldn't load payout setup")} collectionOptions={{ fields: "eventually_due", futureRequirements: "include" }} />
    </ConnectComponentsProvider>
  );
}

/** Shows anything Stripe still needs from a seller (ID checks, bank details). Renders nothing when all is well. */
export function EmbeddedNotices() {
  const instance = useConnect();
  if (!instance) return null;
  return (
    <ConnectComponentsProvider connectInstance={instance}>
      <ConnectNotificationBanner collectionOptions={{ fields: "eventually_due", futureRequirements: "include" }} />
    </ConnectComponentsProvider>
  );
}
