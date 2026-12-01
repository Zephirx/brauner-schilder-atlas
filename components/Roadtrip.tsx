"use client";

import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { SchildKurz } from "@/lib/data";
import { himmelsrichtungGrad, projiziereAufLinie, routenKurs, winkelDiff, type LngLat } from "@/lib/geo";
import { AutobahnBadge } from "./AutobahnBadge";
import { IconAuto, IconPfeil, IconPin, IconRoute, KategorieIcon } from "./Icons";
import { UngeprueftBadge } from "./StatusBadge";

type Ort = { name: string; lng: number; lat: number };
type Treffer = SchildKurz & { minuten: number; entlangKm: number; abstandKm: number; richtungBekannt: boolean };
type Ergebnis = { gesamtKm: number; minuten: number; linie: LngLat[]; treffer: Treffer[]; gegenrichtung: Treffer[]; refs: string[]; vereinfacht: boolean; ausCache: boolean };

/** Bekannte Startpunkte – funktionieren auch ohne Geocoding-Dienst */
const STAEDTE: Ort[] = [
  { name: "Hamburg", lat: 53.5511, lng: 9.9937 }, { name: "Berlin", lat: 52.52, lng: 13.405 },
  { name: "München", lat: 48.1374, lng: 11.5755 }, { name: "Köln", lat: 50.9375, lng: 6.9603 },
  { name: "Frankfurt am Main", lat: 50.1109, lng: 8.6821 }, { name: "Stuttgart", lat: 48.7758, lng: 9.1829 },
  { name: "Dresden", lat: 51.0504, lng: 13.7373 }, { name: "Leipzig", lat: 51.3397, lng: 12.3731 },
  { name: "Hannover", lat: 52.3759, lng: 9.732 }, { name: "Bremen", lat: 53.0793, lng: 8.8017 },
  { name: "Nürnberg", lat: 49.4521, lng: 11.0767 }, { name: "Flensburg", lat: 54.7937, lng: 9.4469 },
  { name: "Rostock", lat: 54.0924, lng: 12.0991 }, { name: "Freiburg im Breisgau", lat: 47.999, lng: 7.8421 },
  { name: "Saarbrücken", lat: 49.2402, lng: 6.9969 }, { name: "Erfurt", lat: 50.9848, lng: 11.0299 },
  { name: "Füssen", lat: 47.5696, lng: 10.7004 }, { name: "Aachen", lat: 50.7753, lng: 6.0839 },
  { name: "Görlitz", lat: 51.1528, lng: 14.9873 }, { name: "Kassel", lat: 51.3127, lng: 9.4797 },
];

const BEISPIELE: [string, string][] = [["Hamburg", "München"], ["Köln", "Dresden"], ["Flensburg", "Füssen"], ["Berlin", "Stuttgart"]];

const KORRIDOR_KM = 2;
/** Weil Schild-Koordinaten ungefähr sind: Schilder an einer Autobahn, die die Route nutzt, dürfen etwas weiter weg liegen */
const KORRIDOR_GLEICHE_AUTOBAHN_KM = 10;

function minutenText(min: number) {
  if (min < 60) return `${Math.max(1, Math.round(min / 5) * 5)} min`;
  const h = Math.floor(min / 60);
  const r = Math.round((min % 60) / 5) * 5;
  return r === 60 ? `${h + 1} h` : r ? `${h} h ${r} min` : `${h} h`;
}

async function geocode(q: string, signal?: AbortSignal): Promise<Ort[]> {
  const lokal = STAEDTE.filter((s) => s.name.toLowerCase().startsWith(q.trim().toLowerCase()));
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lang=de&limit=5&bbox=5.8,47.2,15.1,55.1&layer=city&layer=district&layer=locality`;
    const r = await fetch(url, { signal });
    if (!r.ok) throw new Error();
    const j = await r.json();
    const remote: Ort[] = (j.features ?? []).map((f: { properties: { name: string; state?: string }; geometry: { coordinates: [number, number] } }) => ({
      name: [f.properties.name, f.properties.state].filter(Boolean).join(", "),
      lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
    }));
    const namen = new Set(lokal.map((l) => l.name));
    return [...lokal, ...remote.filter((r) => !namen.has(r.name.split(",")[0]))].slice(0, 6);
  } catch {
    return lokal;
  }
}

function OrtFeld({ label, wert, onWahl, platzhalter }: { label: string; wert: Ort | null; onWahl: (o: Ort | null) => void; platzhalter: string }) {
  const id = useId();
  const [q, setQ] = useState(wert?.name ?? "");
  const [liste, setListe] = useState<Ort[]>([]);
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(0);
  useEffect(() => { setQ(wert?.name ?? ""); }, [wert]);
  useEffect(() => {
    if (!offen || q.trim().length < 2 || q === wert?.name) { setListe([]); return; }
    const ac = new AbortController();
    const t = setTimeout(() => geocode(q, ac.signal).then(setListe), 220);
    return () => { clearTimeout(t); ac.abort(); };
  }, [q, offen, wert]);
  const waehle = (o: Ort) => { onWahl(o); setQ(o.name); setOffen(false); };
  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-3">{label}</label>
      <div className="flex h-14 items-center gap-3 rounded-2xl border border-line bg-card px-4 transition focus-within:border-gold/70">
        <IconPin size={18} className="shrink-0 text-gold" />
        <input id={id} value={q} placeholder={platzhalter} autoComplete="off" role="combobox" aria-expanded={offen && liste.length > 0} aria-controls={`${id}-l`}
          onChange={(e) => { setQ(e.target.value); setOffen(true); onWahl(null); }}
          onFocus={() => setOffen(true)} onBlur={() => setTimeout(() => setOffen(false), 150)}
          onKeyDown={(e) => {
            if (!liste.length) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => (a + 1) % liste.length); }
            if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => (a - 1 + liste.length) % liste.length); }
            if (e.key === "Enter") { e.preventDefault(); waehle(liste[aktiv]); }
          }}
          className="min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-3" />
      </div>
      {offen && liste.length > 0 && (
        <ul id={`${id}-l`} role="listbox" className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-card p-1.5 shadow-xl">
          {liste.map((o, i) => (
            <li key={o.name + i} role="option" aria-selected={i === aktiv}>
              <button type="button" onMouseDown={(e) => { e.preventDefault(); waehle(o); }} onMouseEnter={() => setAktiv(i)}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm ${i === aktiv ? "bg-bg-2" : ""}`}>{o.name}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───── Routen-Cache im Browser: schont den öffentlichen OSRM-Server ───── */
const CACHE_KEY = "bsa-routen";
type CacheEintrag = { k: string; linie: LngLat[]; dauerMin: number; refs: string[]; t: number };
const cacheSchluessel = (a: Ort, b: Ort) => [a.lat, a.lng, b.lat, b.lng].map((n) => n.toFixed(3)).join(",");
function cacheLesen(k: string): CacheEintrag | null {
  try {
    const liste: CacheEintrag[] = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]");
    const e = liste.find((x) => x.k === k);
    return e && Date.now() - e.t < 30 * 86400000 ? e : null;
  } catch { return null; }
}
function cacheSchreiben(e: CacheEintrag) {
  try {
    const liste: CacheEintrag[] = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]").filter((x: CacheEintrag) => x.k !== e.k);
    // Linie verdichten: höchstens ~1500 Punkte, 5 Nachkommastellen (~1 m)
    const step = Math.max(1, Math.ceil(e.linie.length / 1500));
    const linie = e.linie.filter((_, i) => i % step === 0 || i === e.linie.length - 1).map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)] as LngLat);
    localStorage.setItem(CACHE_KEY, JSON.stringify([{ ...e, linie }, ...liste].slice(0, 10)));
  } catch { /* Speicher voll oder gesperrt – egal */ }
}

/** Passt die Fahrtrichtung der Route an dieser Stelle zur Richtung einer Tafel? (±80° Toleranz) */
function richtungPasst(richtungen: string[], routenGrad: number) {
  const grade = richtungen.map(himmelsrichtungGrad).filter((g): g is number => g !== null);
  if (grade.length === 0) return null; // unbekannt
  return grade.some((g) => winkelDiff(g, routenGrad) <= 80);
}

async function berechneRoute(start: Ort, ziel: Ort, schilder: SchildKurz[]): Promise<Ergebnis> {
  let linie: LngLat[] = [];
  let dauerMin = 0;
  let refs: string[] = [];
  let vereinfacht = false;
  const k = cacheSchluessel(start, ziel);
  const c = cacheLesen(k);
  const ausCache = Boolean(c);
  if (c) {
    ({ linie, dauerMin, refs } = c);
  } else {
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${ziel.lng},${ziel.lat}?overview=full&geometries=geojson&steps=true`;
      const r = await fetch(url);
      if (!r.ok) throw new Error("OSRM " + r.status);
      const j = await r.json();
      const route = j.routes?.[0];
      if (!route) throw new Error("keine Route");
      linie = route.geometry.coordinates;
      dauerMin = route.duration / 60;
      for (const leg of route.legs ?? []) for (const st of leg.steps ?? []) {
        if (st.ref) for (const ref of String(st.ref).split(/[;,]/)) { const t = ref.trim().replace(/\s+/g, ""); if (/^A\d+$/.test(t)) refs.push(t); }
      }
      refs = [...new Set(refs)];
      cacheSchreiben({ k, linie, dauerMin, refs, t: Date.now() });
    } catch {
      // Fallback: Luftlinie, ~100 km/h Reiseschnitt, breiterer Korridor
      vereinfacht = true;
      linie = Array.from({ length: 50 }, (_, i) => [start.lng + ((ziel.lng - start.lng) * i) / 49, start.lat + ((ziel.lat - start.lat) * i) / 49] as LngLat);
      const { gesamtKm } = projiziereAufLinie({ lat: ziel.lat, lng: ziel.lng }, linie);
      dauerMin = (gesamtKm * 1.25) / 100 * 60;
    }
  }
  const treffer: Treffer[] = [];
  const gegenrichtung: Treffer[] = [];
  let gesamtKm = 0;
  for (const s of schilder) {
    const p = projiziereAufLinie({ lng: s.schild[0], lat: s.schild[1] }, linie);
    gesamtKm = p.gesamtKm;
    const grenze = vereinfacht ? 15 : refs.includes(s.autobahn) ? KORRIDOR_GLEICHE_AUTOBAHN_KM : KORRIDOR_KM;
    if (p.abstandKm > grenze) continue;
    const passt = vereinfacht ? null : richtungPasst(s.richtungen, routenKurs(linie, p.segment));
    const t: Treffer = { ...s, entlangKm: p.entlangKm, abstandKm: p.abstandKm, minuten: (p.entlangKm / p.gesamtKm) * dauerMin, richtungBekannt: passt !== null };
    if (passt === false) gegenrichtung.push(t); else treffer.push(t);
  }
  gegenrichtung.sort((a, b) => a.entlangKm - b.entlangKm);
  treffer.sort((a, b) => a.entlangKm - b.entlangKm);
  // Doppelte Tafeln am selben Ziel (z. B. zwei Richtungen) zusammenfassen
  const eindeutig = treffer.filter((t, i) => treffer.findIndex((x) => x.titel === t.titel) === i);
  return { gesamtKm: Math.round(gesamtKm), minuten: dauerMin, linie, treffer: eindeutig, gegenrichtung, refs, vereinfacht, ausCache };
}

/** Mini-Routengrafik: Linie mit Schild-Punkten, als eigenes SVG (keine Kartenkacheln nötig) */
function RoutenSkizze({ linie, treffer, start, ziel }: { linie: LngLat[]; treffer: Treffer[]; start: string; ziel: string }) {
  const { pfad, punkte, enden } = useMemo(() => {
    const xs = linie.map((p) => p[0]), ys = linie.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const kx = Math.cos(((minY + maxY) / 2) * Math.PI / 180);
    const w = (maxX - minX) * kx || 1, h = maxY - minY || 1;
    const s = Math.min(260 / w, 360 / h);
    const proj = (lng: number, lat: number) => [20 + ((lng - minX) * kx) * s + (260 - w * s) / 2, 20 + (maxY - lat) * s + (360 - h * s) / 2];
    const step = Math.max(1, Math.floor(linie.length / 400));
    const d = linie.filter((_, i) => i % step === 0 || i === linie.length - 1).map(([x, y], i) => `${i ? "L" : "M"}${proj(x, y).map((n) => n.toFixed(1)).join(" ")}`).join("");
    const enden = [linie[0], linie[linie.length - 1]].map(([x, y]) => proj(x, y));
    return { pfad: d, enden, punkte: treffer.map((t) => ({ t, p: proj(t.schild[0], t.schild[1]) })) };
  }, [linie, treffer]);
  return (
    <svg viewBox="0 0 300 400" className="h-full w-full" role="img" aria-label={`Routenskizze von ${start} nach ${ziel}`}>
      <path d={pfad} fill="none" stroke="var(--line)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <m.path d={pfad} fill="none" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }} />
      {punkte.map(({ t, p }, i) => (
        <m.circle key={t.id} cx={p[0]} cy={p[1]} r="5.5" fill="var(--gold)" stroke="var(--card)" strokeWidth="2"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.05, type: "spring", stiffness: 300, damping: 18 }} />
      ))}
      {enden.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="var(--fg)" stroke="var(--card)" strokeWidth="3" />)}
    </svg>
  );
}

export function Roadtrip({ schilder }: { schilder: SchildKurz[] }) {
  const [start, setStart] = useState<Ort | null>(null);
  const [ziel, setZiel] = useState<Ort | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [erg, setErg] = useState<Ergebnis | null>(null);
  const ergebnisRef = useRef<HTMLDivElement>(null);

  async function los(s = start, z = ziel) {
    if (!s || !z) { setFehler("Bitte Start und Ziel aus den Vorschlägen wählen."); return; }
    setFehler(null); setLaedt(true);
    try {
      const e = await berechneRoute(s, z, schilder);
      setErg(e);
      requestAnimationFrame(() => ergebnisRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setFehler("Die Route konnte nicht berechnet werden. Bitte später erneut versuchen.");
    } finally { setLaedt(false); }
  }

  function beispiel([a, b]: [string, string]) {
    const s = STAEDTE.find((x) => x.name === a)!, z = STAEDTE.find((x) => x.name === b)!;
    setStart(s); setZiel(z); los(s, z);
  }

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); los(); }} className="grid gap-3 rounded-[28px] border border-line bg-bg-2/70 p-3 sm:p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <OrtFeld label="Start" wert={start} onWahl={setStart} platzhalter="z. B. Hamburg" />
        <OrtFeld label="Ziel" wert={ziel} onWahl={setZiel} platzhalter="z. B. München" />
        <button type="submit" disabled={laedt}
          className="group flex h-14 items-center justify-center gap-2 rounded-2xl bg-fg px-7 font-semibold text-bg transition hover:opacity-90 disabled:opacity-60">
          {laedt ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-bg/30 border-t-bg" /> : <IconRoute size={20} />}
          {laedt ? "Berechne …" : "Schilder finden"}
        </button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-fg-3">Beliebt:</span>
        {BEISPIELE.map((b) => (
          <button key={b.join()} type="button" onClick={() => beispiel(b)}
            className="rounded-full border border-line px-3.5 py-1.5 text-fg-2 transition hover:border-gold/60 hover:text-fg">
            {b[0]} <span className="text-fg-3">→</span> {b[1]}
          </button>
        ))}
      </div>
      {fehler && <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">{fehler}</p>}

      <div ref={ergebnisRef} aria-live="polite" className="scroll-mt-24">
        <AnimatePresence mode="wait">
          {erg && start && ziel && (
            <m.div key={start.name + ziel.name} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="mt-10 grid gap-8 lg:grid-cols-[320px_1fr]">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <div className="karte p-5">
                  <p className="kicker">Deine Strecke</p>
                  <p className="serif mt-2 text-2xl font-semibold leading-tight">{start.name.split(",")[0]} <span className="text-fg-3">→</span> {ziel.name.split(",")[0]}</p>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[[`${erg.gesamtKm}`, "km"], [`${Math.floor(erg.minuten / 60)}:${String(Math.round(erg.minuten % 60)).padStart(2, "0")}`, "Std. Fahrzeit"], [`${erg.treffer.length}`, "Schilder"]].map(([w, l]) => (
                      <div key={l} className="rounded-xl bg-bg-2 px-2 py-3"><dt className="sr-only">{l}</dt><dd className="serif text-xl font-semibold">{w}</dd><dd className="text-[11px] text-fg-3">{l}</dd></div>
                    ))}
                  </dl>
                  <div className="mt-4 aspect-[16/10] w-full rounded-xl bg-bg-2/60 p-2 lg:aspect-[3/4]">
                    <RoutenSkizze linie={erg.linie} treffer={erg.treffer} start={start.name} ziel={ziel.name} />
                  </div>
                  {erg.refs.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">{erg.refs.slice(0, 12).map((r) => <AutobahnBadge key={r} name={r} size="sm" />)}</div>
                  )}
                  <p className="mt-4 text-[11px] leading-relaxed text-fg-3">
                    {erg.ausCache && "Route aus deinem Browser-Zwischenspeicher. "}
                    {erg.vereinfacht
                      ? "Vereinfachte Berechnung (Luftlinie), weil der Routendienst nicht erreichbar war. Zeiten sind grobe Schätzungen."
                      : `Route: OSRM-Demo-Server, Daten © OpenStreetMap. Schilder im Korridor von ${KORRIDOR_KM} km bzw. bis ${KORRIDOR_GLEICHE_AUTOBAHN_KM} km an genutzten Autobahnen, weil Schildpositionen ungefähr sind. Tafeln, die laut Quelle nur auf der Gegenfahrbahn stehen, werden ausgeblendet.`}
                  </p>
                </div>
              </div>

              <ol className="relative">
                <span aria-hidden className="absolute bottom-6 left-[27px] top-6 w-[6px] rounded-full bg-fg/90 dark:bg-fg/25" />
                <span aria-hidden className="absolute bottom-6 left-[29.5px] top-6 w-px bg-[repeating-linear-gradient(to_bottom,var(--gold)_0_10px,transparent_10px_20px)]" />
                <li className="relative flex items-center gap-4 pb-8">
                  <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-fg text-bg"><IconAuto size={24} /></span>
                  <div><p className="kicker">Los geht’s</p><p className="serif text-xl font-semibold">{start.name.split(",")[0]}</p></div>
                </li>
                {erg.treffer.length === 0 && (
                  <li className="relative ml-[72px] pb-8 text-fg-2">Auf dieser Strecke haben wir noch keine Schilder erfasst. <Link href="/schild-melden/" className="text-gold-fg">Kennst du eins?</Link></li>
                )}
                {erg.treffer.map((t, i) => (
                  <m.li key={t.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="relative flex gap-4 pb-6">
                    <span className="relative z-10 mt-3 grid h-14 w-14 shrink-0 place-items-center rounded-full border-4 border-bg bg-erde text-creme dark:bg-[#5a371d]">
                      <KategorieIcon kategorie={t.kategorie} size={22} />
                    </span>
                    <Link href={t.pfad} className="karte heb group block flex-1 p-4 no-underline sm:p-5">
                      <p className="text-[13px] font-medium text-gold-fg">nach ca. {minutenText(t.minuten)} · km {Math.round(t.entlangKm)} der Strecke</p>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <h3 className="serif text-xl font-semibold leading-snug text-fg">{t.titel}</h3>
                        <AutobahnBadge name={t.autobahn} size="sm" className="mt-1" />
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-fg-2">{t.anriss}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-3">
                        <span>{t.ort}</span><span>~{t.abstecherKm} km Abstecher</span>
                        {!t.richtungBekannt && !erg.vereinfacht && <span title="Für diese Tafel ist keine Fahrtrichtung erfasst – sie steht evtl. nur auf der Gegenseite">Richtung unbekannt</span>}
                        {t.status === "ungeprüft" && <UngeprueftBadge />}
                        <span className="ml-auto inline-flex items-center gap-1 font-medium text-fg transition group-hover:translate-x-1">Ansehen <IconPfeil size={14} /></span>
                      </div>
                    </Link>
                  </m.li>
                ))}
                <li className="relative flex items-center gap-4">
                  <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold text-erde"><IconPin size={24} /></span>
                  <div><p className="kicker">Ankunft nach ca. {minutenText(erg.minuten)}</p><p className="serif text-xl font-semibold">{ziel.name.split(",")[0]}</p></div>
                </li>
              </ol>
              {erg.gegenrichtung.length > 0 && (
                <details className="rounded-2xl border border-dashed border-line px-5 py-4 text-sm text-fg-2 lg:col-start-2">
                  <summary className="cursor-pointer font-medium text-fg">{erg.gegenrichtung.length} {erg.gegenrichtung.length === 1 ? "Tafel steht" : "Tafeln stehen"} nur auf der Gegenfahrbahn</summary>
                  <ul className="mt-3 space-y-1.5">
                    {erg.gegenrichtung.map((t) => (
                      <li key={t.id}><Link href={t.pfad} className="text-fg-2 underline decoration-line hover:text-fg">{t.titel}</Link> <span className="text-fg-3">· {t.autobahn}, {t.richtungen.map((r) => "Richtung " + r).join(" / ")}</span></li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-fg-3">Auf der Rückfahrt siehst du sie – die Ziele erreichst du natürlich trotzdem.</p>
                </details>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
