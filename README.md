# Pinterest Case Study — Pinspire

Pinterest-style pin search and creation app — **monorepo** with a Vite + React frontend and a Next.js backend.

## Architecture

**CSR for interactivity, SSR for discoverability.**

| App | URL | Stack | Role |
|-----|-----|-------|------|
| **post-login** | http://localhost:5173 | React + Vite (CSR) | Search, create pin, Unsplash browse |
| **pre-login** | http://localhost:3000 | Next.js | Login, API, public SEO pages |

**Monorepo packages:** `ui-components`, `types`, `api-client` — shared design system and API hooks.

**Canonical public URL:** `http://localhost:3000/public/pin/{uuid}`

Backend details: [docs/BACKEND.md](./docs/BACKEND.md) · [Virtualization](./docs/VIRTUALIZATION.md) · [INSTRUCTIONS.md](./INSTRUCTIONS.md) · [ADRs](./docs/adr/)

### System overview

![System overview](docs/diagrams/system-overview.svg)

Source: [`docs/diagrams/system-overview.mmd`](docs/diagrams/system-overview.mmd) — regenerate with `pnpm docs:diagrams`

### Request flow — search

![Search request flow](docs/diagrams/search-flow.svg)

Search is fully CSR. The user does not hit SSR pages while scrolling. That keeps the feed fast and avoids server rendering cost during browsing. Grid virtualization: [docs/VIRTUALIZATION.md](./docs/VIRTUALIZATION.md).

### SEO flow — create pin → public page

![SEO flow](docs/diagrams/seo-flow.svg)

User-created pins get public SSR pages for discoverability. Unsplash content does not get public pages — that avoids SEO duplication and keeps only original user content indexed.

Source: [`docs/diagrams/search-flow.mmd`](docs/diagrams/search-flow.mmd), [`docs/diagrams/seo-flow.mmd`](docs/diagrams/seo-flow.mmd)

### Why not pure Next.js?

| Concern | Decision |
|---------|----------|
| Infinite scroll feed | CSR |
| Masonry layout | CSR |
| Search experience | CSR |
| Login page | SSR |
| Public pin pages | SSR |
| Metadata / OG tags | SSR |
| Sitemap generation | SSR |
| API security | BFF |
| Unsplash API key | Server only |
| SEO indexing | Public pin pages only |


## Prerequisites

- Node.js 18+
- pnpm 8.x

No separate SQLite install — the backend uses the `better-sqlite3` npm package (installed with `pnpm install`). On first run, it creates `apps/pre-login/data/pins.db` and the schema automatically. No migrations or seed step needed for browse/search (Unsplash loads live; only user-created pins are stored locally).

```bash
corepack enable && corepack prepare pnpm@8.14.0 --activate
```

## Clone and run

```bash
git clone https://github.com/loftykhanna/pinterest-case-study.git
cd pinterest-case-study
pnpm install
# Add Unsplash Access Key to apps/pre-login/.env.local (required for search; created on install)
pnpm dev
```

| App | URL |
|-----|-----|
| Login (SSR) | http://localhost:3000 |
| App (CSR) | http://localhost:5173 |

**Demo credentials:** `demo@pins.com` / `demo123`

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start both apps |
| `pnpm dev:next` | Pre-login only (:3000) |
| `pnpm dev:react` | Post-login only (:5173) |
| `pnpm build` | Production build |
| `pnpm test` | Vitest (unit + integration) |
| `pnpm test:e2e` | Playwright full user flow |
| `pnpm docs:diagrams` | Regenerate architecture SVGs from `docs/diagrams/*.mmd` |

Backend env vars and deploy notes: [docs/BACKEND.md](./docs/BACKEND.md)

## Features

- Cookie-based mock authentication
- Search with debounced suggestions, recent activity, URL `?q=` sync
- [Virtualized masonry grid](./docs/VIRTUALIZATION.md) (`@tanstack/react-virtual` at 50+ pins) with infinite scroll
- Pin creation with image upload
- User pin clicks open public SSR page on `:3000`
- Unsplash browse with server-side cache (see backend doc)

## Testing

| Layer | Command |
|-------|---------|
| Unit / integration | `pnpm test` |
| E2E | `pnpm test:e2e` |

E2E needs `UNSPLASH_ACCESS_KEY` in `apps/pre-login/.env.local` and `pnpm exec playwright install chromium` (first run).

## Demo walkthrough

> **Tip:** Record a ~30s GIF (login → search → create pin → open `/public/pin/{uuid}` in incognito).

1. Log in at http://localhost:3000 (`demo@pins.com` / `demo123`)
2. Search on http://localhost:5173/search
3. Create a pin at `/create`
4. Open `http://localhost:3000/public/pin/{uuid}` in incognito
5. Check `/sitemap.xml` for the new pin

## Tech stack

Next.js 14 · Vite · React 18 · TanStack Query · Zustand · SQLite FTS5 · CSS Modules · Vitest · Playwright
