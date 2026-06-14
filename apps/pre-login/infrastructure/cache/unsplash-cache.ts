import { getDb } from '../db/sqlite';

type CacheEntry<T> = {
  data: T;
  cachedAt: number;
};

function getCacheTtlMs(): number {
  const hours = parseFloat(process.env.UNSPLASH_CACHE_TTL_HOURS ?? '6');
  return hours * 60 * 60 * 1000;
}

function ensureCacheTable() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS unsplash_cache (
      cache_key TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_unsplash_cache_expires ON unsplash_cache(expires_at);
  `);
}

function purgeExpired() {
  const db = getDb();
  db.prepare('DELETE FROM unsplash_cache WHERE expires_at <= ?').run(Date.now());
}

export function getUnsplashCache<T>(key: string): T | null {
  ensureCacheTable();
  const db = getDb();
  const row = db
    .prepare(
      'SELECT payload FROM unsplash_cache WHERE cache_key = ? AND expires_at > ?',
    )
    .get(key, Date.now()) as { payload: string } | undefined;

  if (!row) return null;

  const entry = JSON.parse(row.payload) as CacheEntry<T>;
  return entry.data;
}

export function setUnsplashCache<T>(key: string, data: T): void {
  ensureCacheTable();
  purgeExpired();

  const db = getDb();
  const payload = JSON.stringify({
    data,
    cachedAt: Date.now(),
  } satisfies CacheEntry<T>);

  db.prepare(
    `INSERT OR REPLACE INTO unsplash_cache (cache_key, payload, expires_at)
     VALUES (?, ?, ?)`,
  ).run(key, payload, Date.now() + getCacheTtlMs());
}

export function buildFeedCacheKey(page: number, perPage: number) {
  return `feed:${page}:${perPage}`;
}

export function buildSearchCacheKey(query: string, page: number, perPage: number) {
  return `search:${query.toLowerCase()}:${page}:${perPage}`;
}

export function buildPhotoCacheKey(photoId: string) {
  return `photo:${photoId}`;
}
