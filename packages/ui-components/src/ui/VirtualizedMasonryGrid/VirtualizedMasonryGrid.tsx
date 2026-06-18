'use client';

import type { Pin } from '@pins/types';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import { useColumnCount } from '../../hooks/useMediaQuery';
import { GRID_COLUMN_WIDTH } from '../../lib/image-url';
import { distributeToMasonryColumns } from '../../lib/masonry';

const COLUMN_GAP = 16;

function measureColumnWidth(
  gridWidth: number,
  columnCount: number,
): number {
  if (columnCount <= 0) return GRID_COLUMN_WIDTH;
  return Math.max(
    (gridWidth - COLUMN_GAP * (columnCount - 1)) / columnCount,
    1,
  );
}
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
  const [columnWidth, setColumnWidth] = useState(GRID_COLUMN_WIDTH);
  const useVirtualization = pins.length >= VIRTUALIZE_THRESHOLD;

  const sentinelRef = useInfiniteScroll({
    hasMore,
    isLoading: isFetchingMore,
    onLoadMore: onLoadMore ?? (() => {}),
  });

  const columns = useMemo(
    () => distributeToMasonryColumns(pins, columnCount, columnWidth),
    [pins, columnCount, columnWidth],
  );

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateLayout = () => {
      setColumnWidth(measureColumnWidth(grid.clientWidth, columnCount));
      if (useVirtualization) {
        setScrollMargin(grid.offsetTop);
      }
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(grid);
    window.addEventListener('resize', updateLayout);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateLayout);
    };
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
                columnWidth={columnWidth}
                onPinClick={onPinClick}
              />
            ))
          : columns.map((columnPins, colIndex) => (
              <div key={colIndex} className={styles.column}>
                {columnPins.map((pin) => (
                  <PinCard
                    key={pin.id}
                    pin={pin}
                    columnWidth={columnWidth}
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
