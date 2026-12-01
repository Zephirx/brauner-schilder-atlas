// Holt aus OpenStreetMap (Overpass API):
//   1. Unterrichtungstafeln: Knoten/Wege mit traffic_sign~"DE:386.3"
//   2. Anschlussstellen: highway=motorway_junction an Autobahnen (Name, Nummer, Lage)
// und schreibt sie nach data/import/osm.json.
// Daten © OpenStreetMap-Mitwirkende, Lizenz ODbL 1.0 (https://opendatacommons.org/licenses/odbl/) –
// abgeleitete Daten müssen mit „© OpenStreetMap-Mitwirkende, ODbL“ gekennzeichnet werden.
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/osm.mjs [--endpoint https://…/api/interpreter]
import { holen, schreiben, normAutobahn } from "./lib.mjs";

const i = process.argv.indexOf("--endpoint");
const ENDPOINT = i > 0 ? process.argv[i + 1] : "https://overpass-api.de/api/interpreter";

const abfrage = (q) => holen(ENDPOINT, {
  method: "POST", body: new URLSearchParams({ data: q }), pause: 5000, versuche: 4,
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
});

const DE = `area["ISO3166-1"="DE"][admin_level=2]->.de;`;

const tafelnQ = `[out:json][timeout:300];${DE}
nwr["traffic_sign"~"DE:386\\\\.3"](area.de);
out center tags;`;

// Anschlussstellen samt Autobahn-Ref der anliegenden Fahrbahn
const asQ = `[out:json][timeout:600];${DE}
way[highway=motorway](area.de)->.mw;
node(w.mw)[highway=motorway_junction];
foreach->.j(
  .j out tags center;
  way(bn.j)[highway=motorway];
  out tags ids;
);`;

const tafelnRoh = await abfrage(tafelnQ);
const tafeln = tafelnRoh.elements.map((e) => ({
  osm: `${e.type}/${e.id}`,
  lat: e.lat ?? e.center?.lat, lng: e.lon ?? e.center?.lon,
  traffic_sign: e.tags.traffic_sign,
  text: e.tags["traffic_sign:text"] ?? e.tags.inscription ?? e.tags.description ?? e.tags.name ?? null,
  richtung: e.tags.direction ?? e.tags["traffic_sign:direction"] ?? null,
  tags: e.tags,
}));
console.log(`✓ ${tafeln.length} Tafeln (DE:386.3)`);

const asRoh = await abfrage(asQ);
const anschlussstellen = [];
let aktuell = null;
for (const e of asRoh.elements) {
  if (e.type === "node") {
    aktuell = { osm: `node/${e.id}`, lat: e.lat, lng: e.lon, name: e.tags.name ?? null, nummer: e.tags.ref ?? null, autobahnen: [] };
    anschlussstellen.push(aktuell);
  } else if (e.type === "way" && aktuell) {
    for (const r of String(e.tags?.ref ?? "").split(/;/)) {
      const a = normAutobahn(r);
      if (a && /^A/.test(r.trim()) && !aktuell.autobahnen.includes(a)) aktuell.autobahnen.push(a);
    }
  }
}
console.log(`✓ ${anschlussstellen.length} Anschlussstellen/Knoten`);

schreiben("data/import/osm.json", {
  abgerufen: new Date().toISOString(), endpoint: ENDPOINT,
  lizenz: "© OpenStreetMap-Mitwirkende, ODbL 1.0 (https://www.openstreetmap.org/copyright)",
  tafeln, anschlussstellen,
});
