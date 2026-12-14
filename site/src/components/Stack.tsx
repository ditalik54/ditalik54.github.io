import { stack } from "@/content/stack";

export default function Stack() {
  return (
    <section aria-labelledby="stack-h" className="border-t border-line/60 py-20">
      <div className="wrap grid12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <p className="label">Стек</p>
          <h2 id="stack-h" className="mt-3 text-[clamp(30px,3.6vw,48px)] leading-[1.05]">Чим я будую</h2>
          <p className="mt-5 max-w-[34ch] text-muted">Інструменти підбираю під задачу, а не навпаки. Ось що вже працює в моїх проєктах.</p>
        </div>
        <dl className="col-span-12 grid border-t border-line sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {stack.map((g) => (
            <div key={g.group} className="border-b border-line py-5 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6">
              <dt className="label text-accent-hi">{g.group}</dt>
              <dd className="mt-2 text-[17px] font-semibold leading-relaxed">{g.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
