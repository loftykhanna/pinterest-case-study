import type { CreatePinInput } from '@pins/types';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { createPin } from '@/infrastructure/services/pin.service';
import { getPublicPinPath } from '@/infrastructure/services/pin-detail.service';
import { getSessionUser } from '@/infrastructure/session/cookie';

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as CreatePinInput;

    if (!body.title || !body.description || !body.imageUrl) {
      return NextResponse.json(
        { error: 'Title, description, and image are required' },
        { status: 400 },
      );
    }

    const pin = createPin(body, user.id);

    // On-demand revalidation for ISR upgrade path (no-op while pages use force-dynamic SSR)
    revalidatePath(getPublicPinPath(pin.id));
    revalidatePath('/sitemap.xml');

    return NextResponse.json(pin, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create pin' }, { status: 500 });
  }
}
