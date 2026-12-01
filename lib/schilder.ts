import raw from "@/data/schilder.json";
import { SITE } from "@/lib/site";

export type Schild = {
  id: string;
  slug: string;
  /** true = Demo-/Platzhalterdaten, keine realen Fakten */
  placeholder: boolean;
  title: string;
  schildText: string;
  autobahn: string;
  richtung: string;
  abschnitt: string;
  bundesland: string;
  ort: string;
  kategorie: string;
  beschreibung: string;
  koordinaten: { lat: number; lng: number; genau: boolean };
  abstecher: {
    /** 1–5 oder null, wenn noch nicht bewertet */
    bewertung: number | null;
    umwegMinuten: number | null;
    fazit: string;
  };
  /** Pfad unter /public, z. B. "/fotos/a1-xyz.jpg" – nur eigene Fotos oder mit geklärten Rechten */
  foto: { src: string; alt: string; urheber: string; lizenz: string } | null;
  quellen: { titel: string; url: string }[];
  zuletztGeprueft: string | null;
};

export const BUNDESLAENDER = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg",
  "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen",
  "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt",
  "Schleswig-Holstein", "Thüringen",
] as const;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const schilder: Schild[] = (raw as Schild[]).slice().sort((a, b) =>
  autobahnNummer(a.autobahn) - autobahnNummer(b.autobahn) || a.title.localeCompare(b.title, "de"),
);

export function autobahnNummer(a: string) {
  return parseInt(a.replace(/\D/g, ""), 10) || 0;
}

export function getAlleSchilder() {
  return schilder;
}

export function getSchild(slug: string) {
  return schilder.find((s) => s.slug === slug);
}

export function getAutobahnen() {
  const map = new Map<string, number>();
  for (const s of schilder) map.set(s.autobahn, (map.get(s.autobahn) ?? 0) + 1);
  return [...map.entries()]
    .sort((a, b) => autobahnNummer(a[0]) - autobahnNummer(b[0]))
    .map(([name, anzahl]) => ({ name, slug: slugify(name), anzahl }));
}

export function getSchilderAutobahn(slug: string) {
  return schilder.filter((s) => slugify(s.autobahn) === slug);
}

export function getBundeslaender() {
  return BUNDESLAENDER.map((name) => ({
    name,
    slug: slugify(name),
    anzahl: schilder.filter((s) => s.bundesland === name).length,
  }));
}

export function getSchilderBundesland(slug: string) {
  return schilder.filter((s) => slugify(s.bundesland) === slug);
}

export function getNachbarn(s: Schild, n = 4) {
  return schilder
    .filter((x) => x.slug !== s.slug)
    .map((x) => ({ x, d: distanzKm(s.koordinaten, x.koordinaten) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(({ x, d }) => ({ ...x, distanzKm: Math.round(d) }));
}

export function distanzKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Schlanker Datensatz für Suche und Karte (Client) */
export type SchildKurz = Pick<Schild, "slug" | "title" | "autobahn" | "richtung" | "bundesland" | "ort" | "kategorie" | "placeholder"> & {
  lat: number;
  lng: number;
};

export function getKurzListe(): SchildKurz[] {
  return schilder.map((s) => ({
    slug: s.slug, title: s.title, autobahn: s.autobahn, richtung: s.richtung,
    bundesland: s.bundesland, ort: s.ort, kategorie: s.kategorie, placeholder: s.placeholder,
    lat: s.koordinaten.lat, lng: s.koordinaten.lng,
  }));
}

export function istIndexierbar(s: Schild) {
  return SITE.indexPlaceholders || !s.placeholder;
}
