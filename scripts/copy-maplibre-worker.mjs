// MapLibre 6 lädt seinen Web-Worker als eigene Datei. Beim statischen Export wird sie nicht
// automatisch mitkopiert – daher legen wir sie versioniert unter /public/vendor ab.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
const v = JSON.parse(readFileSync(new URL("../node_modules/maplibre-gl/package.json", import.meta.url))).version;
mkdirSync(new URL("../public/vendor/", import.meta.url), { recursive: true });
copyFileSync(new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url), new URL(`../public/vendor/maplibre-gl-worker-${v}.mjs`, import.meta.url));
copyFileSync(new URL("../node_modules/maplibre-gl/dist/maplibre-gl.css", import.meta.url), new URL(`../public/vendor/maplibre-gl-${v}.css`, import.meta.url));
console.log(`✓ MapLibre-Worker ${v} nach public/vendor kopiert`);
