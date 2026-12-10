"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import { useEffect, useRef } from "react";

/** Small static-feeling map with one pin. */
export function MiniMap({ lat, lon, color }: { lat: number; lon: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
    const map = new maplibregl.Map({
      container: ref.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [lon, lat],
      zoom: 15,
      attributionControl: { compact: true },
      cooperativeGestures: true,
    });
    new maplibregl.Marker({ color }).setLngLat([lon, lat]).addTo(map);
    return () => map.remove();
  }, [lat, lon, color]);
  return <div ref={ref} className="h-56 w-full bg-slate-100" />;
}
