# syntax=docker/dockerfile:1

# Debian slim in every stage, so bcrypt's native binary matches between build and runtime.
FROM node:24-slim AS base
WORKDIR /app
ENV HUSKY=0

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM base AS runner
ENV NODE_ENV=production PORT=3333
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
# Read at runtime by db/migrate.js and db/seed.js
COPY drizzle ./drizzle
COPY seeds/seed.sql ./seeds/seed.sql
USER node
EXPOSE 3333
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/health`).then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
# node directly (not npm), so SIGTERM reaches the app
CMD ["node", "dist/index.js"]
