import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" title="Brauner-Schilder-Atlas – Startseite" className={`group flex items-center gap-2.5 no-underline ${className}`}>
      <span aria-hidden className="relative grid h-8 w-8 place-items-center rounded-[9px] bg-erde shadow-[inset_0_0_0_1.5px_rgb(251_247_240/0.9),0_2px_8px_-2px_rgb(59_36_20/0.5)] transition-transform duration-500 group-hover:-rotate-6 dark:bg-[#5a371d]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbf7f0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18l5-8 3.5 5 2.5-3.5L21 18" /><circle cx="17" cy="7" r="1.8" stroke="#c8962e" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="serif block text-[17px] font-semibold text-fg">Schilder<span className="italic text-gold-fg">atlas</span></span>
        <span className="mt-0.5 hidden text-[9.5px] font-semibold uppercase tracking-[0.2em] text-fg-3 sm:block">Braune Tafeln · Deutschland</span>
      </span>
    </Link>
  );
}
