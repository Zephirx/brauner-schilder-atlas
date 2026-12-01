// Übernimmt die Ergebnisse aus data/import/abgleich.json in data/schilder.json:
//  · Tafeln (Kilometer + Fahrtrichtung) laut Wikipedia-Liste, wo sie abweichen
//  · Wikipedia-Artikel des Ziels als zusätzliche Quelle
//  · Schlussabsatz der Beschreibung passend zu den neuen Tafeldaten
//  · Status „ungeprüft“ → „verifiziert“, wenn die Tafel mit Kilometer und Richtung in der Liste steht
//    (Ausnahmen und Einzelentscheidungen siehe ENTSCHEIDUNGEN)
// Aufruf: node scripts/import/abgleich-anwenden.mjs [--trocken]
import { lesen, schreiben, schluessel } from "./lib.mjs";
import { mitTafelAbsatz, woerter } from "./texte.mjs";

const trocken = process.argv.includes("--trocken");
const schilder = lesen("data/schilder.json");
const abgleich = new Map(lesen("data/import/abgleich.json").eintraege.map((e) => [e.id, e]));
const wp = lesen("data/import/wikipedia.json");

/** Einzelentscheidungen nach manueller Durchsicht des Abgleichs */
const ENTSCHEIDUNGEN = {
  // Liste A 2xx führt die Tafel an der A25 als „Sternwarte Schloss Bergedorf“ (km 4,3, Richtung Osten)
  "bsa-004": { manuell: (s) => {
    const t = wp.tafeln.find((t) => t.autobahn === "A25" && /Sternwarte/.test(t.text));
    return t && { tafeln: [{ richtung: t.richtung, km: t.km }], schildtext: t.zeilen.join(" · "), quelle: t.quelle };
  }, hinweis: null },
  // In keiner der Wikipedia-Listen enthalten – bleibt ungeprüft
  "bsa-009": { bleibt: true, hinweis: "In den Wikipedia-Listen der Unterrichtungstafeln (Stand Dezember 2026) nicht enthalten; Standort der Tafel, Kilometer und Fahrtrichtung weiter offen." },
  // Tafel bestätigt, aber das Ziel ist ein Thema, kein einzelner Ort
  "bsa-073": { bleibt: true, hinweis: "Tafel laut Wikipedia-Liste bei km 15,5 (Richtung Norden) und 15,6 (Richtung Süden) bestätigt. Die Tafel verweist allgemein auf die deutsche Teilung; welcher Gedenkort gemeint ist, ist offen – der Kartenpunkt liegt beim ehemaligen Kontrollpunkt Dreilinden." },
  // Regionen: Tafel bestätigt, Kartenpunkt bleibt ein ungefährer Mittelpunkt
  "bsa-027": { hinweis: "Ziel ist eine Region; der Kartenpunkt ist nur ein ungefährer Mittelpunkt." },
  "bsa-036": { hinweis: "Ziel ist eine Region; der Kartenpunkt ist nur ein ungefährer Mittelpunkt." },
  "bsa-045": { hinweis: "Ziel ist eine Region; der Kartenpunkt ist nur ein ungefährer Mittelpunkt." },
  "bsa-046": { hinweis: "Ziel ist eine Region; der Kartenpunkt ist nur ein ungefährer Mittelpunkt." },
  "bsa-052": { hinweis: "Ziel ist eine Region; der Kartenpunkt liegt in Freyburg." },
  "bsa-062": { hinweis: "Ziel ist eine Region; der Kartenpunkt ist nur ein ungefährer Mittelpunkt. Die Tafel „Bastei · Festung Königstein · Sächsische Schweiz“ (km 21,2) ist ein eigenes Ziel." },
  "bsa-023": { hinweis: "Auch an der A671 ausgeschildert." },
  "bsa-061": { hinweis: "Laut Reisemagazin die letzte Tafel vor der polnischen Grenze. Die Tafel bei km 85,2 gehört laut Wikipedia-Liste zum Schlesischen Museum zu Görlitz." },
};

const fmt = (l) => l.map((t) => `${t.richtung}|${t.km}`).sort().join(",");
const artikelUrl = (t) => `https://de.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
const log = [];

for (const s of schilder) {
  const e = abgleich.get(s.id);
  const ent = ENTSCHEIDUNGEN[s.id] ?? {};
  let wpTafeln = e?.wikipedia?.tafeln, schildtextNeu = null, quelle = e?.wikipedia?.quelle;
  if (ent.manuell) { const m = ent.manuell(s); if (m) ({ tafeln: wpTafeln, schildtext: schildtextNeu, quelle } = m); }
  if (!wpTafeln) { if ("hinweis" in ent) s.hinweis = ent.hinweis; continue; }
  const vorher = JSON.stringify(s);

  if (fmt(wpTafeln) !== fmt(s.tafeln)) {
    s.tafeln = [...wpTafeln].sort((a, b) => a.km - b.km);
    const r = [...new Set(s.tafeln.map((t) => t.richtung))];
    s.richtung = r.length > 1 ? "beide Richtungen" : r[0];
  }
  if (s.status === "ungeprüft") {
    if (!schildtextNeu && e?.wikipedia) {
      const zeilen = wp.tafeln.find((t) => t.autobahn === s.autobahn && e.wikipedia.schildtexte.includes(t.text))?.zeilen;
      if (zeilen && schluessel(zeilen.join(" ")) !== schluessel(s.schildtext)) schildtextNeu = zeilen.join(" · ");
    }
    if (schildtextNeu) s.schildtext = schildtextNeu;
    if (!ent.bleibt) s.status = "verifiziert";
  }
  if ("hinweis" in ent) s.hinweis = ent.hinweis;
  else if (s.status === "verifiziert") s.hinweis = null;

  // Quellen: Listenverweis auf die geprüfte Version, Zielartikel ergänzen
  const liste = s.quellen.find((q) => q.url.includes("Liste_der_Unterrichtungstafeln"));
  if (quelle) {
    if (liste) { liste.url = quelle.url; liste.titel = `Wikipedia: ${quelle.seite} (Version ${quelle.revid})`; }
    else s.quellen.unshift({ titel: `Wikipedia: ${quelle.seite} (Version ${quelle.revid})`, url: quelle.url });
  }
  const art = e?.wikipedia?.artikel;
  if (art && !s.quellen.some((q) => q.url === artikelUrl(art))) s.quellen.push({ titel: `Wikipedia: ${art}`, url: artikelUrl(art) });

  s.beschreibung = mitTafelAbsatz(s);
  if (woerter(s.beschreibung) > 300 || woerter(s.beschreibung) < 150) console.warn(`! ${s.id}: ${woerter(s.beschreibung)} Wörter`);
  if (JSON.stringify(s) !== vorher) log.push(`${s.id} ${s.autobahn} ${s.titel}: ${s.status}, Tafeln ${s.tafeln.map((t) => `${t.richtung ?? "?"} ${t.km}`).join(" / ")}`);
}

console.log(log.join("\n"));
console.log(`= ${log.length} Einträge geändert${trocken ? " (Trockenlauf, nichts geschrieben)" : ""}`);
if (!trocken) schreiben("data/schilder.json", schilder);
