// Holt aus OpenStreetMap (Overpass API):
//   1. Unterrichtungstafeln: Knoten/Wege mit traffic_sign~"DE:386.3"
//   2. Anschlussstellen: highway=motorway_junction an Autobahnen (Name, Nummer, Lage)
// und schreibt sie nach data/import/osm.json.
// Daten © OpenStreetMap-Mitwirkende, Lizenz ODbL 1.0 (https://opendatacommons.org/licenses/odbl/) –
// abgeleitete Daten müssen mit „© OpenStreetMap-Mitwirkende, ODbL“ gekennzeichnet werden.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/osm.mjs [--endpoint https://…/api/interpreter] [--ohne-tafeln]
// Anschlussstellen werden je Autobahn in data/import/cache/osm/<A>.json zwischengespeichert,
// abgefragt wird nur der Kasten um den bekannten Streckenverlauf (data/import/cache/strecken/<A>.json).
import { holen, schreiben, lesen } from "./lib.mjs";

const i = process.argv.indexOf("--endpoint");
const ENDPOINT = i > 0 ? process.argv[i + 1] : "https://overpass-api.de/api/interpreter";

const abfrage = (q) => holen(ENDPOINT, {
  method: "POST", body: new URLSearchParams({ data: q }), pause: 5000, versuche: 4, timeoutMs: 400000,
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
});

// Bounding Box statt Länderfläche: für die Server deutlich günstiger
const DE = "";
const BBOX = "(47.2,5.8,55.1,15.1)";

const tafelnQ = `[out:json][timeout:300];${DE}
nwr["traffic_sign"~"DE:386\\\\.3"]${BBOX};
out center tags;`;

// Anschlussstellen je Autobahn (kleine Abfragen, damit auch langsame Server antworten)
const asQ = (nr, bbox = BBOX) => `[out:json][timeout:180];${DE}
way[highway=motorway][ref~"(^|;)A ?${nr}($|;)"]${bbox}->.mw;
node(w.mw)[highway=motorway_junction];
out;`;
const AUTOBAHNEN = [...new Set(lesen("data/schilder.json", []).map((s) => s.autobahn))];

const OHNE_TAFELN = process.argv.includes("--ohne-tafeln");
const alt = lesen("data/import/osm.json", { tafeln: [] });
let tafelnRoh = { elements: [] };
if (OHNE_TAFELN) tafelnRoh = null;
else try { tafelnRoh = await abfrage(tafelnQ); } catch (e) { console.warn(`! Tafel-Abfrage fehlgeschlagen (${e.message}) – weiter mit Anschlussstellen`); }
const tafeln = !tafelnRoh ? alt.tafeln : tafelnRoh.elements.map((e) => ({
  osm: `${e.type}/${e.id}`,
  lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon,
  traffic_sign: e.tags.traffic_sign,
  text: e.tags["traffic_sign:text"] ?? e.tags.inscription ?? e.tags.description ?? e.tags.name ?? null,
  richtung: e.tags.direction ?? e.tags["traffic_sign:direction"] ?? null,
  tags: e.tags,
}));
console.log(`✓ ${tafeln.length} Tafeln (DE:386.3)`);

const anschlussstellen = [];
for (const ab of AUTOBAHNEN) {
  const cache = `data/import/cache/osm/${ab}.json`;
  let r = lesen(cache, null);
  if (!r) {
    // Kasten um die bekannte Strecke (+0,1°), sonst ganz Deutschland
    const str = lesen(`data/import/cache/strecken/${ab}.json`, null);
    const pkte = (str?.abschnitte ?? []).flat();
    const k = pkte.reduce((m, [la, lo]) => [Math.min(m[0], la), Math.min(m[1], lo), Math.max(m[2], la), Math.max(m[3], lo)], [90, 180, -90, -180]);
    const bbox = pkte.length ? `(${(k[0] - 0.1).toFixed(3)},${(k[1] - 0.1).toFixed(3)},${(k[2] + 0.1).toFixed(3)},${(k[3] + 0.1).toFixed(3)})` : BBOX;
    try { r = await abfrage(asQ(ab.slice(1), bbox)); } catch (e) { console.warn(`  ! ${ab}: ${e.message}`); continue; }
    schreiben(cache, r);
  }
  for (const e of r.elements) {
    const vorhanden = anschlussstellen.find((a) => a.osm === `node/${e.id}`);
    if (vorhanden) { if (!vorhanden.autobahnen.includes(ab)) vorhanden.autobahnen.push(ab); continue; }
    anschlussstellen.push({ osm: `node/${e.id}`, lat: e.lat, lng: e.lon, name: e.tags?.name ?? null, nummer: e.tags?.ref ?? null, autobahnen: [ab] });
  }
  console.log(`  ${ab}: ${r.elements.length} Knoten`);
}
console.log(`✓ ${anschlussstellen.length} Anschlussstellen/Knoten`);

schreiben("data/import/osm.json", {
  abgerufen: new Date().toISOString(), endpoint: ENDPOINT,
  lizenz: "© OpenStreetMap-Mitwirkende, ODbL 1.0 (https://www.openstreetmap.org/copyright)",
  tafeln, anschlussstellen,
});
