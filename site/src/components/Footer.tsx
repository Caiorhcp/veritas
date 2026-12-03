import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/pt";
import { LINKS } from "@/lib/site";
import { Mark } from "./Logo";

export function Footer({ lang, d }: { lang: Locale; d: Dictionary }) {
  const columns = [
    {
      title: d.footer.columns.site,
      links: [
        { href: `/${lang}`, label: d.nav.home },
        { href: `/${lang}/pro`, label: d.nav.pro },
        { href: `/${lang}/skills`, label: d.nav.skills },
        { href: `/${lang}/cli`, label: d.nav.cli },
        { href: `/${lang}/extensao`, label: d.nav.extension },
        { href: `/${lang}/comecar`, label: d.nav.start },
      ],
    },
    {
      title: d.footer.columns.project,
      links: [
        { href: LINKS.repo, label: d.footer.repo },
        { href: LINKS.releases, label: d.footer.releases },
        { href: LINKS.issues, label: d.footer.issues },
        { href: LINKS.license, label: d.footer.license },
      ],
    },
    {
      title: d.footer.columns.elsewhere,
      links: [
        { href: LINKS.npm, label: d.footer.npm },
        { href: LINKS.author, label: "Caio Gonçalves" },
        { href: LINKS.prumo, label: "Prumo" },
        { href: LINKS.ponytail, label: "Ponytail" },
        { href: LINKS.graphify, label: "Graphify" },
      ],
    },
  ];
  return (
    <footer className="bg-field text-on-field">
      <div className="mx-auto max-w-[90rem] px-4 pt-24 pb-10 sm:px-8">
        {/* O nome fecha a página na largura toda: a marca na altura das maiúsculas */}
        <div aria-hidden className="flex items-end gap-[2.5vw] max-[90rem]:pr-0">
          <Mark className="mb-[0.7vw] w-[12.7vw] max-w-[11.4rem] shrink-0" point="var(--signal)" />
          <span className="display text-[min(14vw,12.6rem)] leading-[0.78] uppercase">Veritas</span>
        </div>
        <p className="display mt-10 text-lead">{d.footer.claim}</p>
        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12">
          {columns.map((c) => (
            <div key={c.title} className="md:col-span-2">
              <h2 className="text-small font-bold">{c.title}</h2>
              <ul className="mt-3 space-y-2 text-small pointer-coarse:space-y-0">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-on-field-soft transition-colors hover:text-on-field tap">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 space-y-2 text-small md:col-span-4 md:col-start-9">
            <p>
              {d.footer.by} <a href={LINKS.author} className="underline underline-offset-4">Caio Gonçalves</a> · {d.footer.license}
            </p>
            <p className="text-on-field-soft">
              <a href={LINKS.prumo} className="underline underline-offset-4 hover:text-on-field">{d.footer.inspired}</a>
            </p>
            <p className="text-on-field-soft">
              <a href={LINKS.ponytail} className="underline underline-offset-4 hover:text-on-field">{d.footer.photo}</a>
            </p>
            <p className="text-on-field-soft">
              <a href={LINKS.graphify} className="underline underline-offset-4 hover:text-on-field">{d.footer.graphify}</a>
            </p>
            <p className="text-on-field-soft">{d.footer.analytics}</p>
          </div>
        </div>
        <div className="mt-14 flex items-center justify-between gap-4 pr-16 text-small sm:pr-20">
          <p>© {new Date().getFullYear()} Caio Gonçalves</p>
          <a href="#conteudo" className="bg-on-field tap px-4 py-2 font-medium text-field transition-transform hover:-translate-y-0.5 active:scale-95">
            {d.footer.top}
          </a>
        </div>
      </div>
    </footer>
  );
}
