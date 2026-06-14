import type { MetadataRoute } from 'next';
import { getSiteUrl, toAbsoluteUrl } from '@/infrastructure/config/site';
import { pinRepository } from '@/infrastructure/db/pin.repository.impl';
import { getPublicPinPath } from '@/infrastructure/services/pin-detail.service';

export default function sitemap(): MetadataRoute.Sitemap {
  const pins = pinRepository.findAllUserPins();

  const pinEntries: MetadataRoute.Sitemap = pins.map((pin) => ({
    url: toAbsoluteUrl(getPublicPinPath(pin.id)),
    lastModified: new Date(pin.createdAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: getSiteUrl(),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...pinEntries,
  ];
}
