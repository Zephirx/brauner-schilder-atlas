"use client";

import { LazyMotion, MotionConfig, domAnimation, m, useInView, animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/** Sanftes Einblenden beim Scrollen */
export function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }: {
  children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "section" | "li" | "article";
}) {
  const Comp = m[as];
  return (
    <Comp className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </Comp>
  );
}

/** Hochzählende Zahl, startet sobald sichtbar */
export function Zaehler({ wert, className = "" }: { wert: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const sichtbar = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduziert = useReducedMotion();
  const [n, setN] = useState(wert);
  useEffect(() => {
    if (!sichtbar || reduziert) { setN(wert); return; }
    const c = animate(0, wert, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [sichtbar, wert, reduziert]);
  return <span ref={ref} className={`tabular-nums ${className}`}>{n.toLocaleString("de-DE")}</span>;
}

export { m };
