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
    const local =
      page === 1 ? pinRepository.searchLocal(trimmed, limit) : [];

    const unsplash = await searchUnsplashPhotos(trimmed, page, limit);
    pins = [...local, ...unsplash.pins];
    hasMore = unsplash.hasMore;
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

export async function getSuggestions(
  query: string,
  limit = 8,
): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const local: string[] = [];
  const seen = new Set<string>();

  for (const pin of pinRepository.searchLocal(trimmed, limit)) {
    const key = pin.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    local.push(pin.title);
    if (local.length >= limit) break;
  }

  const remaining = limit - local.length;
  if (remaining <= 0) return local;

  try {
    const { pins } = await searchUnsplashPhotos(trimmed, 1, remaining);
    const merged = [...local];

    for (const pin of pins) {
      if (merged.length >= limit) break;
      const key = pin.title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(pin.title);
      }
    }

    return merged;
  } catch {
    return local;
  }
}
