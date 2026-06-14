import { describe, expect, it } from 'vitest';
import { getImageSrcSet, getOptimizedImageUrl } from './image-url';

describe('image-url', () => {
  it('optimizes unsplash URLs', () => {
    const url = getOptimizedImageUrl(
      'https://images.unsplash.com/photo-1?ixid=abc',
      236,
      1000,
      800,
    );
    expect(url).toContain('w=');
    expect(url).toContain('images.unsplash.com');
  });

  it('returns srcset for unsplash images', () => {
    const srcSet = getImageSrcSet(
      'https://images.unsplash.com/photo-1',
      236,
      1000,
    );
    expect(srcSet).toContain('236w');
    expect(srcSet).toContain('images.unsplash.com');
  });

  it('returns undefined srcset for local uploads', () => {
    expect(getImageSrcSet('/uploads/pin.jpg', 236, 800)).toBeUndefined();
  });
});
