import type { Pin } from '@pins/types';
import { GRID_COLUMN_WIDTH } from './image-url';

/** p-3 padding + 2-line title + 2-line description (line-clamp) */
const CARD_TEXT_HEIGHT = 104;
const CARD_GAP = 16;

/** Card body height without inter-card gap (used by the column virtualizer). */
export function estimatePinContentHeight(
  pin: Pin,
  columnWidth = GRID_COLUMN_WIDTH,
): number {
  if (pin.width <= 0) return CARD_TEXT_HEIGHT;
  const imageHeight = (pin.height / pin.width) * columnWidth;
  return imageHeight + CARD_TEXT_HEIGHT;
}

/** Estimate rendered card height for shortest-column placement */
export function estimatePinHeight(
  pin: Pin,
  columnWidth = GRID_COLUMN_WIDTH,
): number {
  return estimatePinContentHeight(pin, columnWidth) + CARD_GAP;
}

/**
 * Pinterest-style masonry: place each pin in the shortest column
 * so columns stay balanced and no large gaps appear between them.
 */
export function distributeToMasonryColumns(
  pins: Pin[],
  columnCount: number,
  columnWidth = GRID_COLUMN_WIDTH,
): Pin[][] {
  const columns: Pin[][] = Array.from({ length: columnCount }, () => []);
  const columnHeights = Array<number>(columnCount).fill(0);

  for (const pin of pins) {
    let shortestIndex = 0;
    for (let i = 1; i < columnCount; i++) {
      if (columnHeights[i] < columnHeights[shortestIndex]) {
        shortestIndex = i;
      }
    }

    columns[shortestIndex].push(pin);
    columnHeights[shortestIndex] += estimatePinHeight(pin, columnWidth);
  }

  console.log('columns', columns);
  return columns;
}
