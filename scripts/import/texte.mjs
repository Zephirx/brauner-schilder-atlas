// Erzeugt den standardisierten Schlussabsatz einer Beschreibung aus den Tafeldaten
// („Die braune Tafel für … steht laut unserer Quelle …“). So bleiben Text und Daten deckungsgleich,
// wenn sich Kilometer oder Fahrtrichtung durch einen Abgleich ändern.

const ZAHL = ["", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht"];
export const kmDe = (km) => String(km).replace(".", ",");
const richtungDe = (r) => !r ? "" : /Uhrzeigersinn/.test(r) ? ` ${r}` : ` in Fahrtrichtung ${r.replace(/^Richtung /, "")}`;
const tafelDe = (t) => `bei Kilometer ${kmDe(t.km)}${richtungDe(t.richtung)}`;

export function tafelAbsatz(s) {
  const t = [...s.tafeln];
  const satz = [];
  if (t.length === 0) satz.push(`Die braune Tafel für „${s.titel}“ steht laut unserer Quelle an der ${s.autobahn}; Kilometer und Fahrtrichtung haben wir noch nicht erfasst.`);
  else if (t.length === 1) satz.push(`Die braune Tafel für „${s.titel}“ steht laut unserer Quelle an der ${s.autobahn} ${tafelDe(t[0])}.`);
  else {
    const teile = t.map(tafelDe);
    satz.push(`An der ${s.autobahn} gibt es laut unserer Quelle ${ZAHL[t.length] ?? t.length} Tafeln für „${s.titel}“: ${teile.slice(0, -1).join(", ")} und ${teile.at(-1)}.`);
  }
  if (s.anschlussstellen) satz.push(`Die nächstgelegene Ausfahrt zum Ziel ist laut OpenStreetMap ${s.anschlussstellen}.`);
  satz.push(`Von der Autobahn bis ${s.ort} sind es nach unserer Schätzung rund ${s.abstecher_km} Kilometer Fahrstrecke – je nach Ausfahrt und Verkehr kann das abweichen.`);
  satz.push(s.status === "verifiziert"
    ? "Die Angaben stammen aus einer öffentlichen Liste und wurden nicht vor Ort überprüft."
    : "Einige Angaben zu diesem Schild sind noch ungeprüft; Hinweise und Fotos nehmen wir gern entgegen.");
  return satz.join(" ");
}

/** ersetzt den letzten Absatz, sofern er der Standardabsatz ist; sonst wird er angehängt */
export function mitTafelAbsatz(s) {
  const abs = s.beschreibung.trim().split(/\n\n/);
  if (/laut unserer Quelle an der A\d+|gibt es laut unserer Quelle/.test(abs.at(-1))) abs.pop();
  return [...abs, tafelAbsatz(s)].join("\n\n");
}

export const woerter = (s) => s.trim().split(/\s+/).length;
