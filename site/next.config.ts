import type { NextConfig } from "next";

// Convenções que saíram do plugin grátis na 3.0.0 e foram para o Veritas Pro
const MOVED_TO_PRO = ["nextjs", "vite", "nestjs", "django", "django-templates", "react-native", "python", "bun-hono-api", "atomic-design", "cores", "tipografia-e-espacamento", "direcao-de-arte", "revisao-de-design", "responsividade"];

const nextConfig: NextConfig = {
  async redirects() {
    return MOVED_TO_PRO.map((name) => ({ source: `/:lang(pt|en|es)/skills/${name}/:rest*`, destination: "/:lang/pro", permanent: true }));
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
