import type { Pin } from '@pins/types';
import type { UnsplashPhoto } from './types';

export function mapUnsplashToPin(photo: UnsplashPhoto): Pin {
  const title =
    photo.alt_description ?? photo.description ?? 'Untitled photo';
  const description =
    photo.description ?? photo.alt_description ?? '';

  return {
    id: `unsplash-${photo.id}`,
    imageUrl: photo.urls.regular,
    title: title.slice(0, 120),
    description: description.slice(0, 300),
    tags: `unsplash photo-by-${photo.user.name.replace(/\s+/g, '-')}`,
    width: photo.width,
    height: photo.height,
    createdAt: new Date().toISOString(),
  };
}
