import type { gsap } from "gsap";

export type Scene = (tl: gsap.core.Timeline, q: (sel: string) => Element[], desktop: boolean) => void;
