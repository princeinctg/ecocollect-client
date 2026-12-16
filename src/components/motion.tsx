"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, animate } from "framer-motion";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className}
    initial={reduce ? false : { opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.55, delay, ease: "easeOut" }}>{children}</motion.div>;
}
export function HoverCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} whileHover={reduce ? undefined : { y: -6, scale: 1.015 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>{children}</motion.div>;
}
export function Float({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return <motion.div className={className}
    animate={reduce ? undefined : { y: [0, -10, 0] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}>{children}</motion.div>;
}
/** Animated counter — only use with real numbers from the API. */
export function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion(); const [display, setDisplay] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setDisplay(value); return; }
    const controls = animate(0, value, { duration: 1.4, ease: "easeOut", onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);
  return <span ref={ref}>{display.toLocaleString()}{suffix}</span>;
}

import { Leaf } from "lucide-react";
/** Gentle falling leaves — decorative, cheap (8 CSS-animated nodes), hidden for reduced-motion. */
export function FloatingLeaves({ count = 8 }: { count?: number }) {
  const leaves = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 97) % 100}%`, size: 14 + ((i * 13) % 18),
    duration: `${16 + ((i * 7) % 14)}s`, delay: `${-(i * 3.7) % 18}s`,
    color: ["text-eco-300", "text-eco-400", "text-lime-400", "text-teal-300"][i % 4],
  }));
  return <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    {leaves.map((l, i) => <Leaf key={i} className={`eco-leaf absolute top-0 ${l.color}`}
      style={{ left: l.left, width: l.size, height: l.size, animationDuration: l.duration, animationDelay: l.delay }} />)}
  </div>;
}
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return <div className="eco-marquee overflow-hidden bg-eco-700 py-3" aria-label="Recycling tips">
    <div className="eco-marquee-track flex w-max items-center gap-8 pr-8">
      {row.map((t, i) => <span key={i} className="flex items-center gap-8 whitespace-nowrap text-sm font-semibold text-eco-50">
        {t}<Leaf className="h-4 w-4 text-eco-300" /></span>)}
    </div></div>;
}
export function Wave({ flip, className = "text-eco-50" }: { flip?: boolean; className?: string }) {
  return <svg aria-hidden viewBox="0 0 1440 70" preserveAspectRatio="none"
    className={`block h-10 w-full sm:h-14 ${className} ${flip ? "rotate-180" : ""}`}>
    <path fill="currentColor" d="M0,40 C240,80 480,0 720,30 C960,60 1200,10 1440,40 L1440,70 L0,70 Z" /></svg>;
}
/** Magnetic hover — desktop fine-pointer only, springs back on leave. */
export function Magnetic({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const fine = typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;
  if (reduce || !fine) return <>{children}</>;
  return <motion.span className="inline-block" animate={{ x: pos.x, y: pos.y }}
    transition={{ type: "spring", stiffness: 180, damping: 14, mass: 0.4 }}
    onMouseMove={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setPos({ x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28 }); }}
    onMouseLeave={() => setPos({ x: 0, y: 0 })}>{children}</motion.span>;
}
/** Soft cursor glow following the mouse (desktop only, rAF-throttled, pointer-events none). */
export function CursorGlow() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const move = (e: MouseEvent) => { cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { if (ref.current)
        ref.current.style.transform = `translate(${e.clientX - 220}px, ${e.clientY - 220}px)`; }); };
    window.addEventListener("mousemove", move, { passive: true });
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, [reduce]);
  if (reduce) return null;
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[5] hidden h-[440px] w-[440px] rounded-full opacity-60 lg:block"
    style={{ background: "radial-gradient(circle, rgba(74,222,128,0.14) 0%, rgba(74,222,128,0) 65%)" }} />;
}
/** Subtle 3D tilt on hover — desktop only. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const [rot, setRot] = useState({ rx: 0, ry: 0 });
  const fine = typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;
  if (reduce || !fine) return <div className={className}>{children}</div>;
  return <motion.div className={className} style={{ transformPerspective: 900 }}
    animate={{ rotateX: rot.rx, rotateY: rot.ry, y: rot.rx || rot.ry ? -5 : 0 }}
    transition={{ type: "spring", stiffness: 220, damping: 20 }}
    onMouseMove={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setRot({ ry: ((e.clientX - r.left) / r.width - 0.5) * 7, rx: -((e.clientY - r.top) / r.height - 0.5) * 7 }); }}
    onMouseLeave={() => setRot({ rx: 0, ry: 0 })}>{children}</motion.div>;
}
