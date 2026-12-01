import Link from "next/link";
import type { SchildKurz } from "@/lib/data";
import { KATEGORIE_INFO } from "@/lib/kategorien";
import { AutobahnBadge } from "./AutobahnBadge";
import { SchildBild } from "./SchildBild";
import { UngeprueftBadge } from "./StatusBadge";
import { IconWelterbe } from "./Icons";

export function SchildCard({ s, className = "", extra, priority }: { s: SchildKurz; className?: string; extra?: string; priority?: boolean }) {
  return (
    <Link href={s.pfad} className={`karte heb group flex flex-col overflow-hidden no-underline ${className}`}>
      <div className="relative">
        <SchildBild kategorie={s.kategorie} titel={s.titel} seed={s.id} priority={priority}
          className="aspect-[4/3] w-full transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <AutobahnBadge name={s.autobahn} size="sm" />
          {s.unesco && <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-black/30 text-white backdrop-blur" title="UNESCO-Welterbe"><IconWelterbe size={13} /></span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-3">{KATEGORIE_INFO[s.kategorie].label}</p>
        <h3 className="serif mt-1 text-[19px] font-semibold leading-snug text-fg">{s.titel}</h3>
        <p className="mt-1 text-[13px] text-fg-2">{s.ort} · {s.bundesland}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[12px] text-fg-3">
          {s.km !== null && <span>km {String(s.km).replace(".", ",")}</span>}
          <span>~{s.abstecherKm} km Abstecher</span>
          {extra && <span>{extra}</span>}
          {s.status === "ungeprüft" && <UngeprueftBadge className="ml-auto" />}
        </div>
      </div>
    </Link>
  );
}
