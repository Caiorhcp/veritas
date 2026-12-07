# Multi-stage image for self-hosting (Vercel does not need this file).
# Build:   docker build -t app .
# Migrate: docker build --target migrator -t app-migrate . && docker run --rm -e DATABASE_URL=... app-migrate
# Run:     docker run -p 3000:3000 --env-file .env app

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS builder
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Secrets are not available at build time; env.ts skips validation here only.
RUN SKIP_ENV_VALIDATION=1 npm run build

# One-off job that applies pending migrations, run before each release.
FROM deps AS migrator
COPY drizzle.config.ts ./
COPY drizzle ./drizzle
COPY src/db ./src/db
CMD ["npx", "drizzle-kit", "migrate"]

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 --gid nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
