FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies first (separate layer for caching)
COPY package.json bun.lock ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/db/package.json     ./packages/db/
COPY apps/server/package.json     ./apps/server/
RUN bun install --frozen-lockfile

# Copy all source
COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

EXPOSE 3000

CMD ["bun", "apps/server/src/index.ts"]
