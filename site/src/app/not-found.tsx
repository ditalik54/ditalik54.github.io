import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[70svh] flex-col items-start justify-center">
      <p className="num text-[15px]">404</p>
      <h1 className="mt-3 text-[clamp(34px,5vw,64px)] leading-none">Такої сторінки немає</h1>
      <p className="mt-5 text-muted">Можливо, посилання застаріло. Почніть з головної.</p>
      <Link href="/" className="btn btn-pri mt-8">На головну</Link>
    </section>
  );
}
