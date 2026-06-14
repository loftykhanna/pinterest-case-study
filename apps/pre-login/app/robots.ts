import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/infrastructure/config/site';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/public/',
      disallow: ['/api/', '/uploads/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
