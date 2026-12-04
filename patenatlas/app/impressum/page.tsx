import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum & Datenschutz", robots: { index: false, follow: true } };

// TODO vor dem Livegang: Angaben nach § 5 DDG (Name, Anschrift, Kontakt) eintragen.
export default function Impressum() {
  return (
    <div className="prosa mx-auto max-w-3xl px-5 pt-12">
      <h1 className="text-4xl text-wald">Impressum &amp; Datenschutz</h1>
      <h2>Impressum</h2>
      <p className="rounded border border-dashed border-messing p-4">Angaben gemäß § 5 DDG folgen vor der Veröffentlichung (Name, Anschrift, E-Mail).</p>
      {SITE.email && <p>E-Mail: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>}
      <h2>Haftung für Links</h2>
      <p>
        {SITE.name} verlinkt auf Seiten von Kirchengemeinden, Fördervereinen und Medien. Für deren Inhalte sind die jeweiligen Betreiber verantwortlich.
        Alle Angaben im Verzeichnis sind mit Quelle und Prüfdatum versehen, können aber veraltet sein. Maßgeblich ist immer die Gemeinde.
      </p>
      <h2>Datenschutz</h2>
      <p>
        Diese Website ist eine statische Seite ohne Benutzerkonten, ohne Tracking und ohne Cookies. Das Meldeformular sendet nichts an einen Server,
        sondern öffnet Ihr eigenes Mailprogramm. Beim Abruf der Seite verarbeitet der Hosting-Anbieter (Vercel) technisch notwendige Daten wie die IP-Adresse.
      </p>
    </div>
  );
}
