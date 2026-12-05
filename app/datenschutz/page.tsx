import type { Metadata } from "next";
import Link from "next/link";
import { ConsentLink } from "@/components/Consent";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Datenschutz", robots: { index: false, follow: true }, alternates: { canonical: "/datenschutz/" } };

function A({ nr, titel, children }: { nr: string; titel: string; children: React.ReactNode }) {
  return (
    <section className="mt-12" id={`abschnitt-${nr}`}>
      <h2 className="serif text-2xl font-semibold"><span className="mr-2 text-fg-3">{nr}</span>{titel}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-fg-2 [&_strong]:text-fg">{children}</div>
    </section>
  );
}

export default function Datenschutz() {
  const b = SITE.betreiber;
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6">
      <p className="kicker">Rechtliches</p>
      <h1 className="display mt-4 text-6xl sm:text-7xl">Datenschutz</h1>
      <p className="mt-6 text-fg-2">Stand: {SITE.datenschutzStand}. Diese Erklärung beschreibt, welche personenbezogenen Daten beim Besuch dieser Website verarbeitet werden – und welche nicht.</p>

      <A nr="1" titel="Verantwortlicher">
        <address className="not-italic">{b.name}<br />{b.strasse}<br />{b.ort}<br />{b.email ? <>E-Mail: <a href={`mailto:${b.email}`} className="text-gold-fg">{b.email}</a></> : "E-Mail: siehe Impressum"}</address>
        <p>Ein Datenschutzbeauftragter ist nicht bestellt, da keine gesetzliche Pflicht besteht.</p>
      </A>

      <A nr="2" titel="Das Wichtigste in Kürze">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Es gibt <strong>kein Benutzerkonto</strong> und kein Tracking zu Analysezwecken.</li>
          <li>Schriften werden <strong>vom eigenen Server</strong> geladen, nicht von Google.</li>
          <li>Karte, Ortssuche und Routenplanung rufen Dienste Dritter auf – dabei wird Ihre IP-Adresse an diese übertragen (Abschnitte 5–7).</li>
          <li>Werbung wird – falls aktiviert – <strong>nur nach Ihrer Einwilligung</strong> geladen (Abschnitt 9).</li>
          <li>Im Browser speichern wir nur Ihre Einstellungen (Hell/Dunkel, Einwilligung, zuletzt berechnete Routen).</li>
        </ul>
      </A>

      <A nr="3" titel="Hosting und Server-Logfiles">
        <p>
          Die Website wird bei <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, USA, gehostet. Beim Aufruf
          werden technisch notwendige Daten verarbeitet: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Referrer, Browser und
          Betriebssystem. Das ist erforderlich, um die Website auszuliefern und ihre Sicherheit zu gewährleisten.
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren, stabilen Betrieb). Mit Vercel
          besteht ein Vertrag zur Auftragsverarbeitung. Vercel ist unter dem EU-US Data Privacy Framework zertifiziert; ergänzend
          gelten Standardvertragsklauseln. Logdaten werden von Vercel nur für begrenzte Zeit gespeichert.
        </p>
      </A>

      <A nr="4" titel="Lokaler Speicher im Browser">
        <p>Wir nutzen den lokalen Speicher (localStorage) Ihres Browsers – keine Cookies – für:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><code>theme</code>: Ihre Wahl zwischen hellem und dunklem Design,</li>
          <li><code>bsa-consent</code>: Ihre Entscheidung zur Einwilligung in Werbung (mit Datum),</li>
          <li><code>bsa-routen</code>: bis zu zehn zuletzt berechnete Roadtrip-Routen, damit diese nicht erneut abgefragt werden müssen.</li>
        </ul>
        <p>
          Diese Daten verlassen Ihr Gerät nicht. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG (unbedingt erforderlich für den von
          Ihnen gewünschten Dienst). Sie können die Daten jederzeit über die Browsereinstellungen löschen.
        </p>
      </A>

      <A nr="5" titel="Karten (OpenFreeMap)">
        <p>
          Für Karten laden wir Kartenstil und Kartenkacheln von <strong>OpenFreeMap</strong> (tiles.openfreemap.org). Dabei wird Ihre
          IP-Adresse an den Betreiber übertragen, da sonst keine Karte angezeigt werden kann. Kartendaten © OpenStreetMap-Mitwirkende.
          Karten auf Detailseiten und auf der Startseite werden erst geladen, wenn sie in den sichtbaren Bereich scrollen.
        </p>
        <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer anschaulichen Darstellung der Standorte).</p>
      </A>

      <A nr="6" titel="Ortssuche im Roadtrip-Planer (Photon)">
        <p>
          Wenn Sie im Roadtrip-Planer einen Ort eintippen, wird der eingegebene Text zusammen mit Ihrer IP-Adresse an den Dienst
          <strong> Photon</strong> von komoot (photon.komoot.io) übermittelt, um passende Orte vorzuschlagen. Für die vorgegebenen
          Beispielstrecken und bekannte Großstädte erfolgt keine Abfrage.
        </p>
        <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Erbringung der von Ihnen angefragten Funktion) bzw. lit. f DSGVO.</p>
      </A>

      <A nr="7" titel="Routenberechnung (OSRM)">
        <p>
          Zur Berechnung der Strecke werden die Koordinaten von Start und Ziel sowie Ihre IP-Adresse an den öffentlichen
          Demo-Server des Open-Source-Projekts <strong>OSRM</strong> (router.project-osrm.org) übermittelt. Es werden keine Namen oder
          sonstigen Angaben übertragen. Bereits berechnete Strecken werden lokal gespeichert (Abschnitt 4).
        </p>
        <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Erbringung der von Ihnen angefragten Funktion).</p>
      </A>

      <A nr="8" titel="Formular „Schild melden“">
        <p>
          Wenn Sie ein Schild melden, verarbeiten wir die Angaben im Formular, ein ggf. hochgeladenes Foto und – falls angegeben –
          Ihre E-Mail-Adresse für Rückfragen. Die Übermittlung erfolgt über den Formular-Dienst <strong>Formspree</strong> (Formspree, Inc., USA),
          der die Nachricht an uns weiterleitet. Bitte laden Sie nur Fotos hoch, auf denen keine Personen oder Kfz-Kennzeichen erkennbar sind;
          eingebettete Standortdaten (EXIF) werden vor einer Veröffentlichung entfernt.
        </p>
        <p>
          Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie mit dem Absenden erteilen und jederzeit widerrufen
          können. Die Daten werden gelöscht, sobald die Meldung bearbeitet ist; veröffentlichte Fotos bleiben mit der von Ihnen gewählten
          Namensnennung bestehen, bis Sie der Veröffentlichung widersprechen.
        </p>
      </A>

      <A nr="9" titel="Werbung und Partnerlinks">
        <p>
          <strong>Google AdSense</strong> (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) wird nur geladen, wenn Sie
          über das Einwilligungsbanner zustimmen (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Google kann dabei Cookies setzen
          und Daten, auch in den USA, verarbeiten. Ohne Einwilligung sehen Sie nur neutrale Platzhalter.
          Ihre Entscheidung können Sie jederzeit ändern: <ConsentLink className="text-gold-fg underline" />.
        </p>
        <p>
          Als „Anzeige“ gekennzeichnete Links, etwa zu Unterkünften oder Mietwagen, sind <strong>Partnerlinks</strong>. Ein Teil davon
          läuft über das Partnernetzwerk <strong>Awin</strong> (AWIN AG, Eichhornstraße 3, 10785 Berlin), z. B. zu CHECK24. Auf dieser
          Website wird dafür nichts geladen; erst wenn Sie einen solchen Link anklicken, werden Sie über Awin zum Partner weitergeleitet.
          Awin und der Partner verarbeiten dabei Daten (u. a. IP-Adresse, Zeitpunkt, Partnerkennung, ggf. Cookies) nach ihren eigenen
          Datenschutzbestimmungen, um eine Buchung unserer Website zuordnen zu können.
        </p>
      </A>

      <A nr="10" titel="Ihre Rechte">
        <p>
          Sie haben das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18),
          Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO).
          Erteilte Einwilligungen können Sie jederzeit mit Wirkung für die Zukunft widerrufen.
        </p>
        <p>
          Sie können sich zudem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel beim Landesbeauftragten für den
          Datenschutz und die Informationsfreiheit Baden-Württemberg.
        </p>
      </A>

      <p className="mt-12 rounded-2xl border border-dashed border-line p-4 text-sm text-fg-3">
        Hinweis für den Betreiber: Diese Erklärung ist ein sorgfältig erstellter Entwurf und ersetzt keine Rechtsberatung. Bitte vor dem
        Livegang prüfen und anpassen, sobald Dienste hinzukommen oder wegfallen. <Link href="/impressum/" className="text-gold-fg underline">Impressum</Link>
      </p>
    </div>
  );
}
