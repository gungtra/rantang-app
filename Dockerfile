# syntax=docker/dockerfile:1

# ---- deps: install node_modules (native build tools for better-sqlite3 as a fallback) ----
FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---- build: compile the Next.js app (standalone output) ----
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Fonts are downloaded once here by next/font and self-hosted afterwards (no CDN at runtime).
RUN npm run build

# ---- runtime ----
FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3030 \
    DATABASE_PATH=/data/rantang.db \
    APP_TIMEZONE=Asia/Makassar
RUN groupadd --system --gid 1001 rantang && useradd --system --uid 1001 --gid rantang rantang \
    && mkdir -p /data/backups && chown -R rantang:rantang /data
COPY --from=build --chown=rantang:rantang /app/.next/standalone ./
COPY --from=build --chown=rantang:rantang /app/.next/static ./.next/static
COPY --from=build --chown=rantang:rantang /app/public ./public
COPY --from=build --chown=rantang:rantang /app/drizzle ./drizzle
COPY --from=build --chown=rantang:rantang /app/scripts/backup.mjs ./scripts/backup.mjs
USER rantang
VOLUME ["/data"]
EXPOSE 3030
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/pin').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
