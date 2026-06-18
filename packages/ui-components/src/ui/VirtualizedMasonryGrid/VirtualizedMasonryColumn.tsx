'use client';

import type { Pin } from '@pins/types';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useLayoutEffect } from 'react';
import { estimatePinContentHeight } from '../../lib/masonry';
import { GRID_COLUMN_WIDTH } from '../../lib/image-url';
import { PinCard } from '../PinCard/PinCard';
import styles from './VirtualizedMasonryGrid.module.css';

const COLUMN_GAP = 16;

type VirtualizedMasonryColumnProps = {
  pins: Pin[];
  scrollMargin: number;
  columnWidth: number;
  onPinClick?: (pin: Pin) => void;
};

export function VirtualizedMasonryColumn({
  pins,
  scrollMargin,
  columnWidth,
  onPinClick,
}: VirtualizedMasonryColumnProps) {
  const virtualizer = useWindowVirtualizer({
    count: pins.length,
    estimateSize: (index) =>
      estimatePinContentHeight(pins[index], columnWidth),
    scrollMargin,
    gap: COLUMN_GAP,
    overscan: 4,
  });

  useLayoutEffect(() => {
    virtualizer.measure();
  }, [columnWidth, pins.length]);

  return (
    <div
      className={styles.columnVirtual}
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((virtualItem) => {
        const pin = pins[virtualItem.index];
        return (
          <div
            key={pin.id}
            data-index={virtualItem.index}
            ref={virtualizer.measureElement}
            className={styles.virtualItem}
            style={{
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <PinCard
              pin={pin}
              columnWidth={columnWidth}
              onClick={onPinClick}
            />
          </div>
        );
      })}
    </div>
  );
}
