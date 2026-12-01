import type { Kategorie } from "@/lib/schema";
import { KategorieIcon } from "./Icons";

/**
 * Stilisierte, eigene Darstellung einer braunen Tafel – bewusst ohne amtliche Piktogramme.
 * Zeigt nur den Text und ein neutrales Linien-Icon.
 */
export function BraunesSchild({ text, kategorie, className = "" }: { text: string; kategorie: Kategorie; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-sm ${className}`}>
      <div className="rounded-[14px] bg-creme p-[5px] shadow-[0_20px_40px_-18px_rgb(0_0_0/0.6)]">
        <div className="flex aspect-[3/2] flex-col items-center justify-center gap-3 rounded-[10px] bg-[#6b3d1c] px-6 text-center text-creme">
          <KategorieIcon kategorie={kategorie} size={56} strich={1.2} className="opacity-90" />
          <p className="font-sans text-[17px] font-bold leading-tight tracking-tight sm:text-xl">{text}</p>
        </div>
      </div>
      <div aria-hidden className="mx-auto flex w-3/4 justify-between">
        <span className="h-10 w-2 bg-gradient-to-b from-[#7b7168] to-[#4d453f]" />
        <span className="h-10 w-2 bg-gradient-to-b from-[#7b7168] to-[#4d453f]" />
      </div>
    </div>
  );
}
