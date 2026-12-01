"use client";

import { useRef, useState } from "react";
import type { SchildKurz } from "@/lib/data";
import type { Kategorie } from "@/lib/schema";
import { KATEGORIE_INFO, KATEGORIE_REIHENFOLGE } from "@/lib/kategorien";
import { KategorieIcon, IconPfeil, IconPfeilLinks } from "./Icons";
import { SchildCard } from "./SchildCard";

export function KategorieKarussell({ items }: { items: SchildKurz[] }) {
  const [kat, setKat] = useState<Kategorie>(KATEGORIE_REIHENFOLGE[0]);
  const leiste = useRef<HTMLDivElement>(null);
  const liste = items.filter((s) => s.kategorie === kat);
  const blaettern = (dir: 1 | -1) => leiste.current?.scrollBy({ left: dir * leiste.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div role="tablist" aria-label="Kategorien" className="scroll-leiste -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {KATEGORIE_REIHENFOLGE.map((k) => {
            const n = items.filter((s) => s.kategorie === k).length;
            const aktiv = k === kat;
            return (
              <button key={k} role="tab" aria-selected={aktiv} type="button" onClick={() => { setKat(k); leiste.current?.scrollTo({ left: 0 }); }}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${aktiv ? "border-fg bg-fg text-bg" : "border-line text-fg-2 hover:border-fg/40 hover:text-fg"}`}>
                <KategorieIcon kategorie={k} size={18} />
                {KATEGORIE_INFO[k].mehrzahl}
                <span className={`tabular-nums ${aktiv ? "text-bg/60" : "text-fg-3"}`}>{n}</span>
              </button>
            );
          })}
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          {([-1, 1] as const).map((d) => (
            <button key={d} type="button" onClick={() => blaettern(d)} aria-label={d < 0 ? "Zurück blättern" : "Weiter blättern"}
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-fg transition hover:border-fg/40 hover:bg-fg/[0.04]">
              {d < 0 ? <IconPfeilLinks size={18} /> : <IconPfeil size={18} />}
            </button>
          ))}
        </div>
      </div>
      <div ref={leiste} role="tabpanel" aria-label={KATEGORIE_INFO[kat].mehrzahl}
        className="scroll-leiste -mx-4 mt-8 flex gap-4 overflow-x-auto scroll-px-4 px-4 pb-6 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8">
        {liste.map((s) => <SchildCard key={s.id} s={s} className="w-[78vw] max-w-[320px] shrink-0 sm:w-[300px]" />)}
      </div>
    </div>
  );
}
