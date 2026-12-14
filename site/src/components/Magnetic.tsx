"use client";

import { useRef, type AnchorHTMLAttributes, type PointerEvent } from "react";

// A link that leans toward the pointer (fine pointers only, never under reduced motion).
export default function Magnetic({ className = "", children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null);
  const ok = () => matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || !ok()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.35;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <a ref={ref} onPointerMove={move} onPointerLeave={leave} className={`${className} transition-transform duration-300 ease-out`} {...rest}>
      {children}
    </a>
  );
}
