import { NextResponse } from 'next/server';
import { deleteGalleryPhoto } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';
import cloudinary from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function DELETE(req, { params }) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 403 });
    }

    const resolvedParams = await params;
    const rawId = resolvedParams?.id || '';
    const id = decodeURIComponent(rawId).trim();
    const { searchParams } = new URL(req.url);
    const publicId = searchParams.get('publicId') || '';

    const result = await deleteGalleryPhoto(id, publicId);

    // Target publicId from request param OR from the deleted document itself
    const targetPublicId = publicId || result?.deletedDoc?.publicId || '';

    // Destroy on Cloudinary if it was hosted there
    if (targetPublicId) {
      try {
        await cloudinary.uploader.destroy(targetPublicId);
      } catch (cloudErr) {
        console.warn('Cloudinary destroy warning:', cloudErr.message);
      }
    }

    return NextResponse.json({ success: true, deletedPhoto: result?.deletedDoc });
  } catch (err) {
    console.error('Delete gallery photo error:', err);
    return NextResponse.json({ error: 'Failed to delete photo: ' + err.message }, { status: 500 });
  }
}
