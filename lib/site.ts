export const SITE = {
  name: "Brauner-Schilder-Atlas",
  shortName: "Schilder-Atlas",
  description:
    "Verzeichnis der touristischen Unterrichtungstafeln (braune Schilder) an deutschen Autobahnen – mit Karte, Suche und Abstecher-Tipps.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  locale: "de_DE",
  /**
   * Platzhalter-Einträge werden mit `noindex` ausgeliefert und nicht in die
   * sitemap.xml aufgenommen, damit Suchmaschinen keine Demo-Daten indexieren.
   * Sobald echte, geprüfte Einträge vorliegen, werden diese automatisch indexiert.
   */
  indexPlaceholders: false,
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "",
};

export function absUrl(path: string) {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
