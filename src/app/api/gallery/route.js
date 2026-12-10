import { NextResponse } from 'next/server';
import { getGalleryPhotos, createGalleryPhoto } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
  try {
    const photos = await getGalleryPhotos();
    return NextResponse.json({ success: true, photos });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch gallery photos' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 403 });
    }

    const body = await req.json();
    const { title, url, publicId, category, altText, caption } = body;

    if (!url || !title) {
      return NextResponse.json({ error: 'Image URL and Title are required' }, { status: 400 });
    }

    const newPhoto = await createGalleryPhoto({
      title: title.trim(),
      url: url.trim(),
      publicId: publicId || '',
      category: category || 'Rooms',
      altText: altText || `${title} - Hotel DJ Palace Puri Odisha`,
      caption: caption || '',
    });

    return NextResponse.json({ success: true, photo: newPhoto }, { status: 201 });
  } catch (err) {
    console.error('Create gallery error:', err);
    return NextResponse.json({ error: 'Failed to save gallery photo' }, { status: 500 });
  }
}
