import type { Cap, Company, Fuel, PriceReport, Station } from "../types";

export interface NewReport {
  stationId: string;
  fuel: Fuel;
  price: number;
  source: "company" | "driver";
  ipHash?: string;
  userId?: string;
}

/** Storage behind the site. Supabase in production, JSON files for local work. */
export interface Store {
  readonly writable: boolean;
  getCaps(): Promise<Cap[]>;
  getCompanies(): Promise<Company[]>;
  getStations(): Promise<Station[]>;
  getReportsSince(sinceIso: string): Promise<PriceReport[]>;
  addReports(reports: NewReport[]): Promise<void>;
  countReportsByIpSince(ipHash: string, sinceIso: string): Promise<number>;
  companiesForUser(userId: string): Promise<string[]>;
  /** Records that someone says the station no longer exists. */
  flagStationClosed(stationId: string, ipHash: string): Promise<void>;
  /** Stations reported closed by at least `minReports` people since the date. */
  stationsReportedClosed(sinceIso: string, minReports: number): Promise<string[]>;
}
