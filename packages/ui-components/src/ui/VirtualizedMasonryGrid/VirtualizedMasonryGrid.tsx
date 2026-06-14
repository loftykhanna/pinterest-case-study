'use client';

import type { Pin } from '@pins/types';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import { useColumnCount } from '../../hooks/useMediaQuery';
import { GRID_COLUMN_WIDTH } from '../../lib/image-url';
import { distributeToMasonryColumns } from '../../lib/masonry';
import { PinCard } from '../PinCard/PinCard';
import { VirtualizedMasonryColumn } from './VirtualizedMasonryColumn';
import styles from './VirtualizedMasonryGrid.module.css';

/** Window virtualizers activate at this pin count (see docs/VIRTUALIZATION.md). */
export const VIRTUALIZE_THRESHOLD = 50;

type VirtualizedMasonryGridProps = {
  pins: Pin[];
  isInitialLoading?: boolean;
  isFetchingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onPinClick?: (pin: Pin) => void;
  emptyMessage?: string;
  slowLoadingMessage?: string;
};

export function VirtualizedMasonryGrid({
  pins,
  isInitialLoading = false,
  isFetchingMore = false,
  hasMore = false,
  onLoadMore,
  onPinClick,
  emptyMessage = 'No pins found. Try a different search.',
  slowLoadingMessage,
}: VirtualizedMasonryGridProps) {
  const columnCount = useColumnCount();
  const gridRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const useVirtualization = pins.length >= VIRTUALIZE_THRESHOLD;

  const sentinelRef = useInfiniteScroll({
    hasMore,
    isLoading: isFetchingMore,
    onLoadMore: onLoadMore ?? (() => {}),
  });

  const columns = useMemo(
    () => distributeToMasonryColumns(pins, columnCount),
    [pins, columnCount],
  );

  useLayoutEffect(() => {
    if (!useVirtualization || !gridRef.current) return;

    const updateScrollMargin = () => {
      if (gridRef.current) {
        setScrollMargin(gridRef.current.offsetTop);
      }
    };

    updateScrollMargin();
    window.addEventListener('resize', updateScrollMargin);
    return () => window.removeEventListener('resize', updateScrollMargin);
  }, [useVirtualization, pins.length, columnCount]);

  if (isInitialLoading && pins.length === 0) {
    return (
      <div className={styles.loading} role="status" aria-live="polite">
        <p className={styles.loadingText}>Loading pins...</p>
        {slowLoadingMessage && (
          <p className={styles.slowLoading}>{slowLoadingMessage}</p>
        )}
      </div>
    );
  }

  if (pins.length === 0) {
    return (
      <div className={styles.empty} role="status" aria-live="polite">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={styles.container} ref={gridRef}>
      <div className={styles.grid}>
        {useVirtualization
          ? columns.map((columnPins, colIndex) => (
              <VirtualizedMasonryColumn
                key={colIndex}
                pins={columnPins}
                scrollMargin={scrollMargin}
                onPinClick={onPinClick}
              />
            ))
          : columns.map((columnPins, colIndex) => (
              <div key={colIndex} className={styles.column}>
                {columnPins.map((pin) => (
                  <PinCard
                    key={pin.id}
                    pin={pin}
                    columnWidth={GRID_COLUMN_WIDTH}
                    onClick={onPinClick}
                  />
                ))}
              </div>
            ))}
      </div>
      {isFetchingMore && (
        <div className={styles.loading}>Loading more pins...</div>
      )}
      {hasMore && <div ref={sentinelRef} className={styles.sentinel} aria-hidden />}
    </div>
  );
}
