export const SITE = {
  name: "Brauner-Schilder-Atlas",
  kurz: "Schilder-Atlas",
  claim: "Was steht auf dem braunen Schild?",
  description:
    "Der Atlas der touristischen Unterrichtungstafeln an deutschen Autobahnen: Suche, Karte, Roadtrip-Planer und ehrliche Abstecher-Tipps.",
  /** Reihenfolge: eigene Domain (NEXT_PUBLIC_SITE_URL) → von Vercel gesetzte Produktions-URL → lokal */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "https://formspree.io/f/xvkaezla",
  /** Angaben für Impressum und Datenschutz (Verantwortlicher) */
  betreiber: {
    name: "Pascal Ebersbach",
    strasse: "Panoramaweg 14",
    ort: "77955 Ettenheim",
    land: "Deutschland",
    /** Öffentliche Kontakt-E-Mail (Pflichtangabe nach § 5 DDG) – per NEXT_PUBLIC_KONTAKT_EMAIL überschreibbar */
    email: process.env.NEXT_PUBLIC_KONTAKT_EMAIL || "ebersbach.pascal@gmail.com",
  },
  /** Werbung: Google-AdSense-Publisher-ID (ca-pub-…). Leer = nur Platzhalter, kein Banner. */
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",
  /** Standard-Anzeigenblock (data-ad-slot), falls eine Fläche keinen eigenen hat */
  adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT || "",
  /** Affiliate: Booking.com-Partner-ID (aid). Leer = Platzhalter-Box. */
  bookingAid: process.env.NEXT_PUBLIC_BOOKING_AID || "",
  /** Stand der Datenschutzerklärung */
  datenschutzStand: "Dezember 2026",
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
