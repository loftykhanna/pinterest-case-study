import type { Pin } from '@pins/types';
import { GRID_COLUMN_WIDTH } from './image-url';

const CARD_TEXT_HEIGHT = 72;
const CARD_GAP = 16;

/** Estimate rendered card height for shortest-column placement */
export function estimatePinHeight(pin: Pin, columnWidth = GRID_COLUMN_WIDTH): number {
  const imageHeight = (pin.height / pin.width) * columnWidth;
  return imageHeight + CARD_TEXT_HEIGHT + CARD_GAP;
}

/**
 * Pinterest-style masonry: place each pin in the shortest column
 * so columns stay balanced and no large gaps appear between them.
 */
export function distributeToMasonryColumns(
  pins: Pin[],
  columnCount: number,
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
    columnHeights[shortestIndex] += estimatePinHeight(pin);
  }

  return columns;
}
