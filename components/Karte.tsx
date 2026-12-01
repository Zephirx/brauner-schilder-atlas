"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { SchildKurz } from "@/lib/schilder";

type Props = {
  items: SchildKurz[];
  /** Slug des hervorgehobenen Schilds (zentriert + Popup offen) */
  fokus?: string | null;
  className?: string;
};

const DE_BOUNDS: [[number, number], [number, number]] = [[47.2, 5.8], [55.1, 15.1]];

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export default function Karte({ items, fokus, className = "h-[60vh] min-h-[360px]" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;

      map = L.map(ref.current, { scrollWheelZoom: false, tap: true } as L.MapOptions);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende',
      }).addTo(map);

      // Mausrad-Zoom erst nach Klick in die Karte (verhindert Scroll-Falle auf Mobilgeräten/Desktop)
      map.once("focus", () => map?.scrollWheelZoom.enable());
      map.on("click", () => map?.scrollWheelZoom.enable());

      let fokusMarker: L.Marker | undefined;
      const latlngs: L.LatLngExpression[] = [];

      for (const s of items) {
        const aktiv = s.slug === fokus;
        const m = L.marker([s.lat, s.lng], {
          title: s.title,
          alt: s.title,
          icon: L.divIcon({
            className: "",
            html: `<div class="bsa-marker${aktiv ? " bsa-marker--aktiv" : ""}"></div>`,
            iconSize: aktiv ? [24, 24] : [18, 18],
            iconAnchor: aktiv ? [12, 12] : [9, 9],
          }),
          zIndexOffset: aktiv ? 1000 : 0,
        }).addTo(map);
        m.bindPopup(
          `<strong>${esc(s.title)}</strong>${s.placeholder ? ' <em style="color:#92400e">(Platzhalter)</em>' : ""}<br>` +
          `${esc(s.autobahn)} · ${esc(s.richtung)}<br>${esc(s.ort)}, ${esc(s.bundesland)}<br>` +
          `<a href="/schild/${encodeURIComponent(s.slug)}/">Zum Eintrag →</a>`,
        );
        latlngs.push([s.lat, s.lng]);
        if (aktiv) fokusMarker = m;
      }

      if (fokusMarker) {
        map.setView(fokusMarker.getLatLng(), 10);
        fokusMarker.openPopup();
      } else if (latlngs.length > 1) {
        map.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30] });
      } else if (latlngs.length === 1) {
        map.setView(latlngs[0], 10);
      } else {
        map.fitBounds(DE_BOUNDS);
      }
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [items, fokus]);

  return (
    <div ref={ref} className={`z-0 w-full overflow-hidden rounded-lg border border-stone-200 bg-stone-200 ${className}`}
      role="region" aria-label="Interaktive Karte der Schilder" />
  );
}
