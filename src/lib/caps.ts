import type { Cap, Fuel } from "./types";

/** The cap for a fuel before the one in force, to show the latest change. */
export function previousCap(caps: Cap[], fuel: Fuel, currentEffectiveAt: string): number | null {
  const older = caps
    .filter((c) => c.effectiveAt < currentEffectiveAt && c[fuel] !== null)
    .sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
  return older[0]?.[fuel] ?? null;
}
