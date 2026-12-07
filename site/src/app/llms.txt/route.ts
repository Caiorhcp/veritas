import { getSkills } from "@/lib/skills";
import { absolute, LINKS } from "@/lib/site";

export const dynamic = "force-static";

// Resumo em markdown para buscadores de IA (llmstxt.org)
export function GET() {
  const skills = getSkills().map((s) => `- [${s.name}](${absolute(`/en/skills/${s.name}`)})`).join("\n");
  const body = `# Veritas

> Free, open-source (MIT) engineering skills for AI coding agents: a Claude plugin in Portuguese (veritas) and English (veritas-en) with stack and design conventions, whole-project blueprints and specialist modules, the create-veritas CLI and a VS Code/Cursor extension. Site in Portuguese, English and Spanish. By Caio Gonçalves.

## Pages

- [Home](${absolute("/en")}): what Veritas is and how to install it
- [Get started](${absolute("/en/comecar")}): install the plugin in Claude Code, write conventions into a project
- [Skills](${absolute("/en/skills")}): catalog of the skills with the full SKILL.md text
- [CLI](${absolute("/en/cli")}): create-veritas, scaffolds or adds AGENTS.md, Cursor rules and Claude skills
- [Extension](${absolute("/en/extensao")}): .vsix for VS Code, Cursor, Windsurf and VSCodium
- [Modules](${absolute("/en/pro")}): the nine modules (production blueprints for Next.js, Vite + API, Django and React Native, conventions and specialists), free since 4.0

## Skills

${skills}

## Source

- [GitHub](${LINKS.repo})
- [npm: create-veritas](${LINKS.npm})
`;
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
