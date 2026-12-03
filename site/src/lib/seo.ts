import type { Metadata } from "next";
import { languageAlternates, type Locale, OG_LOCALE } from "@/i18n/config";
import { SITE } from "@/lib/site";

/** Corta no limite que o Google mostra, sem partir palavra. */
export const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

/** Título absoluto (≤ 60), descrição (≤ 155), canônica, hreflang, Open Graph e Twitter de uma página (`path` sem o idioma). */
export function pageMeta(lang: Locale, path: string, title: string, description: string): Metadata {
  const url = `/${lang}${path === "/" ? "" : path}`;
  const t = clip(title, 60);
  const desc = clip(description, 155);
  const alternateLocale = Object.entries(OG_LOCALE).filter(([l]) => l !== lang).map(([, v]) => v);
  return {
    title: { absolute: t },
    description: desc,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { type: "website", siteName: SITE.name, url, locale: OG_LOCALE[lang], alternateLocale, title: t, description: desc },
    twitter: { card: "summary_large_image", title: t, description: desc },
  };
}

/** Texto do dicionário com {chave} trocada. */
export const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
