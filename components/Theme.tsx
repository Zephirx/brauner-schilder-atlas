"use client";

import { useEffect, useState } from "react";
import { IconMond, IconSonne } from "./Icons";

/** Wird als Inline-Skript im <head> ausgeführt – verhindert Aufblitzen des falschen Themes */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})()`;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dunkel, setDunkel] = useState<boolean | null>(null);

  useEffect(() => {
    setDunkel(document.documentElement.classList.contains("dark"));
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      let gespeichert: string | null = null;
      try { gespeichert = localStorage.getItem("theme"); } catch {}
      if (!gespeichert) { document.documentElement.classList.toggle("dark", e.matches); setDunkel(e.matches); }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function umschalten() {
    const neu = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", neu);
    try { localStorage.setItem("theme", neu ? "dark" : "light"); } catch {}
    setDunkel(neu);
    window.dispatchEvent(new CustomEvent("themechange", { detail: neu ? "dark" : "light" }));
  }

  return (
    <button type="button" onClick={umschalten} aria-label={dunkel ? "Helles Design aktivieren" : "Dunkles Design aktivieren"}
      className={`relative grid h-10 w-10 place-items-center rounded-full text-fg transition hover:bg-fg/[0.06] ${className}`}>
      <span className="sr-only">Design umschalten</span>
      <IconSonne size={20} className={`absolute transition duration-500 ${dunkel ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} />
      <IconMond size={19} className={`absolute transition duration-500 ${dunkel ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
    </button>
  );
}

/** Aktuelles Theme für Client-Komponenten (z. B. Kartenstil) */
export function useDunkel() {
  const [d, setD] = useState(false);
  useEffect(() => {
    const lese = () => setD(document.documentElement.classList.contains("dark"));
    lese();
    const obs = new MutationObserver(lese);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return d;
}
