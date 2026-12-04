import type { Metadata } from "next";
import Link from "next/link";
import { alleEintraege, eintragPfad, preisText } from "@/lib/data";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Pfeifen } from "@/components/Pfeifen";

export const metadata: Metadata = {
  title: "Orgelpfeife verschenken – so funktioniert's",
  description: "Eine Orgelpfeifen-Patenschaft als Geschenk: Ablauf, Kosten, Urkunde auf den Namen der beschenkten Person, passende Töne finden und worauf Sie achten sollten.",
  alternates: { canonical: "/orgelpfeife-verschenken/" },
};

const FAQ: { frage: string; antwort: string }[] = [
  {
    frage: "Gehört die Pfeife dann der beschenkten Person?",
    antwort: "Nein. Eine Pfeifen-Patenschaft ist eine symbolische Spende. Die Pfeife bleibt Teil der Orgel und Eigentum der Gemeinde. Verschenkt wird die Verbindung zu „seinem“ oder „ihrem“ Ton und meist eine Urkunde.",
  },
  {
    frage: "Was kostet eine Orgelpfeife als Geschenk?",
    antwort: "Das legt jede Gemeinde selbst fest, meist nach Größe der Pfeife. In unserem Verzeichnis beginnen viele Patenschaften zwischen 10 und 50 Euro; große, sichtbare Prospektpfeifen kosten oft mehrere hundert bis einige tausend Euro.",
  },
  {
    frage: "Kann die Urkunde auf einen anderen Namen ausgestellt werden?",
    antwort: "Bei vielen Aktionen ja: Sie geben beim Bestellen den Namen der beschenkten Person an. Ob das geht, steht im Verzeichnis unter „Als Geschenk“ oder auf der Seite der Gemeinde.",
  },
  {
    frage: "Wer bekommt die Spendenbescheinigung?",
    antwort: "Die Person, die bezahlt. Denn steuerlich ist es Ihre Spende, nicht die der beschenkten Person. In Deutschland genügt bei Spenden bis 300 Euro an kirchliche Träger in der Regel der Kontoauszug als Nachweis; viele Gemeinden stellen trotzdem eine Bescheinigung aus. In Österreich und der Schweiz gelten eigene Regeln.",
  },
  {
    frage: "Wie lange dauert es, bis die Urkunde da ist?",
    antwort: "Meist wird die Urkunde nach Zahlungseingang verschickt, oft von Ehrenamtlichen. Planen Sie vor Weihnachten oder einem Geburtstag ein paar Wochen ein – oder kündigen Sie die Patenschaft mit einer selbst gestalteten Karte an.",
  },
];

export default function Ratgeber() {
  const beispiele = alleEintraege().filter((e) => e.als_geschenk && e.status === "aktiv_offiziell").slice(0, 6);
  return (
    <article className="mx-auto max-w-3xl px-5 pt-8">
      <Breadcrumbs items={[{ name: "Orgelpfeife verschenken", href: "/orgelpfeife-verschenken/" }]} />
      <p className="kicker mt-8">Ratgeber</p>
      <h1 className="mt-3 text-4xl leading-tight text-wald sm:text-5xl">Orgelpfeife verschenken – so funktioniert’s</h1>
      <p className="mt-5 text-xl leading-relaxed text-anthrazit-2">
        Ein Geschenk, das man hören kann: Mit einer Pfeifen-Patenschaft unterstützen Sie den Bau oder die Restaurierung einer Orgel – und die beschenkte Person hat „ihren“ Ton in der Kirche.
      </p>
      <div className="mt-8 flex h-32 items-end rounded-md bg-salbei px-8 pt-6" aria-hidden>
        <Pfeifen seed="ratgeber" anzahl={21} className="h-full w-full" />
      </div>

      <div className="prosa mt-4 text-[17px]">
        <h2>In fünf Schritten zum Geschenk</h2>
        <ol>
          <li><strong>Aktion finden.</strong> Suchen Sie im <Link href="/#verzeichnis">Verzeichnis</Link> nach einer Kirche, die der beschenkten Person etwas bedeutet: die Heimatgemeinde, die Hochzeitskirche, ein Lieblingsort. Achten Sie auf den Status „Aktiv“ und den Filter „als Geschenk möglich“.</li>
          <li><strong>Pfeife oder Ton auswählen.</strong> Viele Gemeinden zeigen online, welche Pfeifen noch frei sind. Sonst wählen Sie eine Preisstufe und die Gemeinde teilt eine Pfeife zu.</li>
          <li><strong>Auf der offiziellen Seite bestellen.</strong> Füllen Sie das Formular oder die Antwortkarte der Gemeinde aus und geben Sie den Namen der beschenkten Person für die Urkunde an.</li>
          <li><strong>Überweisen.</strong> Die Bankverbindung steht nur auf der Seite der Gemeinde. Der PatenAtlas nimmt kein Geld an und nennt bewusst keine Kontodaten, weil sie sich ändern können.</li>
          <li><strong>Urkunde überreichen.</strong> Die Urkunde nennt meist Register und Ton der Pfeife. Schön dazu: ein Besuch in der Kirche, wenn die Orgel erklingt.</li>
        </ol>

        <h2>Ideen: Welcher Ton passt?</h2>
        <ul>
          <li><strong>Initialen als Töne:</strong> Die Buchstaben A, B, C, D, E, F, G, H (und S für Es) sind Tonnamen. Aus „Anna“ wird A-A, aus „Bach“ das berühmte B-A-C-H.</li>
          <li><strong>Eine kleine Melodie:</strong> Manche Gemeinden vergeben Dreiklänge, Tonleitern oder die ersten Töne eines Lieblingslieds.</li>
          <li><strong>Eine Zahl:</strong> Wo Pfeifen durchnummeriert sind, passt die Pfeife zum Geburtstag – z. B. Nr. 1004 für den 10. April.</li>
          <li><strong>Groß oder klein:</strong> Die tiefen, großen Pfeifen sind teurer, die kleinen, hohen günstiger. Beide klingen bei jedem vollen Orgelakkord mit.</li>
        </ul>

        <h2>Darauf sollten Sie achten</h2>
        <ul>
          <li><strong>Stand prüfen:</strong> Viele Aktionen enden mit der Einweihung der Orgel. Bei „Stand unklar“ lohnt eine kurze Mail an die Gemeinde.</li>
          <li><strong>Namensnennung klären:</strong> Manche Gemeinden nennen Paten auf einer Tafel, in einem Patenbuch oder online. Fragen Sie die beschenkte Person im Zweifel vorher, oder wählen Sie eine anonyme Patenschaft.</li>
          <li><strong>Symbolisch, nicht Eigentum:</strong> Es gibt keinen Anspruch auf die Pfeife und keine Pflichten – es ist eine Spende mit schöner Geschichte.</li>
        </ul>
      </div>

      {beispiele.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl text-wald">Aktive Patenschaften, die sich verschenken lassen</h2>
          <ul className="mt-5 divide-y divide-linie border-y border-linie">
            {beispiele.map((e) => (
              <li key={e.slug} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <Link href={eintragPfad(e)} className="font-serif text-lg text-wald">{e.kirche}, {e.ort}</Link>
                <span className="text-sm text-anthrazit-2">{preisText(e) ?? "Preis auf Anfrage"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-14">
        <h2 className="text-2xl text-wald">Häufige Fragen</h2>
        <div className="mt-4 divide-y divide-linie border-y border-linie">
          {FAQ.map((f) => (
            <details key={f.frage} className="group py-4">
              <summary className="cursor-pointer list-none font-serif text-lg text-wald marker:hidden">
                <span className="mr-2 inline-block text-messing transition group-open:rotate-90">›</span>{f.frage}
              </summary>
              <p className="mt-2 pl-5 leading-relaxed text-anthrazit-2">{f.antwort}</p>
            </details>
          ))}
        </div>
      </section>

      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: f.antwort } })),
      }} />
    </article>
  );
}
