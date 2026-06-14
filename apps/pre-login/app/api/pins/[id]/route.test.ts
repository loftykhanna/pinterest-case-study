import type { Pin } from '@pins/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  seedTestPin,
  setupTestDb,
  teardownTestDb,
} from '@/infrastructure/test/db-test-utils';

const unsplashPin: Pin = {
  id: 'unsplash-photo-99',
  imageUrl: 'https://images.unsplash.com/photo-99',
  title: 'Remote Photo',
  description: 'From unsplash',
  tags: '',
  width: 800,
  height: 600,
};

vi.mock('@/infrastructure/unsplash/client', () => ({
  fetchUnsplashPhotoById: vi.fn(async (id: string) =>
    id === 'photo-99' ? unsplashPin : null,
  ),
}));

import { GET } from './route';

describe('GET /api/pins/[id]', () => {
  beforeEach(() => {
    setupTestDb();
  });

  afterEach(() => {
    teardownTestDb();
  });

  it('returns a user-created pin', async () => {
    const pin = seedTestPin({ title: 'Stored Pin' });

    const res = await GET(new Request(`http://localhost/api/pins/${pin.id}`), {
      params: { id: pin.id },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.title).toBe('Stored Pin');
  });

  it('returns 404 for unknown user pin', async () => {
    const res = await GET(
      new Request('http://localhost/api/pins/07fc13f6-f9a1-44f3-89ef-d4f353c76b96'),
      { params: { id: '07fc13f6-f9a1-44f3-89ef-d4f353c76b96' } },
    );

    expect(res.status).toBe(404);
  });

  it('returns unsplash pin via client', async () => {
    const res = await GET(
      new Request('http://localhost/api/pins/unsplash-photo-99'),
      { params: { id: 'unsplash-photo-99' } },
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.title).toBe('Remote Photo');
  });

  it('returns 404 for unknown unsplash pin', async () => {
    const res = await GET(
      new Request('http://localhost/api/pins/unsplash-missing'),
      { params: { id: 'unsplash-missing' } },
    );

    expect(res.status).toBe(404);
  });
});
