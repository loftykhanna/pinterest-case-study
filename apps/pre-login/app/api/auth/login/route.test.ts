import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetNextMocks } from '@/infrastructure/test/next-mocks';
import { POST } from './route';

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    resetNextMocks();
  });

  afterEach(() => {
    resetNextMocks();
  });

  it('returns user for valid demo credentials', async () => {
    const res = await POST(
      new Request('http://localhost/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'demo@pins.com',
          password: 'demo123',
        }),
      }),
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user.email).toBe('demo@pins.com');
  });

  it('returns 401 for invalid credentials', async () => {
    const res = await POST(
      new Request('http://localhost/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'wrong@pins.com',
          password: 'bad',
        }),
      }),
    );

    expect(res.status).toBe(401);
  });

  it('returns 400 when email or password missing', async () => {
    const res = await POST(
      new Request('http://localhost/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'demo@pins.com' }),
      }),
    );

    expect(res.status).toBe(400);
  });
});
