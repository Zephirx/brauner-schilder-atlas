const GROESSE = {
  xs: "h-[18px] min-w-[24px] px-1 text-[10px] rounded-[4px] ring-[1.5px] ring-inset",
  sm: "h-[22px] min-w-[30px] px-1.5 text-[12px] rounded-[5px] ring-[1.5px] ring-inset",
  md: "h-7 min-w-[38px] px-2 text-[15px] rounded-[6px] ring-2 ring-inset",
  lg: "h-10 min-w-[54px] px-3 text-[22px] rounded-[8px] ring-[2.5px] ring-inset",
  xl: "h-14 min-w-[76px] px-4 text-[32px] rounded-[11px] ring-[3px] ring-inset",
};

/**
 * Autobahn-Nummer im Stil des Nummernschilds: blau, weißer Rand, kräftige weiße Ziffern.
 * Nur Autobahn-Blau – die Farbe wird ausschließlich hier verwendet.
 */
export function AutobahnBadge({ name, size = "md", className = "" }: { name: string; size?: keyof typeof GROESSE; className?: string }) {
  const nr = name.replace(/^A\s*/i, "");
  return (
    <span role="img" aria-label={`Autobahn ${name}`}
      className={`inline-flex shrink-0 select-none items-center justify-center bg-blau font-sans font-extrabold leading-none tracking-tight text-white tabular-nums shadow-[0_1px_0_rgb(0_0_0/0.15)] ring-white/95 outline outline-1 outline-blau ${GROESSE[size]} ${className}`}
      style={{ fontStretch: "condensed" }}>
      <span aria-hidden className="translate-y-[0.5px]">{nr}</span>
    </span>
  );
}
