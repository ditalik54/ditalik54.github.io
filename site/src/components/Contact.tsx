import { site } from "@/content/site";
import Magnetic from "./Magnetic";

export default function Contact() {
  const { telegram, email, profiles } = site.contacts;
  return (
    <section id="contact" aria-labelledby="contact-h" className="relative overflow-hidden border-t border-line/60 py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_50%_100%,#000,transparent_70%)]" />
      <div className="wrap relative">
        <p className="label">Контакт</p>
        <h2 id="contact-h" className="mt-3 max-w-[18ch] text-[clamp(34px,5vw,72px)] leading-none">
          Є задача? <span className="text-accent-hi">Напишіть мені.</span>
        </h2>
        <p className="mt-6 max-w-[48ch] text-[clamp(17px,1.4vw,20px)] text-muted">
          Опишіть проєкт у кількох реченнях. Відповім протягом дня і запропоную наступний крок.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:max-w-[860px]">
          {[telegram, email].map((c, i) => (
            <Magnetic
              key={c.label}
              href={c.href}
              className={`flex min-h-[96px] flex-col justify-center rounded-[18px] border px-7 transition-colors ${i === 0 ? "border-accent bg-accent text-white shadow-[0_20px_60px_-24px_var(--color-accent)] hover:bg-[#1d4fd0]" : "border-line bg-panel/70 hover:border-accent-hi"}`}
            >
              <span className={`font-mono text-[13px] ${i === 0 ? "text-white" : "text-muted"}`}>{c.label}</span>
              <span className="mt-1 break-words font-display text-[clamp(20px,2.2vw,28px)] font-bold">{c.value}</span>
            </Magnetic>
          ))}
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          {profiles.map((p) => (
            <li key={p.label}>
              <a href={p.href} className="label text-[15px] hover:text-ink" rel="me noopener">
                {p.label} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
