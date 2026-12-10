import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Cap, Company, PriceReport, Station } from "../types";
import type { Store } from "./store";

const DATA_DIR = path.join(process.cwd(), "data");

async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path.join(DATA_DIR, name), "utf8")) as T;
  } catch {
    return fallback;
  }
}

/**
 * Read-only store backed by the JSON files in /data, which the import scripts
 * write. Used when Supabase is not configured, e.g. for local development.
 */
export class FileStore implements Store {
  readonly writable = false;

  async getCaps() {
    const caps = await readJson<Cap[]>("caps.json", []);
    return caps.sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
  }
  getCompanies() {
    return readJson<Company[]>("companies.json", []);
  }
  getStations() {
    return readJson<Station[]>("stations.json", []);
  }
  async getReportsSince(sinceIso: string) {
    const reports = await readJson<PriceReport[]>("reports.json", []);
    return reports.filter((r) => r.reportedAt >= sinceIso);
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
}
