import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { alleEintraege, betrag, datumDE, eintragPfad, findeEintrag, landName, preisText, STATUS_INFO } from "@/lib/data";
import type { Eintrag } from "@/lib/schema";
import { SITE, absUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StatusBadge } from "@/components/StatusBadge";
import { Pfeifen } from "@/components/Pfeifen";
import { JsonLd } from "@/components/JsonLd";

// Domain so anzeigen, wie sie gespeichert ist (Umlaute statt Punycode)
const domain = (u: string) => u.replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/^www\./, "");

export const dynamicParams = false;
export function generateStaticParams() {
  return alleEintraege().map((e) => ({ slug: e.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = findeEintrag((await params).slug);
  if (!e) return {};
  const preis = preisText(e);
  const titel = `Orgelpfeifen-Patenschaft ${e.kirche}, ${e.ort}`;
  const beschreibung = [
    `Pate einer Orgelpfeife in ${e.kirche} (${e.ort}) werden`,
    preis ? `Patenschaften ${preis}` : null,
    e.urkunde ? "mit Urkunde" : null,
    `Status: ${STATUS_INFO[e.status].label}`,
  ].filter(Boolean).join(" · ") + ". Mit Quelle und Link zur offiziellen Seite.";
  return {
    title: titel,
    description: beschreibung,
    alternates: { canonical: eintragPfad(e) },
    openGraph: { title: titel, description: beschreibung, url: eintragPfad(e), type: "article" },
    // beendete Aktionen bleiben auffindbar, sollen aber nicht vorne ranken
    robots: e.status === "beendet" ? { index: false, follow: true } : undefined,
  };
}

const janein = (b: boolean | null) => (b === null ? <span className="text-anthrazit-2">unbekannt</span> : b ? "Ja" : "Nein");
const TYP = { offiziell: "Offizielle Quelle", presse: "Presse", drittseite: "Drittseite" } as const;

function Aktion({ e }: { e: Eintrag }) {
  const offizielle = e.quellen.find((q) => q.typ === "offiziell");
  if (e.kontakt_url)
    return { href: e.kontakt_url, label: "Zur offiziellen Seite / Gemeinde kontaktieren", extern: true };
  if (e.kontakt_email)
    return { href: `mailto:${e.kontakt_email}`, label: "Gemeinde per E-Mail kontaktieren", extern: false };
  if (offizielle) return { href: offizielle.url, label: "Zur offiziellen Quelle", extern: true };
  return { href: e.quellen[0].url, label: "Zum Bericht (Presse/Drittseite)", extern: true };
}

export default async function EintragSeite({ params }: Props) {
  const e = findeEintrag((await params).slug);
  if (!e) notFound();
  const cta = Aktion({ e });
  const preis = preisText(e);
  const region = [e.ort, e.bundesland && e.bundesland !== e.ort ? e.bundesland : null, landName(e)].filter(Boolean).join(", ");
  const naehe = alleEintraege().filter((x) => x.slug !== e.slug && x.bundesland && x.bundesland === e.bundesland).slice(0, 3);
  const fehlerMail = SITE.email
    ? `mailto:${SITE.email}?subject=${encodeURIComponent(`Korrektur: ${e.kirche}, ${e.ort} (${e.slug})`)}`
    : "/patenschaft-melden/";

  const fakten: [string, React.ReactNode][] = [
    ["Preis", preis ?? <span className="text-anthrazit-2">unbekannt</span>],
    ...(e.preisstufen.length ? [["Preisstufen", e.preisstufen.map((p) => betrag(p, e.waehrung)).join(" · ")] as [string, React.ReactNode]] : []),
    ...(e.preis_hinweis ? [["Zum Preis", e.preis_hinweis] as [string, React.ReactNode]] : []),
    ["Orgel", [e.orgel.name, e.orgel.erbauer].filter(Boolean).join(", ") || <span className="text-anthrazit-2">unbekannt</span>],
    ["Projekt", e.projekt_art ?? <span className="text-anthrazit-2">unbekannt</span>],
    ["Pfeifen insgesamt", e.pfeifen_gesamt?.toLocaleString("de-DE") ?? <span className="text-anthrazit-2">unbekannt</span>],
    ["Träger", e.gemeinde_traeger ?? <span className="text-anthrazit-2">unbekannt</span>],
    ["Urkunde", janein(e.urkunde)],
    ["Spendenbescheinigung", janein(e.spendenbescheinigung)],
    ["Als Geschenk", janein(e.als_geschenk)],
    ["Melodien / mehrere Töne", janein(e.melodien_moeglich)],
    ["Online-Übersicht freier Pfeifen", janein(e.online_pfeifenuebersicht)],
    ["Namensnennung", e.namensnennung.join(", ")],
    ["Einweihung / Projektende", datumDE(e.projektende_oder_einweihung) ?? <span className="text-anthrazit-2">unbekannt</span>],
  ];

  return (
    <article className="mx-auto max-w-6xl px-5 pt-8">
      <Breadcrumbs items={[{ name: "Orgelpfeifen", href: "/orgelpfeifen/" }, { name: `${e.kirche}, ${e.ort}`, href: eintragPfad(e) }]} />

      <header className="mt-8 grid gap-8 md:grid-cols-[1fr_20rem] md:items-end">
        <div>
          <p className="kicker">{region}</p>
          <h1 className="mt-3 text-4xl leading-tight text-wald sm:text-5xl">{e.kirche}</h1>
          {(e.orgel.name || e.orgel.erbauer) && (
            <p className="mt-3 font-serif text-xl text-anthrazit-2">{[e.orgel.name, e.orgel.erbauer && `Orgelbau ${e.orgel.erbauer}`].filter(Boolean).join(" · ")}</p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <StatusBadge status={e.status} />
            {preis && <span className="font-serif text-2xl text-anthrazit">{preis}</span>}
          </div>
        </div>
        <div className="flex h-40 items-end rounded-md bg-salbei px-6 pt-6" aria-hidden>
          <Pfeifen seed={e.slug} anzahl={11} className="h-full w-full" />
        </div>
      </header>

      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_20rem]">
        <div>
          {e.status !== "aktiv_offiziell" && (
            <p className="mb-8 border-l-2 border-messing bg-creme-2 px-5 py-4 text-[15px] leading-relaxed">
              <strong>{STATUS_INFO[e.status].label}:</strong> {STATUS_INFO[e.status].text}
            </p>
          )}
          {e.hinweis && <p className="text-lg leading-relaxed">{e.hinweis}</p>}

          <h2 className="mt-12 text-2xl text-wald">Auf einen Blick</h2>
          <dl className="mt-4 divide-y divide-linie border-y border-linie">
            {fakten.map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[14rem_1fr] sm:gap-4">
                <dt className="text-sm text-anthrazit-2">{k}</dt>
                <dd className="text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>

          {e.nachfragen.length > 0 && (
            <>
              <h2 className="mt-12 text-2xl text-wald">Was wir noch nicht wissen</h2>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] text-anthrazit-2 marker:text-messing">
                {e.nachfragen.map((n) => <li key={n}>{n}</li>)}
              </ul>
              <p className="mt-3 text-sm text-anthrazit-2">Wir fragen bei der Gemeinde nach. Bis dahin gilt: Im Zweifel direkt dort erkundigen.</p>
            </>
          )}

          <h2 className="mt-12 text-2xl text-wald">Quellen</h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            {e.quellen.map((q) => (
              <li key={q.url} className="leading-relaxed">
                <a href={q.url} target="_blank" rel="noopener noreferrer" className="break-words text-wald underline">{q.titel ?? domain(q.url)}</a>
                <span className="block text-sm text-anthrazit-2">
                  {TYP[q.typ]}{q.datum ? ` · Stand ${datumDE(q.datum)}` : " · Datum unbekannt"} · {domain(q.url)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-anthrazit-2">Zuletzt geprüft am {datumDE(e.geprueft_am)}.</p>
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <a href={cta.href} {...(cta.extern ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="block rounded bg-wald px-6 py-5 text-center text-lg font-semibold leading-snug text-creme no-underline shadow-sm transition hover:bg-wald-2">
            {cta.label} <span aria-hidden>→</span>
          </a>
          {e.kontakt_email && e.kontakt_url && (
            <p className="mt-3 text-center text-sm">oder per E-Mail: <a href={`mailto:${e.kontakt_email}`} className="text-wald underline">{e.kontakt_email}</a></p>
          )}
          <div className="mt-6 space-y-3 rounded border border-linie p-5 text-sm leading-relaxed text-anthrazit-2">
            <p><strong className="text-anthrazit">Symbolische Patenschaft:</strong> Sie spenden für die Orgel. Die Pfeife bleibt Eigentum der Gemeinde.</p>
            <p><strong className="text-anthrazit">Kein Geld über uns:</strong> {SITE.name} nimmt keine Spenden an. Bankverbindung und Formular finden Sie nur auf der offiziellen Seite.</p>
          </div>
          <p className="mt-4 text-center text-sm"><a href={fehlerMail} className="text-anthrazit-2 underline">Fehler oder neuen Stand melden</a></p>
        </aside>
      </div>

      {naehe.length > 0 && (
        <section className="mt-16 border-t border-linie pt-10">
          <h2 className="text-2xl text-wald">Weitere Patenschaften in {e.bundesland}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {naehe.map((x) => (
              <li key={x.slug}>
                <Link href={eintragPfad(x)} className="block rounded border border-linie p-4 no-underline transition hover:border-wald">
                  <span className="font-serif text-lg text-wald">{x.kirche}</span>
                  <span className="block text-sm text-anthrazit-2">{x.ort}</span>
                  <StatusBadge status={x.status} className="mt-2" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Church",
        name: e.kirche,
        url: absUrl(eintragPfad(e)),
        address: {
          "@type": "PostalAddress",
          addressLocality: e.ort,
          ...(e.plz ? { postalCode: e.plz } : {}),
          ...(e.bundesland ? { addressRegion: e.bundesland } : {}),
          addressCountry: e.land,
        },
        ...(e.kontakt_url ? { sameAs: [e.kontakt_url] } : {}),
        description: e.hinweis ?? undefined,
      }} />
    </article>
  );
}
