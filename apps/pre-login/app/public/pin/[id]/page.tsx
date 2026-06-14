import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicPinPage } from '@/page-components/public-pin-page/ui';
import { toAbsoluteImageUrl, toAbsoluteUrl } from '@/infrastructure/config/site';
import {
  getPublicPinPath,
  getUserPinById,
} from '@/infrastructure/services/pin-detail.service';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: { id: string };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const pin = getUserPinById(params.id);

  if (!pin) {
    return { title: 'Pin not found — Pinspire' };
  }

  const canonical = toAbsoluteUrl(getPublicPinPath(pin.id));
  const imageUrl = toAbsoluteImageUrl(pin.imageUrl);

  return {
    title: `${pin.title} — Pinspire`,
    description: pin.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: pin.title,
      description: pin.description,
      type: 'article',
      url: canonical,
      images: [{ url: imageUrl, width: pin.width, height: pin.height }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pin.title,
      description: pin.description,
      images: [imageUrl],
    },
  };
}

export default function PublicPinRoute({ params }: PageProps) {
  const pin = getUserPinById(params.id);

  if (!pin) {
    notFound();
  }

  return <PublicPinPage pin={pin} />;
}
