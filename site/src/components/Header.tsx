import Link from "next/link";
import { site } from "@/content/site";

const nav = [
  { href: "/#services", label: "Послуги" },
  { href: "/#work", label: "Кейси" },
  { href: "/#process", label: "Процес" },
  { href: "/#contact", label: "Контакт" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/85 backdrop-blur-md">
      <div className="wrap flex min-h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-[17px] font-bold tracking-tight">
          <span aria-hidden className="block size-3 rounded-[3px] bg-accent shadow-[0_0_18px_var(--color-accent)]" />
          {site.name}
        </Link>
        <nav aria-label="Розділи" className="hidden gap-7 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-[15px] font-semibold text-muted transition-colors hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <a href={site.contacts.telegram.href} className="btn btn-pri !min-h-10 !px-4 text-[14px]">
          {site.hero.cta}
        </a>
      </div>
    </header>
  );
}
