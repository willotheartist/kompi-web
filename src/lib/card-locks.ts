import { createHmac, timingSafeEqual } from "node:crypto";
import type { CardBlock } from "@/lib/card-blocks";

function secret() {
  const s = process.env.NEXTAUTH_SECRET;
  if (!s) throw new Error("NEXTAUTH_SECRET is not set");
  return s;
}

/** Keyed hash of a link's unlock code. The code itself is never stored. */
export function lockHash(blockId: string, code: string) {
  return createHmac("sha256", secret()).update(`card-lock:${blockId}:${code.trim().toLowerCase()}`).digest("hex");
}

export function lockMatches(blockId: string, hash: string | undefined, code: string) {
  if (!hash || !code) return false;
  const a = Buffer.from(lockHash(blockId, code), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Before saving: turn any newly typed code into its hash, keep the stored hash
 * when the editor didn't send a new code, and drop code locks that have neither.
 */
export function sealLocks(blocks: CardBlock[] | undefined, previous: CardBlock[] | undefined): CardBlock[] | undefined {
  if (!blocks) return blocks;
  const before = new Map((previous ?? []).map((b) => [b.id, b]));
  return blocks.map((b) => {
    if (b.lock?.kind !== "code") return b;
    const code = b.lock.code?.trim();
    if (code) return { ...b, lock: { kind: "code", hash: lockHash(b.id, code) } };
    const kept = b.lock.hash || (before.get(b.id)?.lock?.kind === "code" ? (before.get(b.id)!.lock as { hash?: string }).hash : undefined);
    return kept ? { ...b, lock: { kind: "code", hash: kept } } : { ...b, lock: null };
  });
}
