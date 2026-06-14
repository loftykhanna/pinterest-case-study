# Virtualization — masonry search grid

How **Pinspire** renders large Unsplash search feeds without mounting hundreds of DOM nodes. Lives in [`packages/ui-components`](../packages/ui-components) and is consumed by [`SearchResults`](../apps/post-login/src/features/search/ui/SearchResults.tsx).

Related: [README](../README.md) · [Backend](./BACKEND.md) · [INSTRUCTIONS](../INSTRUCTIONS.md)

## Problem

Search is infinite-scroll CSR. A user can accumulate 100+ pins in memory after a few “load more” fetches. Rendering every `PinCard` at once would:

- Grow the DOM linearly with scroll depth
- Slow layout, paint, and React reconciliation
- Increase memory for images and event handlers

Pinterest-style masonry also needs **variable-height cards** (image aspect ratios differ), which rules out simple fixed-row list virtualization.

## Solution overview

| Layer | Responsibility |
|-------|----------------|
| **TanStack Query** | Paginated `/api/search`; `fetchNextPage` on scroll |
| **`flattenSearchPages`** | Merge pages; dedupe by `pin.id` (Unsplash pagination can repeat IDs) |
| **`distributeToMasonryColumns`** | Shortest-column placement for balanced masonry |
| **`VirtualizedMasonryGrid`** | Responsive columns + infinite-scroll sentinel |
| **`VirtualizedMasonryColumn`** | Per-column window virtualizer when pin count ≥ threshold |

```mermaid
flowchart TB
  subgraph data [Data]
    API["GET /api/search?page=N"]
    RQ["useSearchPins — TanStack Query"]
    Flat["flattenSearchPages — dedupe by id"]
  end

  subgraph layout [Layout]
    Cols["useColumnCount — 1–4 columns"]
    Masonry["distributeToMasonryColumns"]
  end

  subgraph render [Render]
    Grid["VirtualizedMasonryGrid"]
    Mode{"pins.length ≥ 50?"}
    Plain["Render all PinCards"]
    Virt["VirtualizedMasonryColumn × N"]
    IO["IntersectionObserver sentinel"]
  end

  API --> RQ --> Flat --> Masonry
  Cols --> Masonry --> Grid
  Grid --> Mode
  Mode -->|no| Plain
  Mode -->|yes| Virt
  Grid --> IO
  IO -->|near viewport| RQ
```

## API calls — how search data is fetched

Search uses **two separate HTTP endpoints** with different triggers and caches. Results are paginated; suggestions are not.

### Request path

Post-login (`:5173`) does not implement search itself. Vite proxies `/api` to pre-login (`:3000`):

```ts
// apps/post-login/vite.config.ts
proxy: { '/api': { target: 'http://localhost:3000' } }
```

`apiFetch` calls relative paths (`/api/search?...`) with `credentials: 'include'` so the session cookie reaches the BFF. TanStack Query passes `signal` into `fetch` so in-flight requests abort when the query key changes.

### Endpoint 1 — suggestions (typing)

| | |
|---|---|
| **Hook** | `useSearchSuggestions(debouncedInput)` |
| **URL** | `GET /api/search/suggestions?q={input}` |
| **When** | Debounced **300ms** after each keystroke (`useDebouncedValue`) |
| **Enabled** | Only when `input.length > 0` |
| **Cache key** | `['search', 'suggestions', q]` |
| **staleTime** | 30s |

Suggestions come from local SQLite FTS (`pinRepository.getSuggestions`). They do **not** hit Unsplash and do **not** drive the masonry grid.

### Endpoint 2 — results (grid + infinite scroll)

| | |
|---|---|
| **Hook** | `useSearchPins(submittedQuery)` |
| **URL** | `GET /api/search?q={query}&limit=24&cursor={page}` |
| **When** | On mount, when `submittedQuery` changes (URL `?q=` or submit), and on scroll via `fetchNextPage()` |
| **Not when** | On every keystroke — only **submitted** query from Zustand |
| **Cache key** | `['search', 'results', q]` |
| **staleTime** | 60s |

`PAGE_SIZE` is **24** pins per request (`packages/api-client/src/hooks/useSearch.ts`).

### Pagination contract

```mermaid
sequenceDiagram
  participant UI as SearchResults
  participant RQ as useInfiniteQuery
  participant BFF as GET /api/search
  participant US as Unsplash + SQLite cache

  UI->>RQ: submittedQuery = "cats"
  RQ->>BFF: q=cats&limit=24&cursor=1
  BFF->>US: page 1
  US-->>BFF: 24 pins, hasMore
  BFF-->>RQ: { pins, nextCursor: "2" }
  Note over RQ: data.pages[0], pageParams[0] = "1"

  UI->>RQ: fetchNextPage() (sentinel)
  RQ->>BFF: q=cats&limit=24&cursor=2
  BFF-->>RQ: { pins, nextCursor: "3" }
  Note over RQ: data.pages[1], pageParams[1] = "2"
```

| Piece | Value |
|-------|-------|
| `initialPageParam` | `'1'` → first request sends `cursor=1` |
| `getNextPageParam` | `lastPage.nextCursor` — backend returns `"2"`, `"3"`, … or `null` when done |
| Backend page | `parseInt(cursor, 10)` in `searchPins()` |
| Page 1 extras | User-created pins from local DB prepended before Unsplash results |
| Empty `q` | Unsplash popular feed instead of search |

Example requests for `"cats"` after scrolling twice:

```
GET /api/search?q=cats&limit=24&cursor=1   → pages[0]
GET /api/search?q=cats&limit=24&cursor=2   → pages[1]
GET /api/search?q=cats&limit=24&cursor=3   → pages[2]
```

### Server-side (BFF)

Each `/api/search` call may:

1. Read **local pins** (page 1 only) from SQLite
2. Call **Unsplash** (`search/photos` or popular feed) for that page
3. Return `{ pins, nextCursor }` as JSON

Unsplash responses are cached in SQLite (`unsplash_cache`, default **6h TTL**) keyed by `search:{query}:{page}:{perPage}` so repeat scroll-backs do not re-hit the Unsplash API within the TTL.

## Memory — what is kept where

Virtualization reduces **DOM** size. It does **not** trim the **TanStack Query cache**. Both matter for performance.

### TanStack Query — `pages` and `pageParams`

`useInfiniteQuery` stores an `InfiniteData<SearchResponse>` object per submitted query string:

```ts
{
  pages: [
    { pins: Pin[24], nextCursor: "2" },  // API page 1
    { pins: Pin[24], nextCursor: "3" },  // API page 2
    { pins: Pin[24], nextCursor: null }, // API page 3 (last)
  ],
  pageParams: ["1", "2", "3"],           // cursor sent for each fetch
}
```

| Concept | Meaning |
|---------|---------|
| **`pages`** | Append-only array — each `fetchNextPage()` adds **+1 page** (~24 pins). There is **no `maxPages`** today; scrolling deep keeps every fetched page in cache. |
| **`pageParams`** | Parallel array of cursors used to fetch each page. Same length as `pages`. |
| **New search** | New `queryKey` (`['search', 'results', 'new q']`) starts a fresh `pages: []` and fetches page 1 again. |
| **Old searches** | Previous query keys remain in the QueryClient until **garbage-collected** (default `gcTime` ≈ 5 minutes in TanStack Query v5). |
| **staleTime** | 60s for results — no refetch on remount within 60s unless invalidated. |

After 5 scroll loads: `pages.length === 5`, up to **~120 pin objects** in React Query memory for that query (plus any local pins on page 1).

`flattenSearchPages(data)` derives a single `Pin[]` from `pages` (deduped by `id`) on every render. That flattened array is what masonry and the grid consume.

### Zustand + `localStorage`

| Store field | Persisted | Purpose |
|-------------|-----------|---------|
| `inputValue` | No | Live search box text (drives suggestions only) |
| `submittedQuery` | No | Last submitted query (drives `useSearchPins`) |
| `recentSearches` | Yes (`localStorage`, max 10) | Recent query chips with optional thumbnail URL |

### DOM vs cache (virtualizer “±”)

Do not confuse **API pages** with **virtualizer overscan**:

| Layer | What grows | “±” behavior |
|-------|------------|--------------|
| **API `pages`** | +1 page per scroll fetch | Only forward — no backward eviction |
| **Virtualizer overscan** | ~4 cards above/below viewport **per column** | Fixed window around scroll position; not tied to API page size |
| **IntersectionObserver `rootMargin`** | Triggers next API page **600px before** sentinel is visible | Prefetch one page ahead of the user |

So at 80 pins in cache you might have **4 API pages** in `data.pages`, but only **~10–20 `PinCard` DOM nodes** mounted (4 columns × visible + overscan).

### Browser

Decoded images for visible/near-visible cards live in the browser image cache. Pin metadata is small; image bitmaps dominate memory during long sessions.

```mermaid
flowchart LR
  subgraph client [Browser — post-login]
    ZS["Zustand\ninput + submittedQuery"]
    RQ["React Query\npages[] per query"]
    Flat["flattenSearchPages\nPin[] deduped"]
    DOM["Virtualized DOM\n~overscan × columns"]
    Img["Image cache\nbitmap data"]
  end

  subgraph server [pre-login BFF]
    UC["unsplash_cache SQLite\n6h TTL per page"]
  end

  ZS -->|submittedQuery| RQ
  RQ --> Flat --> DOM
  DOM --> Img
  RQ -.->|GET /api/search| UC
```

## Two rendering modes

`VirtualizedMasonryGrid` switches at **`VIRTUALIZE_THRESHOLD` (50 pins)** — exported from the component module.

| Mode | When | Behavior |
|------|------|----------|
| **Plain masonry** | `< 50` pins | Every pin in its column is mounted. Simple, no scroll-margin math. |
| **Virtualized masonry** | `≥ 50` pins | Each column runs its own `useWindowVirtualizer`; only visible cards (+ overscan) are in the DOM. |

The threshold is a pragmatic default: first pages feel instant without virtualizer setup; deep scrolls stay bounded.

```ts
// packages/ui-components/src/ui/VirtualizedMasonryGrid/VirtualizedMasonryGrid.tsx
export const VIRTUALIZE_THRESHOLD = 50;
const useVirtualization = pins.length >= VIRTUALIZE_THRESHOLD;
```

## Masonry layout

Pins are not laid out in a single flat list. `distributeToMasonryColumns` implements **shortest-column placement**:

1. Start with N empty columns (N = responsive column count).
2. For each pin, estimate its card height.
3. Append the pin to the column with the smallest accumulated height.
4. Update that column’s running height.

This keeps columns visually balanced — the same algorithm runs in both plain and virtualized modes, so switching at the threshold does not reshuffle pins.

### Height estimation

Virtualizers need an estimated row size before paint. `estimatePinHeight` derives it from pin dimensions:

```
imageHeight = (pin.height / pin.width) × columnWidth
cardHeight  = imageHeight + CARD_TEXT_HEIGHT (72px) + CARD_GAP (16px)
```

`GRID_COLUMN_WIDTH` is **236px** (Pinterest-like column width). Estimates are not remeasured after render today; aspect-ratio wrappers on `PinCard` keep drift small for typical pins.

## Column-based virtualization

A single list virtualizer cannot represent a multi-column masonry grid (items in one column do not share one vertical index space). This app virtualizes **per column**:

- `distributeToMasonryColumns` splits pins into `Pin[][]`.
- Each `VirtualizedMasonryColumn` owns one `useWindowVirtualizer` with `count = columnPins.length`.
- Visible items are absolutely positioned with `transform: translateY(...)`.

Trade-off: with 4 columns, there are 4 virtualizers. That is still far cheaper than mounting 200+ cards.

### `scrollMargin`

`useWindowVirtualizer` scrolls against the window. The grid sits below the app header and search bar, so the virtualizer needs the grid’s distance from the top of the document:

```ts
setScrollMargin(gridRef.current.offsetTop);
```

`useLayoutEffect` recalculates on resize and when pin count or column count changes (only when virtualization is active).

### Overscan

Each column virtualizer uses `overscan: 4` — four extra items above and below the viewport reduce blank flashes during fast scroll.

## Responsive columns

`useColumnCount` maps breakpoints to column count:

| Breakpoint | Columns |
|------------|---------|
| `< 768px` | 1 |
| `≥ 768px` | 2 |
| `≥ 1024px` | 3 |
| `≥ 1280px` | 4 |

When the column count changes, pins are redistributed via `useMemo` on `[pins, columnCount]`.

## Infinite scroll

Pagination is decoupled from virtualization but uses the same `pages` cache described above:

1. A **sentinel** `<div>` sits after the grid (`useInfiniteScroll`).
2. `IntersectionObserver` fires when the sentinel enters the viewport (`rootMargin: 600px` — prefetch the **next API page** before the user hits the bottom).
3. `SearchResults` calls `fetchNextPage()` when `hasMore && !isFetchingNextPage`.
4. TanStack Query appends to `data.pages` and `data.pageParams`; `flattenSearchPages` rebuilds the grid list.

`hasNextPage` is `true` while the last page’s `nextCursor` is non-null. `isFetchingNextPage` prevents duplicate concurrent fetches for the same +1 page.

## Images inside virtualized cards

`PinCard` optimizes Unsplash URLs (`w`, `q`, `auto=format`) and provides `srcset`/`sizes` for grid width. Images use `loading="lazy"` and `decoding="async"`. User-uploaded URLs pass through unchanged.

## Key files

| File | Role |
|------|------|
| `packages/ui-components/src/ui/VirtualizedMasonryGrid/VirtualizedMasonryGrid.tsx` | Mode switch, masonry columns, sentinel |
| `packages/ui-components/src/ui/VirtualizedMasonryGrid/VirtualizedMasonryColumn.tsx` | `useWindowVirtualizer` per column |
| `packages/ui-components/src/lib/masonry.ts` | `distributeToMasonryColumns`, `estimatePinHeight` |
| `packages/ui-components/src/hooks/useInfiniteScroll.ts` | IntersectionObserver load-more |
| `packages/ui-components/src/hooks/useMediaQuery.ts` | `useColumnCount` breakpoints |
| `packages/ui-components/src/ui/PinCard/PinCard.tsx` | Card UI + image optimization |
| `apps/post-login/src/features/search/ui/SearchResults.tsx` | Wires query, flatten, grid, navigation |
| `packages/api-client/src/hooks/useSearch.ts` | `useSearchPins`, `useSearchSuggestions`, `PAGE_SIZE`, query keys |
| `packages/api-client/src/fetcher.ts` | `apiFetch` — credentials, JSON, abort signal |
| `apps/pre-login/app/api/search/route.ts` | BFF handler — `q`, `cursor`, `limit` |
| `apps/pre-login/infrastructure/services/search.service.ts` | Merge local + Unsplash; `nextCursor` |
| `apps/pre-login/infrastructure/cache/unsplash-cache.ts` | Server-side page cache (6h TTL) |
| `apps/post-login/src/features/search/services/search.service.ts` | `flattenSearchPages` deduplication |
| `apps/post-login/src/shared/stores/search.store.ts` | `submittedQuery` vs `inputValue`; recent searches |

## Tuning

| Knob | Location | Default | Notes |
|------|----------|---------|-------|
| `PAGE_SIZE` | `useSearch.ts` | `24` | Pins per API page / `fetchNextPage` step |
| `staleTime` (results) | `useSearch.ts` | `60s` | Skip refetch on remount within window |
| `gcTime` (results) | QueryClient default | `~5m` | How long unused query keys stay in memory |
| `VIRTUALIZE_THRESHOLD` | `VirtualizedMasonryGrid.tsx` | `50` | Lower = virtualize sooner; higher = simpler DOM for longer |
| `overscan` | `VirtualizedMasonryColumn.tsx` | `4` | ±4 cards per column around viewport (not API pages) |
| `rootMargin` | `useInfiniteScroll.ts` | `600px` | How early to prefetch next page |
| `GRID_COLUMN_WIDTH` | `image-url.ts` | `236` | Affects layout + image `w` param |
| `COLUMN_GAP` | `VirtualizedMasonryColumn.tsx` | `16` | Must match masonry `CARD_GAP` |

## Limitations and future improvements

- **Estimated heights only** — no `measureElement` remeasurement; extremely tall titles could skew column balance slightly.
- **Full list in React Query** — virtualization trims DOM, not `data.pages`. Very deep sessions could add `maxPages` on `useInfiniteQuery` or manual cache pruning.
- **Per-column virtualizers** — column count changes redistribute all pins (acceptable at current scale).
- **Dedup on flatten** — duplicate Unsplash IDs across pages are dropped client-side; backend could also dedupe per response.

## Testing

| What | How |
|------|-----|
| `flattenSearchPages` dedup | `apps/post-login/src/features/search/services/search.service.test.ts` |
| Grid behavior | Manual: search, scroll past 50 pins, confirm no duplicate-key warnings and smooth load-more |
| E2E | `pnpm test:e2e` — search step exercises the grid with live Unsplash data |
