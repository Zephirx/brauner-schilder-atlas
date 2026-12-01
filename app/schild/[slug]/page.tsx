import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PlatzhalterBanner } from "@/components/PlatzhalterHinweis";
import { SchildBild } from "@/components/SchildBild";
import { AutobahnBadge, SchildKarte } from "@/components/SchildKarte";
import { AdSlot, AffiliateBox } from "@/components/Werbung";
import { getAlleSchilder, getNachbarn, getSchild, istIndexierbar, slugify, type Schild } from "@/lib/schilder";
import { absUrl } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAlleSchilder().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const s = getSchild((await params).slug);
  if (!s) return {};
  const title = `${s.title} – ${s.autobahn} ${s.richtung}`;
  const description = `Braunes Schild an der ${s.autobahn} (${s.richtung}), ${s.bundesland}: Was ist „${s.title}“ und lohnt sich der Abstecher? ${s.beschreibung}`.slice(0, 160);
  const url = `/schild/${s.slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: istIndexierbar(s) ? undefined : { index: false, follow: true },
    openGraph: {
      type: "article", title, description, url,
      images: s.foto ? [{ url: s.foto.src, alt: s.foto.alt }] : undefined,
    },
  };
}

function Sterne({ wert }: { wert: number }) {
  return (
    <span aria-label={`${wert} von 5`} className="text-amber-500">
      {"★".repeat(wert)}<span className="text-stone-300">{"★".repeat(5 - wert)}</span>
    </span>
  );
}

function jsonLd(s: Schild) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: s.title,
    description: s.beschreibung,
    url: absUrl(`/schild/${s.slug}/`),
    image: s.foto ? absUrl(s.foto.src) : undefined,
    touristType: s.kategorie,
    geo: { "@type": "GeoCoordinates", latitude: s.koordinaten.lat, longitude: s.koordinaten.lng },
    address: { "@type": "PostalAddress", addressLocality: s.ort, addressRegion: s.bundesland, addressCountry: "DE" },
    hasMap: `https://www.openstreetmap.org/?mlat=${s.koordinaten.lat}&mlon=${s.koordinaten.lng}#map=13/${s.koordinaten.lat}/${s.koordinaten.lng}`,
  };
}

export default async function SchildPage({ params }: Params) {
  const s = getSchild((await params).slug);
  if (!s) notFound();
  const { lat, lng } = s.koordinaten;
  const nachbarn = getNachbarn(s);
  const abSlug = slugify(s.autobahn);
  const blSlug = slugify(s.bundesland);

  return (
    <article>
      <Breadcrumbs items={[
        { name: s.autobahn, href: `/autobahn/${abSlug}/` },
        { name: s.title, href: `/schild/${s.slug}/` },
      ]} />
      <JsonLd data={jsonLd(s)} />

      {s.placeholder && <div className="mb-4"><PlatzhalterBanner /></div>}

      <header>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <AutobahnBadge name={s.autobahn} />
          <span className="text-stone-600">{s.richtung}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold leading-tight text-braun-800 sm:text-3xl">{s.title}</h1>
        <p className="mt-1 text-stone-600">{s.ort} · {s.bundesland} · {s.kategorie}</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <SchildBild schild={s} />

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-stone-200 bg-white p-4 text-sm">
            <dt className="font-medium text-stone-500">Schildtext</dt><dd>{s.schildText}</dd>
            <dt className="font-medium text-stone-500">Autobahn</dt>
            <dd><Link href={`/autobahn/${abSlug}/`}>{s.autobahn}</Link></dd>
            <dt className="font-medium text-stone-500">Fahrtrichtung</dt><dd>{s.richtung}</dd>
            <dt className="font-medium text-stone-500">Abschnitt</dt><dd>{s.abschnitt}</dd>
            <dt className="font-medium text-stone-500">Bundesland</dt>
            <dd><Link href={`/bundesland/${blSlug}/`}>{s.bundesland}</Link></dd>
            <dt className="font-medium text-stone-500">Koordinaten</dt>
            <dd>
              <span className="font-mono">{lat.toFixed(5)}, {lng.toFixed(5)}</span>
              {!s.koordinaten.genau && <span className="ml-1 text-amber-700">(ungefähr)</span>}
            </dd>
            {s.zuletztGeprueft && (<><dt className="font-medium text-stone-500">Geprüft</dt><dd>{s.zuletztGeprueft}</dd></>)}
          </dl>

          <section className="mt-8" aria-labelledby="h-beschreibung">
            <h2 id="h-beschreibung" className="text-xl font-semibold">Über die Sehenswürdigkeit</h2>
            <p className="mt-2 leading-relaxed text-stone-800">{s.beschreibung}</p>
          </section>

          <section className="mt-8 rounded-lg border border-braun-200 bg-braun-50 p-5" aria-labelledby="h-abstecher">
            <h2 id="h-abstecher" className="text-xl font-semibold">Lohnt sich ein Abstecher?</h2>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <p>Bewertung: {s.abstecher.bewertung ? <Sterne wert={s.abstecher.bewertung} /> : <span className="text-stone-500">noch keine</span>}</p>
              <p>Umweg: {s.abstecher.umwegMinuten ? `ca. ${s.abstecher.umwegMinuten} Min.` : <span className="text-stone-500">unbekannt</span>}</p>
            </div>
            <p className="mt-3 text-stone-800">{s.abstecher.fazit}</p>
          </section>

          <AdSlot id="schild-inhalt" />

          <section aria-labelledby="h-karte">
            <h2 id="h-karte" className="text-xl font-semibold">Lage</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/karte/?schild=${s.slug}`} className="rounded-lg bg-braun-600 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-braun-700">
                Auf der Atlas-Karte zeigen
              </Link>
              <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=13/${lat}/${lng}`} rel="noopener" target="_blank"
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm no-underline hover:bg-stone-50">
                In OpenStreetMap öffnen ↗
              </a>
            </div>
          </section>

          {s.quellen.length > 0 && (
            <section className="mt-8" aria-labelledby="h-quellen">
              <h2 id="h-quellen" className="text-lg font-semibold">Quellen</h2>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {s.quellen.map((q) => <li key={q.url}><a href={q.url} rel="noopener">{q.titel}</a></li>)}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <AffiliateBox ort={s.ort} lat={lat} lng={lng} />
          <AdSlot id="schild-sidebar" format="rechteck" />
          <p className="text-sm text-stone-600">
            Fehler entdeckt oder eigenes Foto? <Link href="/schild-melden/">Hier melden</Link>.
          </p>
        </aside>
      </div>

      <section className="mt-10" aria-labelledby="h-nachbarn">
        <h2 id="h-nachbarn" className="mb-3 text-xl font-semibold">Schilder in der Nähe</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {nachbarn.map((n) => (
            <SchildKarte key={n.slug} extra={`ca. ${n.distanzKm} km Luftlinie`} s={{
              slug: n.slug, title: n.title, autobahn: n.autobahn, richtung: n.richtung, bundesland: n.bundesland,
              ort: n.ort, kategorie: n.kategorie, placeholder: n.placeholder, lat: n.koordinaten.lat, lng: n.koordinaten.lng,
            }} />
          ))}
        </ul>
      </section>
    </article>
  );
}
