/**
 * Manages the official price caps set by the Transparency Board.
 *
 *   npx tsx scripts/caps.ts add --date 2026-12-05 --time 14:00 --diesel 190 --petrol 163 --lpg 68 --source <url>
 *   npx tsx scripts/caps.ts sync     # push data/caps.json to Supabase
 *
 * `add` updates data/caps.json and, when Supabase is configured, the database.
 */
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { tiranaToUtc } from "../src/lib/time";
import type { Cap } from "../src/lib/types";
import { scriptDb } from "./env";

const FILE = "data/caps.json";

function num(value: string | undefined): number | null {
  if (value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 500) throw new Error(`Not a valid price: ${value}`);
  return n;
}

async function readCaps(): Promise<Cap[]> {
  return JSON.parse(await readFile(FILE, "utf8")) as Cap[];
}

async function upsert(caps: Cap[]) {
  const db = scriptDb();
  if (!db) {
    console.log("Supabase not configured, updated the JSON file only");
    return;
  }
  const { error } = await db.from("caps").upsert(
    caps.map((c) => ({
      effective_at: c.effectiveAt,
      diesel: c.diesel,
      petrol: c.petrol,
      lpg: c.lpg,
      source_url: c.sourceUrl,
    })),
    { onConflict: "effective_at" },
  );
  if (error) throw new Error(error.message);
  console.log(`Synced ${caps.length} caps to Supabase`);
}

async function revalidate() {
  const site = process.env.SITE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!site || !secret) return;
  const res = await fetch(`${site}/api/revalidate`, { method: "POST", headers: { authorization: `Bearer ${secret}` } });
  console.log(`Revalidate: ${res.status}`);
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "sync") {
    await upsert(await readCaps());
    await revalidate();
    return;
  }
  if (command !== "add") throw new Error("Usage: caps.ts add|sync");

  const { values } = parseArgs({
    args: rest,
    options: {
      date: { type: "string" },
      time: { type: "string", default: "00:00" },
      diesel: { type: "string" },
      petrol: { type: "string" },
      lpg: { type: "string" },
      source: { type: "string" },
    },
  });
  if (!values.date) throw new Error("--date is required");
  const cap: Cap = {
    effectiveAt: tiranaToUtc(values.date, values.time!),
    diesel: num(values.diesel),
    petrol: num(values.petrol),
    lpg: num(values.lpg),
    sourceUrl: values.source || null,
  };
  if (cap.diesel === null && cap.petrol === null && cap.lpg === null) throw new Error("Give at least one price");

  const caps = (await readCaps()).filter((c) => c.effectiveAt !== cap.effectiveAt);
  caps.push(cap);
  caps.sort((a, b) => a.effectiveAt.localeCompare(b.effectiveAt));
  await writeFile(FILE, JSON.stringify(caps, null, 2) + "\n");
  console.log(`Added cap from ${cap.effectiveAt}: diesel ${cap.diesel}, petrol ${cap.petrol}, LPG ${cap.lpg}`);
  await upsert([cap]);
  await revalidate();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
