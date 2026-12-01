"use client";

import Link from "next/link";
import { animate, m, useMotionValue } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Map as MLMap, GeoJSONSource, MapGeoJSONFeature } from "maplibre-gl";
import type { SchildKurz } from "@/lib/data";
import type { Kategorie } from "@/lib/schema";
import { KATEGORIE_INFO, KATEGORIE_REIHENFOLGE } from "@/lib/kategorien";
import { erstelleKarte, punkteGeoJSON } from "@/lib/karte-client";
import { AutobahnBadge } from "./AutobahnBadge";
import { IconPfeil, IconX, KategorieIcon } from "./Icons";
import { UngeprueftBadge } from "./StatusBadge";
import { useDunkel } from "./Theme";

type Props = { items: SchildKurz[]; autobahnen: string[] };

function useIstMobil() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 1023px)");
    const on = () => setM(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

export function KartenApp({ items, autobahnen }: Props) {
  const kartenRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);
  const popupRef = useRef<import("maplibre-gl").Popup | null>(null);
  const listeRef = useRef<HTMLUListElement>(null);
  const dunkel = useDunkel();
  const mobil = useIstMobil();

  const [ab, setAb] = useState<string>("");
  const [kats, setKats] = useState<Set<Kategorie>>(new Set());
  const [sichtbareIds, setSichtbareIds] = useState<Set<string> | null>(null);
  const [auswahl, setAuswahl] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [bereit, setBereit] = useState(false);

  const gefiltert = useMemo(() => items.filter((s) => (!ab || s.autobahn === ab) && (kats.size === 0 || kats.has(s.kategorie))), [items, ab, kats]);
  const liste = useMemo(() => {
    const l = sichtbareIds ? gefiltert.filter((s) => sichtbareIds.has(s.id)) : gefiltert;
    return [...l].sort((a, b) => a.titel.localeCompare(b.titel, "de"));
  }, [gefiltert, sichtbareIds]);
  const gewaehlt = auswahl ? items.find((s) => s.id === auswahl) ?? null : null;

  /* ───── Bottom Sheet (mobil) ───── */
  const sheetH = useRef(0);
  const y = useMotionValue(0);
  const PEEK = 148;
  const snap = useCallback((ziel: "peek" | "halb" | "voll") => {
    const h = sheetH.current;
    const wert = ziel === "voll" ? 0 : ziel === "halb" ? h * 0.48 : h - PEEK;
    animate(y, wert, { type: "spring", stiffness: 380, damping: 38 });
  }, [y]);
  useEffect(() => {
    const set = () => { sheetH.current = window.innerHeight * 0.86; y.set(sheetH.current - PEEK); };
    set(); window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, [y]);

  /* ───── Sichtbare Schilder im Kartenausschnitt ───── */
  const aktualisiereSichtbar = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    setSichtbareIds(new Set(items.filter((s) => b.contains(s.schild)).map((s) => s.id)));
  }, [items]);

  const zeigePopup = useCallback((s: SchildKurz) => {
    const map = mapRef.current, ml = mlRef.current;
    if (!map || !ml) return;
    popupRef.current?.remove();
    const html = `<div style="min-width:190px;max-width:240px"><div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="display:inline-grid;place-items:center;height:20px;min-width:26px;padding:0 5px;border-radius:4px;background:#1f4fa3;box-shadow:inset 0 0 0 1.5px #fff;color:#fff;font:800 11px Inter,sans-serif">${s.autobahn.slice(1)}</span><span style="font-size:11px;opacity:.65">${s.km !== null ? "km " + String(s.km).replace(".", ",") : ""}</span></div><strong style="font-family:var(--font-serif);font-size:17px;line-height:1.2">${s.titel}</strong><div style="font-size:12px;opacity:.7;margin:2px 0 8px">${s.ort} · ${s.bundesland}</div><a href="${s.pfad}" style="font-weight:600;font-size:13px;color:var(--gold-fg)">Zum Schild →</a></div>`;
    popupRef.current = new ml.Popup({ offset: 14, closeButton: false, maxWidth: "260px", focusAfterOpen: false }).setLngLat(s.schild).setHTML(html).addTo(map);
  }, []);

  const waehle = useCallback((id: string | null, { fliegen = true } = {}) => {
    setAuswahl(id);
    const map = mapRef.current;
    if (!id || !map) { popupRef.current?.remove(); return; }
    const s = items.find((x) => x.id === id);
    if (!s) return;
    if (fliegen) map.flyTo({ center: s.schild, zoom: Math.max(map.getZoom(), 9.5), offset: mobil ? [0, -120] : [0, 0], speed: 1.4, essential: true });
    zeigePopup(s);
    if (mobil) snap("peek");
  }, [items, mobil, snap, zeigePopup]);

  /* ───── Karte initialisieren ───── */
  useEffect(() => {
    if (!kartenRef.current) return;
    let weg = false;
    let map: MLMap | undefined;
    // Karte erst starten, wenn der Browser nach dem ersten Rendern Luft hat – Liste und Filter sind sofort bedienbar
    const container = kartenRef.current;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const idleId = ric(() => erstelleKarte(container, { dunkel, padding: 40 }).then(({ ml, map: mm }) => {
      if (weg) { mm.remove(); return; }
      map = mm; mapRef.current = mm; mlRef.current = ml;
      mm.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      mm.addControl(new ml.GeolocateControl({ positionOptions: { enableHighAccuracy: false } }), "top-right");
      mm.on("load", () => {
        mm.addSource("schilder", {
          type: "geojson", promoteId: "id", cluster: true, clusterRadius: 46, clusterMaxZoom: 10,
          data: punkteGeoJSON(gefiltert, (s) => ({ titel: s.titel, kategorie: s.kategorie })),
        });
        mm.addLayer({ id: "cluster-hof", type: "circle", source: "schilder", filter: ["has", "point_count"],
          paint: { "circle-color": "#c8962e", "circle-opacity": 0.22, "circle-radius": ["step", ["get", "point_count"], 26, 6, 32, 15, 40] } });
        mm.addLayer({ id: "cluster", type: "circle", source: "schilder", filter: ["has", "point_count"],
          paint: { "circle-color": dunkel ? "#e3b65a" : "#3b2414", "circle-radius": ["step", ["get", "point_count"], 17, 6, 21, 15, 26], "circle-stroke-width": 2.5, "circle-stroke-color": dunkel ? "#15100b" : "#fbf7f0" } });
        mm.addLayer({ id: "cluster-zahl", type: "symbol", source: "schilder", filter: ["has", "point_count"],
          layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true },
          paint: { "text-color": dunkel ? "#15100b" : "#fbf7f0" } });
        mm.addLayer({ id: "punkt", type: "circle", source: "schilder", filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": ["case", ["boolean", ["feature-state", "aktiv"], false], "#c8962e", dunkel ? "#f6efe3" : "#3b2414"],
            "circle-radius": ["case", ["boolean", ["feature-state", "aktiv"], false], 11, 7.5],
            "circle-stroke-width": ["case", ["boolean", ["feature-state", "aktiv"], false], 3.5, 2.5],
            "circle-stroke-color": dunkel ? "#15100b" : "#fbf7f0",
          } });
        mm.on("click", "cluster", async (e) => {
          const f = e.features?.[0] as MapGeoJSONFeature | undefined;
          if (!f) return;
          const src = mm.getSource("schilder") as GeoJSONSource;
          const zoom = await src.getClusterExpansionZoom(f.properties.cluster_id as number);
          mm.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom: zoom + 0.3 });
        });
        mm.on("click", "punkt", (e) => {
          const id = e.features?.[0]?.properties?.id as string | undefined;
          if (id) { waehleRef.current(id, { fliegen: false }); document.getElementById(`eintrag-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
        });
        for (const l of ["cluster", "punkt"]) {
          mm.on("mouseenter", l, () => { mm.getCanvas().style.cursor = "pointer"; });
          mm.on("mouseleave", l, () => { mm.getCanvas().style.cursor = ""; });
        }
        mm.on("moveend", aktualisiereSichtbar);
        aktualisiereSichtbar();
        setBereit(true);
        const q = new URLSearchParams(window.location.search).get("schild");
        if (q && items.some((s) => s.id === q)) setTimeout(() => waehleRef.current(q), 300);
      });
    }), { timeout: 1500 });
    return () => { weg = true; cic(idleId); map?.remove(); mapRef.current = null; setBereit(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dunkel]);

  const waehleRef = useRef(waehle);
  useEffect(() => { waehleRef.current = waehle; }, [waehle]);

  /* ───── Filter → Datenquelle ───── */
  useEffect(() => {
    const map = mapRef.current;
    if (!bereit || !map) return;
    (map.getSource("schilder") as GeoJSONSource | undefined)?.setData(punkteGeoJSON(gefiltert, (s) => ({ titel: s.titel, kategorie: s.kategorie })));
    if (ab && gefiltert.length) {
      const xs = gefiltert.map((s) => s.schild[0]), ys = gefiltert.map((s) => s.schild[1]);
      map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: mobil ? { top: 140, bottom: 200, left: 40, right: 40 } : 80, maxZoom: 10, duration: 900 });
    }
  }, [gefiltert, bereit, ab, mobil]);

  /* ───── Hover/Auswahl → Feature-State ───── */
  useEffect(() => {
    const map = mapRef.current;
    if (!bereit || !map) return;
    for (const s of items) map.setFeatureState({ source: "schilder", id: s.id }, { aktiv: s.id === hover || s.id === auswahl });
  }, [hover, auswahl, bereit, items]);

  const toggleKat = (k: Kategorie) => setKats((alt) => { const n = new Set(alt); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  const Filter = (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label htmlFor="ab-filter" className="sr-only">Autobahn</label>
        <select id="ab-filter" value={ab} onChange={(e) => setAb(e.target.value)}
          className="h-10 flex-1 rounded-full border border-line bg-card px-4 text-sm font-medium text-fg outline-none focus:border-gold">
          <option value="">Alle Autobahnen</option>
          {autobahnen.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        {(ab || kats.size > 0) && (
          <button type="button" onClick={() => { setAb(""); setKats(new Set()); }} className="h-10 rounded-full px-3 text-sm text-fg-2 hover:text-fg">Zurücksetzen</button>
        )}
      </div>
      <div className="scroll-leiste -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
        {KATEGORIE_REIHENFOLGE.map((k) => {
          const an = kats.has(k);
          return (
            <button key={k} type="button" aria-pressed={an} onClick={() => toggleKat(k)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition ${an ? "border-fg bg-fg text-bg" : "border-line bg-card text-fg-2 hover:text-fg"}`}>
              <KategorieIcon kategorie={k} size={15} /> {KATEGORIE_INFO[k].label.split(" & ")[0]}
            </button>
          );
        })}
      </div>
    </div>
  );

  const Liste = (
    <ul ref={listeRef} className="space-y-2" aria-label="Schilder im Kartenausschnitt">
      {liste.length === 0 && <li className="py-10 text-center text-sm text-fg-3">Keine Schilder in diesem Ausschnitt.</li>}
      {liste.map((s) => {
        const aktiv = s.id === auswahl;
        return (
          <li key={s.id} id={`eintrag-${s.id}`}>
            <button type="button" onClick={() => waehle(s.id)} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
              className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition ${aktiv ? "bg-fg text-bg" : "hover:bg-bg-2"}`}>
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${aktiv ? "bg-gold text-erde" : "bg-erde text-creme dark:bg-[#4a2e19]"}`}>
                <KategorieIcon kategorie={s.kategorie} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="serif block truncate text-[16px] font-semibold">{s.titel}</span>
                <span className={`block truncate text-xs ${aktiv ? "text-bg/70" : "text-fg-3"}`}>{s.ort} · {s.bundesland}</span>
              </span>
              <AutobahnBadge name={s.autobahn} size="sm" />
            </button>
          </li>
        );
      })}
    </ul>
  );

  const Detail = gewaehlt && (
    <div className="mb-3 rounded-2xl bg-bg-2 p-4 ring-1 ring-line">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2"><AutobahnBadge name={gewaehlt.autobahn} size="md" /><span className="text-xs text-fg-3">{gewaehlt.richtung ?? ""}{gewaehlt.km !== null ? ` · km ${String(gewaehlt.km).replace(".", ",")}` : ""}</span></div>
        <button type="button" onClick={() => waehle(null)} aria-label="Auswahl aufheben" className="-m-1 rounded-full p-1 text-fg-3 hover:text-fg"><IconX size={18} /></button>
      </div>
      <p className="serif mt-3 text-2xl font-semibold leading-tight">{gewaehlt.titel}</p>
      <p className="mt-1 line-clamp-3 text-sm text-fg-2">{gewaehlt.anriss}</p>
      <div className="mt-3 flex items-center gap-2">
        {gewaehlt.status === "ungeprüft" && <UngeprueftBadge />}
        <Link href={gewaehlt.pfad} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-semibold text-bg no-underline">Ansehen <IconPfeil size={15} /></Link>
      </div>
    </div>
  );

  return (
    <div className="karten-app relative h-[100dvh] pt-16 lg:grid lg:grid-cols-[400px_1fr]">
      {/* Desktop-Seitenleiste */}
      <aside className="hidden h-[calc(100dvh-4rem)] flex-col border-r border-line bg-bg lg:flex">
        <div className="border-b border-line p-5">
          <h1 className="display text-4xl">Karte</h1>
          <p className="mt-1 text-sm text-fg-3"><span className="font-semibold text-fg">{liste.length}</span> von {gefiltert.length} Schildern im Ausschnitt</p>
          <div className="mt-4">{Filter}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{Detail}{Liste}</div>
      </aside>

      <div className="relative h-full min-h-0">
        <div className="absolute inset-0 bg-bg-2"><div ref={kartenRef} className="h-full w-full" role="region" aria-label="Interaktive Karte aller Schilder" /></div>
        {!bereit && <div className="absolute inset-0 grid place-items-center text-sm text-fg-3">Karte wird geladen …</div>}

        {/* Mobile Filterleiste */}
        <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-bg via-bg/85 to-transparent px-4 pb-6 pt-3 lg:hidden">{Filter}</div>
      </div>

      {/* Mobiles Bottom Sheet */}
      {mobil && (
        <m.div role="dialog" aria-label="Liste der Schilder" style={{ y, height: "86dvh" }}
          drag="y" dragConstraints={{ top: 0, bottom: 10000 }} dragElastic={0.04} dragMomentum={false}
          onDragEnd={(_, info) => {
            const h = sheetH.current, cur = y.get();
            const kandidaten: [number, "voll" | "halb" | "peek"][] = [[0, "voll"], [h * 0.48, "halb"], [h - PEEK, "peek"]];
            const proj = cur + info.velocity.y * 0.15;
            kandidaten.sort((a, b) => Math.abs(a[0] - proj) - Math.abs(b[0] - proj));
            snap(kandidaten[0][1]);
          }}
          className="fixed inset-x-0 bottom-0 z-20 flex flex-col rounded-t-[28px] bg-bg shadow-[0_-20px_50px_-20px_rgb(0_0_0/0.35)] ring-1 ring-line">
          <button type="button" onClick={() => snap(y.get() > sheetH.current * 0.6 ? "halb" : "peek")} className="flex flex-col items-center gap-2 px-5 pb-3 pt-3" aria-label="Liste aufziehen">
            <span className="h-1.5 w-10 rounded-full bg-fg/20" />
            <span className="flex w-full items-baseline justify-between">
              <span className="serif text-xl font-semibold">{liste.length} Schilder hier</span>
              <span className="text-xs text-fg-3">nach oben ziehen</span>
            </span>
          </button>
          <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(env(safe-area-inset-bottom),16px)]" onPointerDownCapture={(e) => e.stopPropagation()}>
            {Detail}{Liste}
          </div>
        </m.div>
      )}
    </div>
  );
}
