export const SITE = {
  name: "PatenAtlas",
  claim: "Orgelpfeifen-Patenschaften finden",
  description:
    "Verzeichnis von Orgelpfeifen-Patenschaften in Deutschland, Österreich und der Schweiz – mit Status, Preisspannen und Link zur offiziellen Seite der Gemeinde.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://patenatlas.de").replace(/\/$/, ""),
  /** Adresse für Meldungen und Korrekturen – vor dem Livegang eintragen */
  email: process.env.NEXT_PUBLIC_KONTAKT_EMAIL ?? "",
};

export const absUrl = (pfad: string) => `${SITE.url}${pfad.startsWith("/") ? pfad : `/${pfad}`}`;
