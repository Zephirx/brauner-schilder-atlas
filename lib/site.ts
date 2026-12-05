export const SITE = {
  name: "Brauner-Schilder-Atlas",
  kurz: "Schilder-Atlas",
  claim: "Was steht auf dem braunen Schild?",
  description:
    "Der Atlas der touristischen Unterrichtungstafeln an deutschen Autobahnen: Suche, Karte, Roadtrip-Planer und ehrliche Abstecher-Tipps.",
  /** Reihenfolge: NEXT_PUBLIC_SITE_URL → eigene Domain bei Vercel-Builds → lokal */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL ? "https://www.schilder-atlas.de" : "") ||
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
  /** Werbung: Google-AdSense-Publisher-ID (ca-pub-…). Banner erscheinen erst mit Anzeigenblock (adsenseSlot) und Einwilligung. */
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-9453281218636554",
  /** Standard-Anzeigenblock (data-ad-slot), falls eine Fläche keinen eigenen hat */
  adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT || "",
  /** Affiliate-Netzwerk Awin: eigene Publisher-ID und Advertiser-IDs (awinmid) der freigeschalteten Programme */
  awin: {
    publisher: process.env.NEXT_PUBLIC_AWIN_PUBLISHER || "3176951",
    programme: {
      check24: "9364",
    } as Record<string, string>,
  },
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

/** Awin-Deeplink: leitet über Awin auf `ziel` weiter, damit Buchungen der Partnerkennung zugeordnet werden */
export const awinLink = (programm: string, ziel: string) => {
  const mid = SITE.awin.programme[programm];
  if (!mid || !SITE.awin.publisher) return null;
  return `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${SITE.awin.publisher}&ued=${encodeURIComponent(ziel)}`;
};

export const absUrl = (path: string) => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
