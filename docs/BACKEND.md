# Backend — pre-login (Next.js BFF + SSR)

Server-side architecture for **Pinspire**: API routes, auth, data, Unsplash integration, and public SEO pages. Lives in [`apps/pre-login`](../apps/pre-login).

Frontend (Vite CSR) docs: [README.md](../README.md) · ADRs: [001-two-apps](./adr/001-two-apps.md), [002-ssr-public-pins](./adr/002-ssr-public-pins.md)

## Overview

```mermaid
flowchart TB
  subgraph client [Clients]
    CSR["post-login :5173\nVite CSR"]
    Crawler["Crawlers / social bots"]
    Browser["Browser — logged out"]
  end

  subgraph prelogin [pre-login :3000 Next.js]
    Middleware["middleware.ts\nexact-path auth"]
    API["/api/* BFF"]
    PublicSSR["/public/pin/id\nforce-dynamic SSR"]
    Sitemap["sitemap.xml + robots.txt"]
  end

  subgraph services [Infrastructure]
    Session["JWT cookie session"]
    PinRepo["SQLite pinRepository"]
    UnsplashCache["Unsplash SQLite cache\n6h TTL"]
    Uploads["public/uploads\nsharp → webp"]
  end

  CSR -->|credentials include| API
  Crawler --> PublicSSR
  Browser --> PublicSSR
  Middleware --> API
  API --> Session
  API --> PinRepo
  API --> UnsplashCache
  API --> Uploads
  PublicSSR --> PinRepo
  Sitemap --> PinRepo
```

## Why Next.js for the backend?

| Responsibility | Implementation | Why not only CSR? |
|----------------|----------------|-------------------|
| **BFF** | `app/api/*` route handlers | Hides `UNSPLASH_ACCESS_KEY`; single cookie auth boundary |
| **Public SEO** | `app/public/pin/[id]` + `generateMetadata` | Crawlers need full HTML, OG tags, JSON-LD |
| **Sitemap** | `app/sitemap.ts` | Dynamic list of user pin URLs with `lastModified` |
| **Uploads** | `POST /api/upload` + `sharp` | Server-side resize/WebP; files on disk (S3 in prod) |
| **Auth** | `middleware.ts` + `jose` JWT cookie | Protects `POST /api/pins`, `/api/upload`; `GET /api/pins/:id` stays public |

Post-login stays **CSR** so search infinite-scroll does not incur per-request Node renders. Backend work is concentrated where it has ROI: **indexable pages + API**.

## API surface

| Route | Auth | Purpose |
|-------|------|---------|
| `POST /api/auth/login` | Public | Mock login → session cookie |
| `GET /api/auth/me` | Session | Current user |
| `POST /api/auth/logout` | Session | Clear cookie |
| `GET /api/search` | Public | Unsplash + local pin merge |
| `GET /api/search/suggestions` | Public | Prefix suggestions from SQLite |
| `GET /api/pins/:id` | Public | User pin or Unsplash proxy |
| `POST /api/pins` | Session | Create user pin; `revalidatePath` |
| `POST /api/upload` | Session | Image upload → WebP |

Middleware protects **exact paths** only (`/api/pins`, not `/api/pins/:id`) so public pin reads work without auth.

## Data model

**Stored (SQLite `pins.db`):**

- User-created pins only (UUID `id`, FTS5 on title/description/tags)
- Unsplash response cache (separate cache table, TTL from env)

**Not stored:**

- Unsplash photos as permanent pins (fetched on demand, cached 6h)

**Search merge** ([`search.service.ts`](../apps/pre-login/infrastructure/services/search.service.ts)):

- Page 1: local user pins **prepended** to Unsplash results
- Page 2+: Unsplash pagination only

## Public SEO routes

| URL | Behavior |
|-----|----------|
| `/public/pin/{uuid}` | SSR user pin; `notFound()` for `unsplash-*` |
| `/sitemap.xml` | All user pins + homepage |
| `/robots.txt` | `Allow: /public/` |

Canonical URL: `{SITE_URL}/public/pin/{uuid}`

On create: `revalidatePath('/public/pin/{id}')` + `revalidatePath('/sitemap.xml')` (ISR upgrade path while using `force-dynamic`).

## Environment variables

`apps/pre-login/.env.local`:

```env
SITE_URL=http://localhost:3000
SESSION_SECRET=local-dev-secret-change-in-prod
POST_LOGIN_URL=http://localhost:5173
NEXT_PUBLIC_POST_LOGIN_URL=http://localhost:5173
DATABASE_PATH=./data/pins.db
UNSPLASH_ACCESS_KEY=your-unsplash-access-key
UNSPLASH_CACHE_TTL_HOURS=6
```

| Variable | Used for |
|----------|----------|
| `SITE_URL` | Canonical, OG URLs, sitemap |
| `SESSION_SECRET` | JWT signing |
| `UNSPLASH_ACCESS_KEY` | Search/feed API (required) |
| `UNSPLASH_CACHE_TTL_HOURS` | Server-side cache TTL |
| `DATABASE_PATH` | SQLite file location |

## Cost

| Decision | Saves money because |
|----------|---------------------|
| **BFF on one Next app** | No duplicate API layers; secrets never shipped to browser |
| **Unsplash SQLite cache (6h)** | Fewer paid/rate-limited API calls |
| **User pins only in DB** | Small storage; Unsplash images stay on their CDN |
| **SSR only `/public/*`** | Origin CPU for shareable URLs, not every search scroll |
| **`force-dynamic` + ISR hook** | Simple demo; production adds cache without route rewrite |
| **Separate deploy from CSR** | Scale API/SEO tier independently from static post-login CDN |

**Interview line:** *"The BFF owns auth and third-party keys. The CSR app is static — I only pay Node for pages that need to rank or mutate data."*

## Scalability

| Component | Demo | Production path |
|-----------|------|-----------------|
| **API / BFF** | Single Next.js instance | Horizontal pods + load balancer |
| **SQLite** | Local file | Postgres + read replicas |
| **FTS search** | SQLite FTS5 | Elasticsearch / Typesense |
| **Unsplash cache** | SQLite table | Redis with TTL |
| **Uploads** | `public/uploads/` | S3 + CloudFront signed URLs |
| **Public pin SSR** | On-demand | ISR + edge cache on hot pins |
| **Sitemap** | One file | Sitemap index, 50k URLs per shard |
| **Auth** | Mock JWT cookie | OAuth + refresh tokens; API gateway rate limits |

Contracts stay stable via [`packages/types`](../packages/types) and [`packages/api-client`](../packages/api-client) — swap infrastructure without rewriting the React app.

## Deploy (Vercel / Node)

1. Set **Root Directory** to `apps/pre-login`
2. Env: `SITE_URL`, `SESSION_SECRET`, `UNSPLASH_ACCESS_KEY`, `POST_LOGIN_URL`, `DATABASE_PATH`
3. Persistent volume or migrate to Postgres for production SQLite
4. Point post-login `VITE_PRE_LOGIN_URL` at this deployment
5. Optional: submit `https://your-domain.com/sitemap.xml` in Search Console

## SEO verification

1. Create a pin on `:5173`
2. Open `http://localhost:3000/public/pin/{uuid}` in incognito — no auth redirect
3. View source — `<title>`, `og:*`, canonical, JSON-LD `ImageObject`
4. Visit `/sitemap.xml` — pin URL with `lastmod`
5. `/public/pin/unsplash-xyz` → 404

## Backend tests

```bash
pnpm --filter pre-login test   # services, API routes, middleware
pnpm test:e2e                  # full flow including public SSR + sitemap
```

Key test helpers: [`infrastructure/test/db-test-utils.ts`](../apps/pre-login/infrastructure/test/db-test-utils.ts), [`next-mocks.ts`](../apps/pre-login/infrastructure/test/next-mocks.ts).
