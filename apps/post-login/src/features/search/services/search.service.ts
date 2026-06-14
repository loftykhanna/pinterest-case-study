import type { Pin } from '@pins/types';
import type { InfiniteData } from '@tanstack/react-query';
import type { SearchResponse } from '@pins/types';

export function flattenSearchPages(
  data: InfiniteData<SearchResponse> | undefined,
): Pin[] {
  if (!data) return [];

  const seen = new Set<string>();
  const pins: Pin[] = [];

  for (const page of data.pages) {
    for (const pin of page.pins) {
      if (seen.has(pin.id)) continue;
      seen.add(pin.id);
      pins.push(pin);
    }
  }

  return pins;
}
