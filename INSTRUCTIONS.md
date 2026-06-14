# Pinterest Case Study — Development Instructions

## Project overview

Pinterest-style pin creation and search app. Monorepo with:

- **`apps/pre-login`** — Next.js 14 (SSR login + public SEO pages + API BFF)
- **`apps/post-login`** — Vite + React Router (CSR search + create pin)
- **`packages/ui-components`** — Shared design language for SSR and CSR
- **`packages/types`** — Domain entities
- **`packages/api-client`** — TanStack Query hooks

**Data:** Browse/search fetches photos from **Unsplash API** with **server-side SQLite cache** (default 6h TTL) to limit API calls. Only **user-created pins** are stored in the pins table. Requires `UNSPLASH_ACCESS_KEY` in `apps/pre-login/.env.local`.

**SEO:** User-created pins are public at **`/public/pin/{uuid}`** on pre-login (SSR, `generateMetadata`, JSON-LD, sitemap). Unsplash pins stay on post-login CSR only. Set `SITE_URL` in `.env.local` for canonical and OG URLs. See `docs/adr/`.

**Auth:** HTTP-only cookie session (mock credentials: `demo@pins.com` / `demo123`). No external auth service.

**Independence:** This project uses only public npm packages. No proprietary SDKs or copied internal code.

---

## Clone and run

```bash
git clone https://github.com/loftykhanna/pinterest-case-study.git
cd pinterest-case-study
pnpm install
pnpm dev
```

| App | URL |
|-----|-----|
| Login (SSR) | http://localhost:3000 |
| App (CSR) | http://localhost:5173 |

---

## Architecture: FSD + Clean Architecture

### Layers (inside each feature)

| Layer | Folder | Responsibility |
|-------|--------|----------------|
| **Presentation** | `ui/`, `page-components/`, `packages/ui-components` | React components, styles |
| **Application** | `services/`, `packages/api-client` | Use cases, orchestration |
| **Domain** | `packages/types`, `domain/` | Entities, interfaces — no framework imports |
| **Infrastructure** | `api/` (client), `infrastructure/` (server), Next.js `app/api/` | DB, cookies, HTTP, filesystem |

**Dependency rule:** Presentation → Application → Domain ← Infrastructure. Domain never imports from UI or frameworks.

### Import rules (strict)

1. **No cross-feature imports.** `features/search` cannot import from `features/create-pin`.
2. **Shared/packages cannot import features.**
3. **Features can import** from `shared/`, `packages/*`.
4. **page-components can import** features and `packages/ui-components`.
5. **Route pages** only import `page-components`.

---

## State management

| Question | Answer | Tool |
|----------|--------|------|
| Is it data from the server? | Yes | **TanStack Query** |
| Is it local to one component? | Yes | **useState** |
| Is it global app state? | Yes | **Zustand** |

---

## Performance

- **Debounce:** `useDebouncedValue(value, 300)` for search suggestions
- **Virtualization:** `@tanstack/react-virtual` in `VirtualizedMasonryGrid` when 50+ pins — see [docs/VIRTUALIZATION.md](./docs/VIRTUALIZATION.md)
- **Image optimization:** Unsplash `w=` query param for grid slots; `srcset`/`sizes` on masonry; `loading="lazy"`
- **Public pin LCP:** `priority` on local uploads via `next/image`; `fetchPriority="high"` on external URLs

## ISR upgrade path

Public pin pages use `force-dynamic` SSR today. On pin create, `POST /api/pins` calls `revalidatePath('/public/pin/{id}')` and `revalidatePath('/sitemap.xml')` so switching to ISR later only requires removing `force-dynamic` from the route.

---

## Testing strategy

Pyramid (fast → slow):

1. **Unit** — pure helpers (`image-url`, `flattenSearchPages`, `pin-detail` id rules)
2. **Integration** — SQLite services (`search.service` merge), API route handlers (direct `GET`/`POST` import), middleware auth matrix
3. **Component** — Vitest + Testing Library (`SearchBar`, `SuggestionList`, `CreatePinForm`)
4. **E2E** — Playwright full flow: login → search (Unsplash) → create pin → `/public/pin/{uuid}` SSR + sitemap

```bash
pnpm test          # all Vitest packages via Turbo
pnpm test:e2e      # Playwright (needs UNSPLASH_ACCESS_KEY in .env.local)
```

Test DB isolation uses temp SQLite files via `infrastructure/test/db-test-utils.ts`. API tests mock `next/headers` and Unsplash; E2E hits real Unsplash.

---

## Styling

- **CSS Modules** — `filename.module.css` with Tailwind `@apply` for utilities
- **Design tokens** — `theme.css` CSS variables; mapped to Tailwind in `tailwind.preset.ts` (`text-pin-red`, `bg-pin-gray-light`, etc.)
- Use `@apply` in modules for layout/spacing/type; keep raw CSS for complex cases (aspect-ratio, transforms)

```css
/* AppHeader.module.css */
.header {
  @apply flex items-center justify-between px-6 py-4 border-b border-pin-border;
}
```

---

## Interview scale notes

| Concern | Demo | Production |
|---------|------|------------|
| Search | SQLite FTS5 | Elasticsearch / Typesense |
| Suggestions | Prefix FTS | Completion suggester + Redis |
| Images | Unsplash CDN + local uploads | S3 + CloudFront |
| Masonry | react-virtual | react-virtual + srcset |
| Auth | Mock cookie | OAuth + JWT refresh |
