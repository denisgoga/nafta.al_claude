import { describe, expect, it } from "vitest";
import { averageReported, cheapestFirst, currentCaps, shownPrices, validatePrice, withPrices } from "../src/lib/pricing";
import type { Cap, PriceReport, Station } from "../src/lib/types";

const station = (id: string, extra: Partial<Station> = {}): Station => ({
  id,
  name: `Stacion ${id}`,
  companySlug: "kastrati",
  citySlug: "tirane",
  address: null,
  lat: 41.3,
  lon: 19.8,
  hasLpg: false,
  open24h: false,
  osmId: null,
  ...extra,
});

const caps: Cap[] = [
  { effectiveAt: "2026-04-09T12:30:00Z", diesel: 210, petrol: 173, lpg: null, sourceUrl: null },
  { effectiveAt: "2026-12-03T13:00:00Z", diesel: 198, petrol: 165, lpg: 68, sourceUrl: null },
  { effectiveAt: "2026-12-05T13:00:00Z", diesel: 190, petrol: 163, lpg: null, sourceUrl: null },
];
const now = new Date("2026-12-10T12:00:00Z");
const report = (r: Partial<PriceReport>): PriceReport => ({
  stationId: "a",
  fuel: "diesel",
  price: 185,
  source: "driver",
  reportedAt: "2026-12-09T10:00:00Z",
  ...r,
});

describe("currentCaps", () => {
  it("takes each fuel from the newest decision that set it", () => {
    const c = currentCaps(caps, now);
    expect(c.diesel?.price).toBe(190);
    expect(c.petrol?.price).toBe(163);
    expect(c.lpg).toEqual({ price: 68, effectiveAt: "2026-12-03T13:00:00Z", sourceUrl: null });
  });

  it("ignores decisions that are not in force yet", () => {
    expect(currentCaps(caps, new Date("2026-12-04T00:00:00Z")).diesel?.price).toBe(198);
  });
});

describe("shownPrices", () => {
  const c = currentCaps(caps, now);

  it("falls back to the cap, and skips LPG at stations without it", () => {
    const p = shownPrices(station("a"), [], c, now);
    expect(p.diesel).toMatchObject({ price: 190, source: "cap" });
    expect(p.lpg).toBeUndefined();
    expect(shownPrices(station("a", { hasLpg: true }), [], c, now).lpg?.price).toBe(68);
  });

  it("prefers a company price over a newer driver report", () => {
    const p = shownPrices(
      station("a"),
      [
        report({ source: "company", price: 186, reportedAt: "2026-12-06T08:00:00Z" }),
        report({ source: "driver", price: 184, reportedAt: "2026-12-09T08:00:00Z" }),
      ],
      c,
      now,
    );
    expect(p.diesel).toMatchObject({ price: 186, source: "company" });
  });

  it("drops reports older than the cap in force, too old, or above the cap", () => {
    const p = shownPrices(
      station("a"),
      [
        report({ price: 180, reportedAt: "2026-12-04T08:00:00Z" }),
        report({ fuel: "petrol", price: 160, reportedAt: "2026-12-05T13:30:00Z", source: "driver" }),
        report({ fuel: "petrol", price: 170, reportedAt: "2026-12-09T13:30:00Z", source: "company" }),
      ],
      c,
      new Date("2026-12-14T12:00:00Z"),
    );
    expect(p.diesel?.source).toBe("cap");
    expect(p.petrol?.source).toBe("cap");
  });
});

describe("lists", () => {
  it("sorts cheapest first and averages only real prices", () => {
    const c = currentCaps(caps, now);
    const all = withPrices(
      [station("a"), station("b"), station("c")],
      [report({ stationId: "b", price: 184 }), report({ stationId: "c", price: 188, source: "company" })],
      c,
      now,
    );
    expect(cheapestFirst(all, "diesel").map((s) => s.id)).toEqual(["b", "c", "a"]);
    expect(averageReported(all, "diesel")).toEqual({ average: 186, count: 2 });
  });
});

describe("validatePrice", () => {
  it("accepts prices up to the cap and rejects typos", () => {
    expect(validatePrice(189, 190)).toBeNull();
    expect(validatePrice(191, 190)).toMatch(/tavan/);
    expect(validatePrice(19, 190)).toMatch(/ulët/);
    expect(validatePrice(Number.NaN, 190)).not.toBeNull();
  });
});
