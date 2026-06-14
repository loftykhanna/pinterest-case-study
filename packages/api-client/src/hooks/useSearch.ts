import type { SearchResponse, SuggestionsResponse } from '@pins/types';
import {
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import { apiFetch } from '../fetcher';

export const searchKeys = {
  all: ['search'] as const,
  results: (q: string) => ['search', 'results', q] as const,
  suggestions: (q: string) => ['search', 'suggestions', q] as const,
};

const PAGE_SIZE = 24;

export function useSearchSuggestions(query: string, enabled = true) {
  return useQuery({
    queryKey: searchKeys.suggestions(query),
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ q: query });
      return apiFetch<SuggestionsResponse>(
        `/api/search/suggestions?${params}`,
        { signal },
      );
    },
    enabled: enabled && query.length > 0,
    staleTime: 30_000,
  });
}

export function useSearchPins(query: string) {
  return useInfiniteQuery({
    queryKey: searchKeys.results(query),
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        q: query,
        limit: String(PAGE_SIZE),
      });
      if (pageParam) params.set('cursor', pageParam as string);
      return apiFetch<SearchResponse>(`/api/search?${params}`, { signal });
    },
    initialPageParam: '1',
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 60_000,
  });
}
