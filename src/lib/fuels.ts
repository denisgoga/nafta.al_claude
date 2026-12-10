import type { Fuel, PriceSource } from "./types";

export const FUEL_LABEL: Record<Fuel, string> = {
  diesel: "Naftë",
  petrol: "Benzinë",
  lpg: "Gaz (GLN)",
};

/** URL segment for each fuel's cheapest list. */
export const FUEL_PATH: Record<Fuel, string> = {
  diesel: "nafta",
  petrol: "benzina",
  lpg: "gazi",
};

export const SOURCE_LABEL: Record<PriceSource, string> = {
  company: "nga kompania",
  driver: "raportuar nga shoferët",
  cap: "çmimi tavan",
};

export function fuelFromPath(path: string): Fuel | null {
  const entry = Object.entries(FUEL_PATH).find(([, p]) => p === path);
  return entry ? (entry[0] as Fuel) : null;
}
