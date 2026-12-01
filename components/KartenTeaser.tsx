"use client";

import { useEffect, useRef, useState } from "react";
import { erstelleKarte } from "@/lib/karte-client";
import { useDunkel } from "./Theme";

/** Echte, nicht-interaktive Kartenvorschau – lädt MapLibre erst, wenn sie ins Bild scrollt. */
export function KartenTeaserKarte({ punkte }: { punkte: [number, number][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [sichtbar, setSichtbar] = useState(false);
  const [bereit, setBereit] = useState(false);
  const dunkel = useDunkel();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSichtbar(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sichtbar || !ref.current) return;
    let entfernt = false;
    let map: import("maplibre-gl").Map | undefined;
    const el = ref.current;
    const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]);
    const bounds: [[number, number], [number, number]] = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
    erstelleKarte(el, { dunkel, interaktiv: false, bounds, padding: 30 }).then(({ map: m }) => {
      if (entfernt) { m.remove(); return; }
      map = m;
      const breit = el.clientWidth > 700;
      m.fitBounds(bounds, { padding: breit ? { top: 50, bottom: 50, left: el.clientWidth * 0.42, right: 50 } : { top: 30, bottom: 260, left: 30, right: 30 }, duration: 0 });
      m.on("load", () => {
        m.addSource("p", { type: "geojson", data: { type: "FeatureCollection", features: punkte.map((c) => ({ type: "Feature", geometry: { type: "Point", coordinates: c }, properties: {} })) } });
        m.addLayer({ id: "glow", type: "circle", source: "p", paint: { "circle-radius": 11, "circle-color": "#c8962e", "circle-opacity": 0.25, "circle-blur": 0.6 } });
        m.addLayer({ id: "dot", type: "circle", source: "p", paint: { "circle-radius": 4.5, "circle-color": dunkel ? "#e3b65a" : "#3b2414", "circle-stroke-color": dunkel ? "#15100b" : "#fbf7f0", "circle-stroke-width": 1.5 } });
        setBereit(true);
      });
    });
    return () => { entfernt = true; map?.remove(); };
  }, [sichtbar, dunkel, punkte]);

  return (
    <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ${bereit ? "opacity-100" : "opacity-0"}`}>
      <div ref={ref} className="h-full w-full" />
    </div>
  );
}
