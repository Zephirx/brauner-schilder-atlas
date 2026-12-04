// Prüft data/orgelpfeifen.json mit dem Zod-Schema aus lib/schema.ts.
// Aufruf: npm run validate   (läuft automatisch vor jedem Build)
//         npm run validate -- --alle   (zeigt alle Hinweise einzeln)
import { readFileSync } from "node:fs";
import { EintraegeSchema } from "../lib/schema.ts";

const daten = JSON.parse(readFileSync(new URL("../data/orgelpfeifen.json", import.meta.url), "utf8"));
const res = EintraegeSchema.safeParse(daten);

if (!res.success) {
  console.error(`✗ data/orgelpfeifen.json ist ungültig:\n`);
  for (const issue of res.error.issues) {
    const i = issue.path[0];
    const e = typeof i === "number" ? daten[i] : undefined;
    const wo = e ? `#${i} ${e.slug}` : String(issue.path.join("."));
    console.error(`  ${wo} → ${issue.path.slice(1).join(".") || "(Eintrag)"}: ${issue.message}`);
  }
  process.exit(1);
}

const heute = new Date();
const hinweise: string[] = [];
for (const e of res.data) {
  const alterTage = (heute.getTime() - new Date(e.geprueft_am).getTime()) / 86400000;
  if (alterTage > 180) hinweise.push(`${e.slug}: Prüfdatum älter als 6 Monate (${e.geprueft_am})`);
  if (!e.quellen.some((q) => q.typ === "offiziell")) hinweise.push(`${e.slug}: keine offizielle Quelle`);
  if (!e.kontakt_url) hinweise.push(`${e.slug}: keine Kontakt-URL`);
  if (e.status === "unklar" && e.nachfragen.length === 0) hinweise.push(`${e.slug}: Status „unklar“, aber nichts unter „nachfragen“`);
}

const z = (s: string) => res.data.filter((e) => e.status === s).length;
console.log(`✓ ${res.data.length} Einträge gültig · ${z("aktiv_offiziell")} aktiv · ${z("unklar")} unklar · ${z("vermutlich_beendet")} vermutlich beendet · ${z("beendet")} beendet`);
const zaehl = (t: string) => hinweise.filter((h) => h.includes(t)).length;
console.log(`  Hinweise: ${zaehl("keine offizielle")}× ohne offizielle Quelle, ${zaehl("Kontakt-URL")}× ohne Kontakt-URL, ${zaehl("Prüfdatum")}× Prüfung überfällig${process.argv.includes("--alle") ? "" : "  (Details: npm run validate -- --alle)"}`);
if (process.argv.includes("--alle")) for (const h of hinweise) console.log("  · " + h);
