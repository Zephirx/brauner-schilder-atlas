"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EintragKurz } from "@/lib/data";
import type { Status } from "@/lib/schema";
import { StatusBadge } from "./StatusBadge";
import { Pfeifen } from "./Pfeifen";

const LAND: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };
const STATUS_OPTIONEN: { wert: "" | Status | "laufend"; label: string }[] = [
  { wert: "laufend", label: "Aktiv oder unklar" },
  { wert: "", label: "Alle, auch beendete" },
  { wert: "aktiv_offiziell", label: "Nur aktiv" },
  { wert: "unklar", label: "Stand unklar" },
  { wert: "vermutlich_beendet", label: "Vermutlich beendet" },
  { wert: "beendet", label: "Beendet" },
];

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");

export function Verzeichnis({ eintraege }: { eintraege: EintragKurz[] }) {
  const [suche, setSuche] = useState("");
  const [preis, setPreis] = useState("");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONEN)[number]["wert"]>("laufend");
  const [urkunde, setUrkunde] = useState(false);
  const [geschenk, setGeschenk] = useState(false);

  const regionen = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const e of eintraege) if (e.bundesland) m.set(e.land, (m.get(e.land) ?? new Set()).add(e.bundesland));
    return ["DE", "AT", "CH"].filter((l) => m.has(l)).map((l) => ({ land: l, regionen: [...m.get(l)!].sort((a, b) => a.localeCompare(b, "de")) }));
  }, [eintraege]);

  const treffer = useMemo(() => {
    const w = norm(suche.trim()).split(/\s+/).filter(Boolean);
    const max = preis ? Number(preis) : null;
    return eintraege.filter((e) => {
      if (w.length) {
        const text = norm([e.kirche, e.ort, e.plz ?? "", e.bundesland ?? "", LAND[e.land], e.orgel ?? ""].join(" "));
        if (!w.every((x) => text.includes(x))) return false;
      }
      if (max !== null && (e.preisMin === null || e.preisMin > max)) return false;
      if (region && e.bundesland !== region) return false;
      if (status === "laufend" && !(e.status === "aktiv_offiziell" || e.status === "unklar")) return false;
      if (status && status !== "laufend" && e.status !== status) return false;
      if (urkunde && e.urkunde !== true) return false;
      if (geschenk && e.geschenk !== true) return false;
      return true;
    });
  }, [eintraege, suche, preis, region, status, urkunde, geschenk]);

  const gefiltert = suche || preis || region || status !== "laufend" || urkunde || geschenk;
  const zuruecksetzen = () => { setSuche(""); setPreis(""); setRegion(""); setStatus("laufend"); setUrkunde(false); setGeschenk(false); };

  const feld = "h-11 w-full rounded border border-linie bg-white/70 px-3 text-[15px] text-anthrazit outline-none transition focus:border-wald";
  const label = "kicker mb-1.5 block";

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="rounded-md border border-linie bg-salbei/45 p-5 sm:p-6">
        <label className="block">
          <span className={label}>Suche nach Ort, PLZ oder Kirche</span>
          <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="z. B. Bonn, 60487 oder Frauenkirche"
            className={`${feld} h-12 text-base`} autoComplete="off" />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className={label}>Pfeife schon für</span>
            <select value={preis} onChange={(e) => setPreis(e.target.value)} className={feld}>
              <option value="">Beliebig</option>
              <option value="25">bis 25 €</option>
              <option value="50">bis 50 €</option>
              <option value="100">bis 100 €</option>
            </select>
          </label>
          <label className="block">
            <span className={label}>Bundesland / Kanton</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className={feld}>
              <option value="">Alle</option>
              {regionen.map((g) => (
                <optgroup key={g.land} label={LAND[g.land]}>
                  {g.regionen.map((r) => <option key={r} value={r}>{r}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={feld}>
              {STATUS_OPTIONEN.map((o) => <option key={o.wert} value={o.wert}>{o.label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={urkunde} onChange={(e) => setUrkunde(e.target.checked)} className="h-4 w-4 accent-[#173c35]" /> mit Urkunde
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={geschenk} onChange={(e) => setGeschenk(e.target.checked)} className="h-4 w-4 accent-[#173c35]" /> als Geschenk möglich
          </label>
          {gefiltert && (
            <button type="button" onClick={zuruecksetzen} className="ml-auto text-sm text-wald underline">Filter zurücksetzen</button>
          )}
        </div>
      </form>

      <p className="mt-6 text-sm text-anthrazit-2" aria-live="polite">
        {treffer.length === 1 ? "1 Patenschaft" : `${treffer.length} Patenschaften`}
        {status === "laufend" && " · beendete Aktionen ausgeblendet"}
      </p>

      {treffer.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-linie p-10 text-center">
          <p className="font-serif text-2xl text-wald">Nichts gefunden</p>
          <p className="mt-2 text-anthrazit-2">Versuchen Sie einen Nachbarort, lockern Sie die Filter oder <Link href="/patenschaft-melden/" className="text-wald underline">melden Sie uns eine Patenschaft</Link>.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-linie border-y border-linie">
          {treffer.map((e) => (
            <li key={e.slug}>
              <Link href={e.pfad} className="group grid grid-cols-[4.5rem_1fr] gap-4 py-5 no-underline sm:grid-cols-[6rem_1fr_auto] sm:items-center sm:gap-6">
                <div className="flex h-16 items-end rounded bg-salbei/60 px-2 pt-2 sm:h-20">
                  <Pfeifen seed={e.slug} anzahl={7} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl leading-snug text-wald group-hover:underline">{e.kirche}</h3>
                  <p className="mt-0.5 text-[15px] text-anthrazit-2">
                    {e.ort}{e.bundesland && e.bundesland !== e.ort ? ` · ${e.bundesland}` : ""}{e.land !== "DE" ? ` · ${LAND[e.land]}` : ""}
                  </p>
                  {e.orgel && <p className="mt-1 truncate text-sm text-anthrazit-2/80">{e.orgel}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                    <StatusBadge status={e.status} />
                    {e.preis && <span className="text-sm font-medium">{e.preis}</span>}
                  </div>
                </div>
                <div className="hidden text-right sm:block">
                  <StatusBadge status={e.status} />
                  <p className="mt-2 font-serif text-lg text-anthrazit">{e.preis ?? <span className="font-sans text-sm text-anthrazit-2">Preis auf Anfrage</span>}</p>
                  <p className="mt-0.5 text-xs text-anthrazit-2">
                    {[e.urkunde && "Urkunde", e.geschenk && "Geschenk möglich"].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
