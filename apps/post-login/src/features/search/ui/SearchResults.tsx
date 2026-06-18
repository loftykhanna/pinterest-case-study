import { useSearchPins } from '@pins/api-client';
import { VirtualizedMasonryGrid } from '@pins/ui-components';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRE_LOGIN_URL } from '@/shared/config/env';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';
import { useSearchStore } from '@/shared/stores/search.store';
import { flattenSearchPages } from '../services/search.service';
import styles from './SearchResults.module.css';

export function SearchResults() {
  const navigate = useNavigate();
  const isOnline = useNetworkStatus();
  const submittedQuery = useSearchStore((s) => s.submittedQuery);
  const addRecentSearch = useSearchStore((s) => s.addRecentSearch);
  const [slowLoading, setSlowLoading] = useState(false);

console.log('submittedQuery', submittedQuery);


  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useSearchPins(submittedQuery);

  const pins = flattenSearchPages(data);
  const firstPin = data?.pages[0]?.pins[0];
  console.log('pins', pins);
  console.log('data', data);
  console.log('firstPin', firstPin);

  useEffect(() => {
    if (!isLoading) {
      setSlowLoading(false);
      return;
    }

    const timer = window.setTimeout(() => setSlowLoading(true), 3000);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  useEffect(() => {
    const trimmed = submittedQuery.trim();
    if (!trimmed || isLoading || isError || !firstPin) return;
    addRecentSearch(trimmed, firstPin.imageUrl);
  }, [submittedQuery, isLoading, isError, firstPin, addRecentSearch]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (!isOnline) {
    return (
      <div className={styles.panel} role="alert" aria-live="polite">
        <p className={styles.title}>You&apos;re offline</p>
        <p className={styles.message}>
          Check your connection and try searching again.
        </p>
      </div>
    );
  }

  if (isError) {
    const message =
      error instanceof Error ? error.message : 'Failed to load pins.';
    const isConfigError = message.includes('UNSPLASH_ACCESS_KEY');

    return (
      <div className={styles.panel} role="alert" aria-live="polite">
        <p className={styles.title}>Failed to load pins</p>
        <p className={styles.message}>{message}</p>
        {isConfigError && (
          <p className={styles.hint}>
            Add <code>UNSPLASH_ACCESS_KEY</code> to{' '}
            <code>apps/pre-login/.env.local</code> and restart the dev server.
          </p>
        )}
      </div>
    );
  }

  return (
    <VirtualizedMasonryGrid
      pins={pins}
      isInitialLoading={isLoading}
      isFetchingMore={isFetchingNextPage}
      hasMore={!!hasNextPage}
      onLoadMore={handleLoadMore}
      onPinClick={(pin) => {
        if (pin.id.startsWith('unsplash-')) {
          navigate(`/pin/${pin.id}`);
        } else {
          window.location.href = `${PRE_LOGIN_URL}/public/pin/${pin.id}`;
        }
      }}
      emptyMessage={
        submittedQuery
          ? `No pins found for "${submittedQuery}"`
          : 'No pins found. Check UNSPLASH_ACCESS_KEY in pre-login .env.local.'
      }
      slowLoadingMessage={
        slowLoading ? 'Still loading pins — the API may be slow.' : undefined
      }
    />
  );
}
