// Prüft data/schilder.json mit dem zod-Schema aus lib/schema.ts.
// Aufruf: npm run validate   (läuft automatisch vor jedem Build)
import { readFileSync } from "node:fs";
import { SchilderSchema } from "../lib/schema.ts";

const daten = JSON.parse(readFileSync(new URL("../data/schilder.json", import.meta.url), "utf8"));
const res = SchilderSchema.safeParse(daten);

const warnungen: string[] = [];
if (Array.isArray(daten)) {
  for (const s of daten) {
    const id = `${s.autobahn ?? "?"}/${s.slug ?? "?"}`;
    if (!s.bild) warnungen.push(`${id}: kein Bild (Platzhalter-Verlauf wird angezeigt)`);
    if (s.status === "verifiziert" && (!s.tafeln || s.tafeln.length === 0)) warnungen.push(`${id}: „verifiziert“, aber ohne Kilometerangabe`);
    if (!s.anschlussstellen) warnungen.push(`${id}: Anschlussstellen fehlen`);
    if ((s.quellen ?? []).length < 2) warnungen.push(`${id}: nur ${(s.quellen ?? []).length} Quelle`);
  }
}

if (!res.success) {
  console.error(`✗ data/schilder.json ist ungültig:\n`);
  for (const issue of res.error.issues) {
    const i = issue.path[0];
    const s = typeof i === "number" ? daten[i] : undefined;
    const wo = s ? `#${i} ${s.autobahn}/${s.slug}` : String(issue.path.join("."));
    console.error(`  ${wo} → ${issue.path.slice(1).join(".") || "(Eintrag)"}: ${issue.message}`);
  }
  process.exit(1);
}

const n = res.data.length;
const ungeprueft = res.data.filter((s) => s.status === "ungeprüft").length;
console.log(`✓ ${n} Schilder gültig · ${n - ungeprueft} verifiziert · ${ungeprueft} ungeprüft`);
const kurz = process.argv.includes("--alle") ? warnungen : [];
const zaehl = (t: string) => warnungen.filter((w) => w.includes(t)).length;
console.log(`  Hinweise: ${zaehl("kein Bild")}× ohne Bild, ${zaehl("Anschlussstellen")}× ohne Anschlussstellen, ${zaehl("nur ")}× nur eine Quelle${process.argv.includes("--alle") ? "" : "  (Details: npm run validate -- --alle)"}`);
for (const w of kurz) console.log("  · " + w);
