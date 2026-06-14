import type { Pin } from '@pins/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupTestDb, teardownTestDb } from '@/infrastructure/test/db-test-utils';

const mockPin: Pin = {
  id: 'unsplash-search-1',
  imageUrl: 'https://images.unsplash.com/search-1',
  title: 'Search Result',
  description: 'desc',
  tags: '',
  width: 1000,
  height: 700,
};

vi.mock('@/infrastructure/unsplash/client', () => ({
  searchUnsplashPhotos: vi.fn(async () => ({
    pins: [mockPin],
    hasMore: false,
  })),
  fetchUnsplashFeed: vi.fn(),
}));

import { searchUnsplashPhotos } from '@/infrastructure/unsplash/client';
import { GET } from './route';

describe('GET /api/search', () => {
  beforeEach(() => {
    setupTestDb();
    vi.mocked(searchUnsplashPhotos).mockClear();
  });

  afterEach(() => {
    teardownTestDb();
  });

  it('returns merged search response shape', async () => {
    const res = await GET(
      new Request('http://localhost/api/search?q=cats&limit=24'),
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('pins');
    expect(body).toHaveProperty('nextCursor');
    expect(Array.isArray(body.pins)).toBe(true);
    expect(searchUnsplashPhotos).toHaveBeenCalled();
  });

  it('returns 500 when search fails', async () => {
    vi.mocked(searchUnsplashPhotos).mockRejectedValueOnce(
      new Error('UNSPLASH_ACCESS_KEY is not configured'),
    );

    const res = await GET(
      new Request('http://localhost/api/search?q=cats'),
    );

    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toContain('UNSPLASH_ACCESS_KEY');
  });
});
