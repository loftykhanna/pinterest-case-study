import { NextResponse } from 'next/server';
import {
  setSessionCookie,
  validateCredentials,
} from '@/infrastructure/session/cookie';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 },
      );
    }

    const user = validateCredentials(email, password);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 },
      );
    }

    await setSessionCookie(user);

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
