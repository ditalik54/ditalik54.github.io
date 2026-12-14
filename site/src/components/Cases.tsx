"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { cases } from "@/content/cases";
import { asset } from "@/lib/base";
import { gsap, MQ } from "@/lib/motion";

/** Spotlight that follows the pointer over a case card (fine pointers only, via CSS vars). */
function onMove(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export default function Cases() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = section.current;
    const tr = track.current;
    if (!el || !tr) return;
    const mm = gsap.matchMedia(el);
    // Desktop: vertical scroll moves the cards horizontally while the section is pinned.
    mm.add(MQ.desktop, () => {
      const distance = () => Math.max(0, tr.scrollWidth - el.clientWidth);
      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 64px", end: () => `+=${distance()}`, scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
      });
    });
    mm.add(MQ.mobile, () => {
      gsap.from(el.querySelectorAll(".case-card"), { opacity: 0, y: 30, stagger: 0.1, duration: 0.6, scrollTrigger: { trigger: el, start: "top 75%" } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="work" ref={section} aria-labelledby="work-h" className="overflow-hidden border-t border-line/60 py-20 lg:flex lg:min-h-[calc(100svh-64px)] lg:flex-col lg:justify-center lg:py-12">
      <div className="wrap grid12 items-end gap-y-4">
        <div className="col-span-12 lg:col-span-7">
          <p className="label">Кейси</p>
          <h2 id="work-h" className="mt-3 text-[clamp(30px,3.6vw,48px)] leading-[1.05]">Живі проєкти, які можна відкрити</h2>
        </div>
        <p className="col-span-12 text-muted lg:col-span-4 lg:col-start-9">
          Задача, рішення і результат кожного. Скриншоти на прикладових даних.
        </p>
      </div>

      <div
        ref={track}
        className="mt-10 flex snap-x snap-mandatory scroll-px-[var(--spacing-gutter)] gap-5 overflow-x-auto px-[var(--spacing-gutter)] pb-4 lg:snap-none lg:overflow-visible lg:pl-[max(var(--spacing-gutter),calc((100vw-1280px)/2+var(--spacing-gutter)))] lg:pr-[var(--spacing-gutter)]"
      >
        {cases.map((c, i) => (
          <article
            key={c.slug}
            onPointerMove={onMove}
            className="case-card group relative flex w-[86vw] flex-none snap-start flex-col overflow-hidden rounded-[18px] border border-line bg-panel/70 transition-colors hover:border-accent-hi/60 sm:w-[520px] lg:w-[min(560px,40vw)]"
          >
            <span aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(360px_circle_at_var(--mx,50%)_var(--my,50%),#5c8dff1f,transparent_60%)]" />
            <div className="relative aspect-[16/9] overflow-hidden lg:aspect-[16/8] border-b border-line bg-bg2">
              <img
                src={asset(c.cover)}
                alt={c.coverAlt}
                width={c.coverSize[0]}
                height={c.coverSize[1]}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="num text-[13px]">{String(i + 1).padStart(2, "0")} / {String(cases.length).padStart(2, "0")}</p>
                <p className="label">{c.kind}</p>
              </div>
              <h3 className="mt-3 text-[28px] leading-tight">
                <Link href={`/work/${c.slug}/`} className="after:absolute after:inset-0 after:z-20">
                  {c.title}
                </Link>
              </h3>
              <p className="mt-2 text-muted">{c.summary}</p>
              <dl className="mt-5 grid gap-3 text-[15px]">
                <div>
                  <dt className="label">Задача</dt>
                  <dd className="mt-0.5 line-clamp-2">{c.task}</dd>
                </div>
                <div>
                  <dt className="label">Результат</dt>
                  <dd className="mt-0.5 line-clamp-2">{c.result[0]}</dd>
                </div>
              </dl>
              <p className="mt-auto pt-5 text-[15px] font-bold text-accent-hi">
                Детальніше <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
