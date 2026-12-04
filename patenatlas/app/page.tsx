import Link from "next/link";
import { alleEintraege, kurzListe, STATUS_INFO } from "@/lib/data";
import { STATUS } from "@/lib/schema";
import { Verzeichnis } from "@/components/Verzeichnis";
import { Pfeifen } from "@/components/Pfeifen";
import { StatusBadge } from "@/components/StatusBadge";

export default function Start() {
  const alle = alleEintraege();
  const aktiv = alle.filter((e) => e.status === "aktiv_offiziell").length;
  const laender = new Set(alle.map((e) => e.land)).size;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-linie bg-wald text-creme">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-0 pt-14 sm:pt-20 md:grid-cols-[1.15fr_1fr] md:items-end">
          <div className="pb-14 sm:pb-20">
            <p className="kicker !text-messing">Orgelpfeifen-Patenschaften in Deutschland, Österreich und der Schweiz</p>
            <h1 className="mt-5 text-5xl leading-[1.02] sm:text-6xl">
              Werde Pate einer <em className="not-italic text-messing">Orgelpfeife</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-creme/85">
              Viele Gemeinden finanzieren den Bau oder die Restaurierung ihrer Orgel mit Pfeifen-Patenschaften.
              Hier finden Sie die Aktionen an einem Ort, mit Preisen, Stand und dem Weg zur offiziellen Seite.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#verzeichnis" className="rounded bg-messing px-6 py-3 font-semibold text-wald no-underline transition hover:bg-[#cdb183]">Patenschaft finden</a>
              <Link href="/orgelpfeife-verschenken/" className="rounded border border-creme/40 px-6 py-3 text-creme no-underline transition hover:border-creme">Orgelpfeife verschenken</Link>
            </div>
            <dl className="mt-12 flex gap-10 text-sm text-creme/75">
              <div><dt>Einträge</dt><dd className="font-serif text-3xl text-creme">{alle.length}</dd></div>
              <div><dt>davon aktiv</dt><dd className="font-serif text-3xl text-creme">{aktiv}</dd></div>
              <div><dt>Länder</dt><dd className="font-serif text-3xl text-creme">{laender}</dd></div>
            </dl>
          </div>
          <Pfeifen seed="hero-prospekt" anzahl={17} className="hidden h-auto w-full md:block" />
        </div>
      </section>

      {/* Verzeichnis */}
      <section id="verzeichnis" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Verzeichnis</p>
            <h2 className="mt-2 text-3xl text-wald sm:text-4xl">Patenschaften finden</h2>
          </div>
          <p className="max-w-md text-sm text-anthrazit-2">
            Wir verlinken auf die Gemeinde und nehmen selbst kein Geld an. Jeder Eintrag nennt seine Quelle und das Datum der letzten Prüfung.
          </p>
        </div>
        <Verzeichnis eintraege={kurzListe()} />
      </section>

      {/* So funktioniert's + Status */}
      <section className="mx-auto mt-20 grid max-w-6xl gap-12 px-5 md:grid-cols-2">
        <div>
          <p className="kicker">Gut zu wissen</p>
          <h2 className="mt-2 text-3xl text-wald">Was eine Pfeifen-Patenschaft ist</h2>
          <div className="prosa text-[16px] text-anthrazit">
            <p>
              Eine Patenschaft ist eine <strong>symbolische Spende</strong>: Sie unterstützen den Bau oder die Restaurierung einer Orgel
              und „Ihre“ Pfeife steht dafür. Die Pfeife gehört weiterhin der Gemeinde, Sie erwerben <strong>kein Eigentum</strong>.
            </p>
            <p>
              Je nach Gemeinde gibt es eine Urkunde, eine Spendenbescheinigung und eine Nennung auf einer Tafel, in einem Patenbuch oder online.
              Die Bedingungen legt immer die Gemeinde fest, bitte prüfen Sie sie auf deren Seite.
            </p>
          </div>
        </div>
        <div>
          <p className="kicker">Status der Einträge</p>
          <h2 className="mt-2 text-3xl text-wald">Wie aktuell ist das?</h2>
          <ul className="mt-5 space-y-4">
            {STATUS.map((s) => (
              <li key={s} className="grid grid-cols-[11rem_1fr] items-start gap-4 text-[15px] leading-relaxed">
                <span><StatusBadge status={s} /></span>
                <span className="text-anthrazit-2">{STATUS_INFO[s].text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-anthrazit-2">
            Fehlt eine Patenschaft oder stimmt etwas nicht? <Link href="/patenschaft-melden/" className="text-wald underline">Hier melden</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
