"use server";

import { createHash } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { getStore } from "@/lib/data";
import { getSnapshot, PRICES_TAG } from "@/lib/data/snapshot";
import { validatePrice } from "@/lib/pricing";
import { FUELS } from "@/lib/types";

export interface ActionState {
  ok: boolean;
  message: string;
}

const MAX_REPORTS_PER_HOUR = 10;

const reportSchema = z.object({
  stationId: z.string().min(1).max(64),
  fuel: z.enum(FUELS),
  price: z.coerce.number(),
  token: z.string().optional(),
});

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success: boolean };
  return data.success;
}

function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${process.env.IP_HASH_SALT ?? "nafta.al"}:${ip}`)
    .digest("hex")
    .slice(0, 32);
}

async function clientIpHash(): Promise<{ ip: string; ipHash: string }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return { ip, ipHash: hashIp(ip) };
}

/** Someone says the station no longer exists. */
export async function reportClosed(_prev: ActionState, form: FormData): Promise<ActionState> {
  const stationId = String(form.get("stationId") ?? "");
  const store = getStore();
  if (!store.writable) return { ok: false, message: "Raportimi nuk është aktiv ende në këtë server." };
  const snapshot = await getSnapshot();
  if (!snapshot.stations.some((s) => s.id === stationId)) return { ok: false, message: "Stacioni nuk u gjet." };
  const { ipHash } = await clientIpHash();
  await store.flagStationClosed(stationId, ipHash);
  updateTag(PRICES_TAG);
  return { ok: true, message: "Faleminderit! Kur e konfirmon edhe dikush tjetër, stacioni hiqet nga lista." };
}

/** A driver reports the price they saw at the pump. */
export async function reportPrice(_prev: ActionState, form: FormData): Promise<ActionState> {
  const parsed = reportSchema.safeParse({
    stationId: form.get("stationId"),
    fuel: form.get("fuel"),
    price: String(form.get("price") ?? "").replace(",", "."),
    token: form.get("cf-turnstile-response") ?? undefined,
  });
  if (!parsed.success) return { ok: false, message: "Plotëso çmimin si numër, p.sh. 185." };
  const { stationId, fuel, price, token } = parsed.data;

  const store = getStore();
  if (!store.writable) return { ok: false, message: "Raportimi nuk është aktiv ende në këtë server." };

  const snapshot = await getSnapshot();
  if (!snapshot.stations.some((s) => s.id === stationId)) return { ok: false, message: "Stacioni nuk u gjet." };
  const problem = validatePrice(price, snapshot.capsNow[fuel]?.price ?? null);
  if (problem) return { ok: false, message: problem };

  const { ip, ipHash } = await clientIpHash();
  if (!(await verifyTurnstile(token, ip))) return { ok: false, message: "Verifikimi dështoi. Provo sërish." };
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  if ((await store.countReportsByIpSince(ipHash, hourAgo)) >= MAX_REPORTS_PER_HOUR) {
    return { ok: false, message: "Ke raportuar shumë çmime këtë orë. Provo më vonë." };
  }

  await store.addReports([{ stationId, fuel, price, source: "driver", ipHash }]);
  updateTag(PRICES_TAG);
  return { ok: true, message: "Faleminderit! Çmimi u shtua." };
}
