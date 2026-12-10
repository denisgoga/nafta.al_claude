import capsJson from "../../../data/caps.json";
import companiesJson from "../../../data/companies.json";
import stationsJson from "../../../data/stations.json";
import type { Cap, Company, Station } from "../types";
import type { Store } from "./store";

// Imported, not read from disk, so the data ships inside the server bundle on
// hosts like Vercel, where /data is not on the server's file system.
const CAPS = capsJson as Cap[];
const COMPANIES = companiesJson as Company[];
const STATIONS = stationsJson as Station[];

/**
 * Read-only store backed by the JSON files in /data, which the import scripts
 * write. Used when Supabase is not configured, e.g. for local development or
 * a first deploy.
 */
export class FileStore implements Store {
  readonly writable = false;

  async getCaps() {
    return [...CAPS].sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
  }
  async getCompanies() {
    return COMPANIES;
  }
  async getStations() {
    return STATIONS;
  }
  async getReportsSince() {
    return [];
  }
  async addReports(): Promise<void> {
    throw new Error("Price reports need Supabase. Set the SUPABASE_* environment variables.");
  }
  async countReportsByIpSince() {
    return 0;
  }
  async companiesForUser() {
    return [];
  }
  async flagStationClosed(): Promise<void> {
    throw new Error("Reports need Supabase.");
  }
  async stationsReportedClosed() {
    return [];
  }
}
