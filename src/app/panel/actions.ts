"use server";

import { createClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";
import { z } from "zod";
import { getStore } from "@/lib/data";
import type { NewReport } from "@/lib/data/store";
import { getSnapshot, PRICES_TAG } from "@/lib/data/snapshot";
import { validatePrice } from "@/lib/pricing";
import { FUELS, type Fuel, type ShownPrice } from "@/lib/types";

export interface PanelStation {
  id: string;
  name: string;
  city: string;
  prices: Partial<Record<Fuel, ShownPrice>>;
}

export interface PanelCompany {
  slug: string;
  name: string;
  stations: PanelStation[];
}

async function userFromToken(token: string): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).auth.getUser(token);
  return error || !data.user ? null : data.user.id;
}

/** The companies the logged-in user manages, with their stations. */
export async function loadPanel(token: string): Promise<{ companies: PanelCompany[] } | { error: string }> {
  const userId = await userFromToken(token);
  if (!userId) return { error: "Hyrja ka skaduar. Hyr sërish." };
  const slugs = await getStore().companiesForUser(userId);
  const snapshot = await getSnapshot();
  const companies = snapshot.companies
    .filter((c) => slugs.includes(c.slug))
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      stations: snapshot.stations
        .filter((s) => s.companySlug === c.slug)
        .map((s) => ({ id: s.id, name: s.name, city: s.citySlug, prices: s.prices })),
    }));
  return { companies };
}

/** "" means "leave unchanged"; anything else must be a number. */
const priceField = z
  .string()
  .transform((v) => v.trim().replace(",", "."))
  .refine((v) => v === "" || Number.isFinite(Number(v)))
  .transform((v) => (v === "" ? ("" as const) : Number(v)));

const saveSchema = z.object({
  token: z.string().min(1),
  companySlug: z.string().min(1),
  /** Price per fuel for every station of the company; "" leaves it unchanged. */
  all: z.record(z.enum(FUELS), priceField),
  /** Per-station prices that override `all`. */
  stations: z.record(z.string(), z.record(z.enum(FUELS), priceField)),
});

export async function saveCompanyPrices(input: z.input<typeof saveSchema>): Promise<{ ok: boolean; message: string }> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Të dhëna të pavlefshme." };
  const { token, companySlug, all, stations } = parsed.data;
  const userId = await userFromToken(token);
  if (!userId) return { ok: false, message: "Hyrja ka skaduar. Hyr sërish." };
  const store = getStore();
  if (!(await store.companiesForUser(userId)).includes(companySlug)) return { ok: false, message: "Nuk keni leje për këtë kompani." };

  const snapshot = await getSnapshot();
  const own = snapshot.stations.filter((s) => s.companySlug === companySlug);
  const reports: NewReport[] = [];
  for (const station of own) {
    for (const fuel of FUELS) {
      const value = stations[station.id]?.[fuel] || all[fuel];
      if (value === "" || value === undefined) continue;
      const problem = validatePrice(value, snapshot.capsNow[fuel]?.price ?? null);
      if (problem) return { ok: false, message: `${station.name}: ${problem}` };
      reports.push({ stationId: station.id, fuel, price: value, source: "company", userId });
    }
  }
  if (reports.length === 0) return { ok: false, message: "Nuk u vendos asnjë çmim." };
  await store.addReports(reports);
  updateTag(PRICES_TAG);
  return { ok: true, message: `U ruajtën ${reports.length} çmime.` };
}
