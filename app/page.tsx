import Link from "next/link";
import { AbschnittKopf } from "@/components/Abschnitt";
import { AutobahnBadge } from "@/components/AutobahnBadge";
import { HeroLandschaft } from "@/components/HeroLandschaft";
import { IconKarte, IconPfeil, IconKamera } from "@/components/Icons";
import { KartenTeaserKarte } from "@/components/KartenTeaser";
import { KategorieKarussell } from "@/components/KategorieKarussell";
import { Reveal, Zaehler } from "@/components/Motion";
import { QuizTeaser } from "@/components/QuizTeaser";
import { Roadtrip } from "@/components/Roadtrip";
import { SchildDesTages } from "@/components/SchildDesTages";
import { Suche } from "@/components/Suche";
import { AdSlot, MietwagenBox } from "@/components/Werbung";
import { alleSchilder, autobahnen, bundeslaender, kurzListe, schildDesTagesIndex } from "@/lib/data";

export default function Start() {
  const schilder = alleSchilder();
  const kurz = kurzListe();
  const abs = autobahnen();
  const laender = bundeslaender();
  const suchItems = kurz.map(({ id, pfad, titel, ort, autobahn, bundesland, kategorie, schildtext }) => ({ id, pfad, titel, ort, autobahn, bundesland, kategorie, schildtext }));
  const quizSchild = kurz.find((s) => s.titel === "Wartburg") ?? kurz[0];
  const quizOptionen = [quizSchild.autobahn, "A7", "A9"].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  const ungeprueft = schilder.filter((s) => s.status === "ungeprüft").length;

  return (
    <>
      {/* ───────── 1 · Hero ───────── */}
      <section aria-labelledby="hero-titel" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <HeroLandschaft className="absolute inset-0 -z-10 h-full w-full" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-b from-transparent to-bg/90" />
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:px-8">
          <p className="kicker einblenden flex items-center gap-3"><span className="h-px w-8 bg-gold" /> Der Atlas der touristischen Unterrichtungstafeln</p>
          <h1 id="hero-titel" className="display mt-6 max-w-5xl text-[15vw] text-fg sm:text-[88px] lg:text-[124px]">
            Was steht auf dem <em className="font-normal italic text-[#8a4f1f] dark:text-gold">braunen</em> Schild?
          </h1>
          <p className="einblenden-lcp mt-6 max-w-xl text-lg leading-relaxed text-fg-2 [animation-delay:160ms] sm:text-xl">
            {schilder.length} Tafeln an {abs.length} Autobahnen – mit Geschichte, Abstecher-Check und deinem persönlichen Roadtrip.
          </p>
          <div className="einblenden mt-9 max-w-2xl [animation-delay:240ms]">
            <Suche items={suchItems} autobahnen={abs} laender={laender} gross />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              {["wartburg", "koelner-dom", "walhalla", "haithabu-und-danewerk"].map((slug) => {
                const s = kurz.find((x) => x.pfad.endsWith(`/${slug}/`));
                return s ? (
                  <Link key={slug} href={s.pfad} className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1.5 text-fg-2 no-underline ring-1 ring-line backdrop-blur transition hover:text-fg">
                    <AutobahnBadge name={s.autobahn} size="xs" /> {s.titel}
                  </Link>
                ) : null;
              })}
            </div>
          </div>
          <a href="#zahlen" className="mt-auto hidden w-fit items-center gap-3 self-start pt-16 text-sm font-medium text-fg-2 no-underline sm:flex">
            <span className="grid h-10 w-6 place-items-start justify-center rounded-full border-2 border-fg/30 pt-2"><span className="h-2 w-1 animate-bounce rounded-full bg-fg/60" /></span>
            Losfahren
          </a>
        </div>
      </section>

      {/* ───────── 2 · Zähler ───────── */}
      <section id="zahlen" aria-label="Zahlen" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="grid grid-cols-3 divide-x divide-line border-y border-line">
          {[[schilder.length, "Schilder", "erfasst"], [abs.length, "Autobahnen", "von A1 bis A115"], [laender.filter((l) => l.anzahl).length, "Bundesländer", "alle dabei"]].map(([n, l, sub]) => (
            <div key={String(l)} className="px-2 py-8 text-center sm:px-6 sm:py-12">
              <p className="display text-5xl text-fg sm:text-7xl lg:text-8xl"><Zaehler wert={Number(n)} /></p>
              <p className="mt-2 text-sm font-semibold text-fg sm:text-base">{l}</p>
              <p className="hidden text-sm text-fg-3 sm:block">{sub}</p>
            </div>
          ))}
        </Reveal>
        <p className="mt-4 text-center text-xs text-fg-3">
          Davon {schilder.length - ungeprueft} mit Kilometer-Beleg aus öffentlichen Listen, {ungeprueft} noch teilweise ungeprüft. Rund 3.400 Tafeln gibt es insgesamt – wir fangen gerade erst an.
        </p>
      </section>

      {/* ───────── 3 · Roadtrip ───────── */}
      <section id="roadtrip" aria-labelledby="roadtrip-titel" className="mx-auto mt-32 max-w-7xl scroll-mt-20 px-4 sm:mt-40 sm:px-6 lg:px-8">
        <AbschnittKopf id="roadtrip-titel" nr="01" kicker="Mein Roadtrip" titel={<>Was liegt auf <span className="gold-strich">deiner</span> Strecke?</>}
          text="Start und Ziel eingeben – wir zeigen dir alle braunen Schilder entlang der Route, in der Reihenfolge, in der sie auftauchen." />
        <Reveal><Roadtrip schilder={kurz} /></Reveal>
        <MietwagenBox className="mx-auto mt-8 max-w-xl" text="Ohne eigenes Auto unterwegs? Mietwagen für deinen Roadtrip bei vielen Anbietern vergleichen." />
      </section>

      {/* ───────── 4 · Schild des Tages ───────── */}
      <section aria-labelledby="sdt-titel" className="mx-auto mt-32 max-w-7xl px-4 sm:mt-40 sm:px-6 lg:px-8">
        <AbschnittKopf id="sdt-titel" nr="02" kicker="Heute auf dem Schild" titel="Schild des Tages" />
        <Reveal><SchildDesTages items={kurz} startIndex={schildDesTagesIndex(new Date(), kurz.length)} /></Reveal>
      </section>

      {/* ───────── 5 · Kategorien ───────── */}
      <section aria-labelledby="kat-titel" className="mx-auto mt-32 max-w-7xl px-4 sm:mt-40 sm:px-6 lg:px-8">
        <AbschnittKopf id="kat-titel" nr="03" kicker="Stöbern" titel={<>Burgen, Dome &amp; <em className="font-normal italic">Hochöfen</em></>}
          text="Von der Wikingersiedlung bis zum Schiffshebewerk: Wonach steht dir heute der Sinn?" />
        <Reveal><KategorieKarussell items={kurz} /></Reveal>
      </section>

      {/* ───────── 6 · Karte ───────── */}
      <section aria-labelledby="karte-titel" className="mx-auto mt-28 max-w-7xl px-4 sm:mt-36 sm:px-6 lg:px-8">
        <Reveal>
          <Link href="/karte/" className="group relative block min-h-[520px] overflow-hidden rounded-[32px] bg-bg-2 no-underline ring-1 ring-line sm:min-h-[600px]">
            <KartenTeaserKarte punkte={kurz.map((s) => s.schild)} />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-transparent sm:via-bg/50" />
            <div className="relative flex h-full min-h-[520px] max-w-xl flex-col justify-end p-7 sm:min-h-[600px] sm:p-12">
              <p className="kicker">04 — Karte</p>
              <h2 id="karte-titel" className="display mt-4 text-[44px] text-fg sm:text-7xl">Alle Schilder auf einen Blick.</h2>
              <p className="mt-5 text-lg text-fg-2">Vollbildkarte mit Filtern nach Autobahn und Kategorie – auf dem Handy mit praktischer Liste zum Hochziehen.</p>
              <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-fg px-6 py-3.5 font-semibold text-bg transition group-hover:gap-3">
                <IconKarte size={18} /> Karte öffnen <IconPfeil size={18} />
              </span>
            </div>
          </Link>
        </Reveal>
      </section>

      {/* ───────── 7 · Autobahnen ───────── */}
      <section aria-labelledby="ab-titel" className="mx-auto mt-32 max-w-7xl px-4 sm:mt-40 sm:px-6 lg:px-8">
        <AbschnittKopf id="ab-titel" nr="05" kicker="Nach Autobahn" titel="Deine Autobahn." rechts={
          <Link href="/autobahnen/" className="inline-flex items-center gap-2 text-sm font-semibold text-fg no-underline">Alle Autobahnen <IconPfeil size={16} /></Link>
        } />
        <Reveal as="div" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {abs.map((a) => (
            <Link key={a.slug} href={`/${a.slug}/`} className="karte heb group flex items-center gap-4 p-4 no-underline">
              <AutobahnBadge name={a.name} size="lg" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-fg">{a.anzahl} {a.anzahl === 1 ? "Schild" : "Schilder"}</span>
                <span className="block truncate text-xs text-fg-3">{a.laender.join(", ")}</span>
              </span>
            </Link>
          ))}
        </Reveal>
      </section>

      <div className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8"><AdSlot id="start-mitte" /></div>

      {/* ───────── 8 · Quiz ───────── */}
      <section aria-label="Quiz" className="relative mt-24 overflow-hidden bg-erde py-24 text-creme sm:py-32 dark:bg-[#1c120a]">
        <div aria-hidden className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-gold/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <QuizTeaser frage={{ s: quizSchild, optionen: quizOptionen }} />
        </div>
      </section>

      {/* ───────── 9 · Mitmachen ───────── */}
      <section className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-8 rounded-[32px] border border-line p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <p className="kicker">Mitmachen</p>
            <h2 className="display mt-3 text-4xl text-fg sm:text-5xl">Dein Schild fehlt noch?</h2>
            <p className="mt-3 max-w-xl text-fg-2">Rund 3.400 Tafeln stehen an Deutschlands Autobahnen. Hilf mit, den Atlas zu vervollständigen – mit Foto vom Beifahrersitz oder Parkplatz.</p>
          </div>
          <Link href="/schild-melden/" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-fg px-6 py-3.5 font-semibold text-bg no-underline"><IconKamera size={18} /> Schild melden</Link>
        </Reveal>
      </section>
    </>
  );
}
