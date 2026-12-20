import { Finale, SiteFooter } from "@/components/cine/site-footer";

/** Shared closing band and footer for marketing pages (cinematic design). */
export function FooterCTA({ hideCta = false }: { theme?: "light" | "dark"; hideCta?: boolean }) {
  return (
    <>
      {!hideCta && <Finale />}
      <SiteFooter />
    </>
  );
}
