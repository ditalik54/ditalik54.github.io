import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cases, getCase } from "@/content/cases";
import { site } from "@/content/site";
import { asset } from "@/lib/base";

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCase((await params).slug);
  if (!c) return {};
  return {
    title: `${c.title}: кейс`,
    description: c.summary,
    openGraph: { title: `${c.title}: кейс — ${site.name}`, description: c.summary, images: [{ url: c.cover, width: c.coverSize[0], height: c.coverSize[1], alt: c.coverAlt }] },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCase((await params).slug);
  if (!c) notFound();
  const i = cases.indexOf(c);
  const next = cases[(i + 1) % cases.length];

  return (
    <article className="pb-20">
      <header className="wrap pb-10 pt-12">
        <Link href="/#work" className="label hover:text-ink">← Усі кейси</Link>
        <p className="num mt-8 text-[13px]">{String(i + 1).padStart(2, "0")} / {String(cases.length).padStart(2, "0")} · {c.kind}</p>
        <h1 className="mt-3 text-[clamp(40px,7vw,96px)] leading-none">{c.title}</h1>
        <p className="mt-6 max-w-[52ch] text-[clamp(18px,1.6vw,22px)] text-muted">{c.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {c.live.map((l, k) => (
            <a key={l.href} href={l.href} className={`btn ${k === 0 ? "btn-pri" : ""}`}>
              {l.label} <span aria-hidden>↗</span>
            </a>
          ))}
        </div>
      </header>

      <div className="wrap">
        <figure className="overflow-hidden rounded-[18px] border border-line bg-bg2">
          <img src={asset(c.cover)} alt={c.coverAlt} width={c.coverSize[0]} height={c.coverSize[1]} className="w-full" fetchPriority="high" />
        </figure>
      </div>

      <div className="wrap grid12 mt-16 gap-y-14">
        <section aria-labelledby="task" className="col-span-12 lg:col-span-4">
          <h2 id="task" className="label text-accent-hi">Задача</h2>
          <p className="mt-3 text-[clamp(18px,1.5vw,21px)]">{c.task}</p>
        </section>
        <section aria-labelledby="solution" className="col-span-12 lg:col-span-7 lg:col-start-6">
          <h2 id="solution" className="label text-accent-hi">Рішення</h2>
          <ol className="mt-3 grid gap-5">
            {c.solution.map((s, k) => (
              <li key={s} className="grid grid-cols-[40px_1fr] gap-2 border-t border-line pt-4">
                <span className="num text-[13px]">{String(k + 1).padStart(2, "0")}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>

        {c.screens.length > 0 && (
          <section aria-labelledby="screens" className="col-span-12">
            <h2 id="screens" className="label text-accent-hi">Ключові екрани</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {c.screens.map((s) => (
                <img key={s.src} src={asset(s.src)} alt={s.alt} width={s.size[0]} height={s.size[1]} loading="lazy" className="rounded-[14px] border border-line" />
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="stack" className="col-span-12 lg:col-span-4">
          <h2 id="stack" className="label text-accent-hi">Стек</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {c.stack.map((s) => (
              <li key={s} className="rounded-lg border border-line px-3 py-1.5 font-mono text-[14px]">{s}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="result" className="col-span-12 lg:col-span-7 lg:col-start-6">
          <h2 id="result" className="label text-accent-hi">Результат</h2>
          <ul className="mt-3 grid gap-3">
            {c.result.map((r) => (
              <li key={r} className="flex gap-3 text-[clamp(17px,1.4vw,20px)]">
                <span aria-hidden className="mt-3 block h-px w-4 flex-none bg-accent-hi" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <nav aria-label="Наступний кейс" className="wrap mt-20">
        <Link href={`/work/${next.slug}/`} className="group flex items-center justify-between gap-6 rounded-[18px] border border-line bg-panel/60 p-7 transition-colors hover:border-accent-hi">
          <span>
            <span className="label">Наступний кейс</span>
            <span className="mt-1 block font-display text-[clamp(24px,3vw,40px)] font-bold">{next.title}</span>
          </span>
          <span aria-hidden className="text-[32px] text-accent-hi transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </nav>
    </article>
  );
}
