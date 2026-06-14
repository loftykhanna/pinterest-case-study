const UNSPLASH_HOST = 'images.unsplash.com';

export function getOptimizedImageUrl(
  imageUrl: string,
  displayWidth: number,
  originalWidth: number,
  _originalHeight: number,
): string {
  if (!imageUrl.includes(UNSPLASH_HOST)) {
    return imageUrl;
  }

  const w = Math.min(Math.round(displayWidth * 1.5), originalWidth);
  const url = new URL(imageUrl);
  url.searchParams.set('w', String(w));
  url.searchParams.set('q', '80');
  url.searchParams.set('auto', 'format');
  url.searchParams.set('fit', 'crop');

  return url.toString();
}

export const GRID_COLUMN_WIDTH = 236;

export function getImageSrcSet(
  imageUrl: string,
  columnWidth: number,
  originalWidth: number,
): string | undefined {
  if (!imageUrl.includes(UNSPLASH_HOST)) {
    return undefined;
  }

  const widths = [
    columnWidth,
    Math.round(columnWidth * 1.5),
    Math.round(columnWidth * 2),
  ]
    .map((w) => Math.min(w, originalWidth))
    .filter((w, i, arr) => arr.indexOf(w) === i);

  return widths
    .map((w) => `${getOptimizedImageUrl(imageUrl, w, originalWidth, 0)} ${w}w`)
    .join(', ');
}
