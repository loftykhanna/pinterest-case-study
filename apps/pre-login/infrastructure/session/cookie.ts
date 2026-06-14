import type { User } from '@pins/types';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'session';
const DEMO_USER: User = {
  id: 'demo-user-1',
  email: 'demo@pins.com',
  name: 'Demo User',
};

function getSecret() {
  const secret = process.env.SESSION_SECRET ?? 'local-dev-secret-change-in-prod';
  return new TextEncoder().encode(secret);
}

export async function createSession(user: User): Promise<string> {
  return new SignJWT({ user })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .setIssuedAt()
    .sign(getSecret());
}

export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return (payload as { user: User }).user;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: User) {
  const token = await createSession(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function validateCredentials(
  email: string,
  password: string,
): User | null {
  if (email === 'demo@pins.com' && password === 'demo123') {
    return DEMO_USER;
  }
  return null;
}

export { COOKIE_NAME, DEMO_USER };
