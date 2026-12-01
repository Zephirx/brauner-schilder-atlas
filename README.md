# Brauner-Schilder-Atlas

Verzeichnis der touristischen Unterrichtungstafeln („braune Schilder“) an deutschen Autobahnen.
**Next.js 16 · TypeScript · Tailwind CSS 4 · Framer Motion · MapLibre GL (OpenFreeMap) · Fuse.js · zod** – vollständig statisch (`output: "export"`).

## Schnellstart

```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # Daten prüfen (zod) – Details: npm run validate -- --alle
npm run build      # prüft Daten, kopiert MapLibre-Worker, erzeugt ./out
npm start          # ./out lokal ausliefern
```

## Struktur

| Pfad | Inhalt |
|---|---|
| `data/schilder.json` | **alle Schilder** – einzige Datenquelle |
| `lib/schema.ts` | zod-Schema (wird beim Build *und* von `npm run validate` genutzt) |
| `lib/data.ts` | Abfragen, URLs, Nachbarn auf der Strecke, Schild des Tages |
| `lib/site.ts` | Name, URL, Kartenstil, optionales Hero-Foto |
| `app/page.tsx` | Startseite (Hero, Zähler, Roadtrip, Schild des Tages, Karussells, Karten-Teaser, Autobahnen, Quiz) |
| `app/[autobahn]/[slug]/` | Detailseite + dynamisches OG-Bild (`/a7/haithabu-und-danewerk/`) |
| `app/[autobahn]/` | Streckenverlauf je Autobahn (`/a7/`) |
| `app/karte/` | Vollbildkarte mit Clustering, Filtern, Liste/Bottom Sheet |
| `components/Roadtrip.tsx` | Roadtrip-Planer (Photon-Ortssuche, OSRM-Route, Korridor-Abgleich) |
| `components/Icons.tsx` | eigene Linien-Icons je Kategorie |
| `components/Werbung.tsx` | Werbe- und Affiliate-Platzhalter |

## Neues Schild hinzufügen

1. Eintrag in `data/schilder.json` ergänzen (Vorlage unten). Pflicht: mindestens **eine Quelle**, Beschreibung **150–300 Wörter in eigenen Worten**.
2. Unsichere Angaben → `"status": "ungeprüft"` und kurz in `"hinweis"` erklären. Unbekanntes bleibt `null` – nichts raten.
3. `npm run validate` – meldet fehlende Felder, doppelte Slugs, falsche Koordinaten, zu kurze Texte.
4. Commit & Push → Vercel baut automatisch. Autobahn-/Länderseiten, Karte, Suche, Roadtrip, Quiz und Sitemap aktualisieren sich von selbst.

```json
{
  "id": "bsa-079",
  "slug": "name-der-sehenswuerdigkeit",
  "titel": "Name der Sehenswürdigkeit",
  "schildtext": "Text genau wie auf der Tafel",
  "autobahn": "A7",
  "richtung": "Richtung Süden",
  "tafeln": [{ "richtung": "Richtung Süden", "km": 123.4 }],
  "anschlussstellen": "AS Beispiel-Nord – AS Beispiel-Süd",
  "bundesland": "Niedersachsen",
  "kategorie": "burg",
  "ort": "Beispielstadt",
  "koordinaten_schild": { "lat": 52.1, "lng": 9.9, "genauigkeit": "ungefähr" },
  "koordinaten_ziel": { "lat": 52.15, "lng": 9.94 },
  "beschreibung": "Eigener Text … (150–300 Wörter, Absätze mit Leerzeile trennen)",
  "abstecher_km": 6, "abstecher_min": 7, "abstecher_index": 4,
  "besuchsdauer": "1–2 Std.", "eintritt": true, "unesco": false,
  "bild": null,
  "quellen": [{ "titel": "Wikipedia: Liste der Unterrichtungstafeln …", "url": "https://de.wikipedia.org/wiki/…" }],
  "status": "ungeprüft",
  "hinweis": "Fahrtrichtung noch nicht vor Ort geprüft."
}
```

Kategorien: `burg`, `kirche`, `natur`, `stadt`, `industrie`, `museum`.
`abstecher_index` (1–5) ist eine **berechnete** Einschätzung (Entfernung + Welterbe), keine Besuchsbewertung.

### Bilder (nur Wikimedia Commons, freie Lizenz)

```json
"bild": {
  "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/…/1600px-Datei.jpg",
  "seite": "https://commons.wikimedia.org/wiki/File:Datei.jpg",
  "urheber": "Name laut Commons",
  "lizenz": "CC BY-SA 4.0",
  "lizenz_url": "https://creativecommons.org/licenses/by-sa/4.0/",
  "alt": "Beschreibung des Bildinhalts"
}
```

Urheber und Lizenz werden automatisch unter dem Bild angezeigt. Ohne Bild erscheint ein eigener Farbverlauf mit Kategorie-Icon.
Ein Hero-Foto für die Startseite kann in `lib/site.ts` (`heroBild`) eingetragen werden – bis dahin zeigt die Seite die eigene Illustration.

## Datenimport (Wikipedia, Wikidata, Commons, OSM)

Die Skripte unter `scripts/import/` laufen mit Node ≥ 22; hinter einem HTTPS-Proxy mit `NODE_USE_ENV_PROXY=1` starten. Sie fragen langsam ab (Pausen, Wiederholung bei HTTP 429) und senden einen eigenen User-Agent.

| Schritt | Skript | Ergebnis |
|---|---|---|
| 1. Wikipedia-Listen „Unterrichtungstafeln an den Autobahnen A 1xx … A 9xx“ lesen | `wikipedia.mjs` | `data/import/wikipedia.json` (jede Tafel mit Seite + Revision) |
| 2. OSM: Tafeln `traffic_sign~DE:386.3` und Anschlussstellen | `osm.mjs [--endpoint URL]` | `data/import/osm.json` |
| 3. Zusammenführen, mit `schilder.json` abgleichen, Artikel/Wikidata/Bild ergänzen | `zusammenfuehren.mjs` | `data/import/kandidaten.json`, `data/import/abgleich.json` |
| 4. Abgleich übernehmen (Tafeln, Quellen, Schlussabsatz) | `abgleich-anwenden.mjs [--trocken]` | `data/schilder.json` |
| 5. Commons-Fotos mit Urheber und Lizenz | `bilder.mjs [--neu]` | Feld `bild` |
| 6. Redaktionelle Texte übernehmen | `uebernehmen.mjs A7 A9 …` | neue Einträge aus `data/import/texte/<A>.json` |

- **Kandidaten** sind Ziele aus den Listen, die noch nicht in `schilder.json` stehen. Sie werden erst übernommen, wenn in `data/import/texte/<Autobahn>.json` ein eigener Text (Titel, Kategorie, Ort, Beschreibung ohne Tafelabsatz) vorliegt; alles andere berechnet `uebernehmen.mjs`. Neue Einträge sind immer „ungeprüft“.
- **Tafelabsatz:** Der letzte Absatz jeder Beschreibung (Kilometer, Fahrtrichtung, Abstecher) wird aus den Daten erzeugt (`texte.mjs`), damit Text und Daten übereinstimmen.
- **Tafelposition und Abstecher** sind geschätzt: nächster Punkt des Autobahnverlaufs (OSRM-Route, `strecken.mjs`) zum Ziel bzw. Fahrstrecke von dort.
- **Bilder** nur von Commons mit maschinenlesbarem Urheber und freier Lizenz (CC0, PD, CC BY, CC BY-SA, FAL, GFDL); keine Wappen, Logos, Karten. Einzelentscheidungen stehen in `bilder.mjs` (`ARTIKEL`, `DATEI`).
- `data/import/cache/` hält API-Antworten vor; zum Neuladen den jeweiligen Cache löschen.

**Lizenzen der Quellen:** Tafeldaten aus der deutschsprachigen Wikipedia (CC BY-SA 4.0, Autoren laut Versionsgeschichte; jeder Eintrag verlinkt die Listenversion), Wikidata (CC0), Fotos laut Angabe am Bild, Routen/Kartendaten © OpenStreetMap-Mitwirkende (ODbL). Der Footer nennt alle Quellen. Die Beschreibungstexte sind eigene Texte und keine Übernahmen aus Wikipedia.

## Deployment auf Vercel

1. Projekt in ein GitHub-Repository pushen.
2. vercel.com → **Add New → Project** → Repository importieren (Framework „Next.js“ wird erkannt, Einstellungen so lassen).
3. **Environment Variables** (alle optional, Seite läuft auch ohne):
   - `NEXT_PUBLIC_KONTAKT_EMAIL` – öffentliche E-Mail fürs Impressum (**Pflichtangabe**)
   - `NEXT_PUBLIC_SITE_URL` – erst nötig mit eigener Domain; sonst wird automatisch die `*.vercel.app`-Adresse verwendet
   - `NEXT_PUBLIC_FORM_ENDPOINT` – Formspree-Adresse für „Schild melden“
   - `NEXT_PUBLIC_ADSENSE_CLIENT` + `NEXT_PUBLIC_ADSENSE_SLOT` – Werbung (aktiviert Einwilligungsbanner und `ads.txt`)
   - `NEXT_PUBLIC_BOOKING_AID` – Booking.com-Partner-ID für „Übernachten in der Nähe“
4. **Deploy**. Danach unter *Settings → Domains* die Domain verbinden und `NEXT_PUBLIC_SITE_URL` ggf. anpassen + neu deployen.
5. In der Google Search Console `https://deine-domain.de/sitemap.xml` einreichen.

`vercel.json` setzt den Content-Type der OG-Bilder auf `image/png`. Da der Export statisch ist, läuft `./out` auch auf Netlify, Cloudflare Pages oder jedem Webserver.

## Externe Dienste (im Browser der Besucher)

- Kartenstil & Kacheln: OpenFreeMap (`tiles.openfreemap.org`), Daten © OpenStreetMap
- Roadtrip: Ortssuche Photon (`photon.komoot.io`), Route OSRM-Demo (`router.project-osrm.org`) – der Demo-Server ist für geringe Last gedacht; bei Wachstum eigenen OSRM/Valhalla-Server oder einen Anbieter nutzen.

## Datenschutz-Bausteine

- Einwilligungsbanner (`components/Consent.tsx`) erscheint nur, wenn AdSense konfiguriert ist; ohne Zustimmung wird nichts von Google geladen.
- Roadtrip-Routen werden im Browser zwischengespeichert (max. 10, 30 Tage) und schonen so den OSRM-Server.
- Eingereichte Fotos vor Veröffentlichung von EXIF-/GPS-Daten befreien (so steht es in der Datenschutzerklärung).

## Vor dem Livegang

- Impressum & Datenschutz ausfüllen (`app/impressum`, `app/datenschutz`).
- Werbung/Affiliate: echte Codes in `components/Werbung.tsx`, Consent-Banner ergänzen.
- „ungeprüfte“ Einträge vor Ort prüfen; Anschlussstellen über `osm.mjs` + `zusammenfuehren.mjs` ergänzen, sobald Overpass erreichbar ist.
- Keine amtlichen Schildergrafiken oder Piktogramme übernehmen.
