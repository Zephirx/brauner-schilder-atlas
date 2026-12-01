"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { SchildKurz } from "@/lib/data";
import { AutobahnBadge } from "./AutobahnBadge";
import { BraunesSchild } from "./BraunesSchild";
import { IconHaken, IconPfeil, IconX } from "./Icons";

/** Eine Probefrage direkt auf der Startseite */
export function QuizTeaser({ frage }: { frage: { s: SchildKurz; optionen: string[] } }) {
  const [wahl, setWahl] = useState<string | null>(null);
  const opts = useMemo(() => frage.optionen, [frage]);
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div>
        <p className="kicker !text-gold">06 — Quiz</p>
        <h2 className="display mt-4 text-[44px] text-creme sm:text-6xl">Erkennst du das Schild?</h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-creme/75">
          Du fährst seit Jahren an ihnen vorbei. Aber weißt du auch, an welcher Autobahn sie stehen? Zehn Fragen, null Punkte in Flensburg.
        </p>
        <Link href="/quiz/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 font-semibold text-erde no-underline transition hover:gap-3">
          Ganzes Quiz starten <IconPfeil size={18} />
        </Link>
      </div>
      <div className="rounded-[28px] bg-white/[0.06] p-5 ring-1 ring-white/10 sm:p-8">
        <BraunesSchild text={frage.s.schildtext} kategorie={frage.s.kategorie} />
        <p className="mt-6 text-center text-sm text-creme/70">An welcher Autobahn steht diese Tafel?</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {opts.map((o) => {
            const richtig = o === frage.s.autobahn;
            const gewaehlt = wahl === o;
            return (
              <button key={o} type="button" disabled={!!wahl} onClick={() => setWahl(o)}
                className={`relative flex h-20 items-center justify-center rounded-2xl ring-1 transition ${wahl ? (richtig ? "bg-emerald-500/20 ring-emerald-400/60" : gewaehlt ? "bg-red-500/15 ring-red-400/50" : "opacity-40 ring-white/10") : "ring-white/15 hover:bg-white/10"}`}>
                <AutobahnBadge name={o} size="lg" />
                {wahl && richtig && <IconHaken className="absolute right-2 top-2 text-emerald-300" size={18} strich={2.2} />}
                {wahl && gewaehlt && !richtig && <IconX className="absolute right-2 top-2 text-red-300" size={18} strich={2.2} />}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-4 min-h-[1.5em] text-center text-sm text-creme/80">
          {wahl && (wahl === frage.s.autobahn ? "Richtig! " : `Knapp daneben – es ist die ${frage.s.autobahn}. `)}
          {wahl && <Link href={frage.s.pfad} className="font-medium text-gold underline">Mehr über {frage.s.titel}</Link>}
        </p>
      </div>
    </div>
  );
}
