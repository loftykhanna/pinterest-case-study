import type { Pin, SearchResponse } from '@pins/types';
import type { InfiniteData } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { flattenSearchPages } from './search.service';

const samplePin = (id: string): Pin => ({
  id,
  imageUrl: 'https://example.com/img.jpg',
  title: `Pin ${id}`,
  description: 'desc',
  tags: '',
  width: 100,
  height: 100,
});

describe('flattenSearchPages', () => {
  it('returns empty array when data is undefined', () => {
    expect(flattenSearchPages(undefined)).toEqual([]);
  });

  it('flattens a single page', () => {
    const data: InfiniteData<SearchResponse> = {
      pages: [{ pins: [samplePin('a'), samplePin('b')], nextCursor: null }],
      pageParams: [null],
    };

    expect(flattenSearchPages(data)).toHaveLength(2);
  });

  it('flattens multiple pages in order', () => {
    const data: InfiniteData<SearchResponse> = {
      pages: [
        { pins: [samplePin('a')], nextCursor: '2' },
        { pins: [samplePin('b')], nextCursor: null },
      ],
      pageParams: [null, '2'],
    };

    expect(flattenSearchPages(data).map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('deduplicates pins that repeat across pages', () => {
    const duplicate = samplePin('unsplash-XXX2uavaR38');
    const data: InfiniteData<SearchResponse> = {
      pages: [
        { pins: [duplicate, samplePin('b')], nextCursor: '2' },
        { pins: [duplicate, samplePin('c')], nextCursor: null },
      ],
      pageParams: [null, '2'],
    };

    expect(flattenSearchPages(data).map((p) => p.id)).toEqual([
      'unsplash-XXX2uavaR38',
      'b',
      'c',
    ]);
  });
});
