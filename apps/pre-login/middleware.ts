import { jwtVerify } from 'jose';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'session';

const PROTECTED_EXACT = new Set([
  '/api/pins',
  '/api/upload',
  '/api/auth/logout',
  '/api/auth/me',
]);

function getSecret() {
  const secret = process.env.SESSION_SECRET ?? 'local-dev-secret-change-in-prod';
  return new TextEncoder().encode(secret);
}

async function isAuthenticated(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;

  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!PROTECTED_EXACT.has(pathname)) {
    return NextResponse.next();
  }

  const authed = await isAuthenticated(request);

  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/pins',
    '/api/upload',
    '/api/auth/logout',
    '/api/auth/me',
  ],
};
