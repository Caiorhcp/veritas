# Build a partir da raiz do repositório: docker build -f apps/api/Dockerfile -t acme-api .
FROM oven/bun:1.4 AS build
WORKDIR /repo
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN bun install --frozen-lockfile
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN bun run --cwd apps/api build

# Runtime: o bundle e as migrations SQL, sem node_modules, sem código-fonte.
FROM oven/bun:1.4-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/apps/api/dist ./dist
COPY --from=build /repo/apps/api/drizzle ./drizzle
USER bun
EXPOSE 3000
# Passo de release (antes do tráfego): docker run --rm -e DATABASE_URL=... acme-api bun dist/db/migrate.js
CMD ["bun", "dist/index.js"]
