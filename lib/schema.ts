import { z } from "zod";

export const BUNDESLAENDER = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg",
  "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen",
  "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt",
  "Schleswig-Holstein", "Thüringen",
] as const;

export const KATEGORIEN = ["burg", "kirche", "natur", "stadt", "industrie", "museum"] as const;

const Koordinate = z.object({
  lat: z.number().min(47.2).max(55.1),
  lng: z.number().min(5.8).max(15.1),
});

export const SchildSchema = z.object({
  id: z.string().regex(/^bsa-\d{3,}$/),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "nur a–z, 0–9 und Bindestriche"),
  titel: z.string().min(2),
  schildtext: z.string().min(2),
  autobahn: z.string().regex(/^A\d{1,3}$/, 'Format "A7"'),
  richtung: z.string().nullable(),
  tafeln: z.array(z.object({ richtung: z.string().nullable(), km: z.number().nonnegative() })),
  anschlussstellen: z.string().nullable(),
  bundesland: z.enum(BUNDESLAENDER),
  kategorie: z.enum(KATEGORIEN),
  ort: z.string().min(2),
  koordinaten_schild: Koordinate.extend({ genauigkeit: z.enum(["genau", "ungefähr"]) }),
  koordinaten_ziel: Koordinate,
  beschreibung: z.string().refine((s) => {
    const w = s.trim().split(/\s+/).length;
    return w >= 150 && w <= 300;
  }, "Beschreibung muss 150–300 Wörter haben"),
  abstecher_km: z.number().positive(),
  abstecher_min: z.number().positive(),
  /** 1–5, berechnet aus Entfernung und Welterbe-Status – keine Besuchsbewertung */
  abstecher_index: z.number().int().min(1).max(5),
  besuchsdauer: z.string().nullable(),
  eintritt: z.boolean().nullable(),
  unesco: z.boolean(),
  bild: z.object({
    src: z.string().url().refine((u) => u.startsWith("https://upload.wikimedia.org/"), "nur Wikimedia Commons"),
    seite: z.string().url().refine((u) => u.startsWith("https://commons.wikimedia.org/"), "Commons-Dateiseite angeben"),
    urheber: z.string().min(1),
    lizenz: z.string().min(1),
    lizenz_url: z.string().url().optional(),
    alt: z.string().min(5),
  }).nullable(),
  quellen: z.array(z.object({ titel: z.string().min(3), url: z.string().url() })).min(1, "mindestens eine Quelle"),
  status: z.enum(["verifiziert", "ungeprüft"]),
  hinweis: z.string().nullable(),
});

export const SchilderSchema = z.array(SchildSchema).superRefine((list, ctx) => {
  const seen = new Map<string, number>();
  list.forEach((s, i) => {
    for (const key of [`id:${s.id}`, `slug:${s.autobahn}/${s.slug}`]) {
      if (seen.has(key)) ctx.addIssue({ code: "custom", path: [i], message: `doppelt: ${key} (auch #${seen.get(key)})` });
      seen.set(key, i);
    }
  });
});

export type Schild = z.infer<typeof SchildSchema>;
export type Kategorie = (typeof KATEGORIEN)[number];
export type Bundesland = (typeof BUNDESLAENDER)[number];
