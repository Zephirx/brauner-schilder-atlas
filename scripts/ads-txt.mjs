// Erzeugt public/ads.txt aus NEXT_PUBLIC_ADSENSE_CLIENT bzw. der Standard-ID aus lib/site.ts (von AdSense verlangt).
import { existsSync, rmSync, writeFileSync } from "node:fs";
const ziel = new URL("../public/ads.txt", import.meta.url);
const client = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-9453281218636554").trim();
const pub = client.replace(/^ca-/, "");
if (/^pub-\d+$/.test(pub)) {
  writeFileSync(ziel, `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
  console.log(`✓ ads.txt für ${pub} erzeugt`);
} else if (existsSync(ziel)) {
  rmSync(ziel);
}
