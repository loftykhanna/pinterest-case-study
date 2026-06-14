# ADR 001: Two apps (pre-login + post-login)

## Status

Accepted

## Context

The case study needs SSR login, a public SEO surface, cookie-based API auth, and a fast interactive search/create experience.

## Decision

Split into two apps in one monorepo:

- **`apps/pre-login` (Next.js)** — SSR login, API BFF, public `/public/pin/*` SEO pages, sitemap
- **`apps/post-login` (Vite + React Router)** — authenticated CSR for search, create pin, Unsplash browse

Shared packages: `ui-components`, `types`, `api-client`.

## Consequences

- **Pros:** Clear boundary between indexable public HTML and private app; Next.js for SEO without migrating entire product to App Router
- **Cons:** Two dev servers in local setup; production needs reverse proxy or two deploy targets
- **Mitigation:** `PRE_LOGIN_URL` / `POST_LOGIN_URL` env vars; user pins link to canonical public URL on pre-login

## Cost

- **CSR for authenticated UX** — search/create ship as static assets; no Node render per keystroke or infinite-scroll page
- **SSR only on pre-login** — compute spent on login, BFF, and `/public/pin/*` (pages that need HTML for crawlers)
- **Independent deploy/scale** — pre-login (API + SEO) and post-login (static CDN) can be sized separately

## Scalability

- **BFF centralizes API** — swap SQLite → Postgres, add Redis cache, or extract microservices without changing post-login routes
- **Monorepo shared packages** — `types` + `api-client` keep contracts stable while infrastructure evolves
- **Production routing** — reverse proxy can map one domain: `/public/*` + `/api/*` → Next.js, `/search` + `/create` → static host
