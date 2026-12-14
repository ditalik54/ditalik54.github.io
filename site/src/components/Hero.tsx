"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { useScene } from "@/lib/motion";
import Magnetic from "./Magnetic";

// Scene: glass tiles fly in from scattered positions and settle into an isometric stack; a ring of light flares around it.
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScene(
    ref,
    (tl, q, desktop) => {
      const spread = desktop ? 1 : 0.6;
      q(".tile").forEach((t, i) => {
        const dir = i % 2 ? 1 : -1;
        tl.from(t, { x: dir * (160 + i * 40) * spread, y: (i - 2) * 120 * spread, rotation: dir * 25, opacity: 0, duration: 1.1, ease: "power3.out" }, 0.15 + i * 0.12);
      });
      tl.from(q(".ring"), { scale: 0.4, opacity: 0, duration: 0.9 }, ">-0.3");
      tl.from(q(".hero-caption"), { y: 20, opacity: 0, duration: 0.6 }, "<0.2");
    },
    { eager: true, onLoad: true },
  );

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_70%_50%,#000_10%,transparent_70%)]" />
      <div className="wrap grid12 relative items-center gap-y-12 py-14">
        <div className="col-span-12 lg:col-span-7">
          <p className="label mb-6">{site.role} · Next.js · React · TypeScript · AI</p>
          <h1 id="hero-title" className="text-[clamp(34px,5vw,68px)] leading-[1.02]">
            {site.hero.title} <span className="text-accent-hi">{site.hero.accent}</span>
          </h1>
          <p className="mt-7 max-w-[54ch] text-[clamp(17px,1.4vw,19px)] text-muted">{site.hero.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Magnetic href={site.contacts.telegram.href} className="btn btn-pri !min-h-14 !px-7 text-[17px]">
              {site.hero.cta}
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Magnetic>
            <Magnetic href="#work" className="btn !min-h-14 !px-7 text-[17px]">Дивитися кейси</Magnetic>
          </div>
        </div>
        <div className="col-span-12 flex justify-center lg:col-span-5" style={{ perspective: "1400px" }}>
          <div className="relative grid place-items-center">
            <div className="ring" aria-hidden />
            <div className="iso" aria-hidden>
              <div className="tile" />
              <div className="tile" />
              <div className="tile" />
              <div className="tile" />
              <div className="tile" />
            </div>
            <p className="hero-caption label absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="num">→</span> дизайн, код, тести, запуск
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
