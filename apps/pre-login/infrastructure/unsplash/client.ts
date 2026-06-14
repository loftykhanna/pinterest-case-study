import type { Pin } from '@pins/types';
import {
  buildFeedCacheKey,
  buildPhotoCacheKey,
  buildSearchCacheKey,
  getUnsplashCache,
  setUnsplashCache,
} from '../cache/unsplash-cache';
import { mapUnsplashToPin } from './map-to-pin';
import type { UnsplashPhoto, UnsplashSearchResponse } from './types';

type UnsplashPageResult = {
  pins: Pin[];
  hasMore: boolean;
};

function getAccessKey(): string {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) {
    throw new Error('UNSPLASH_ACCESS_KEY is not configured');
  }
  return key;
}

export async function fetchUnsplashFeed(page: number, perPage: number) {
  const cacheKey = buildFeedCacheKey(page, perPage);
  const cached = getUnsplashCache<UnsplashPageResult>(cacheKey);
  if (cached) return cached;

  const accessKey = getAccessKey();
  const res = await fetch(
    `https://api.unsplash.com/photos?order_by=popular&page=${page}&per_page=${perPage}&client_id=${accessKey}`,
    { cache: 'no-store' },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Unsplash feed failed (${res.status}): ${body}`);
  }

  const photos = (await res.json()) as UnsplashPhoto[];
  const totalPages = Number(res.headers.get('x-total-pages') ?? 100);

  const result: UnsplashPageResult = {
    pins: photos.map(mapUnsplashToPin),
    hasMore: page < totalPages,
  };

  setUnsplashCache(cacheKey, result);
  return result;
}

export async function searchUnsplashPhotos(
  query: string,
  page: number,
  perPage: number,
) {
  const cacheKey = buildSearchCacheKey(query, page, perPage);
  const cached = getUnsplashCache<UnsplashPageResult>(cacheKey);
  if (cached) return cached;

  const accessKey = getAccessKey();
  const res = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}&client_id=${accessKey}`,
    { cache: 'no-store' },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Unsplash search failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as UnsplashSearchResponse;

  const result: UnsplashPageResult = {
    pins: data.results.map(mapUnsplashToPin),
    hasMore: page < data.total_pages,
  };

  setUnsplashCache(cacheKey, result);
  return result;
}

export async function fetchUnsplashPhotoById(photoId: string) {
  const cacheKey = buildPhotoCacheKey(photoId);
  const cached = getUnsplashCache<Pin>(cacheKey);
  if (cached) return cached;

  const accessKey = getAccessKey();
  const res = await fetch(
    `https://api.unsplash.com/photos/${photoId}?client_id=${accessKey}`,
    { cache: 'no-store' },
  );

  if (!res.ok) {
    return null;
  }

  const photo = (await res.json()) as UnsplashPhoto;
  const pin = mapUnsplashToPin(photo);
  setUnsplashCache(cacheKey, pin);
  return pin;
}
