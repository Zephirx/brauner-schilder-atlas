# PatenAtlas

PatenAtlas ist ein Verzeichnis von Orgelpfeifen-Patenschaften in Deutschland, Österreich und der Schweiz.
Die Seite nimmt kein Geld an. Sie verlinkt auf die offizielle Seite der Gemeinde oder auf ihren Kontakt.

Technik: Next.js (App Router, statischer Export), TypeScript, Tailwind 4 und Zod.
Alle Daten stehen in **einer** Datei: `data/orgelpfeifen.json`. Es gibt keine Datenbank und kein Backend.

```
data/orgelpfeifen.json      alle Einträge (die einzige Datenquelle)
lib/schema.ts               Zod-Schema: Felder, erlaubte Werte, Regeln
lib/data.ts                 Laden, Sortieren, Hilfsfunktionen für die Seiten
scripts/validate-data.mts   prüft die JSON-Datei (läuft vor jedem Build)
scripts/check-links.ts      prüft alle Quell- und Kontakt-Links und schreibt einen Bericht
docs/link-bericht.md        letzter Link-Bericht
docs/kandidaten.md          ungeprüfte Hinweise für die weitere Recherche
docs/mail-vorlage.md        Mail an Gemeinden, um Angaben zu bestätigen
app/                        Seiten: Start, /orgelpfeifen/[slug], Ratgeber, Melden, Impressum
```

## Lokal starten

Du brauchst Node 22 oder neuer.

```bash
npm install
```

```bash
npm run dev
```

Danach läuft die Seite auf http://localhost:3000.

```bash
npm run build
```

`npm run build` prüft zuerst die Daten und erzeugt dann die statische Seite in `out/`. `npm start` zeigt diesen Ordner an.

## Einen Eintrag hinzufügen

1. **Recherchieren.** Am besten an der offiziellen Seite der Gemeinde, des Fördervereins oder der Kirchenmusik. Ein Zeitungsartikel ist gut, die Seite der Gemeinde ist besser.
2. **Ein bestehendes Objekt in `data/orgelpfeifen.json` kopieren** und anpassen. Die Reihenfolge in der Datei ist egal, die Seite sortiert selbst.
3. **Grundregeln:**
   - **Nichts erfinden.** Was nicht in einer Quelle steht, bleibt `null`. Was wir wissen möchten, kommt als Frage in `nachfragen`.
   - **Mindestens eine Quelle** mit `url`, `typ` (`offiziell`, `presse` oder `drittseite`) und, wenn bekannt, `datum` (`JJJJ-MM-TT`).
   - **`geprueft_am`** ist der Tag, an dem du die Quellen selbst angesehen hast.
   - **Keine Bankdaten (IBAN)** übernehmen. Wer spenden will, folgt dem Link zur Gemeinde.
   - **Keine Fotos** von fremden Seiten. Die Seite zeigt einen neutralen, gezeichneten Platzhalter.
4. **`npm run validate`** ausführen. Fehler brechen ab, Hinweise sind nur Hinweise.
5. **`npm run check-links`** ausführen, wenn neue URLs dazugekommen sind.

### Die wichtigsten Felder

| Feld | Bedeutung |
|---|---|
| `id`, `slug` | eindeutig, nur `a-z`, `0-9` und `-`. Der Slug wird zur URL `/orgelpfeifen/<slug>/`. Muster: `ort-kirche-orgel` |
| `land` | `DE`, `AT` oder `CH`. `bundesland` muss zum Land passen (bei CH der Kanton) |
| `status` | genau einer der vier Werte, siehe unten |
| `preis_min`, `preis_max`, `preisstufen` | nur Beträge, die in der Quelle stehen. `waehrung` ist `EUR` oder `CHF` |
| `preis_hinweis` | Zusätze in Worten, z. B. „kleine Pfeifen bereits vergeben“ |
| `namensnennung` | Liste aus `Tafel`, `Patenbuch`, `Website`, `Gravur`, `Orgeltüren`. Oder nur `keine` bzw. nur `unbekannt` |
| `urkunde`, `spendenbescheinigung`, `als_geschenk`, `melodien_moeglich`, `online_pfeifenuebersicht` | `true`, `false` oder `null` (unbekannt) |
| `kontakt_url`, `kontakt_email` | wohin der große Button führt. Ohne beides verlinkt er auf die beste Quelle |
| `projektende_oder_einweihung` | `JJJJ`, `JJJJ-MM` oder `JJJJ-MM-TT` |
| `hinweis` | kurze Zusammenfassung in eigenen Worten, wird auf der Detailseite angezeigt |
| `nachfragen` | offene Fragen an die Gemeinde, werden als „Was wir noch nicht wissen“ angezeigt |

### Status

| Wert | Wann |
|---|---|
| `aktiv_offiziell` | Eine **offizielle** Quelle zeigt, dass die Aktion läuft. Das Schema verlangt dafür eine Quelle vom Typ `offiziell` |
| `unklar` | Es gab die Aktion, aber der heutige Stand ist nicht belegt. Bitte `nachfragen` füllen |
| `vermutlich_beendet` | Die Orgel ist eingeweiht, die Quellen sind alt oder verschwunden, aber es gibt keine Bestätigung |
| `beendet` | Eine Quelle sagt ausdrücklich, dass alle Pfeifen vergeben sind oder die Aktion beendet ist. Diese Seiten sind `noindex` und stehen nicht in der Sitemap |

## Links prüfen

```bash
npm run check-links
```

Das Skript prüft jede Quell- und Kontakt-URL einmal (HEAD, bei Bedarf GET) und folgt Weiterleitungen. Es schreibt:

- `docs/link-bericht.md` zum Lesen: zuerst die auffälligen Einträge, dann alle URLs.
- `docs/link-bericht.json` für die maschinelle Weiterverarbeitung.

Als auffällig gilt:

- eine Quelle ist tot,
- der Kontakt-Link ist kaputt,
- eine Weiterleitung führt auf eine andere Seite,
- `geprueft_am` ist älter als 180 Tage,
- ein Eintrag steht auf `aktiv_offiziell`, aber seine offizielle Quelle ist nicht erreichbar.

Was dann zu tun ist:

- **Weiterleitung:** die URL auf das neue Ziel ändern.
- **Toter Link:** den Status prüfen, notfalls auf `unklar` oder `vermutlich_beendet` setzen, und die Gemeinde anschreiben (`docs/mail-vorlage.md`).
- **Zeitungen** sperren automatische Abrufe oft mit 403. Solche Links im Browser gegenprüfen.

Wenn du hinter einem Firmen- oder Sandbox-Proxy arbeitest, braucht Node den Proxy ausdrücklich:

```bash
NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/pfad/zum/ca-bundle.crt npm run check-links
```

## Veröffentlichen (Vercel)

1. Das Repository in Vercel importieren und als **Root Directory `patenatlas`** angeben. Das Framework erkennt Vercel selbst.
2. Diese Umgebungsvariablen setzen:
   - `NEXT_PUBLIC_SITE_URL`: die endgültige Adresse, z. B. `https://patenatlas.de`. Sie wird für Sitemap, Canonical-Links und Open-Graph gebraucht.
   - `NEXT_PUBLIC_KONTAKT_EMAIL`: die Adresse für „Patenschaft melden“ und „Fehler melden“. Ohne sie zeigt das Formular den Text nur zum Kopieren an.
3. Vor dem Livegang **`app/impressum/page.tsx` ausfüllen**. Die Angaben nach § 5 DDG sind noch Platzhalter.

`vercel.json` schaltet automatische Vorschau-Deployments für `claude/*`-Branches ab.

## Später, falls gewünscht

- Eine Karte mit MapLibre und OpenFreeMap. Das Feld `koordinaten` ist dafür schon vorgesehen, aber noch überall `null`.
- PLZ ergänzen. Die Suche findet eine PLZ nur, wenn sie im Eintrag steht.
