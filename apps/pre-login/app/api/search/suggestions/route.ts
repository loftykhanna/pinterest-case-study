import { NextResponse } from 'next/server';
import { getSuggestions } from '@/infrastructure/services/search.service';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';

  const suggestions = await getSuggestions(q, 8);
  return NextResponse.json({ suggestions });
}
