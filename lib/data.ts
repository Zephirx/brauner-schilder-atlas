import raw from "@/data/schilder.json";
import { BUNDESLAENDER, SchilderSchema, type Bundesland, type Kategorie, type Schild } from "./schema";
import { distanzKm } from "./geo";
import { KATEGORIE_INFO } from "./kategorien";

// Validierung auch beim Build: fehlerhafte Daten brechen den Build ab.
const SCHILDER: Schild[] = SchilderSchema.parse(raw).sort(
  (a, b) => abNr(a.autobahn) - abNr(b.autobahn) || ersterKm(a) - ersterKm(b) || a.titel.localeCompare(b.titel, "de"),
);

export function abNr(a: string) {
  return parseInt(a.replace(/\D/g, ""), 10) || 0;
}
function ersterKm(s: Schild) {
  return s.tafeln[0]?.km ?? 9999;
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const schildPfad = (s: Pick<Schild, "autobahn" | "slug">) => `/${s.autobahn.toLowerCase()}/${s.slug}/`;
export const autobahnPfad = (a: string) => `/${a.toLowerCase()}/`;
export const landPfad = (b: string) => `/bundesland/${slugify(b)}/`;

export const alleSchilder = () => SCHILDER;
export const findeSchild = (ab: string, slug: string) =>
  SCHILDER.find((s) => s.autobahn.toLowerCase() === ab.toLowerCase() && s.slug === slug);

export function autobahnen() {
  const m = new Map<string, Schild[]>();
  for (const s of SCHILDER) m.set(s.autobahn, [...(m.get(s.autobahn) ?? []), s]);
  return [...m.entries()]
    .sort((a, b) => abNr(a[0]) - abNr(b[0]))
    .map(([name, liste]) => ({ name, slug: name.toLowerCase(), anzahl: liste.length, laender: [...new Set(liste.map((s) => s.bundesland))] }));
}

export const schilderAnAutobahn = (ab: string) => SCHILDER.filter((s) => s.autobahn.toLowerCase() === ab.toLowerCase());

export function bundeslaender() {
  return BUNDESLAENDER.map((name) => ({ name, slug: slugify(name), anzahl: SCHILDER.filter((s) => s.bundesland === name).length }));
}
export const schilderInLand = (slug: string) => SCHILDER.filter((s) => slugify(s.bundesland) === slug);
export const landAusSlug = (slug: string) => BUNDESLAENDER.find((b) => slugify(b) === slug) as Bundesland | undefined;

export const schilderInKategorie = (k: Kategorie) => SCHILDER.filter((s) => s.kategorie === k);

/** Nachbarn auf derselben Autobahn, sortiert nach Kilometer – „davor“ und „danach“ */
export function streckenNachbarn(s: Schild) {
  const liste = schilderAnAutobahn(s.autobahn).filter((x) => x.tafeln.length > 0);
  const km = s.tafeln[0]?.km;
  if (km === undefined) return { davor: [], danach: [], weitere: schilderAnAutobahn(s.autobahn).filter((x) => x.id !== s.id).slice(0, 4) };
  const andere = liste.filter((x) => x.id !== s.id);
  const davor = andere.filter((x) => x.tafeln[0].km < km).sort((a, b) => b.tafeln[0].km - a.tafeln[0].km).slice(0, 3);
  const danach = andere.filter((x) => x.tafeln[0].km > km).sort((a, b) => a.tafeln[0].km - b.tafeln[0].km).slice(0, 3);
  return { davor, danach, weitere: [] as Schild[] };
}

export function inDerNaehe(s: Schild, n = 4) {
  return SCHILDER.filter((x) => x.id !== s.id)
    .map((x) => ({ s: x, km: Math.round(distanzKm(s.koordinaten_ziel, x.koordinaten_ziel)) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

/** Deterministisches „Schild des Tages“ – gleicher Tag, gleiches Schild */
export function schildDesTagesIndex(datum: Date, anzahl: number) {
  const tag = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86400000);
  return (tag * 7919) % anzahl;
}

/** Schlanker Datensatz für Client-Komponenten (Suche, Karte, Roadtrip, Quiz) */
export type SchildKurz = {
  id: string; pfad: string; titel: string; schildtext: string; autobahn: string; richtung: string | null;
  /** Fahrtrichtungen der einzelnen Tafeln, z. B. ["Süden", "Norden"] – leer, wenn unbekannt */
  richtungen: string[];
  km: number | null; bundesland: string; ort: string; kategorie: Kategorie; status: Schild["status"]; unesco: boolean;
  schild: [number, number]; ziel: [number, number]; abstecherKm: number; abstecherMin: number; anriss: string;
};

export function kurzListe(liste: Schild[] = SCHILDER): SchildKurz[] {
  return liste.map((s) => ({
    id: s.id, pfad: schildPfad(s), titel: s.titel, schildtext: s.schildtext, autobahn: s.autobahn, richtung: s.richtung,
    richtungen: s.tafeln.map((t) => t.richtung?.replace(/^Richtung\s+/, "")).filter((r): r is string => Boolean(r)),
    km: s.tafeln[0]?.km ?? null, bundesland: s.bundesland, ort: s.ort, kategorie: s.kategorie, status: s.status, unesco: s.unesco,
    schild: [s.koordinaten_schild.lng, s.koordinaten_schild.lat], ziel: [s.koordinaten_ziel.lng, s.koordinaten_ziel.lat],
    abstecherKm: s.abstecher_km, abstecherMin: s.abstecher_min, anriss: anriss(s.beschreibung, 150),
  }));
}

export function anriss(text: string, max = 160) {
  const t = text.split("\n\n")[0].replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + " …";
}

export const kategorieLabel = (k: Kategorie) => KATEGORIE_INFO[k].label;
