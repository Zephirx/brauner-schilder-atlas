// Ergänzt in data/schilder.json die Anschlussstelle, die dem Ziel am nächsten liegt (je Autobahn),
// aus den OSM-Daten in data/import/osm.json (motorway_junction mit Name).
// Daten © OpenStreetMap-Mitwirkende, ODbL – die Quelle wird je Eintrag vermerkt.
// Hinweis: Das ist die nächstgelegene Ausfahrt zum Ziel, nicht zwingend die auf der Tafel ausgeschilderte.
// Aufruf: node scripts/import/anschlussstellen.mjs [--neu]
import { lesen, schreiben, distKm } from "./lib.mjs";
import { mitTafelAbsatz, woerter } from "./texte.mjs";

const neu = process.argv.includes("--neu");
const osm = lesen("data/import/osm.json", null);
if (!osm) { console.error("data/import/osm.json fehlt – zuerst scripts/import/osm.mjs ausführen"); process.exit(1); }
const schilder = lesen("data/schilder.json");
const OSM_QUELLE = { titel: "OpenStreetMap: Anschlussstellen (© OpenStreetMap-Mitwirkende, ODbL)", url: "https://www.openstreetmap.org/copyright" };
const MAX_KM = 30;

let gesetzt = 0, ohne = [];
for (const s of schilder) {
  if (s.anschlussstellen && !neu) continue;
  let best = null;
  for (const a of osm.anschlussstellen) {
    // Autobahnkreuze und -dreiecke sind keine Ausfahrten zum Ziel
    if (!a.name || !a.autobahnen.includes(s.autobahn) || /(^|\s)(Kreuz|Dreieck|Autobahnkreuz|Autobahndreieck|AK|AD)(\s|$)/i.test(a.name)) continue;
    const d = distKm(s.koordinaten_ziel, a);
    if (!best || d < best.d) best = { d, a };
  }
  if (!best || best.d > MAX_KM) { ohne.push(`${s.autobahn}/${s.slug}`); continue; }
  const text = `AS${best.a.nummer ? ` ${best.a.nummer}` : ""} ${best.a.name}`;
  const vorher = s.beschreibung;
  s.anschlussstellen = text;
  s.beschreibung = mitTafelAbsatz(s);
  const w = woerter(s.beschreibung);
  if (w > 300) { s.anschlussstellen = null; s.beschreibung = vorher; ohne.push(`${s.autobahn}/${s.slug} (Text zu lang)`); continue; }
  if (!s.quellen.some((q) => q.url === OSM_QUELLE.url)) s.quellen.push(OSM_QUELLE);
  gesetzt++;
}
schreiben("data/schilder.json", schilder);
console.log(`✓ Anschlussstelle bei ${gesetzt} Einträgen gesetzt`);
if (ohne.length) console.log(`  ohne (keine benannte Anschlussstelle ≤ ${MAX_KM} km): ${ohne.join(", ")}`);
