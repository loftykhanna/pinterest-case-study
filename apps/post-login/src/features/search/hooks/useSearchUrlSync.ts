import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearchStore } from '@/shared/stores/search.store';

export function useSearchUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const submitSearch = useSearchStore((s) => s.submitSearch);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    submitSearch(q);
  }, [searchParams, submitSearch]);

  return useCallback(
    (query: string) => {
      const trimmed = query.trim();
      submitSearch(trimmed);

      if (trimmed) {
        setSearchParams({ q: trimmed });
      } else {
        setSearchParams({});
      }
    },
    [submitSearch, setSearchParams],
  );
}
