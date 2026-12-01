// Führt die importierten Tafeln (Wikipedia, optional OSM) mit data/schilder.json zusammen.
//
//  · gruppiert die Tafeln je Autobahn zu Zielen (gleicher Schildtext bzw. gleicher Hauptartikel)
//  · ordnet jede Gruppe einem bestehenden Eintrag zu (Text + Kilometer) oder legt einen Kandidaten an
//  · ergänzt Koordinaten, Wikidata-ID und Bild-Datei des verlinkten Wikipedia-Artikels
//  · ermittelt aus OSM die nächstgelegene Anschlussstelle zum Ziel (falls data/import/osm.json vorliegt)
//
// Ergebnis:
//  · data/import/kandidaten.json – alle Ziele, die (noch) nicht in schilder.json stehen, Status „ungeprüft“.
//    Sie werden erst in schilder.json übernommen, wenn eine eigene Beschreibung (150–300 Wörter) vorliegt.
//  · data/import/abgleich.json   – je bestehendem Eintrag: zugeordnete Tafeln, Abweichungen, Vorschläge
// Aufruf: NODE_USE_ENV_PROXY=1 node scripts/import/zusammenfuehren.mjs
import { holen, lesen, schreiben, schluessel, slugify, distKm } from "./lib.mjs";

const wp = lesen("data/import/wikipedia.json");
const osm = lesen("data/import/osm.json", null);
const schilder = lesen("data/schilder.json");
const cache = lesen("data/import/cache/artikel.json", {});

// ---------- 1. Gruppieren ----------
const gruppen = new Map();
for (const t of wp.tafeln) {
  const k = `${t.autobahn}|${schluessel(t.text)}`;
  if (!gruppen.has(k)) gruppen.set(k, { autobahn: t.autobahn, schildtext: t.text, zeilen: t.zeilen, links: [], tafeln: [], quelle: t.quelle });
  const g = gruppen.get(k);
  g.tafeln.push({ richtung: t.richtung, km: t.km });
  for (const l of t.links) if (!g.links.some((x) => x.ziel === l.ziel)) g.links.push(l);
}

// Links, die in vielen Gruppen vorkommen (UNESCO, Welterbe, Arbeitsgemeinschaften …), taugen nicht als Hauptartikel
const haeufigkeit = new Map();
for (const g of gruppen.values()) for (const l of g.links) haeufigkeit.set(l.ziel, (haeufigkeit.get(l.ziel) ?? 0) + 1);
const generisch = (ziel) => (haeufigkeit.get(ziel) ?? 0) > 6 || /^(UNESCO|Welterbe|UNESCO-Welterbe|Arbeitsgemeinschaft|Liste )/.test(ziel);

// ---------- 2. Artikelinfos (Koordinaten, Wikidata, Bild) ----------
const offen = [...new Set([...gruppen.values()].flatMap((g) => g.links.map((l) => l.ziel)).filter((z) => !(z in cache)))];
console.log(`Artikel: ${Object.keys(cache).length} im Cache, ${offen.length} abzurufen`);
for (let i = 0; i < offen.length; i += 50) {
  const teil = offen.slice(i, i + 50);
  const url = "https://de.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1" +
    "&prop=coordinates|pageprops&ppprop=wikibase_item|disambiguation&colimit=max&titles=" + encodeURIComponent(teil.join("|"));
  const r = await holen(url);
  const umleitung = new Map((r.query.redirects ?? []).map((x) => [x.to, x.from]));
  const norm = new Map((r.query.normalized ?? []).map((x) => [x.to, x.from]));
  for (const p of r.query.pages) {
    let von = p.title; if (umleitung.has(von)) von = umleitung.get(von); if (norm.has(von)) von = norm.get(von);
    const info = p.missing ? { fehlt: true } : {
      titel: p.title, qid: p.pageprops?.wikibase_item ?? null,
      bks: p.pageprops && "disambiguation" in p.pageprops,
      koord: p.coordinates?.[0] ? { lat: p.coordinates[0].lat, lng: p.coordinates[0].lon } : null,
    };
    cache[von] = info; cache[p.title] ??= info;
  }
  for (const z of teil) cache[z] ??= { fehlt: true };
  process.stdout.write(`\r  ${Math.min(i + 50, offen.length)}/${offen.length}`);
}
if (offen.length) console.log();

// Wikidata: Bild (P18), Koordinaten (P625) für Artikel ohne Koordinaten, Instanz (P31)
const qids = [...new Set(Object.values(cache).filter((c) => c.qid && !("wd" in c)).map((c) => c.qid))];
console.log(`Wikidata: ${qids.length} Objekte abzurufen`);
const wd = {};
for (let i = 0; i < qids.length; i += 50) {
  const r = await holen(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${qids.slice(i, i + 50).join("|")}`);
  for (const [id, e] of Object.entries(r.entities)) {
    const c = e.claims ?? {};
    const wert = (p) => c[p]?.find((x) => x.rank === "preferred")?.mainsnak?.datavalue?.value ?? c[p]?.[0]?.mainsnak?.datavalue?.value;
    const k = wert("P625");
    wd[id] = {
      p18: wert("P18") ?? null,
      koord: k ? { lat: k.latitude, lng: k.longitude } : null,
      p31: (c.P31 ?? []).map((x) => x.mainsnak?.datavalue?.value?.id).filter(Boolean),
      welterbe: Boolean(c.P1435?.some((x) => x.mainsnak?.datavalue?.value?.id === "Q9259")) || Boolean(c.P757),
    };
  }
  process.stdout.write(`\r  ${Math.min(i + 50, qids.length)}/${qids.length}`);
}
if (qids.length) console.log();
for (const c of Object.values(cache)) if (c.qid && wd[c.qid]) c.wd = wd[c.qid];
schreiben("data/import/cache/artikel.json", cache);

const hauptartikel = (g) => {
  const kand = g.links.filter((l) => !generisch(l.ziel)).map((l) => ({ ...l, info: cache[l.ziel] })).filter((l) => l.info && !l.info.fehlt && !l.info.bks);
  return kand.find((l) => l.info.koord || l.info.wd?.koord) ?? kand[0] ?? null;
};

// ---------- 3. Anschlussstellen (OSM) ----------
function naechsteAS(autobahn, ziel) {
  if (!osm || !ziel) return null;
  let best = null;
  for (const a of osm.anschlussstellen) {
    if (!a.autobahnen.includes(autobahn) || !a.name) continue;
    const d = distKm(ziel, a);
    if (!best || d < best.d) best = { d, a };
  }
  return best && best.d < 60 ? { name: best.a.name, nummer: best.a.nummer, lat: best.a.lat, lng: best.a.lng, luftlinie_km: Math.round(best.d * 10) / 10, osm: best.a.osm } : null;
}
const asText = (as) => as ? `AS${as.nummer ? ` ${as.nummer}` : ""} ${as.name}` : null;

// ---------- 4. Zuordnung zu bestehenden Einträgen ----------
const FUELL = new Set(["und", "der", "die", "das", "den", "dem", "des", "von", "vom", "mit", "unesco", "welterbe", "weltkulturerbe", "weltnaturerbe", "im", "am", "an", "in", "zu", "zum", "zur"]);
const tokens = (s) => new Set(schluessel(s).split(" ").filter((w) => w.length > 2 && !FUELL.has(w)));
const jaccard = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };

const zuordnung = new Map(); // gruppenKey -> { id, score }
const bewertung = (s, g) => {
  const gt = tokens(g.schildtext), st = tokens(s.schildtext), alle = tokens(`${s.titel} ${s.schildtext}`);
  const text = Math.max(jaccard(alle, gt), jaccard(st, gt));
  const aehnlich = (w) => [...gt].some((x) => x === w || (w.length >= 6 && x.length >= 6 && (x.startsWith(w.slice(0, 6)) || w.startsWith(x.slice(0, 6)))));
  const enthalten = st.size > 0 && [...st].every(aehnlich);
  const kmTreffer = s.tafeln.some((a) => g.tafeln.some((b) => b.km != null && Math.abs(a.km - b.km) < 0.6));
  const richtungBelegt = g.tafeln.every((b) => s.tafeln.some((a) => a.richtung === b.richtung));
  // Kilometer + Text passen → sicher; nur Text → nur, wenn die Fahrtrichtung im Eintrag noch nicht mit anderen km belegt ist
  const ok = kmTreffer ? text >= 0.34 || enthalten : !richtungBelegt && (text >= 0.7 || (enthalten && text >= 0.5));
  return { text, kmTreffer, score: text + (kmTreffer ? 0.35 : 0), ok };
};
// Eine Gruppe gehört zu höchstens einem Eintrag (dem mit der besten Bewertung); ein Eintrag kann mehrere Gruppen haben
// (z. B. „Dom zu Speyer“ und „Dom zu Speyer Weltkulturerbe“ in den beiden Fahrtrichtungen).
for (const s of schilder) for (const [k, g] of gruppen) {
  if (g.autobahn !== s.autobahn) continue;
  const b = bewertung(s, g);
  if (b.ok && (!zuordnung.has(k) || zuordnung.get(k).score < b.score)) zuordnung.set(k, { id: s.id, score: b.score });
}
const abgleich = [];
for (const s of schilder) {
  const meine = [...zuordnung].filter(([, z]) => z.id === s.id).map(([k, z]) => ({ g: gruppen.get(k), score: z.score }));
  const abw = [];
  const tafeln = meine.flatMap((m) => m.g.tafeln).filter((t) => t.km != null).sort((a, b) => a.km - b.km);
  const ha = meine.length ? hauptartikel(meine.sort((a, b) => b.score - a.score)[0].g) : null;
  const zielWp = ha?.info?.koord ?? ha?.info?.wd?.koord ?? null;
  if (meine.length) {
    const fmt = (l) => l.map((t) => `${t.richtung}: ${t.km}`).sort().join(", ");
    if (fmt(tafeln) !== fmt(s.tafeln)) abw.push(`Tafeln laut Wikipedia: ${fmt(tafeln)} – in schilder.json: ${fmt(s.tafeln) || "keine"}`);
    const texte = [...new Set(meine.map((m) => m.g.schildtext))];
    if (!texte.some((t) => schluessel(t) === schluessel(s.schildtext))) abw.push(`Schildtext laut Wikipedia: ${texte.map((t) => `„${t}“`).join(" / ")}`);
    if (zielWp && distKm(zielWp, s.koordinaten_ziel) > 3) abw.push(`Zielkoordinate weicht ${distKm(zielWp, s.koordinaten_ziel).toFixed(1)} km vom Wikipedia-Artikel „${ha.info.titel}“ ab`);
  }
  abgleich.push({
    id: s.id, autobahn: s.autobahn, titel: s.titel, status: s.status, gefunden: meine.length > 0,
    wikipedia: meine.length ? {
      schildtexte: [...new Set(meine.map((m) => m.g.schildtext))], tafeln,
      artikel: ha?.info?.titel ?? null, qid: ha?.info?.qid ?? null, koord: zielWp, bild: ha?.info?.wd?.p18 ?? null,
      unesco: Boolean(ha?.info?.wd?.welterbe), quelle: meine[0].g.quelle,
    } : null,
    anschlussstelle: naechsteAS(s.autobahn, s.koordinaten_ziel),
    abweichungen: abw,
  });
}

// ---------- 5. Kandidaten ----------
const kandidaten = [];
for (const [k, g] of gruppen) {
  if (zuordnung.has(k)) continue;
  const ha = hauptartikel(g);
  const koord = ha?.info?.koord ?? ha?.info?.wd?.koord ?? null;
  const richtungen = [...new Set(g.tafeln.map((t) => t.richtung))];
  kandidaten.push({
    autobahn: g.autobahn,
    slug: slugify(ha?.info?.titel && g.schildtext.length > 60 ? ha.info.titel : g.schildtext),
    schildtext: g.schildtext,
    titel_vorschlag: ha?.info?.titel ?? g.zeilen[0],
    richtung: richtungen.length > 1 ? "beide Richtungen" : richtungen[0],
    tafeln: g.tafeln.filter((t) => t.km != null).sort((a, b) => a.km - b.km),
    artikel: ha ? { titel: ha.info.titel, qid: ha.info.qid, url: `https://de.wikipedia.org/wiki/${encodeURIComponent(ha.info.titel.replace(/ /g, "_"))}` } : null,
    links: g.links.map((l) => l.ziel),
    koordinaten_ziel: koord,
    unesco: Boolean(ha?.info?.wd?.welterbe) || /UNESCO|Welterbe/i.test(g.schildtext),
    bild_datei: ha?.info?.wd?.p18 ?? null,
    anschlussstelle: naechsteAS(g.autobahn, koord),
    quellen: [{ titel: `Wikipedia: ${g.quelle.seite}`, url: g.quelle.url }],
    status: "ungeprüft",
    hinweis: [
      "Automatisch aus der Wikipedia-Liste übernommen; Text, Kategorie und Fahrtrichtung noch nicht redaktionell geprüft.",
      !koord ? "Keine Koordinaten im verlinkten Artikel." : null,
      g.tafeln.some((t) => t.km == null) ? "Mindestens eine Tafel ohne Kilometerangabe." : null,
    ].filter(Boolean).join(" "),
  });
}
kandidaten.sort((a, b) => Number(a.autobahn.slice(1)) - Number(b.autobahn.slice(1)) || (a.tafeln[0]?.km ?? 0) - (b.tafeln[0]?.km ?? 0));

const hinweisQuellen = {
  wikipedia: `${wp.lizenz}. Seiten: ${wp.seiten.map((s) => `${s.titel} (Rev. ${s.revid})`).join("; ")}`,
  osm: osm ? osm.lizenz : "nicht verwendet (data/import/osm.json fehlt)",
  wikidata: "Wikidata, CC0 1.0",
};
schreiben("data/import/kandidaten.json", { erzeugt: new Date().toISOString(), quellen: hinweisQuellen, anzahl: kandidaten.length, kandidaten });
schreiben("data/import/abgleich.json", { erzeugt: new Date().toISOString(), quellen: hinweisQuellen, eintraege: abgleich });

console.log(`✓ ${gruppen.size} Ziele aus ${wp.tafeln.length} Tafeln · ${zuordnung.size} bestehenden Einträgen zugeordnet · ${kandidaten.length} Kandidaten`);
const nicht = abgleich.filter((a) => !a.gefunden);
if (nicht.length) console.log(`  ohne Treffer in der Liste: ${nicht.map((a) => `${a.autobahn}/${a.titel}`).join(", ")}`);
