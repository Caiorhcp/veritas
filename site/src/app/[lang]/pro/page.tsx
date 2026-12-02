import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BuyButton, ProModules } from "@/components/home/ProSection";
import { PageHead } from "@/components/PageHead";
import { Reveal } from "@/components/Reveal";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMeta } from "@/lib/seo";
import { resolveLocale } from "../params";

export async function generateMetadata({ params }: PageProps<"/[lang]/pro">): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const d = getDictionary(lang);
  return pageMeta(lang, "/pro", d.pro.title, d.pro.description);
}

export default async function ProPage({ params }: PageProps<"/[lang]/pro">) {
  const lang = await resolveLocale(params);
  const p = getDictionary(lang).pro;
  const mark = (on: boolean | string) =>
    typeof on === "string" ? <span className="text-small text-soft">{on}</span> : on ? <Check size={20} aria-label={p.yes} className="mx-auto text-mint" /> : <Minus size={20} aria-label={p.no} className="mx-auto text-soft" />;

  return (
    <>
      <PageHead title={p.title} lead={p.lead}>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <BuyButton d={p} />
          <span className="text-lead font-semibold">
            {p.price} <span className="text-small font-medium text-soft">{p.priceNote}</span>
          </span>
        </div>
        <p className="mt-6 max-w-[60ch] text-small text-soft">{p.worksWith}</p>
      </PageHead>

      <section aria-labelledby="modulos" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <h2 id="modulos" className="text-head">{p.modulesHeading}</h2>
        <Reveal className="mt-10">
          <ProModules d={p} />
        </Reveal>
      </section>

      <section aria-labelledby="comparar" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <h2 id="comparar" className="text-head">{p.compareHeading}</h2>
        <p className="mt-5 max-w-[60ch] text-lead text-soft">{p.compareLead}</p>
        <div className="mt-10 overflow-hidden rounded-2xl border border-line">
          <table className="w-full table-fixed border-collapse text-left">
            <thead className="bg-surface">
              <tr>
                <th scope="col" className="p-4 font-semibold">{p.colFeature}</th>
                <th scope="col" className="w-20 p-4 text-center font-semibold sm:w-32">{p.colFree}</th>
                <th scope="col" className="w-20 p-4 text-center font-semibold sm:w-32">{p.colPro}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <th scope="row" className="p-4 font-normal break-words">{r.label}</th>
                  <td className="p-4">{mark(r.free)}</td>
                  <td className="p-4">{mark(r.pro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <BuyButton d={p} />
          <Link href={`/${lang}/skills`} className="tap font-medium text-soft underline-offset-4 hover:text-ink hover:underline">
            {p.free}
          </Link>
        </div>
      </section>
    </>
  );
}
