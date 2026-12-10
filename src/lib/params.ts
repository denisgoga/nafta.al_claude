import { FUEL_PATH, fuelFromPath } from "./fuels";
import type { Fuel } from "./types";

/** Optional fuel segment of city and company pages: none is diesel, else "benzina" or "gazi". */
export function fuelFromSegment(segment: string[] | undefined): Fuel | null {
  if (!segment || segment.length === 0) return "diesel";
  if (segment.length !== 1) return null;
  const fuel = fuelFromPath(segment[0]);
  return fuel && fuel !== "diesel" ? fuel : null;
}

export function fuelSegment(fuel: Fuel): string {
  return fuel === "diesel" ? "" : `/${FUEL_PATH[fuel]}`;
}

export function fuelSegments(): { fuel: string[] }[] {
  return [{ fuel: [] }, { fuel: [FUEL_PATH.petrol] }, { fuel: [FUEL_PATH.lpg] }];
}
