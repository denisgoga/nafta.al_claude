import { describe, expect, it } from "vitest";
import { companyFromTags, groupSmallBrands } from "../src/lib/companies";
import { nearestCity } from "../src/lib/cities";
import { tiranaToUtc } from "../src/lib/time";
import { toStation } from "../scripts/import-osm";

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
