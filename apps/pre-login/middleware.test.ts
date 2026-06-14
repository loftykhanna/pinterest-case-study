import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { createSession, DEMO_USER } from '@/infrastructure/session/cookie';
import { middleware } from './middleware';

async function buildRequest(pathname: string, cookie?: string) {
  const headers: Record<string, string> = {};
  if (cookie) {
    headers.cookie = cookie;
  }

  return new NextRequest(new URL(`http://localhost${pathname}`), {
    method: 'POST',
    headers,
  });
}

describe('middleware', () => {
  it('returns 401 for protected /api/pins without session', async () => {
    const res = await middleware(await buildRequest('/api/pins'));

    expect(res.status).toBe(401);
  });

  it('allows protected /api/upload with valid session', async () => {
    const token = await createSession(DEMO_USER);
    const res = await middleware(
      await buildRequest('/api/upload', `session=${token}`),
    );

    expect(res.status).not.toBe(401);
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('allows unauthenticated /api/search', async () => {
    const res = await middleware(await buildRequest('/api/search'));

    expect(res.status).not.toBe(401);
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });

  it('allows unauthenticated GET-style access to dynamic /api/pins/:id', async () => {
    const res = await middleware(
      await buildRequest('/api/pins/some-uuid-here'),
    );

    expect(res.status).not.toBe(401);
    expect(res.headers.get('x-middleware-next')).toBe('1');
  });
});
