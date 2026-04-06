# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install all workspace dependencies
bun install

# Local development (both services via Docker)
bun run dev            # docker compose up
# OR run individually:
bun run client:dev     # Vite dev server at http://localhost:5173
bun run server:dev     # Hono server at http://localhost:3000

# Database
bun run db:generate    # Generate Drizzle migration from schema changes
bun run db:migrate     # Run pending migrations (standalone script)

# Client build
bun --cwd apps/client run build
bun --cwd apps/client run preview

# Server (production)
bun --cwd apps/server run start
```

## Architecture

**Bun monorepo** with workspaces:
- `apps/client` — Vite + React 19 + Sass SPA (deployed to GitHub Pages)
- `apps/server` — Hono + Bun API server (deployed to Digital Ocean droplet)
- `packages/db` — Drizzle ORM schema + migrations (SQLite via `bun:sqlite`)
- `packages/shared` — TypeScript types shared across apps (`Entry`, `SyncPushPayload`, etc.)

**Key design decisions:**
- Client UUIDs as primary keys — entries are created client-side before any server round-trip
- `real` sortOrder (float) enables O(1) midpoint reordering without renumbering
- Soft delete (`deletedAt`) so the sync endpoint can propagate deletions to other clients
- `AppType` exported from `apps/server/src/index.ts` and imported by the client as a type-only import — enables Hono RPC end-to-end type safety with no code generation

**Local-first sync flow:**
1. All writes go to Dexie (IndexedDB) first, with `syncedAt = null`
2. `useSync` triggers `POST /api/journal/sync` on mount, every 30s, and on window focus
3. Server upserts incoming entries with last-write-wins on `updatedAt` (SQL `CASE WHEN`)
4. Server returns all rows changed since `?since=<epoch_ms>`
5. Client merges server rows (server wins if `updatedAt >=` local), marks entries as synced

**Drag-and-drop:**
- `DndContext` wraps `EntryList`; each `DayGroup` is a `useDroppable` with its ISO date as `id`
- Each entry uses `useSortable` from `@dnd-kit/sortable`
- `useDragDrop` hook handles both same-day reorder and cross-day moves using midpoint `sortOrder`

**Deployment:**
- Client → GitHub Pages via `.github/workflows/deploy-client.yml` (triggers on changes to `apps/client/**` or `packages/shared/**`)
- Server → Digital Ocean Droplet via `.github/workflows/deploy-server.yml` (SSH + docker compose)
- `infra/setup-droplet.sh` — one-time script to install Docker, Nginx + Let's Encrypt on a fresh Ubuntu 24.04 droplet

**Required GitHub Secrets:**

| Secret | Used by |
|---|---|
| `VITE_API_URL` | Client build — HTTPS URL of the server |
| `VITE_API_KEY` | Client build — Bearer token for API auth |
| `DO_HOST` | Server deploy — droplet IP or hostname |
| `DO_USER` | Server deploy — SSH user (usually `root`) |
| `DO_SSH_KEY` | Server deploy — private SSH key contents |
| `API_KEY` | Server deploy — written to `.env` on droplet |
| `VITE_CLIENT_ORIGIN` | Server deploy — CORS origin (GH Pages URL) |

## Docker / local dev notes

- **Source-only volume mounts**: docker-compose mounts only `src/` directories, not the whole repo. This is intentional — macOS node_modules contain platform-specific binaries that don't work in Linux containers. node_modules are installed during `docker build` and stay inside the image. If you add a new package, rebuild with `docker compose build`.
- **Bun transitive deps are not hoisted across workspace packages**: if a file in `apps/server` imports a package directly (e.g. `drizzle-orm`), that package must be in `apps/server/package.json` even if it's already a dependency of `packages/db`. Bun resolves from the importing file's package, not the root.
- **`bun --cwd <dir> run <script>` is unreliable**: Bun silently shows its own help output instead of an error when something goes wrong with `--cwd`. Use `WORKDIR` in Dockerfiles instead.
- **Stale Docker layer cache**: if `bun install` behaves unexpectedly (wrong package count, missing packages), run `docker compose build --no-cache` to force a fresh install.

## Extending for future apps

Add new app domain:
1. New schema in `packages/db/src/schema/<domain>/`
2. Export from `packages/db/src/schema/index.ts`
3. Run `bun run db:generate` + `bun run db:migrate`
4. Add routes in `apps/server/src/routes/<domain>/`

The workout app (future) would live at `apps/workout-client/` and `apps/workout-server/`, sharing `packages/db` and `packages/shared`.
