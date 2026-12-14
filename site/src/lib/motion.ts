"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

// Scenes run only when motion is allowed. With reduced motion nothing is created,
// so the markup shows its final state (every scene is written final-state-first and animated with .from()).
export const MQ = {
  desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
};

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Builds a scroll scene for one section.
 * Desktop: the section is pinned and the timeline is scrubbed by scroll.
 * Mobile: no pin; a shorter timeline plays once when the section comes into view.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  build: (tl: gsap.core.Timeline, q: (sel: string) => Element[], desktop: boolean) => void,
  opts: { pinLength?: string; eager?: boolean; onLoad?: boolean } = {},
) {
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    const setup = () => mm.add(MQ, (ctx) => {
      const desktop = Boolean(ctx.conditions?.desktop);
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({
        defaults: { ease: "power2.out", duration: 1 },
        // onLoad: the scene plays once right after the page opens (used by the hero, which is visible at once).
        scrollTrigger: opts.onLoad
          ? undefined
          : desktop
          ? { trigger: el, start: "top 64px", end: opts.pinLength ?? "+=140%", scrub: 0.6, pin: true, anticipatePin: 1 }
          : { trigger: el, start: "top 70%", toggleActions: "play none none none" },
      });
      if (!desktop && !opts.onLoad) tl.timeScale(1.8);
      build(tl, q, desktop);
    });
    // Scenes below the fold are built when the browser is idle, so they don't block the first interaction.
    // Desktop scenes pin and must exist before the user scrolls, so they're built right away.
    if (opts.eager || matchMedia(MQ.desktop).matches) {
      setup();
      return () => mm.revert();
    }
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(setup, { timeout: 1500 });
    return () => {
      cic(id);
      mm.revert();
    };
    // the scene is built once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
