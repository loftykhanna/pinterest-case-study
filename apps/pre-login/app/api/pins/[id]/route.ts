import { NextResponse } from 'next/server';
import { pinRepository } from '@/infrastructure/db/pin.repository.impl';
import { fetchUnsplashPhotoById } from '@/infrastructure/unsplash/client';

type RouteParams = { params: { id: string } };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = params;

  if (id.startsWith('unsplash-')) {
    try {
      const photoId = id.replace('unsplash-', '');
      const pin = await fetchUnsplashPhotoById(photoId);

      if (!pin) {
        return NextResponse.json({ error: 'Pin not found' }, { status: 404 });
      }

      return NextResponse.json(pin);
    } catch {
      return NextResponse.json({ error: 'Failed to fetch from Unsplash' }, { status: 502 });
    }
  }

  const pin = pinRepository.findById(id);

  if (!pin) {
    return NextResponse.json({ error: 'Pin not found' }, { status: 404 });
  }

  return NextResponse.json(pin);
}
