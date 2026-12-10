export const FUELS = ["diesel", "petrol", "lpg"] as const;
export type Fuel = (typeof FUELS)[number];

/** Where a price comes from, best first. */
export type PriceSource = "company" | "driver" | "cap";

export interface City {
  slug: string;
  name: string;
  lat: number;
  lon: number;
}

export interface Company {
  slug: string;
  name: string;
  /** Hex color used for map pins and badges. */
  color: string;
}

export interface Station {
  id: string;
  name: string;
  companySlug: string;
  citySlug: string;
  address: string | null;
  lat: number;
  lon: number;
  hasLpg: boolean;
  open24h: boolean;
  osmId: string | null;
}

export interface Cap {
  /** ISO timestamp the decision takes effect. */
  effectiveAt: string;
  diesel: number | null;
  petrol: number | null;
  lpg: number | null;
  sourceUrl: string | null;
}

/** The cap in force for one fuel: the newest decision that set it. */
export interface FuelCap {
  price: number;
  effectiveAt: string;
  sourceUrl: string | null;
}
export type FuelCaps = Partial<Record<Fuel, FuelCap>>;

export interface PriceReport {
  stationId: string;
  fuel: Fuel;
  price: number;
  source: Exclude<PriceSource, "cap">;
  reportedAt: string;
}

/** The price shown for one station and fuel. */
export interface ShownPrice {
  fuel: Fuel;
  price: number;
  source: PriceSource;
  updatedAt: string;
}

export interface StationWithPrices extends Station {
  prices: Partial<Record<Fuel, ShownPrice>>;
}
