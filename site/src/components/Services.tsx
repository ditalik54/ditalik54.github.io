"use client";

import { useRef } from "react";
import { services, type Service } from "@/content/services";
import { useScene } from "@/lib/motion";
import type { Scene } from "./scenes/types";
import SceneSites, { buildSites } from "./scenes/SceneSites";
import SceneApps, { buildApps } from "./scenes/SceneApps";
import SceneAI, { buildAI } from "./scenes/SceneAI";
import SceneAutomation, { buildAutomation } from "./scenes/SceneAutomation";

const scenes: Record<Service["scene"], { View: () => React.JSX.Element; build: Scene }> = {
  sites: { View: SceneSites, build: buildSites },
  apps: { View: SceneApps, build: buildApps },
  ai: { View: SceneAI, build: buildAI },
  automation: { View: SceneAutomation, build: buildAutomation },
};

function ServiceBlock({ s, flip }: { s: Service; flip: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { View, build } = scenes[s.scene];
  useScene(ref, (tl, q, desktop) => {
    tl.from(q(".sv-text > *"), { opacity: 0, y: 24, stagger: 0.08, duration: 0.5 }, 0);
    build(tl, q, desktop);
  });
  return (
    <section ref={ref} aria-labelledby={`sv-${s.num}`} className="flex min-h-[calc(100svh-64px)] items-center border-t border-line/60 py-16">
      <div className="wrap grid12 items-center gap-y-10">
        <div className={`sv-text col-span-12 lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
          <p className="num text-[15px]">{s.num} / 04</p>
          <h3 id={`sv-${s.num}`} className="mt-4 text-[clamp(32px,4.4vw,60px)] leading-none">{s.title}</h3>
          <p className="mt-6 max-w-[40ch] text-[clamp(17px,1.4vw,20px)]">{s.lead}</p>
          <ul className="mt-7 grid gap-2.5">
            {s.points.map((p) => (
              <li key={p} className="flex gap-3 text-muted">
                <span aria-hidden className="mt-2.5 block h-px w-4 flex-none bg-accent-hi" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className={`col-span-12 lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
          <View />
        </div>
      </div>
    </section>
  );
}

export default function Services() {
  return (
    <div id="services">
      <div className="wrap pb-4 pt-24">
        <p className="label">Послуги</p>
        <h2 className="mt-3 max-w-[18ch] text-[clamp(30px,3.6vw,48px)] leading-[1.05]">Що я роблю для бізнесу</h2>
      </div>
      {services.map((s, i) => (
        <ServiceBlock key={s.num} s={s} flip={i % 2 === 1} />
      ))}
    </div>
  );
}
