import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutobahnBadge } from "@/components/AutobahnBadge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { IconAuto, IconInfo, IconPfeil, IconStern, IconTicket, IconUhr, KategorieIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MiniKarte } from "@/components/MiniKarte";
import { Reveal } from "@/components/Motion";
import { SchildBild } from "@/components/SchildBild";
import { SchildCard } from "@/components/SchildCard";
import { UngeprueftBadge, VerifiziertBadge, WelterbeBadge } from "@/components/StatusBadge";
import { TeilenButton } from "@/components/Teilen";
import { AdSlot, MietwagenBox, UebernachtenBox } from "@/components/Werbung";
import { alleSchilder, anriss, autobahnPfad, findeSchild, inDerNaehe, kurzListe, landPfad, schildPfad, streckenNachbarn } from "@/lib/data";
import { KATEGORIE_INFO } from "@/lib/kategorien";
import type { Schild } from "@/lib/schema";
import { absUrl } from "@/lib/site";

type Params = { params: Promise<{ autobahn: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return alleSchilder().map((s) => ({ autobahn: s.autobahn.toLowerCase(), slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { autobahn, slug } = await params;
  const s = findeSchild(autobahn, slug);
  if (!s) return {};
  const title = `${s.titel} – braunes Schild an der ${s.autobahn}`;
  const description = anriss(`${s.titel} (${s.ort}): ${s.beschreibung}`, 155);
  return {
    title, description,
    alternates: { canonical: schildPfad(s) },
    openGraph: { type: "article", title, description, url: schildPfad(s) },
    twitter: { card: "summary_large_image", title, description },
  };
}

const kmFmt = (k: number) => k.toLocaleString("de-DE", { maximumFractionDigits: 1 });

function jsonLd(s: Schild) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: s.titel,
    description: anriss(s.beschreibung, 300),
    url: absUrl(schildPfad(s)),
    image: s.bild ? s.bild.src : absUrl(`${schildPfad(s)}opengraph-image`),
    touristType: KATEGORIE_INFO[s.kategorie].label,
    isAccessibleForFree: s.eintritt === null ? undefined : !s.eintritt,
    geo: { "@type": "GeoCoordinates", latitude: s.koordinaten_ziel.lat, longitude: s.koordinaten_ziel.lng },
    address: { "@type": "PostalAddress", addressLocality: s.ort, addressRegion: s.bundesland, addressCountry: "DE" },
    hasMap: `https://www.openstreetmap.org/?mlat=${s.koordinaten_ziel.lat}&mlon=${s.koordinaten_ziel.lng}#map=13/${s.koordinaten_ziel.lat}/${s.koordinaten_ziel.lng}`,
    sameAs: s.quellen.filter((q) => q.url.includes("wikipedia.org/wiki/") && !q.url.includes("Liste_der")).map((q) => q.url),
  };
}

function Fakt({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line py-4">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-3">{label}</dt>
      <dd className="mt-1.5 text-[15px] text-fg">{children}</dd>
    </div>
  );
}

export default async function SchildSeite({ params }: Params) {
  const { autobahn, slug } = await params;
  const s = findeSchild(autobahn, slug);
  if (!s) notFound();
  const { davor, danach, weitere } = streckenNachbarn(s);
  const naehe = inDerNaehe(s, 3);
  const absaetze = s.beschreibung.split("\n\n");
  const kurz = (liste: Schild[]) => kurzListe(liste);
  const info = KATEGORIE_INFO[s.kategorie];

  return (
    <article>
      <JsonLd data={jsonLd(s)} />

      {/* ───── Hero ───── */}
      <header className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-erde text-creme sm:min-h-[82svh]">
        <SchildBild kategorie={s.kategorie} bild={s.bild} titel={s.titel} seed={s.id} gross priority credit className="!absolute inset-0 -z-10 h-full w-full" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8">
          <Breadcrumbs hell items={[{ name: s.autobahn, href: autobahnPfad(s.autobahn) }, { name: s.titel, href: schildPfad(s) }]} />
          <div className="einblenden mt-8 flex flex-wrap items-center gap-3">
            <AutobahnBadge name={s.autobahn} size="xl" />
            <div className="text-sm leading-snug text-white/85">
              <p className="font-semibold text-white">{s.richtung ?? "Fahrtrichtung noch nicht erfasst"}</p>
              <p>{s.tafeln.length ? s.tafeln.map((t) => `km ${kmFmt(t.km)}`).join(" · ") : "Kilometer noch nicht erfasst"}</p>
            </div>
          </div>
          <p className="kicker einblenden mt-8 !text-gold [animation-delay:80ms]">{info.label}</p>
          <h1 className="display mt-3 max-w-5xl text-[13vw] text-white sm:text-7xl lg:text-[104px]">{s.titel}</h1>
          <div className="einblenden mt-5 flex flex-wrap items-center gap-2 text-white/85 [animation-delay:180ms]">
            <span>{s.ort} · <Link href={landPfad(s.bundesland)} className="text-white/85 underline-offset-4 hover:underline">{s.bundesland}</Link></span>
            {s.unesco && <WelterbeBadge hell className="ml-1" />}
            {s.status === "ungeprüft" ? <UngeprueftBadge className="!border-white/40 !text-white/80" /> : <VerifiziertBadge className="!bg-gold/25 !text-white" />}
          </div>
          <TeilenButton titel={s.titel} text={`${s.titel} – braunes Schild an der ${s.autobahn}`} className="mt-6 border-white/30 bg-white/10 text-white backdrop-blur lg:hidden" />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 pt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16 lg:pt-16">
          <div className="min-w-0">
            {/* ───── Fakten ───── */}
            <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              <Fakt label="Schildtext"><span className="font-medium">„{s.schildtext}“</span></Fakt>
              <Fakt label="Autobahn"><Link href={autobahnPfad(s.autobahn)} className="inline-flex items-center gap-2 text-fg no-underline hover:underline"><AutobahnBadge name={s.autobahn} size="sm" /> {s.autobahn}</Link></Fakt>
              <Fakt label="Fahrtrichtung">{s.richtung ?? <span className="text-fg-3">noch nicht erfasst</span>}</Fakt>
              <Fakt label="Tafel bei">{s.tafeln.length ? s.tafeln.map((t, i) => <span key={i} className="block">km {kmFmt(t.km)}{t.richtung ? <span className="text-fg-3"> · {t.richtung}</span> : null}</span>) : <span className="text-fg-3">noch nicht erfasst</span>}</Fakt>
              <Fakt label="Nächste Ausfahrt zum Ziel">{s.anschlussstellen ?? <span className="text-fg-3">noch nicht erfasst</span>}</Fakt>
              <Fakt label="Bundesland"><Link href={landPfad(s.bundesland)} className="text-fg">{s.bundesland}</Link></Fakt>
            </dl>

            {/* ───── Lohnt sich der Abstecher? ───── */}
            <Reveal as="section" className="mt-12 overflow-hidden rounded-[28px] bg-bg-2 ring-1 ring-line">
              <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-center">
                <div className="text-center md:border-r md:border-line md:pr-10">
                  <p className="kicker">Abstecher-Index</p>
                  <p className="display mt-2 text-8xl text-fg">{s.abstecher_index}<span className="text-3xl text-fg-3">/5</span></p>
                  <p role="img" className="mt-1 flex justify-center gap-0.5 text-gold" aria-label={`${s.abstecher_index} von 5`}>
                    {Array.from({ length: 5 }, (_, i) => <IconStern key={i} size={18} className={i < s.abstecher_index ? "fill-current" : "opacity-30"} />)}
                  </p>
                </div>
                <div>
                  <h2 className="serif text-3xl font-semibold">Lohnt sich der Abstecher?</h2>
                  <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      [<IconAuto key="a" size={18} />, "Umweg", `~${s.abstecher_km} km`, "pro Strecke"],
                      [<IconUhr key="u" size={18} />, "Fahrzeit", `~${s.abstecher_min} min`, "pro Strecke"],
                      [<KategorieIcon key="k" kategorie={s.kategorie} size={18} />, "Besuch", s.besuchsdauer ?? "–", "Empfehlung"],
                      [<IconTicket key="t" size={18} />, "Eintritt", s.eintritt === null ? "unklar" : s.eintritt ? "ja" : "frei", s.eintritt ? "für Teile/Innen" : s.eintritt === false ? "Außenbereich/Kirche" : "bitte prüfen"],
                    ].map(([icon, l, w, sub]) => (
                      <div key={String(l)} className="rounded-2xl bg-card p-4 ring-1 ring-line">
                        <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">{icon}{l}</dt>
                        <dd className="serif mt-2 text-2xl font-semibold">{w}</dd>
                        <dd className="text-[11px] text-fg-3">{sub}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 flex gap-2 text-xs leading-relaxed text-fg-3">
                    <IconInfo size={14} className="mt-0.5 shrink-0" />
                    Der Index ist berechnet (Entfernung zur Autobahn, Welterbe-Status) und keine Besuchsbewertung. Umweg und Fahrzeit sind Schätzungen aus Luftlinie × 1,3.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* ───── Beschreibung ───── */}
            <section aria-labelledby="h-ueber" className="mt-14">
              <h2 id="h-ueber" className="kicker">Über das Ziel</h2>
              <div className="mt-5 max-w-[68ch] space-y-5 text-[18px] leading-[1.75] text-fg/90 first-of-type:[&>p:first-child]:first-letter:float-left first-of-type:[&>p:first-child]:first-letter:mr-3 first-of-type:[&>p:first-child]:first-letter:mt-1 first-of-type:[&>p:first-child]:first-letter:font-serif first-of-type:[&>p:first-child]:first-letter:text-[78px] first-of-type:[&>p:first-child]:first-letter:leading-[0.8] first-of-type:[&>p:first-child]:first-letter:text-gold-fg">
                {absaetze.slice(0, -1).map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <aside className="mt-8 max-w-[68ch] rounded-2xl border-l-[3px] border-gold bg-bg-2 px-5 py-4 text-[15px] leading-relaxed text-fg-2">
                <p className="kicker mb-1.5">Zum Schild</p>
                {absaetze.at(-1)}
              </aside>
              {s.hinweis && (
                <p className="mt-4 flex max-w-[68ch] gap-2 rounded-2xl border border-dashed border-line px-5 py-4 text-sm text-fg-2">
                  <IconInfo size={16} className="mt-0.5 shrink-0" /> {s.hinweis}
                </p>
              )}
            </section>

            {/* ───── Minikarte ───── */}
            <section aria-labelledby="h-lage" className="mt-14">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <h2 id="h-lage" className="serif text-3xl font-semibold">Lage</h2>
                <Link href={`/karte/?schild=${s.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-fg no-underline">Auf der großen Karte <IconPfeil size={15} /></Link>
              </div>
              <MiniKarte schild={[s.koordinaten_schild.lng, s.koordinaten_schild.lat]} ziel={[s.koordinaten_ziel.lng, s.koordinaten_ziel.lat]} titel={s.titel} autobahn={s.autobahn} />
              <p className="mt-3 text-xs text-fg-3">
                Ziel: {s.koordinaten_ziel.lat.toFixed(4)}, {s.koordinaten_ziel.lng.toFixed(4)} · Schild: {s.koordinaten_schild.lat.toFixed(2)}, {s.koordinaten_schild.lng.toFixed(2)} ({s.koordinaten_schild.genauigkeit})
              </p>
            </section>

            <AdSlot id="schild-inhalt" className="mt-14" />

            {/* ───── Quellen ───── */}
            <section aria-labelledby="h-quellen" className="mt-14">
              <h2 id="h-quellen" className="kicker">Quellen</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {s.quellen.map((q) => (
                  <li key={q.url}><a href={q.url} rel="noopener" className="text-fg-2 underline decoration-line hover:text-fg">{q.titel}</a></li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-fg-3">
                Status: <strong className="font-semibold text-fg-2">{s.status}</strong>. „Belegt“ heißt: Die Tafel ist in einer öffentlichen Liste mit Kilometerangabe dokumentiert – nicht vor Ort geprüft. Beschreibung in eigenen Worten.{" "}
                <Link href="/schild-melden/" className="text-gold-fg underline">Fehler melden</Link>
              </p>
            </section>
          </div>

          {/* ───── Seitenleiste ───── */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="flex gap-2">
              <TeilenButton titel={s.titel} text={`${s.titel} – braunes Schild an der ${s.autobahn}`} className="flex-1 justify-center border-fg bg-fg text-bg max-lg:hidden" />
              <a href={`https://www.openstreetmap.org/?mlat=${s.koordinaten_ziel.lat}&mlon=${s.koordinaten_ziel.lng}#map=14/${s.koordinaten_ziel.lat}/${s.koordinaten_ziel.lng}`} rel="noopener" target="_blank"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold text-fg no-underline">Route ↗</a>
            </div>
            <UebernachtenBox ort={s.ort} lat={s.koordinaten_ziel.lat} lng={s.koordinaten_ziel.lng} />
            <MietwagenBox />
            <AdSlot id="schild-seite" format="rechteck" />
          </aside>
        </div>

        {/* ───── Strecke ───── */}
        <section aria-labelledby="h-strecke" className="mt-24">
          <p className="kicker">Weiter auf der {s.autobahn}</p>
          <h2 id="h-strecke" className="display mt-3 text-5xl sm:text-6xl">Weitere Schilder auf dieser Strecke</h2>
          {davor.length + danach.length > 0 ? (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {[["Davor", davor, "niedrigere Kilometer"], ["Danach", danach, "höhere Kilometer"]].map(([label, liste, sub]) => (
                <div key={label as string}>
                  <p className="mb-4 flex items-baseline gap-2"><span className="serif text-2xl font-semibold">{label as string}</span><span className="text-sm text-fg-3">{sub as string}</span></p>
                  {(liste as Schild[]).length === 0 ? <p className="text-sm text-fg-3">Hier ist (noch) nichts erfasst.</p> : (
                    <ol className="space-y-3">
                      {(liste as Schild[]).map((x) => (
                        <li key={x.id}>
                          <Link href={schildPfad(x)} className="karte heb flex items-center gap-4 p-3 pr-5 no-underline">
                            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-erde text-creme dark:bg-[#4a2e19]"><KategorieIcon kategorie={x.kategorie} size={24} /></span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold text-fg">{x.titel}</span>
                              <span className="block text-xs text-fg-3">km {kmFmt(x.tafeln[0].km)} · {Math.abs(Math.round(x.tafeln[0].km - (s.tafeln[0]?.km ?? 0)))} km entfernt</span>
                            </span>
                            <IconPfeil size={16} className="text-fg-3" />
                          </Link>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{kurz(weitere).map((x) => <li key={x.id}><SchildCard s={x} /></li>)}</ul>
          )}
          <p className="mt-4 text-xs text-fg-3">Hinweis: Kilometrierung kann je nach Abschnitt und Bundesland neu beginnen.</p>
        </section>

        <section aria-labelledby="h-naehe" className="mt-20">
          <h2 id="h-naehe" className="serif text-3xl font-semibold">In der Nähe</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-3">
            {naehe.map(({ s: x, km }) => <li key={x.id}><SchildCard s={kurz([x])[0]} extra={`${km} km Luftlinie`} /></li>)}
          </ul>
        </section>
      </div>
    </article>
  );
}
