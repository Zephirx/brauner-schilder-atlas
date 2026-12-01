"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SchildKurz } from "@/lib/data";
import { KATEGORIE_INFO } from "@/lib/kategorien";
import { AutobahnBadge } from "./AutobahnBadge";
import { SchildBild } from "./SchildBild";
import { IconPfeil, IconUhr, IconAuto } from "./Icons";
import { UngeprueftBadge, WelterbeBadge } from "./StatusBadge";

function index(datum: Date, n: number) {
  const tag = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86400000);
  return (tag * 7919) % n;
}

/** Rendert beim Build ein Schild, tauscht im Browser auf das Schild des heutigen Tages. */
export function SchildDesTages({ items, startIndex }: { items: SchildKurz[]; startIndex: number }) {
  const [i, setI] = useState(startIndex);
  const [datum, setDatum] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date();
    setI(index(d, items.length));
    setDatum(d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }));
  }, [items.length]);
  const s = items[i];
  return (
    <article className="group relative grid overflow-hidden rounded-[32px] bg-erde text-creme shadow-[0_40px_80px_-40px_rgb(59_36_20/0.7)] dark:bg-[#22160d] lg:grid-cols-[1.15fr_1fr]">
      <div className="relative min-h-[320px] lg:min-h-[560px]">
        <div className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.03]">
          <SchildBild kategorie={s.kategorie} titel={s.titel} seed={s.id} gross className="h-full w-full" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-erde/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-erde/60 dark:from-[#22160d]/70 dark:lg:to-[#22160d]/60" />
        <div className="absolute left-5 top-5 flex items-center gap-2 sm:left-7 sm:top-7">
          <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-erde">Schild des Tages</span>
          {datum && <span className="hidden rounded-full bg-black/25 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur sm:inline">{datum}</span>}
        </div>
      </div>
      <div className="relative flex flex-col p-7 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <AutobahnBadge name={s.autobahn} size="lg" />
          {s.richtung && <span className="text-sm text-creme/70">{s.richtung}</span>}
          {s.km !== null && <span className="text-sm text-creme/50">· km {String(s.km).replace(".", ",")}</span>}
        </div>
        <p className="kicker mt-8 !text-gold">{KATEGORIE_INFO[s.kategorie].label}</p>
        <h3 className="display mt-3 text-5xl text-creme sm:text-6xl">{s.titel}</h3>
        <p className="mt-2 text-creme/70">{s.ort} · {s.bundesland}</p>
        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-creme/85">{s.anriss}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {s.unesco && <WelterbeBadge hell />}
          {s.status === "ungeprüft" && <UngeprueftBadge className="!border-creme/30 !text-creme/70" />}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px]"><IconAuto size={14} /> ~{s.abstecherKm} km</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px]"><IconUhr size={14} /> ~{s.abstecherMin} min pro Strecke</span>
        </div>
        <Link href={s.pfad} className="mt-auto inline-flex w-fit items-center gap-2 self-start rounded-full bg-creme px-6 py-3.5 pt-3.5 font-semibold text-erde no-underline transition hover:gap-3 max-lg:mt-8 lg:mt-10">
          Abstecher ansehen <IconPfeil size={18} />
        </Link>
      </div>
    </article>
  );
}
