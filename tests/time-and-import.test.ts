import { describe, expect, it } from "vitest";
import { companyFromTags, groupSmallBrands } from "../src/lib/companies";
import { nearestCity } from "../src/lib/cities";
import { tiranaToUtc } from "../src/lib/time";
import { applyOverrides, dedupe, dropReason, toStation } from "../scripts/import-osm";

describe("tiranaToUtc", () => {
  it("handles winter and summer time", () => {
    expect(tiranaToUtc("2026-12-05", "14:00")).toBe("2026-12-05T13:00:00Z");
    expect(tiranaToUtc("2026-04-09", "14:30")).toBe("2026-04-09T12:30:00Z");
  });
});

describe("OSM import", () => {
  it("maps brands and cities", () => {
    expect(companyFromTags({ name: "Kastrati Petrol" }).slug).toBe("kastrati");
    expect(companyFromTags({ brand: "EcoOil" }).slug).toBe("ecoil");
    expect(companyFromTags({ name: "Karburant Lala" }).slug).toBe("te-pavarura");
    expect(nearestCity(41.33, 19.45).slug).toBe("durres");
  });

  it("builds a station from a way with a center", () => {
    const row = toStation({
      type: "way",
      id: 42,
      center: { lat: 41.32, lon: 19.82 },
      tags: { amenity: "fuel", brand: "Gulf", "fuel:lpg": "yes", opening_hours: "24/7" },
    });
    expect(row?.station).toMatchObject({ id: "osm-way-42", companySlug: "gulf", citySlug: "tirane", hasLpg: true, open24h: true });
    expect(toStation({ type: "node", id: 1, tags: {} })).toBeNull();
    expect(toStation({ type: "node", id: 2, lat: 41, lon: 20, tags: {} })?.station.name).toBe("Stacion karburanti");
  });

  it("lists brands with fewer than 3 stations as independent", () => {
    const rows = [{ companySlug: "tiny" }, { companySlug: "big" }, { companySlug: "big" }, { companySlug: "big" }, { companySlug: "gulf" }];
    expect(groupSmallBrands(rows).map((r) => r.companySlug)).toEqual(["te-pavarura", "big", "big", "big", "gulf"]);
  });
});

describe("OSM cleanup", () => {
  const base = { type: "node" as const, id: 1, lat: 41.3, lon: 19.8 };

  it("drops stations marked closed, private or stale", () => {
    expect(dropReason({ ...base, tags: { "disused:amenity": "fuel" } })).toBe("marked closed");
    expect(dropReason({ ...base, tags: { name: "Karburant (mbyllur)" } })).toBe("marked closed");
    expect(dropReason({ ...base, tags: { opening_hours: "closed", name: "X" } })).toBe("marked closed");
    expect(dropReason({ ...base, tags: { access: "private" } })).toBe("private");
    expect(dropReason({ ...base, timestamp: "2015-03-01T00:00:00Z", tags: { name: "Old" } })).toBe("stale");
    expect(dropReason({ ...base, timestamp: "2020-03-01T00:00:00Z", tags: {} })).toBe("stale");
  });

  it("drops defunct Taçi Oil stations but keeps renamed ones", () => {
    expect(dropReason({ ...base, tags: { name: "Taçi Oil", brand: "Taçi" } })).toBe("brand gone");
    expect(dropReason({ ...base, tags: { name: "TACI" } })).toBe("brand gone");
    expect(dropReason({ ...base, tags: { brand: "Taçi" } })).toBe("brand gone");
    expect(dropReason({ ...base, tags: { name: "Bolv-Oil", brand: "Taçi Oil" } })).toBeNull();
    expect(dropReason({ ...base, tags: { name: "Stacion karburanti" } })).toBeNull();
    expect(toStation({ ...base, tags: { name: "Bolv-Oil", brand: "Taçi Oil" } })?.company.slug).toBe("bolv-oil");
  });

  it("keeps recent or well-described stations", () => {
    expect(dropReason({ ...base, timestamp: "2015-03-01T00:00:00Z", tags: { name: "K", brand: "Kastrati" } })).toBeNull();
    expect(dropReason({ ...base, timestamp: "2024-03-01T00:00:00Z", tags: { name: "Lala" } })).toBeNull();
  });

  it("merges a station mapped twice", () => {
    const a = toStation({ ...base, tags: { name: "Kastrati", brand: "Kastrati", opening_hours: "24/7" } })!.station;
    const b = toStation({ type: "way", id: 2, center: { lat: 41.3002, lon: 19.8001 }, tags: { brand: "Kastrati", "fuel:lpg": "yes" } })!.station;
    const out = dedupe([
      { ...a, detail: 3 },
      { ...b, detail: 2 },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: a.id, hasLpg: true, open24h: true });
  });
});

describe("manual overrides", () => {
  const osm = toStation({ type: "node", id: 7, lat: 41.3275, lon: 19.8187, tags: { name: "Kastrati" } })!.station;
  it("removes listed stations and adds new ones", () => {
    const out = applyOverrides([osm], {
      remove: [osm.id],
      add: [{ id: "manual-esp-1", name: "ESP Oil", company: "esp-oil", lat: 41.31, lon: 19.45 }],
    });
    expect(out.map((s) => s.id)).toEqual(["manual-esp-1"]);
    expect(out[0].companySlug).toBe("esp-oil");
    expect(out[0].citySlug).toBe("durres");
  });
  it("skips an added station once OSM has it", () => {
    const out = applyOverrides([osm], { remove: [], add: [{ id: "manual-x", name: "X", company: "kastrati", lat: 41.3276, lon: 19.8188 }] });
    expect(out).toHaveLength(1);
  });
});
