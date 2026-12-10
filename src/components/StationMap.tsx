"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource } from "maplibre-gl";
import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FUEL_LABEL } from "@/lib/fuels";
import { FUELS, type Fuel } from "@/lib/types";

export interface MapStation {
  id: string;
  name: string;
  company: string;
  lat: number;
  lon: number;
  /** [price, isReal] per fuel; isReal is false when the price is the cap. */
  prices: Partial<Record<Fuel, [number, boolean]>>;
}

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const ALBANIA: [number, number] = [20.0, 41.15];

function toGeoJson(stations: MapStation[], fuel: Fuel): GeoJSON.FeatureCollection {
  const prices = stations.map((s) => s.prices[fuel]?.[0]).filter((p): p is number => p !== undefined);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return {
    type: "FeatureCollection",
    features: stations
      .filter((s) => s.prices[fuel])
      .map((s) => {
        const [price, real] = s.prices[fuel]!;
        return {
          type: "Feature",
          geometry: { type: "Point", coordinates: [s.lon, s.lat] },
          properties: {
            id: s.id,
            name: s.name,
            company: s.company,
            price,
            real,
            // 0 = cheapest on the map, 1 = most expensive.
            level: max > min ? (price - min) / (max - min) : 0.5,
          },
        };
      }),
  };
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function StationMap({ stations }: { stations: MapStation[] }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [fuel, setFuel] = useState<Fuel>("diesel");
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
    const [lat, lon, zoom] = window.location.hash.slice(1).split(",").map(Number);
    const m = new maplibregl.Map({
      container: container.current,
      style: STYLE,
      center: Number.isFinite(lat) && Number.isFinite(lon) ? [lon, lat] : ALBANIA,
      zoom: Number.isFinite(zoom) ? zoom : 7,
      attributionControl: { compact: true },
    });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("load", () => {
      m.addSource("stations", { type: "geojson", data: toGeoJson(stations, "diesel") });
      m.addLayer({
        id: "stations",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 6, 3, 12, 7, 15, 10],
          "circle-color": ["case", ["get", "real"], ["interpolate", ["linear"], ["get", "level"], 0, "#15803d", 0.5, "#f59e0b", 1, "#b91c1c"], "#94a3b8"],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 1,
        },
      });
      m.addLayer({
        id: "labels",
        type: "symbol",
        source: "stations",
        minzoom: 12,
        layout: { "text-field": ["to-string", ["get", "price"]], "text-size": 12, "text-offset": [0, 1.3], "text-font": ["Noto Sans Bold"] },
        paint: { "text-color": "#0f172a", "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
      });
      m.on("click", "stations", (e) => {
        const f = e.features?.[0];
        if (!f) return;
        const p = f.properties as { id: string; name: string; company: string; price: number; real: boolean };
        new maplibregl.Popup({ offset: 8 })
          .setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number])
          .setHTML(
            `<strong>${escapeHtml(p.name)}</strong><br>${escapeHtml(p.company)}<br>` +
              `<span style="font-size:16px;font-weight:600">${p.price} lekë</span> ${p.real ? "" : "(tavani)"}<br>` +
              `<a href="/stacioni/${encodeURIComponent(p.id)}" style="color:#059669;font-weight:600">Hap stacionin →</a>`,
          )
          .addTo(m);
      });
      m.on("mouseenter", "stations", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "stations", () => (m.getCanvas().style.cursor = ""));
    });
    return () => m.remove();
  }, [stations]);

  useEffect(() => {
    const source = map.current?.getSource("stations") as GeoJSONSource | undefined;
    source?.setData(toGeoJson(stations, fuel));
  }, [fuel, stations]);

  function locate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        map.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 13 });
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div className="relative h-[calc(100dvh-4rem)] w-full max-md:h-[calc(100dvh-4rem-4.5rem)]">
      <div ref={container} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 sm:p-4">
        <div className="pointer-events-auto inline-flex max-w-full flex-col gap-3 rounded-2xl border border-white/60 bg-white/85 p-3 shadow-[var(--shadow-lift)] backdrop-blur-md sm:p-4">
          <div>
            <h1 className="font-display text-lg font-extrabold">{stations.length.toLocaleString("sq-AL")} stacione në hartë</h1>
            <p className="text-xs text-muted">Kliko një pikë për çmimin dhe detajet.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-paper p-1 text-sm">
              {FUELS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFuel(f)}
                  aria-pressed={f === fuel}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${f === fuel ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                >
                  {FUEL_LABEL[f]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={locate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              <LocateFixed className="h-4 w-4" />
              {locating ? "Duke kërkuar…" : "Pranë meje"}
            </button>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#15803d]" /> më lirë</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" /> mesatare</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#b91c1c]" /> më shtrenjtë</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> vetëm tavani</span>
          </div>
        </div>
      </div>
    </div>
  );
}
