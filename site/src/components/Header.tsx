import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/pt";
import { LINKS } from "@/lib/site";
import { Wordmark } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { Search } from "./Search";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ lang, d }: { lang: Locale; d: Dictionary }) {
  const links = [
    { href: `/${lang}/pro`, label: d.nav.pro },
    { href: `/${lang}/skills`, label: d.nav.skills },
    { href: `/${lang}/cli`, label: d.nav.cli },
    { href: `/${lang}/extensao`, label: d.nav.extension },
    { href: `/${lang}/comecar`, label: d.nav.start },
  ];
  return (
    <header className="sticky top-0 z-40 bg-ground">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 sm:px-8">
        <Link href={`/${lang}`} aria-label="Veritas" className="tap text-body transition-opacity hover:opacity-75">
          <Wordmark />
        </Link>
        <nav aria-label={d.nav.menu} className="ml-2 hidden md:flex lg:ml-6 lg:gap-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="group flex items-center gap-2 px-3 py-2 font-medium transition-colors hover:bg-surface">
              {l.href.endsWith("/pro") && <span aria-hidden className="size-2 bg-signal transition-transform group-hover:rotate-45" />}
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Search lang={lang} d={d} />
          <a href={LINKS.repo} className="hidden px-3 py-2 font-medium transition-colors hover:bg-surface lg:block">
            {d.nav.github}
          </a>
          <ThemeToggle toLight={d.nav.toLight} toDark={d.nav.toDark} />
          <MobileMenu links={[...links, { href: LINKS.repo, label: d.nav.github }]} label={d.nav.menu} />
        </div>
      </div>
    </header>
  );
}
