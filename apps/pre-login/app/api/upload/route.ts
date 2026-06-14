import { NextResponse } from 'next/server';
import { getSessionUser } from '@/infrastructure/session/cookie';
import { saveUploadedImage } from '@/infrastructure/storage/upload';

export async function POST(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await saveUploadedImage(buffer);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
