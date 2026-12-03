import { getSkills } from "@/lib/skills";
import { absolute, LINKS } from "@/lib/site";

export const dynamic = "force-static";

// Resumo em markdown para buscadores de IA (llmstxt.org)
export function GET() {
  const skills = getSkills().map((s) => `- [${s.name}](${absolute(`/en/skills/${s.name}`)})`).join("\n");
  const body = `# Veritas

> Free, open-source (MIT) engineering conventions for AI coding agents: a Claude Code plugin with skills, the create-veritas CLI and a VS Code/Cursor extension. Content in Portuguese, site in Portuguese, English and Spanish. By Caio Gonçalves.

## Pages

- [Home](${absolute("/en")}): what Veritas is and how to install it
- [Get started](${absolute("/en/comecar")}): install the plugin in Claude Code, write conventions into a project
- [Skills](${absolute("/en/skills")}): catalog of free skills with the full SKILL.md text
- [CLI](${absolute("/en/cli")}): create-veritas, scaffolds or adds AGENTS.md, Cursor rules and Claude skills
- [Extension](${absolute("/en/extensao")}): .vsix for VS Code, Cursor, Windsurf and VSCodium
- [Veritas Pro](${absolute("/en/pro")}): paid skill (US$ 5) with production blueprints for Next.js, Vite + API, Django and React Native, sold on Agensi: ${LINKS.pro}

## Skills

${skills}

## Source

- [GitHub](${LINKS.repo})
- [npm: create-veritas](${LINKS.npm})
`;
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
