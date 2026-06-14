import type { CreatePinInput } from '@pins/types';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pinRepository } from '@/infrastructure/db/pin.repository.impl';
import {
  mockSessionUser,
  revalidatePathMock,
  resetNextMocks,
} from '@/infrastructure/test/next-mocks';
import {
  seedTestPin,
  setupTestDb,
  teardownTestDb,
} from '@/infrastructure/test/db-test-utils';
import { DEMO_USER } from '@/infrastructure/session/cookie';
import { POST } from './route';

describe('POST /api/pins', () => {
  beforeEach(() => {
    setupTestDb();
    resetNextMocks();
  });

  afterEach(() => {
    teardownTestDb();
    resetNextMocks();
  });

  it('returns 401 without a session', async () => {
    await mockSessionUser(null);

    const res = await POST(
      new Request('http://localhost/api/pins', {
        method: 'POST',
        body: JSON.stringify({ title: 't', description: 'd', imageUrl: '/x' }),
      }),
    );

    expect(res.status).toBe(401);
  });

  it('returns 400 when required fields are missing', async () => {
    await mockSessionUser(DEMO_USER);

    const res = await POST(
      new Request('http://localhost/api/pins', {
        method: 'POST',
        body: JSON.stringify({ title: 'Only title' }),
      }),
    );

    expect(res.status).toBe(400);
  });

  it('creates a pin and revalidates public paths', async () => {
    await mockSessionUser(DEMO_USER);

    const body: CreatePinInput = {
      title: 'New Pin',
      description: 'Pin description',
      imageUrl: '/uploads/new.jpg',
      width: 400,
      height: 600,
    };

    const res = await POST(
      new Request('http://localhost/api/pins', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    );

    expect(res.status).toBe(201);
    const pin = await res.json();
    expect(pin.title).toBe('New Pin');
    expect(pinRepository.findById(pin.id)).not.toBeNull();
    expect(revalidatePathMock).toHaveBeenCalledWith(`/public/pin/${pin.id}`);
    expect(revalidatePathMock).toHaveBeenCalledWith('/sitemap.xml');
  });
});
