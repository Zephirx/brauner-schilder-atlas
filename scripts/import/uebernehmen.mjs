// Übernimmt redaktionell bearbeitete Kandidaten aus data/import/texte/<Autobahn>.json in data/schilder.json.
//
// Eine Textdatei enthält je Ziel nur die redaktionellen Angaben:
//   { "kandidaten": ["slug-aus-kandidaten.json", …],   // ein oder mehrere Kandidaten (Varianten desselben Ziels)
//     "titel", "kategorie", "ort", "besuchsdauer", "eintritt",
//     "beschreibung": "eigener Text ohne Tafelabsatz",   // der Absatz zu Kilometer/Fahrtrichtung wird erzeugt
//     optional: "slug", "koordinaten_ziel", "bundesland", "unesco", "hinweis" }
// Alles Weitere wird berechnet: Tafeln (Wikipedia-Liste), Schildtext, Bundesland (Wikidata),
// ungefähre Tafelposition und Abstecher (OSRM), Abstecher-Index, Foto (Commons), Quellen.
// Neue Einträge erhalten den Status „ungeprüft“.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/uebernehmen.mjs A7 [A9 …]
import { holen, lesen, schreiben, slugify, distKm } from "./lib.mjs";
import { strecke, naechsterPunkt } from "./strecken.mjs";
import { mitTafelAbsatz, woerter } from "./texte.mjs";

const KATEGORIEN = ["burg", "kirche", "natur", "stadt", "industrie", "museum"];
const schilder = lesen("data/schilder.json");
const kand = lesen("data/import/kandidaten.json");
const wp = lesen("data/import/wikipedia.json");
const cache = lesen("data/import/cache/artikel.json", {});
const laenderCache = lesen("data/import/cache/bundeslaender.json", {});
const routenCache = lesen("data/import/cache/abstecher.json", {});

async function bundeslaender(qids) {
  const offen = qids.filter((q) => q && !(q in laenderCache));
  for (let i = 0; i < offen.length; i += 80) {
    const werte = offen.slice(i, i + 80).map((q) => `wd:${q}`).join(" ");
    const q = `SELECT ?item ?stateLabel WHERE { VALUES ?item { ${werte} } ?item wdt:P131* ?state . ?state wdt:P31 wd:Q1221156 . SERVICE wikibase:label { bd:serviceParam wikibase:language "de". } }`;
    const r = await holen(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`, { pause: 1500 });
    for (const b of r.results.bindings) laenderCache[b.item.value.split("/").pop()] ??= b.stateLabel.value;
    for (const x of offen.slice(i, i + 80)) laenderCache[x] ??= null;
  }
  schreiben("data/import/cache/bundeslaender.json", laenderCache);
}

async function abstecher(von, nach) {
  const k = `${von.lat},${von.lng}>${nach.lat},${nach.lng}`;
  if (!routenCache[k]) {
    const route = (a, b) => holen(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false`, { pause: 1200 }).then((r) => r.routes?.[0]).catch(() => null);
    const best = [await route(von, nach), await route(nach, von)].filter(Boolean).sort((a, b) => a.distance - b.distance)[0];
    // ohne Route (Ziel abseits des Straßennetzes): Luftlinie × 1,3 und 50 km/h als grobe Schätzung
    routenCache[k] = best ? { km: best.distance / 1000, min: best.duration / 60 } : { km: distKm(von, nach) * 1.3, min: distKm(von, nach) * 1.3 * 1.2, geschaetzt: true };
    schreiben("data/import/cache/abstecher.json", routenCache);
  }
  return routenCache[k];
}

const index = (km, unesco) => Math.min(5, (km < 10 ? 4 : km <= 20 ? 3 : km <= 35 ? 2 : 1) + (unesco ? 1 : 0));

const KEIN_FOTO = /wappen|coat[ _]of[ _]arms|logo|(?<!ansichts)karte|\bmap\b|locator|lageplan|flagge|flag[ _]of|siegel/i;
let naechsteId = Math.max(...schilder.map((s) => Number(s.id.slice(4)))) + 1;
const fehler = [];

for (const ab of process.argv.slice(2)) {
  const texte = lesen(`data/import/texte/${ab}.json`, []);
  const str = await strecke(ab);
  const ks = texte.map((t) => t.kandidaten.map((slug) => {
    const k = kand.kandidaten.find((k) => k.autobahn === ab && k.slug === slug);
    if (!k) fehler.push(`${ab}: Kandidat „${slug}“ nicht gefunden`);
    return k;
  }).filter(Boolean));
  await bundeslaender(ks.flat().map((k) => k.artikel?.qid));

  let neu = 0, aktualisiert = 0;
  for (const [i, t] of texte.entries()) {
    const liste = ks[i];
    if (!liste.length) continue;
    const k = liste[0];
    const slug = t.slug ?? slugify(t.titel);
    if (!KATEGORIEN.includes(t.kategorie)) { fehler.push(`${ab}/${slug}: Kategorie „${t.kategorie}“`); continue; }
    const ziel = t.koordinaten_ziel ?? k.koordinaten_ziel;
    if (!ziel) { fehler.push(`${ab}/${slug}: keine Zielkoordinate`); continue; }
    const land = t.bundesland ?? laenderCache[k.artikel?.qid];
    if (!land) { fehler.push(`${ab}/${slug}: Bundesland unbekannt (bitte "bundesland" angeben)`); continue; }

    const tafeln = liste.flatMap((x) => x.tafeln).sort((a, b) => a.km - b.km);
    const richtungen = [...new Set(tafeln.map((x) => x.richtung))];
    const zeilen = wp.tafeln.find((x) => x.autobahn === ab && x.text === k.schildtext)?.zeilen ?? [k.schildtext];
    const tafelpunkt = naechsterPunkt(str, ziel);
    if (!tafelpunkt) { fehler.push(`${ab}/${slug}: keine Strecke (WEGPUNKTE in strecken.mjs ergänzen)`); continue; }
    const weg = await abstecher({ lat: tafelpunkt.lat, lng: tafelpunkt.lng }, ziel);
    const unesco = t.unesco ?? liste.some((x) => x.unesco);
    const km = Math.max(1, Math.round(weg.km)), min = Math.max(1, Math.round(weg.min));
    // t.artikel überschreibt einen falsch zugeordneten Artikel (z. B. gleichnamiger Ort): {titel, url} oder null
    const artikelQuellen = t.artikel !== undefined ? (t.artikel ? [t.artikel] : []) : liste.filter((x) => x.artikel).map((x) => ({ titel: `Wikipedia: ${x.artikel.titel}`, url: x.artikel.url }));
    const quellen = [...new Map([...liste.flatMap((x) => x.quellen), ...artikelQuellen].map((q) => [q.url, q])).values()];
    const quelleListe = quellen.find((q) => q.url.includes("Liste_der_Unterrichtungstafeln"));
    const listeRev = wp.seiten.find((s) => quelleListe?.url.includes(`oldid=${s.revid}`));
    if (quelleListe && listeRev) quelleListe.titel = `Wikipedia: ${listeRev.titel} (Version ${listeRev.revid})`;

    const vorhanden = schilder.find((s) => s.autobahn === ab && s.slug === slug);
    const eintrag = {
      id: vorhanden?.id ?? `bsa-${String(naechsteId).padStart(3, "0")}`,
      slug, titel: t.titel, schildtext: zeilen.join(" · "), autobahn: ab,
      richtung: richtungen.length > 1 ? "beide Richtungen" : richtungen[0] ?? null,
      tafeln, anschlussstellen: vorhanden?.anschlussstellen ?? null, bundesland: land, kategorie: t.kategorie, ort: t.ort,
      koordinaten_schild: { lat: tafelpunkt.lat, lng: tafelpunkt.lng, genauigkeit: "ungefähr" },
      koordinaten_ziel: { lat: Math.round(ziel.lat * 1e4) / 1e4, lng: Math.round(ziel.lng * 1e4) / 1e4 },
      beschreibung: t.beschreibung.trim(),
      abstecher_km: km, abstecher_min: min, abstecher_index: index(km, unesco),
      besuchsdauer: t.besuchsdauer ?? null, eintritt: t.eintritt ?? null, unesco,
      // "bild" im Text überschreibt (null = kein Bild); sonst Artikelbild, aber keine Karten, Wappen, Logos
      bild: "bild" in t ? t.bild : t.artikel !== undefined ? null : liste.map((x) => x.bild).find((b) => b && !KEIN_FOTO.test(b.seite)) ?? null,
      quellen: [...quellen, ...(vorhanden?.quellen ?? []).filter((q) => q.url.includes("openstreetmap.org"))],
      status: "ungeprüft",
      hinweis: t.hinweis ?? "Aus der Wikipedia-Liste der Unterrichtungstafeln übernommen; Kilometer und Fahrtrichtung laut Liste, nicht vor Ort geprüft. Tafelposition und Abstecher sind aus einer Routenberechnung geschätzt.",
    };
    eintrag.beschreibung = mitTafelAbsatz(eintrag);
    const w = woerter(eintrag.beschreibung);
    if (w < 150 || w > 300) { fehler.push(`${ab}/${slug}: ${w} Wörter`); continue; }
    if (vorhanden) { Object.assign(vorhanden, eintrag); aktualisiert++; } else { schilder.push(eintrag); naechsteId++; neu++; }
  }
  console.log(`✓ ${ab}: ${neu} neu, ${aktualisiert} aktualisiert`);
}
schreiben("data/schilder.json", schilder);
if (fehler.length) { console.log("Hinweise:\n  · " + fehler.join("\n  · ")); process.exitCode = 1; }
