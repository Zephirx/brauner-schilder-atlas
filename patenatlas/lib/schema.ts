import { z } from "zod";

/**
 * Datenmodell für Orgelpfeifen-Patenschaften.
 * Grundregel: Nichts erfinden. Was keine Quelle belegt, ist null und steht ggf. unter „nachfragen“.
 */

export const LAENDER = ["DE", "AT", "CH"] as const;
export const LAND_NAME: Record<(typeof LAENDER)[number], string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };

export const BUNDESLAENDER_DE = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen", "Mecklenburg-Vorpommern",
  "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt",
  "Schleswig-Holstein", "Thüringen",
] as const;
export const BUNDESLAENDER_AT = [
  "Burgenland", "Kärnten", "Niederösterreich", "Oberösterreich", "Salzburg", "Steiermark", "Tirol", "Vorarlberg", "Wien",
] as const;
export const KANTONE_CH = [
  "Aargau", "Appenzell Ausserrhoden", "Appenzell Innerrhoden", "Basel-Landschaft", "Basel-Stadt", "Bern", "Freiburg",
  "Genf", "Glarus", "Graubünden", "Jura", "Luzern", "Neuenburg", "Nidwalden", "Obwalden", "Schaffhausen", "Schwyz",
  "Solothurn", "St. Gallen", "Tessin", "Thurgau", "Uri", "Waadt", "Wallis", "Zug", "Zürich",
] as const;
export const REGIONEN = [...BUNDESLAENDER_DE, ...BUNDESLAENDER_AT, ...KANTONE_CH] as const;

export const STATUS = ["aktiv_offiziell", "unklar", "vermutlich_beendet", "beendet"] as const;
export const PROJEKT_ARTEN = ["Neubau", "Restaurierung", "Sanierung"] as const;
export const NAMENSNENNUNG = ["Tafel", "Patenbuch", "Website", "Gravur", "Orgeltüren", "keine", "unbekannt"] as const;
export const QUELLEN_TYPEN = ["offiziell", "presse", "drittseite"] as const;

/** ISO-Datum, darf auch nur Jahr oder Jahr-Monat sein: 2026, 2026-08, 2026-08-15 */
const TeilDatum = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, "Format JJJJ, JJJJ-MM oder JJJJ-MM-TT");
const VollDatum = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format JJJJ-MM-TT");

export const QuelleSchema = z.object({
  url: z.url(),
  typ: z.enum(QUELLEN_TYPEN),
  /** Datum der Quelle (Veröffentlichung/Stand), null wenn unbekannt */
  datum: TeilDatum.nullable(),
  /** kurze Beschreibung, z. B. „Patenschaftsflyer (PDF)“ */
  titel: z.string().nullable().default(null),
});

export const EintragSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    kirche: z.string().min(2),
    gemeinde_traeger: z.string().nullable(),
    ort: z.string().min(2),
    plz: z.string().regex(/^\d{4,5}$/).nullable().default(null),
    bundesland: z.enum(REGIONEN).nullable(),
    land: z.enum(LAENDER),
    orgel: z.object({ name: z.string().nullable(), erbauer: z.string().nullable() }),
    projekt_art: z.enum(PROJEKT_ARTEN).nullable(),
    pfeifen_gesamt: z.number().int().positive().nullable(),
    preis_min: z.number().nonnegative().nullable(),
    preis_max: z.number().nonnegative().nullable(),
    /** Einzelbeträge, wenn die Quelle feste Stufen nennt */
    preisstufen: z.array(z.number().positive()).default([]),
    /** Freitext für Staffeln, die sich nicht als Zahlen fassen lassen (z. B. nach Pfeifenart) */
    preis_hinweis: z.string().nullable().default(null),
    waehrung: z.enum(["EUR", "CHF"]),
    namensnennung: z.array(z.enum(NAMENSNENNUNG)).min(1),
    urkunde: z.boolean().nullable(),
    spendenbescheinigung: z.boolean().nullable(),
    als_geschenk: z.boolean().nullable(),
    melodien_moeglich: z.boolean().nullable(),
    online_pfeifenuebersicht: z.boolean().nullable(),
    kontakt_url: z.url().nullable(),
    /** nur, wenn öffentlich auf der offiziellen Seite genannt */
    kontakt_email: z.email().nullable(),
    status: z.enum(STATUS),
    /** Projektende, Einweihung oder Segnung (JJJJ, JJJJ-MM oder JJJJ-MM-TT) */
    projektende_oder_einweihung: TeilDatum.nullable(),
    quellen: z.array(QuelleSchema).min(1, "mindestens eine Quelle"),
    geprueft_am: VollDatum,
    /** offene Fragen für die Mail an die Gemeinde */
    nachfragen: z.array(z.string()).default([]),
    hinweis: z.string().nullable(),
    /** für die spätere Karte; nur aus verlässlicher Quelle */
    koordinaten: z.object({ lat: z.number(), lng: z.number() }).nullable().default(null),
  })
  .superRefine((e, ctx) => {
    if (e.preis_min !== null && e.preis_max !== null && e.preis_min > e.preis_max)
      ctx.addIssue({ code: "custom", path: ["preis_max"], message: "preis_max < preis_min" });
    const set = new Set(e.namensnennung);
    if (set.size > 1 && (set.has("keine") || set.has("unbekannt")))
      ctx.addIssue({ code: "custom", path: ["namensnennung"], message: "„keine“/„unbekannt“ nicht mit anderen Werten kombinieren" });
    if (e.land === "DE" && e.bundesland && !(BUNDESLAENDER_DE as readonly string[]).includes(e.bundesland))
      ctx.addIssue({ code: "custom", path: ["bundesland"], message: "kein deutsches Bundesland" });
    if (e.land === "AT" && e.bundesland && !(BUNDESLAENDER_AT as readonly string[]).includes(e.bundesland))
      ctx.addIssue({ code: "custom", path: ["bundesland"], message: "kein österreichisches Bundesland" });
    if (e.land === "CH" && e.bundesland && !(KANTONE_CH as readonly string[]).includes(e.bundesland))
      ctx.addIssue({ code: "custom", path: ["bundesland"], message: "kein Schweizer Kanton" });
    if (e.status === "aktiv_offiziell" && !e.quellen.some((q) => q.typ === "offiziell"))
      ctx.addIssue({ code: "custom", path: ["status"], message: "„aktiv_offiziell“ braucht eine offizielle Quelle" });
  });

export const EintraegeSchema = z.array(EintragSchema).superRefine((liste, ctx) => {
  const ids = new Set<string>(), slugs = new Set<string>();
  liste.forEach((e, i) => {
    if (ids.has(e.id)) ctx.addIssue({ code: "custom", path: [i, "id"], message: `doppelte id ${e.id}` });
    if (slugs.has(e.slug)) ctx.addIssue({ code: "custom", path: [i, "slug"], message: `doppelter slug ${e.slug}` });
    ids.add(e.id); slugs.add(e.slug);
  });
});

export type Eintrag = z.infer<typeof EintragSchema>;
export type Status = (typeof STATUS)[number];
export type Region = (typeof REGIONEN)[number];
