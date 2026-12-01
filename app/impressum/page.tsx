import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum", robots: { index: false, follow: true }, alternates: { canonical: "/impressum/" } };

function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="serif text-2xl font-semibold">{titel}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-fg-2">{children}</div>
    </section>
  );
}

export default function Impressum() {
  const b = SITE.betreiber;
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6">
      <p className="kicker">Rechtliches</p>
      <h1 className="display mt-4 text-6xl sm:text-7xl">Impressum</h1>

      <Abschnitt titel="Angaben gemäß § 5 DDG">
        <address className="not-italic text-fg">
          {b.name}<br />{b.strasse}<br />{b.ort}<br />{b.land}
        </address>
      </Abschnitt>

      <Abschnitt titel="Kontakt">
        {b.email
          ? <p>E-Mail: <a href={`mailto:${b.email}`} className="text-gold-fg">{b.email}</a></p>
          : <p className="rounded-xl border border-dashed border-gold/60 p-3 text-sm">E-Mail-Adresse folgt – bitte <code>NEXT_PUBLIC_KONTAKT_EMAIL</code> setzen (Pflichtangabe).</p>}
      </Abschnitt>

      <Abschnitt titel="Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV">
        <p>{b.name}, {b.strasse}, {b.ort}</p>
      </Abschnitt>

      <Abschnitt titel="Keine amtliche Quelle">
        <p>
          Der {SITE.name} ist ein privates, unabhängiges Projekt. Er steht in keiner Verbindung zur Autobahn GmbH des Bundes,
          zu Straßenbau- oder Straßenverkehrsbehörden. Alle Angaben zu Standorten, Kilometern und Fahrtrichtungen
          stammen aus öffentlich zugänglichen Quellen oder Meldungen und sind ohne Gewähr. Einträge mit dem Hinweis
          „ungeprüft“ sind ausdrücklich noch nicht bestätigt. Bitte niemals während der Fahrt die Website bedienen.
        </p>
      </Abschnitt>

      <Abschnitt titel="Haftung für Inhalte">
        <p>
          Die Inhalte wurden mit Sorgfalt erstellt. Für Richtigkeit, Vollständigkeit und Aktualität kann jedoch keine Gewähr
          übernommen werden. Als Diensteanbieter bin ich für eigene Inhalte nach den allgemeinen Gesetzen verantwortlich.
          Bei Bekanntwerden von Rechtsverletzungen werden die betreffenden Inhalte umgehend entfernt.
        </p>
      </Abschnitt>

      <Abschnitt titel="Haftung für Links">
        <p>
          Die Website enthält Links zu externen Websites, auf deren Inhalte ich keinen Einfluss habe. Für diese Inhalte ist
          stets der jeweilige Anbieter verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar;
          bei Bekanntwerden werden entsprechende Links entfernt. Mit „Anzeige“ gekennzeichnete Links können Partnerlinks sein.
        </p>
      </Abschnitt>

      <Abschnitt titel="Urheberrecht und Bildnachweise">
        <p>
          Texte und Illustrationen sind eigene Werke. Fotos stammen ausschließlich aus Wikimedia Commons unter freien Lizenzen
          oder von Nutzerinnen und Nutzern mit eingeräumten Rechten; Urheber und Lizenz stehen jeweils direkt am Bild.
          Kartendaten © OpenStreetMap-Mitwirkende (ODbL). Angaben zu Tafeln basieren teilweise auf den Listen der
          Unterrichtungstafeln in der deutschsprachigen Wikipedia (CC BY-SA 4.0); die Quellen sind beim jeweiligen Eintrag verlinkt.
          Amtliche Schildergrafiken oder Piktogramme werden nicht verwendet.
        </p>
      </Abschnitt>

      <Abschnitt titel="Verbraucherstreitbeilegung">
        <p>Ich bin nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
      </Abschnitt>

      <p className="mt-12 text-sm text-fg-3">Siehe auch: <Link href="/datenschutz/" className="text-gold-fg underline">Datenschutzerklärung</Link></p>
    </div>
  );
}
