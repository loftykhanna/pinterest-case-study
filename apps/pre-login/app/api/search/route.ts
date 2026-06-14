import { NextResponse } from 'next/server';
import { searchPins } from '@/infrastructure/services/search.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') ?? '';
    const cursor = searchParams.get('cursor');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '24', 10), 50);

    const result = await searchPins(q, cursor, limit);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
