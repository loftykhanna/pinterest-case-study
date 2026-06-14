'use client';

import type { Pin } from '@pins/types';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { estimatePinHeight } from '../../lib/masonry';
import { GRID_COLUMN_WIDTH } from '../../lib/image-url';
import { PinCard } from '../PinCard/PinCard';
import styles from './VirtualizedMasonryGrid.module.css';

const COLUMN_GAP = 16;

type VirtualizedMasonryColumnProps = {
  pins: Pin[];
  scrollMargin: number;
  onPinClick?: (pin: Pin) => void;
};

export function VirtualizedMasonryColumn({
  pins,
  scrollMargin,
  onPinClick,
}: VirtualizedMasonryColumnProps) {
  const virtualizer = useWindowVirtualizer({
    count: pins.length,
    estimateSize: (index) => estimatePinHeight(pins[index], GRID_COLUMN_WIDTH),
    scrollMargin,
    gap: COLUMN_GAP,
    overscan: 4,
  });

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
            className={styles.virtualItem}
            style={{
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <PinCard
              pin={pin}
              columnWidth={GRID_COLUMN_WIDTH}
              onClick={onPinClick}
            />
          </div>
        );
      })}
    </div>
  );
}
