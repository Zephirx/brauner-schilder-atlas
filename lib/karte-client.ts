"use client";

import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import { SITE } from "./site";
import { DE_BOUNDS } from "./geo";

import pkg from "maplibre-gl/package.json";

let mlPromise: Promise<typeof import("maplibre-gl")> | null = null;
export function ladeMaplibre() {
  if (!mlPromise) {
    // Karten-CSS erst mit der Karte laden – blockiert so nicht das erste Rendern der Seite
    const css = new Promise<void>((ok) => {
      const href = `/vendor/maplibre-gl-${pkg.version}.css`;
      if (document.querySelector(`link[href="${href}"]`)) return ok();
      const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
      l.onload = l.onerror = () => ok();
      document.head.appendChild(l);
    });
    mlPromise = Promise.all([import("maplibre-gl"), css]).then(([ml]) => {
      // Worker-Datei wird per scripts/copy-maplibre-worker.mjs nach /public/vendor kopiert
      ml.setWorkerUrl(`/vendor/maplibre-gl-worker-${pkg.version}.mjs`);
      return ml;
    });
  }
  return mlPromise;
}

/** Erstellt eine Karte mit freiem OpenFreeMap-Stil. Fällt bei Fehlern auf den hellen Stil zurück. */
export async function erstelleKarte(container: HTMLElement, opts: { dunkel: boolean; interaktiv?: boolean; bounds?: [[number, number], [number, number]]; padding?: number }) {
  const ml = await ladeMaplibre();
  const map: MLMap = new ml.Map({
    container,
    style: opts.dunkel ? SITE.kartenStil.dunkel : SITE.kartenStil.hell,
    bounds: opts.bounds ?? DE_BOUNDS,
    fitBoundsOptions: { padding: opts.padding ?? 30 },
    interactive: opts.interaktiv ?? true,
    attributionControl: { compact: true },
    cooperativeGestures: false,
    maxBounds: [[-5, 40], [26, 60]],
  });
  let zurueckgefallen = false;
  map.on("error", (e) => {
    const msg = String((e as unknown as { error?: { message?: string } }).error?.message ?? "");
    if (!zurueckgefallen && opts.dunkel && /style|fetch|404/i.test(msg)) {
      zurueckgefallen = true;
      map.setStyle(SITE.kartenStil.hell as unknown as StyleSpecification);
    }
  });
  // Beschriftungen auf Deutsch (name:de), sonst Originalname
  const deutsch = () => {
    for (const layer of map.getStyle()?.layers ?? []) {
      if (layer.type !== "symbol" || layer.id.startsWith("cluster")) continue;
      const tf = map.getLayoutProperty(layer.id, "text-field");
      if (tf && JSON.stringify(tf).includes("name")) map.setLayoutProperty(layer.id, "text-field", ["coalesce", ["get", "name:de"], ["get", "name"]]);
    }
  };
  map.on("style.load", deutsch);
  return { ml, map };
}

export function punkteGeoJSON<T extends { id: string; schild: [number, number] }>(items: T[], props: (t: T) => Record<string, unknown>) {
  return {
    type: "FeatureCollection" as const,
    features: items.map((t, i) => ({ type: "Feature" as const, id: i + 1, geometry: { type: "Point" as const, coordinates: t.schild }, properties: { id: t.id, ...props(t) } })),
  };
}
