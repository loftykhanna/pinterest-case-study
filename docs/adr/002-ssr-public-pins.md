# ADR 002: SSR public pins (not CSR)

## Status

Accepted

## Context

User-created pins must be indexable by search engines. The post-login app is CSR behind `AuthGuard` — crawlers receive an empty shell and no metadata.

## Decision

Serve user-created pins at **`/public/pin/{uuid}`** on pre-login Next.js using:

- `force-dynamic` SSR (SQLite read per request)
- `generateMetadata` for title, description, Open Graph, canonical URL
- JSON-LD `ImageObject`
- Dynamic `sitemap.xml` with `lastModified`
- `revalidatePath` on pin create (ISR upgrade path)

Unsplash pins remain on post-login CSR only (`unsplash-*` IDs return 404 on public routes).

## Consequences

- **Pros:** Full HTML for crawlers; new pins work immediately without rebuild
- **Cons:** Higher origin CPU than static CDN; mitigated later with ISR + edge cache
- **Alternatives rejected:** CSR + react-helmet (unreliable for crawlers); pure SSG (pins created at runtime)
