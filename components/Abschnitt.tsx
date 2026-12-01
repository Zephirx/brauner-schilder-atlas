import type { ReactNode } from "react";
import { Reveal } from "./Motion";

export function AbschnittKopf({ nr, kicker, titel, text, rechts, id }: { nr?: string; kicker: string; titel: ReactNode; text?: ReactNode; rechts?: ReactNode; id?: string }) {
  return (
    <Reveal className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="kicker flex items-center gap-3">
          {nr && <span className="tabular-nums">{nr}</span>}
          {nr && <span aria-hidden className="h-px w-8 bg-gold/60" />}
          {kicker}
        </p>
        <h2 id={id} className="display mt-4 text-[44px] text-fg sm:text-6xl lg:text-7xl">{titel}</h2>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fg-2">{text}</p>}
      </div>
      {rechts}
    </Reveal>
  );
}
