import type { Schild, Kategorie } from "@/lib/schema";
import { KATEGORIE_INFO } from "@/lib/kategorien";
import { KategorieIcon } from "./Icons";

type Props = {
  kategorie: Kategorie;
  bild?: Schild["bild"];
  titel: string;
  className?: string;
  /** Bildunterschrift mit Urheber/Lizenz anzeigen */
  credit?: boolean;
  gross?: boolean;
  priority?: boolean;
  seed?: string;
};

/** Kleine Hash-Funktion, damit jedes Motiv ein leicht anderes Muster bekommt */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/**
 * Foto von Wikimedia Commons mit Urheber- und Lizenzangabe – oder, falls (noch) keins vorliegt,
 * ein eigener Farbverlauf mit Höhenlinien und Kategorie-Icon. Keine Schildergrafiken.
 */
export function SchildBild({ kategorie, bild, titel, className = "", credit = false, gross = false, priority = false, seed }: Props) {
  if (bild) {
    return (
      <figure className={`relative overflow-hidden ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bild.src} alt={bild.alt} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"}
          className="h-full w-full object-cover" />
        {credit && (
          <figcaption className="absolute bottom-0 right-0 max-w-full truncate rounded-tl-lg bg-black/55 px-2 py-1 text-[10px] text-white/90 backdrop-blur">
            Foto: <a href={bild.seite} className="underline" rel="noopener">{bild.urheber}</a>, {bild.lizenz_url ? <a href={bild.lizenz_url} className="underline" rel="noopener license">{bild.lizenz}</a> : bild.lizenz}
          </figcaption>
        )}
      </figure>
    );
  }
  const [a, b, c] = KATEGORIE_INFO[kategorie].verlauf;
  const h = hash(seed ?? titel);
  const winkel = 140 + (h % 60);
  const cx = 20 + (h % 60);
  const verschiebung = (h >> 3) % 40;
  return (
    <div role="img" aria-label={`${titel} – Illustration (noch kein freies Foto)`}
      className={`koernung relative isolate overflow-hidden ${className}`}
      style={{ filter: `hue-rotate(${(h % 25) - 12}deg) saturate(${0.9 + (h % 5) / 10})`, background: `radial-gradient(120% 90% at ${cx}% 110%, ${c}cc 0%, transparent 55%), linear-gradient(${winkel}deg, ${a} 0%, ${b} 70%, ${c} 140%)` }}>
      <svg className="absolute inset-0 h-full w-full opacity-[0.22]" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} fill="none" stroke="#fbf7f0" strokeWidth="0.8"
            d={`M-20 ${200 + i * 16 - verschiebung} C 80 ${150 + i * 14 - verschiebung}, 160 ${250 + i * 10 - verschiebung}, 260 ${180 + i * 15 - verschiebung} S 380 ${140 + i * 18 - verschiebung}, 440 ${170 + i * 14 - verschiebung}`} />
        ))}
      </svg>
      {/* Großes, angeschnittenes Linien-Icon als grafisches Motiv – Position variiert je Eintrag */}
      <KategorieIcon kategorie={kategorie} strich={0.45} aria-hidden
        className={`absolute ${gross ? "text-creme/[0.13]" : "text-creme/[0.17]"}`}
        style={{ width: gross ? "min(70%, 900px)" : "95%", height: "auto", right: `${-18 - (h % 22)}%`, bottom: `${-22 - ((h >> 5) % 20)}%`, transform: `rotate(${(h % 13) - 6}deg)` }} />
      {!gross && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-creme/10 ring-1 ring-creme/25 backdrop-blur-[2px]">
            <KategorieIcon kategorie={kategorie} size={40} strich={1.25} className="text-creme/90" />
          </span>
        </div>
      )}
      {credit && (
        <span className="absolute bottom-0 right-0 rounded-tl-lg bg-black/35 px-2 py-1 text-[10px] text-white/85 backdrop-blur">
          Illustration · Foto folgt
        </span>
      )}
    </div>
  );
}
