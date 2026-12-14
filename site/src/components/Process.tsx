"use client";

import { useRef } from "react";
import { process } from "@/content/process";
import { useScene } from "@/lib/motion";

export default function Process() {
  const ref = useRef<HTMLElement>(null);
  useScene(
    ref,
    (tl, q, desktop) => {
      const steps = q(".p-step");
      // The line grows across (desktop) or down (mobile); each stage lights up as the line reaches it.
      tl.from(q(".p-line"), { [desktop ? "scaleX" : "scaleY"]: 0, ease: "none", duration: steps.length }, 0);
      steps.forEach((s, i) => {
        tl.from(s.querySelector(".p-dot"), { scale: 0.3, opacity: 0.2, duration: 0.3 }, i + 0.05);
        tl.from(s.querySelectorAll(".p-txt"), { opacity: 0, y: 16, duration: 0.5, stagger: 0.08 }, i + 0.1);
      });
    },
    { pinLength: "+=120%" },
  );

  return (
    <section id="process" ref={ref} aria-labelledby="process-h" className="border-t border-line/60 py-20 lg:flex lg:min-h-[calc(100svh-64px)] lg:flex-col lg:justify-center">
      <div className="wrap">
        <p className="label">Процес</p>
        <h2 id="process-h" className="mt-3 max-w-[20ch] text-[clamp(30px,3.6vw,48px)] leading-[1.05]">Як я працюю: п&apos;ять етапів</h2>

        <ol className="relative mt-14 grid gap-10 pl-10 lg:grid-cols-5 lg:gap-6 lg:pl-0 lg:pt-12">
          {/* track + growing line: vertical on mobile, horizontal on desktop */}
          <span aria-hidden className="absolute bottom-2 left-[11px] top-2 w-px bg-line lg:inset-x-0 lg:bottom-auto lg:top-[11px] lg:h-px lg:w-auto" />
          <span aria-hidden className="p-line absolute bottom-2 left-[11px] top-2 w-px origin-top bg-accent shadow-[0_0_12px_var(--color-accent)] lg:inset-x-0 lg:bottom-auto lg:top-[11px] lg:h-px lg:w-auto lg:origin-left" />
          {process.map((p, i) => (
            <li key={p.title} className="p-step relative">
              <span aria-hidden className="p-dot absolute -left-10 top-0 grid size-[23px] place-items-center rounded-full border border-accent-hi bg-bg lg:-top-12 lg:left-0">
                <span className="size-2 rounded-full bg-accent-hi" />
              </span>
              <p className="p-txt num text-[13px]">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="p-txt mt-2 text-[22px]">{p.title}</h3>
              <p className="p-txt mt-2 text-[15px] text-muted">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
