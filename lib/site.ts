export const SITE = {
  name: "Brauner-Schilder-Atlas",
  kurz: "Schilder-Atlas",
  claim: "Was steht auf dem braunen Schild?",
  description:
    "Der Atlas der touristischen Unterrichtungstafeln an deutschen Autobahnen: Suche, Karte, Roadtrip-Planer und ehrliche Abstecher-Tipps.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "",
  /**
   * Optionales Hero-Foto. Nur Bilder mit freier Lizenz (z. B. Wikimedia Commons)
   * und mit sichtbarer Urheberangabe. Solange `null`, wird die eigene Illustration gezeigt.
   */
  heroBild: null as null | { src: string; urheber: string; lizenz: string; seite: string },
  /** Kartenstile von OpenFreeMap (frei, ohne API-Schlüssel) */
  kartenStil: {
    hell: "https://tiles.openfreemap.org/styles/positron",
    dunkel: "https://tiles.openfreemap.org/styles/dark",
  },
};

export const absUrl = (path: string) => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
