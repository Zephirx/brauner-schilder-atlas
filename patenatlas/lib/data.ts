import raw from "@/data/orgelpfeifen.json";
import { EintraegeSchema, LAND_NAME, type Eintrag, type Status } from "./schema";

// Validierung auch beim Build: fehlerhafte Daten brechen den Build ab.
const STATUS_REIHENFOLGE: Record<Status, number> = { aktiv_offiziell: 0, unklar: 1, vermutlich_beendet: 2, beendet: 3 };

const EINTRAEGE: Eintrag[] = EintraegeSchema.parse(raw).sort(
  (a, b) => STATUS_REIHENFOLGE[a.status] - STATUS_REIHENFOLGE[b.status] || a.ort.localeCompare(b.ort, "de"),
);

export const alleEintraege = () => EINTRAEGE;
export const findeEintrag = (slug: string) => EINTRAEGE.find((e) => e.slug === slug);
export const eintragPfad = (e: Pick<Eintrag, "slug">) => `/orgelpfeifen/${e.slug}/`;

export const STATUS_INFO: Record<Status, { label: string; kurz: string; text: string }> = {
  aktiv_offiziell: {
    label: "Aktiv",
    kurz: "aktiv",
    text: "Die offizielle Seite bietet die Patenschaft derzeit an.",
  },
  unklar: {
    label: "Stand unklar",
    kurz: "unklar",
    text: "Das Angebot ist belegt, ob es noch läuft, wissen wir nicht. Am besten direkt bei der Gemeinde nachfragen.",
  },
  vermutlich_beendet: {
    label: "Vermutlich beendet",
    kurz: "vermutlich beendet",
    text: "Die Orgel ist fertig, das Spendenziel erreicht oder die Quelle sehr alt. Eine Nachfrage kann sich trotzdem lohnen.",
  },
  beendet: {
    label: "Beendet",
    kurz: "beendet",
    text: "Die Aktion ist bestätigt abgeschlossen. Der Eintrag bleibt als Beispiel im Verzeichnis.",
  },
};

export const landName = (e: Pick<Eintrag, "land">) => LAND_NAME[e.land];

const eur = (n: number, w: string) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: w, maximumFractionDigits: 0 }).format(n);

export function preisText(e: Eintrag) {
  if (e.preis_min !== null && e.preis_max !== null)
    return e.preis_min === e.preis_max ? eur(e.preis_min, e.waehrung) : `${eur(e.preis_min, e.waehrung)} – ${eur(e.preis_max, e.waehrung)}`;
  if (e.preis_min !== null) return `ab ${eur(e.preis_min, e.waehrung)}`;
  if (e.preis_max !== null) return `bis ${eur(e.preis_max, e.waehrung)}`;
  return null;
}
export const betrag = eur;

export const datumDE = (d: string | null) => {
  if (!d) return null;
  const [j, m, t] = d.split("-");
  if (t) return `${t}.${m}.${j}`;
  if (m) return new Date(Number(j), Number(m) - 1, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" });
  return j;
};

/** Schlanker Datensatz für die Client-Suche */
export type EintragKurz = {
  slug: string; pfad: string; kirche: string; ort: string; plz: string | null; bundesland: string | null; land: string;
  orgel: string | null; status: Status; preis: string | null; preisMin: number | null;
  urkunde: boolean | null; geschenk: boolean | null; projektArt: string | null;
};

export function kurzListe(liste: Eintrag[] = EINTRAEGE): EintragKurz[] {
  return liste.map((e) => ({
    slug: e.slug, pfad: eintragPfad(e), kirche: e.kirche, ort: e.ort, plz: e.plz, bundesland: e.bundesland, land: e.land,
    orgel: [e.orgel.name, e.orgel.erbauer && `(${e.orgel.erbauer})`].filter(Boolean).join(" ") || null,
    status: e.status, preis: preisText(e), preisMin: e.preis_min,
    urkunde: e.urkunde, geschenk: e.als_geschenk, projektArt: e.projekt_art,
  }));
}
