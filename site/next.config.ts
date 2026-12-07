import type { NextConfig } from "next";

// Convenções que viraram guias da skill convencoes (eram skills soltas até a 2.x)
const MOVED_TO_CONVENCOES = ["nextjs", "vite", "nestjs", "django", "django-templates", "react-native", "python", "bun-hono-api", "atomic-design", "cores", "tipografia-e-espacamento", "direcao-de-arte", "revisao-de-design", "responsividade"];

const nextConfig: NextConfig = {
  async redirects() {
    return MOVED_TO_CONVENCOES.map((name) => ({ source: `/:lang(pt|en|es)/skills/${name}/:rest*`, destination: "/:lang/skills/convencoes", permanent: true }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
