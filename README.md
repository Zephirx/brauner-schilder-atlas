# Brauner-Schilder-Atlas (Arbeitstitel)

Verzeichnis der touristischen Unterrichtungstafeln („braune Schilder“) an deutschen Autobahnen.
Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Leaflet/OpenStreetMap · vollständig statisch (`output: "export"`).

> ⚠️ Alle 20 mitgelieferten Einträge sind **Platzhalter** (`"placeholder": true`) und beschreiben keine realen Orte.
> Platzhalter-Seiten tragen `noindex` und fehlen in der `sitemap.xml`.

## Lokal starten

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # prüft Daten + erzeugt statische Seite in ./out
npm start            # ./out lokal ausliefern
```

## Struktur

| Pfad | Inhalt |
|---|---|
| `data/schilder.json` | **alle Schilder** (einzige Datenquelle) |
| `public/fotos/` | eigene Fotos (anlegen bei Bedarf) |
| `lib/schilder.ts` | Datentyp + Abfragen |
| `lib/site.ts` | Name, URL, Indexierung von Platzhaltern |
| `app/schild/[slug]` | Detailseite pro Schild (SEO, schema.org `TouristAttraction`) |
| `app/autobahn/[autobahn]`, `app/bundesland/[land]` | Übersichtsseiten |
| `app/karte` | Gesamtkarte (`/karte/?schild=<slug>` fokussiert ein Schild) |
| `app/schild-melden` | Meldeformular mit Foto-Upload |
| `components/Werbung.tsx` | `AdSlot` + `AffiliateBox` (Platzhalter) |
| `scripts/validate-data.mjs` | Datenprüfung, läuft automatisch vor jedem Build |

## Neues Schild hinzufügen

1. In `data/schilder.json` einen Eintrag ergänzen:

```json
{
  "id": "bsa-21",
  "slug": "a7-name-der-sehenswuerdigkeit",
  "placeholder": false,
  "title": "Name der Sehenswürdigkeit",
  "schildText": "Text genau wie auf dem Schild",
  "autobahn": "A7",
  "richtung": "Fahrtrichtung Kassel",
  "abschnitt": "zwischen AS … und AS …",
  "bundesland": "Niedersachsen",
  "ort": "Ort",
  "kategorie": "Natur",
  "beschreibung": "Eigene, geprüfte Beschreibung in eigenen Worten.",
  "koordinaten": { "lat": 52.0, "lng": 9.9, "genau": true },
  "abstecher": { "bewertung": 4, "umwegMinuten": 15, "fazit": "Eigenes Fazit." },
  "foto": { "src": "/fotos/a7-name.jpg", "alt": "Braunes Schild an der A7 …", "urheber": "Dein Name", "lizenz": "eigenes Foto" },
  "quellen": [{ "titel": "Offizielle Website", "url": "https://…" }],
  "zuletztGeprueft": "2026-12-01"
}
```

2. Foto (falls vorhanden) nach `public/fotos/` legen, ca. 1600 px breit, JPG/WebP. **Nur eigene Fotos oder mit geklärten Rechten**; sonst `"foto": null`.
3. `npm run validate-data` (prüft Pflichtfelder, doppelte Slugs, Bundesland, Koordinaten, Fotodatei).
4. Committen und pushen. Vercel baut automatisch neu.

Autobahn- und Bundeslandseiten, Karte, Suche und Sitemap entstehen automatisch aus den Daten.
Platzhalter entfernst du, indem du die `bsa-01` … `bsa-20`-Einträge löschst.

## Formular „Schild melden“

Die Seite ist statisch, deshalb gehen Meldungen an einen externen Formular-Dienst, der `multipart/form-data` mit Dateien annimmt
(z. B. Formspree, Getform, Basin oder ein eigener Endpunkt). URL als `NEXT_PUBLIC_FORM_ENDPOINT` setzen.
Ohne Endpunkt läuft das Formular im **Demo-Modus** und sendet nichts.

## Deployment auf Vercel

1. Projekt in ein GitHub-Repository pushen.
2. Auf vercel.com → **Add New → Project** → Repository importieren. Framework „Next.js“ wird erkannt; Einstellungen unverändert lassen.
3. Unter **Environment Variables** setzen:
   - `NEXT_PUBLIC_SITE_URL` = `https://deine-domain.de` (wichtig für Sitemap, Canonical, strukturierte Daten)
   - `NEXT_PUBLIC_FORM_ENDPOINT` = URL des Formular-Dienstes (optional)
4. **Deploy**. Danach unter **Settings → Domains** die eigene Domain verbinden.
5. In der Google Search Console `https://deine-domain.de/sitemap.xml` einreichen.

Wegen `output: "export"` läuft `./out` auch auf jedem anderen statischen Hoster (Netlify, Cloudflare Pages, eigener Webserver).

## Vor dem Livegang

- Impressum und Datenschutzerklärung ausfüllen (`app/impressum`, `app/datenschutz`).
- Werbung/Affiliate: echte Codes in `components/Werbung.tsx`, Cookie-Consent einbauen, Links als Werbung kennzeichnen.
- Kartenkacheln: `tile.openstreetmap.org` ist für geringe Last gedacht ([Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)).
  Bei mehr Traffic auf einen Kachel-Anbieter wechseln (URL in `components/Karte.tsx`).
- Keine amtlichen Schildergrafiken oder Piktogramme übernehmen.
