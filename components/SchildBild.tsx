import type { Schild } from "@/lib/schilder";

/**
 * Zeigt ein eigenes Foto (falls vorhanden) – sonst einen neutralen Platzhalter.
 * Bewusst KEINE Nachbildung amtlicher Schildergrafiken oder Piktogramme.
 */
export function SchildBild({ schild, className = "" }: { schild: Schild; className?: string }) {
  if (schild.foto) {
    return (
      <figure className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={schild.foto.src} alt={schild.foto.alt} loading="lazy" decoding="async"
          className="aspect-[16/9] w-full rounded-lg object-cover" width={1280} height={720} />
        <figcaption className="mt-1 text-xs text-stone-500">
          Foto: {schild.foto.urheber} · {schild.foto.lizenz}
        </figcaption>
      </figure>
    );
  }
  return (
    <div className={`flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-stone-300 bg-[repeating-linear-gradient(45deg,#f5f5f4,#f5f5f4_10px,#e7e5e4_10px,#e7e5e4_20px)] text-stone-500 ${className}`}
      role="img" aria-label="Platzhalter – noch kein eigenes Foto vorhanden">
      <svg aria-hidden width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="6" width="18" height="14" rx="2" />
        <circle cx="12" cy="13" r="3.5" />
        <path d="M8 6l1.5-2h5L16 6" />
        <path d="M3 3l18 18" />
      </svg>
      <span className="text-sm font-medium">Foto folgt</span>
      <span className="px-4 text-center text-xs">Nur eigene Fotos oder Bilder mit geklärten Rechten</span>
    </div>
  );
}
