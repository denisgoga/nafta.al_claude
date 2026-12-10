import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Cap, Company, Fuel, PriceReport, Station } from "../types";
import type { NewReport, Store } from "./store";

const PAGE = 1000;

/** Supabase caps each select at 1000 rows, so read in pages. */
async function selectAll<T>(
  run: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await run(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}

export class SupabaseStore implements Store {
  readonly writable = true;
  private db: SupabaseClient;

  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false } });
  }

  async getCaps(): Promise<Cap[]> {
    const { data, error } = await this.db.from("caps").select("*").order("effective_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      effectiveAt: r.effective_at,
      diesel: r.diesel === null ? null : Number(r.diesel),
      petrol: r.petrol === null ? null : Number(r.petrol),
      lpg: r.lpg === null ? null : Number(r.lpg),
      sourceUrl: r.source_url,
    }));
  }

  async getCompanies(): Promise<Company[]> {
    const { data, error } = await this.db.from("companies").select("slug, name, color");
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  async getStations(): Promise<Station[]> {
    const rows = await selectAll<Record<string, unknown>>((from, to) =>
      this.db.from("stations").select("*").eq("active", true).order("id").range(from, to),
    );
    return rows.map((r) => ({
      id: r.id as string,
      name: r.name as string,
      companySlug: r.company_slug as string,
      citySlug: r.city_slug as string,
      address: (r.address as string | null) ?? null,
      lat: r.lat as number,
      lon: r.lon as number,
      hasLpg: r.has_lpg as boolean,
      open24h: r.open_24h as boolean,
      osmId: (r.osm_id as string | null) ?? null,
    }));
  }

  async getReportsSince(sinceIso: string): Promise<PriceReport[]> {
    const rows = await selectAll<Record<string, unknown>>((from, to) =>
      this.db
        .from("price_reports")
        .select("station_id, fuel, price, source, reported_at")
        .gte("reported_at", sinceIso)
        .order("id")
        .range(from, to),
    );
    return rows.map((r) => ({
      stationId: r.station_id as string,
      fuel: r.fuel as Fuel,
      price: Number(r.price),
      source: r.source as "company" | "driver",
      reportedAt: r.reported_at as string,
    }));
  }

  async addReports(reports: NewReport[]): Promise<void> {
    const { error } = await this.db.from("price_reports").insert(
      reports.map((r) => ({
        station_id: r.stationId,
        fuel: r.fuel,
        price: r.price,
        source: r.source,
        ip_hash: r.ipHash ?? null,
        user_id: r.userId ?? null,
      })),
    );
    if (error) throw new Error(error.message);
  }

  async countReportsByIpSince(ipHash: string, sinceIso: string): Promise<number> {
    const { count, error } = await this.db
      .from("price_reports")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("reported_at", sinceIso);
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  async companiesForUser(userId: string): Promise<string[]> {
    const { data, error } = await this.db.from("company_members").select("company_slug").eq("user_id", userId);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => r.company_slug as string);
  }

  async flagStationClosed(stationId: string, ipHash: string): Promise<void> {
    const { error } = await this.db
      .from("station_flags")
      .upsert({ station_id: stationId, ip_hash: ipHash }, { onConflict: "station_id,ip_hash", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }

  async stationsReportedClosed(sinceIso: string, minReports: number): Promise<string[]> {
    const rows = await selectAll<{ station_id: string }>((from, to) =>
      this.db.from("station_flags").select("station_id").gte("created_at", sinceIso).order("id").range(from, to),
    );
    const counts = new Map<string, number>();
    for (const r of rows) counts.set(r.station_id, (counts.get(r.station_id) ?? 0) + 1);
    return [...counts].filter(([, n]) => n >= minReports).map(([id]) => id);
  }
}
