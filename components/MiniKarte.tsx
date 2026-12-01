"use client";

import { useEffect, useRef, useState } from "react";
import { erstelleKarte } from "@/lib/karte-client";
import { useDunkel } from "./Theme";

/** Minikarte: Schildposition (ungefähr) und Sehenswürdigkeit, verbunden durch eine gestrichelte Linie. */
export function MiniKarte({ schild, ziel, titel, autobahn }: { schild: [number, number]; ziel: [number, number]; titel: string; autobahn: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [sichtbar, setSichtbar] = useState(false);
  const [bereit, setBereit] = useState(false);
  const dunkel = useDunkel();

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSichtbar(true); io.disconnect(); } }, { rootMargin: "300px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sichtbar || !ref.current) return;
    let weg = false;
    let map: import("maplibre-gl").Map | undefined;
    const b: [[number, number], [number, number]] = [[Math.min(schild[0], ziel[0]), Math.min(schild[1], ziel[1])], [Math.max(schild[0], ziel[0]), Math.max(schild[1], ziel[1])]];
    erstelleKarte(ref.current, { dunkel, bounds: b, padding: 70 }).then(({ ml, map: m }) => {
      if (weg) { m.remove(); return; }
      map = m;
      m.scrollZoom.disable();
      m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      m.on("load", () => {
        m.addSource("linie", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [schild, ziel] } } });
        m.addLayer({ id: "linie", type: "line", source: "linie", paint: { "line-color": "#c8962e", "line-width": 3, "line-dasharray": [2, 1.5] } });
        const el = (html: string) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild as HTMLElement; };
        new ml.Marker({ element: el(`<div title="Ungefähre Schildposition an der ${autobahn}" style="width:30px;height:22px;border-radius:5px;background:#1f4fa3;box-shadow:inset 0 0 0 2px #fff,0 4px 10px rgba(0,0,0,.35);color:#fff;font:800 11px/22px Inter,sans-serif;text-align:center">${autobahn.slice(1)}</div>`) })
          .setLngLat(schild).setPopup(new ml.Popup({ offset: 16 }).setHTML(`<strong>Braunes Schild</strong><br><span style="opacity:.7">ungefähre Position an der ${autobahn}</span>`)).addTo(m);
        new ml.Marker({ element: el(`<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c8962e;box-shadow:0 0 0 3px #fbf7f0,0 6px 14px rgba(0,0,0,.35)"></div>`), anchor: "bottom" })
          .setLngLat(ziel).setPopup(new ml.Popup({ offset: 30 }).setText(titel)).addTo(m);
        setBereit(true);
      });
    });
    return () => { weg = true; map?.remove(); };
  }, [sichtbar, dunkel, schild, ziel, titel, autobahn]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-bg-2">
      <div ref={ref} className="h-[360px] w-full sm:h-[420px]" role="region" aria-label={`Karte: ${titel} und Schildposition`} />
      {!bereit && <div className="absolute inset-0 grid place-items-center text-sm text-fg-3">Karte wird geladen …</div>}
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 text-[11px]">
        <span className="rounded-full bg-card/90 px-2.5 py-1 shadow backdrop-blur"><span className="mr-1 inline-block h-2.5 w-3.5 rounded-[3px] bg-blau align-[-1px]" />Schild (ungefähr)</span>
        <span className="rounded-full bg-card/90 px-2.5 py-1 shadow backdrop-blur"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-gold align-[-1px]" />Ziel</span>
      </div>
    </div>
  );
}
