"use client";

import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import type { SchildKurz } from "@/lib/data";
import { AutobahnBadge } from "./AutobahnBadge";
import { BraunesSchild } from "./BraunesSchild";
import { IconHaken, IconPfeil, IconX } from "./Icons";

type Frage =
  | { typ: "autobahn"; s: SchildKurz; optionen: string[] }
  | { typ: "ziel"; s: SchildKurz; optionen: SchildKurz[] };

function mischen<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

function erzeugeFragen(items: SchildKurz[], n = 10): Frage[] {
  const pool = mischen(items).slice(0, n);
  const abs = [...new Set(items.map((s) => s.autobahn))];
  return pool.map((s, i) => {
    if (i % 2 === 0) {
      return { typ: "autobahn", s, optionen: mischen([s.autobahn, ...mischen(abs.filter((a) => a !== s.autobahn)).slice(0, 2)]) };
    }
    const andere = mischen(items.filter((x) => x.id !== s.id && x.titel !== s.titel && x.kategorie === s.kategorie)).slice(0, 2);
    return { typ: "ziel", s, optionen: mischen([s, ...andere]) };
  });
}

export function Quiz({ items }: { items: SchildKurz[] }) {
  const [fragen, setFragen] = useState<Frage[] | null>(null);
  const [i, setI] = useState(0);
  const [wahl, setWahl] = useState<string | null>(null);
  const [punkte, setPunkte] = useState(0);
  const neu = useCallback(() => { setFragen(erzeugeFragen(items)); setI(0); setWahl(null); setPunkte(0); }, [items]);
  useEffect(() => { neu(); }, [neu]);
  if (!fragen) return <div className="h-[520px]" />;

  const fertig = i >= fragen.length;
  if (fertig) {
    const text = punkte >= 9 ? "Autobahn-Legende!" : punkte >= 6 ? "Starke Beifahrer-Leistung." : punkte >= 3 ? "Da geht noch was." : "Mehr aus dem Fenster schauen!";
    return (
      <m.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="karte mx-auto max-w-xl p-10 text-center">
        <p className="kicker">Ergebnis</p>
        <p className="display mt-4 text-[120px] leading-none">{punkte}<span className="text-4xl text-fg-3">/{fragen.length}</span></p>
        <p className="serif mt-4 text-3xl font-semibold">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={neu} className="rounded-full bg-fg px-6 py-3 font-semibold text-bg">Nochmal spielen</button>
          <Link href="/karte/" className="rounded-full border border-line px-6 py-3 font-semibold text-fg no-underline">Zur Karte</Link>
        </div>
      </m.div>
    );
  }

  const f = fragen[i];
  const richtigKey = f.typ === "autobahn" ? f.s.autobahn : f.s.id;
  const antworten = (key: string) => { if (wahl) return; setWahl(key); if (key === richtigKey) setPunkte((p) => p + 1); };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center gap-4">
        <span className="text-sm font-semibold tabular-nums text-fg-2">{i + 1} / {fragen.length}</span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-2"><m.div className="h-full rounded-full bg-gold" animate={{ width: `${((i + (wahl ? 1 : 0)) / fragen.length) * 100}%` }} /></div>
        <span className="text-sm font-semibold tabular-nums text-gold-fg">{punkte} Punkte</span>
      </div>
      <AnimatePresence mode="wait">
        <m.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
          {f.typ === "autobahn" ? (
            <>
              <BraunesSchild text={f.s.schildtext} kategorie={f.s.kategorie} />
              <h2 className="serif mt-8 text-center text-3xl font-semibold">An welcher Autobahn steht diese Tafel?</h2>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {f.optionen.map((o) => {
                  const r = o === richtigKey, g = wahl === o;
                  return (
                    <button key={o} type="button" disabled={!!wahl} onClick={() => antworten(o)}
                      className={`relative flex h-24 items-center justify-center rounded-2xl border transition ${wahl ? (r ? "border-emerald-500 bg-emerald-500/10" : g ? "border-red-500 bg-red-500/10" : "border-line opacity-40") : "border-line bg-card hover:-translate-y-0.5 hover:border-fg/30"}`}>
                      <AutobahnBadge name={o} size="xl" />
                      {wahl && r && <IconHaken size={18} strich={2.4} className="absolute right-2 top-2 text-emerald-600" />}
                      {wahl && g && !r && <IconX size={18} strich={2.4} className="absolute right-2 top-2 text-red-600" />}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="karte p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2"><AutobahnBadge name={f.s.autobahn} size="lg" /><span className="text-sm text-fg-2">{f.s.richtung ?? ""}{f.s.km !== null ? ` · km ${String(f.s.km).replace(".", ",")}` : ""} · {f.s.bundesland}</span></div>
                <p className="mt-5 text-lg leading-relaxed text-fg-2">„{f.s.anriss.replaceAll(f.s.titel, "▇▇▇▇").replaceAll(f.s.ort, "▇▇▇")}“</p>
              </div>
              <h2 className="serif mt-8 text-center text-3xl font-semibold">Welches Ziel kündigt das Schild an?</h2>
              <div className="mt-6 grid gap-3">
                {f.optionen.map((o) => {
                  const r = o.id === richtigKey, g = wahl === o.id;
                  return (
                    <button key={o.id} type="button" disabled={!!wahl} onClick={() => antworten(o.id)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition ${wahl ? (r ? "border-emerald-500 bg-emerald-500/10" : g ? "border-red-500 bg-red-500/10" : "border-line opacity-40") : "border-line bg-card hover:border-fg/30"}`}>
                      <span className="serif text-xl font-semibold">{o.titel}</span>
                      {wahl && r && <IconHaken size={20} strich={2.4} className="text-emerald-600" />}
                      {wahl && g && !r && <IconX size={20} strich={2.4} className="text-red-600" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div aria-live="polite" className="mt-6 flex min-h-[52px] flex-wrap items-center justify-between gap-3">
            {wahl && (
              <>
                <p className="text-sm text-fg-2">{wahl === richtigKey ? "Richtig!" : "Leider falsch."} <Link href={f.s.pfad} className="text-gold-fg">{f.s.titel} an der {f.s.autobahn} ansehen</Link></p>
                <button type="button" onClick={() => { setI(i + 1); setWahl(null); }} className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 font-semibold text-bg">
                  {i + 1 === fragen.length ? "Ergebnis" : "Weiter"} <IconPfeil size={16} />
                </button>
              </>
            )}
          </div>
        </m.div>
      </AnimatePresence>
    </div>
  );
}
