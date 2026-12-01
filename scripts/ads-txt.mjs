// Erzeugt public/ads.txt aus NEXT_PUBLIC_ADSENSE_CLIENT (von AdSense verlangt). Ohne ID wird keine Datei angelegt.
import { existsSync, rmSync, writeFileSync } from "node:fs";
const ziel = new URL("../public/ads.txt", import.meta.url);
const client = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim();
const pub = client.replace(/^ca-/, "");
if (/^pub-\d+$/.test(pub)) {
  writeFileSync(ziel, `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
  console.log(`✓ ads.txt für ${pub} erzeugt`);
} else if (existsSync(ziel)) {
  rmSync(ziel);
}
