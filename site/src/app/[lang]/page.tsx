import { ChatDemo } from "@/components/demos/ChatDemo";
import { CliDemo } from "@/components/demos/CliDemo";
import { EditorDemo } from "@/components/demos/EditorDemo";
import { ProDemo } from "@/components/demos/ProDemo";
import { Credits } from "@/components/home/Credits";
import { DemoStage } from "@/components/home/DemoStage";
import { Hero } from "@/components/home/Hero";
import { How } from "@/components/home/How";
import { ProCta } from "@/components/home/ProCta";
import { Split } from "@/components/home/Split";
import { JsonLd } from "@/components/JsonLd";
import { getDictionary } from "@/i18n/dictionaries";
import { absolute, LINKS, SITE } from "@/lib/site";
import { getSkill } from "@/lib/skills";
import { GENERAL_ORDER } from "@/lib/stacks";
import { resolveLocale } from "./params";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await resolveLocale(params);
  const d = getDictionary(lang);
  const l = d.landing;
  const skills = GENERAL_ORDER.filter((name) => getSkill(name)).map((name) => ({ name, href: `/${lang}/skills/${name}` }));
  const labels = { play: l.demos.play, pause: l.demos.pause, replay: l.demos.replay };
  const demo = (key: "chat" | "cli" | "pro" | "editor") =>
    key === "chat" ? <ChatDemo d={l.demos.chat} labels={labels} />
    : key === "cli" ? <CliDemo d={l.demos.cli} labels={labels} />
    : key === "pro" ? <ProDemo d={l.demos.pro} modules={l.split.modules} labels={labels} />
    : <EditorDemo d={l.demos.editor} labels={labels} />;
  const items = (["chat", "cli", "pro", "editor"] as const).map((k) => ({ id: `demo-${k}`, title: l.demos[k].title, text: l.demos[k].text, demo: demo(k), demoMobile: demo(k) }));

  const app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE.name,
    description: d.meta.description,
    url: absolute(`/${lang}`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Windows, macOS, Linux",
    license: "https://opensource.org/licenses/MIT",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: SITE.author, url: LINKS.author },
    sameAs: [LINKS.repo, LINKS.npm],
  };

  return (
    <>
      <JsonLd data={app} />
      <Hero lang={lang} d={d} />
      <Split d={l.split} pro={d.pro} skills={skills} />
      <How d={l.how} />
      <section aria-labelledby="demos" className="mx-auto max-w-[90rem] px-4 pt-32 sm:px-8 lg:pt-48">
        <h2 id="demos" className="text-head">{l.demos.heading}</h2>
        <p className="mt-5 max-w-[52ch] text-lead text-soft">{l.demos.lead}</p>
        <DemoStage items={items} />
      </section>
      <Credits d={l.credits} home={d.home} footer={d.footer} />
      <ProCta d={l.cta} pro={d.pro} />
    </>
  );
}
