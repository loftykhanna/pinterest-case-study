import type { Pin } from '@pins/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  seedTestPin,
  setupTestDb,
  teardownTestDb,
} from '../test/db-test-utils';

const unsplashPin: Pin = {
  id: 'unsplash-photo-1',
  imageUrl: 'https://images.unsplash.com/photo-1',
  title: 'Unsplash Cat',
  description: 'A cat photo',
  tags: 'cat',
  width: 1200,
  height: 800,
};

vi.mock('../unsplash/client', () => ({
  searchUnsplashPhotos: vi.fn(async () => ({
    pins: [unsplashPin],
    hasMore: true,
  })),
  fetchUnsplashFeed: vi.fn(async () => ({
    pins: [unsplashPin],
    hasMore: false,
  })),
}));

import { getSuggestions, searchPins } from './search.service';
import {
  fetchUnsplashFeed,
  searchUnsplashPhotos,
} from '../unsplash/client';

describe('search.service', () => {
  beforeEach(() => {
    setupTestDb();
    vi.mocked(searchUnsplashPhotos).mockClear();
    vi.mocked(fetchUnsplashFeed).mockClear();
  });

  afterEach(() => {
    teardownTestDb();
  });

  describe('searchPins', () => {
    it('prepends local pins before unsplash results on page 1', async () => {
      const local = seedTestPin({
        title: 'Local Cats Garden',
        description: 'cats in the garden',
      });

      const result = await searchPins('cats', null, 24);

      expect(result.pins[0].id).toBe(local.id);
      expect(result.pins.some((p) => p.id === unsplashPin.id)).toBe(true);
    });

    it('returns only unsplash pins on page 2', async () => {
      seedTestPin({ title: 'Local Only Page One' });

      const result = await searchPins('cats', '2', 24);

      expect(result.pins.every((p) => p.id.startsWith('unsplash-'))).toBe(true);
    });

    it('prepends all user pins to feed on page 1 with empty query', async () => {
      const local = seedTestPin({ title: 'Feed Pin' });

      const result = await searchPins('', null, 24);

      expect(result.pins[0].id).toBe(local.id);
      expect(fetchUnsplashFeed).toHaveBeenCalledWith(1, 24);
    });
  });

  describe('getSuggestions', () => {
    it('returns titles matching the query prefix', async () => {
      seedTestPin({ title: 'Sunset Beach Walk' });
      seedTestPin({ title: 'Mountain Sunset' });

      const suggestions = await getSuggestions('sun');

      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.some((s) => s.toLowerCase().includes('sun'))).toBe(
        true,
      );
    });

    it('falls back to unsplash titles when no local pins match', async () => {
      const suggestions = await getSuggestions('garden');

      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toBe(unsplashPin.title);
    });

    it('places local suggestions before unsplash suggestions', async () => {
      seedTestPin({ title: 'Local Garden Pin' });

      const suggestions = await getSuggestions('garden');

      expect(suggestions[0]).toBe('Local Garden Pin');
      expect(suggestions).toContain(unsplashPin.title);
      expect(suggestions.indexOf('Local Garden Pin')).toBeLessThan(
        suggestions.indexOf(unsplashPin.title),
      );
    });
  });
});
