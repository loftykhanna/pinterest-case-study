import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/infrastructure/session/cookie';

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
