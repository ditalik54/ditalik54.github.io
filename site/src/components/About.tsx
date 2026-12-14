import { site } from "@/content/site";
import { asset } from "@/lib/base";

export default function About() {
  const { about } = site;
  return (
    <section aria-labelledby="about-h" className="border-t border-line/60 py-20">
      <div className="wrap grid12 items-center gap-y-10">
        <div className="col-span-12 sm:col-span-5 lg:col-span-4">
          <div className="relative aspect-[4/5] max-w-[340px] overflow-hidden rounded-[18px] border border-line bg-panel grid-bg">
            {about.photo ? (
              <img src={asset(about.photo)} alt={`Фото: ${site.name}`} className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <p className="label">TODO: фото<br />public/me.jpg</p>
              </div>
            )}
          </div>
        </div>
        <div className="col-span-12 sm:col-span-7 lg:col-span-6 lg:col-start-6">
          <p className="label">{about.title}</p>
          <h2 id="about-h" className="mt-3 text-[clamp(30px,3.6vw,48px)] leading-[1.05]">
            {site.name}, {site.role}
          </h2>
          {about.text.map((t) => (
            <p key={t} className="mt-5 max-w-[56ch] text-[clamp(17px,1.4vw,20px)] text-muted">{t}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
