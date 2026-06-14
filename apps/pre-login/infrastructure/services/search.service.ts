import type { Pin, SearchResponse } from '@pins/types';
import { pinRepository } from '../db/pin.repository.impl';
import {
  fetchUnsplashFeed,
  searchUnsplashPhotos,
} from '../unsplash/client';

export async function searchPins(
  query: string,
  cursor: string | null,
  limit: number,
): Promise<SearchResponse> {
  const page = cursor ? parseInt(cursor, 10) : 1;
  const trimmed = query.trim();

  let pins: Pin[] = [];
  let hasMore = false;

  if (trimmed) {
    const unsplash = await searchUnsplashPhotos(trimmed, page, limit);
    pins = unsplash.pins;
    hasMore = unsplash.hasMore;

    // User-created pins (local DB) appear first on page 1
    if (page === 1) {
      const local = pinRepository.searchLocal(trimmed, limit);
      pins = [...local, ...pins];
    }
  } else {
    const unsplash = await fetchUnsplashFeed(page, limit);
    pins = unsplash.pins;
    hasMore = unsplash.hasMore;

    // User-created pins on top of feed (page 1 only)
    if (page === 1) {
      const local = pinRepository.findAllUserPins();
      pins = [...local, ...pins];
    }
  }

  return {
    pins,
    nextCursor: hasMore ? String(page + 1) : null,
  };
}

export function getSuggestions(query: string, limit = 8): string[] {
  return pinRepository.getSuggestions(query, limit);
}
