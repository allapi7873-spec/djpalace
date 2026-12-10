import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { getUserFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const contentType = req.headers.get('content-type') || '';

    // Handle JSON Base64 upload
    if (contentType.includes('application/json')) {
      const { image, folder = 'djpalace/gallery', title = 'Hotel DJ Palace Photo' } = await req.json();
      if (!image) {
        return NextResponse.json({ error: 'No image data provided' }, { status: 400 });
      }

      const uploadResult = await cloudinary.uploader.upload(image, {
        folder,
        context: {
          alt: `${title} - Hotel DJ Palace Puri Odisha`,
          caption: 'Hotel DJ Palace Luxury Suites & Rooms, Puri, Odisha',
        },
        tags: ['djpalace', 'puri', 'hotel', 'odisha', 'hotels'],
        resource_type: 'image',
      });

      return NextResponse.json({
        success: true,
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        width: uploadResult.width,
        height: uploadResult.height,
        format: uploadResult.format,
      });
    }

    // Handle multipart FormData
    const formData = await req.formData();
    const file = formData.get('file');
    const title = formData.get('title') || 'Hotel DJ Palace Photo';
    const folder = formData.get('folder') || 'djpalace/gallery';

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Data = `data:${file.type};base64,${buffer.toString('base64')}`;

    const uploadResult = await cloudinary.uploader.upload(base64Data, {
      folder,
      context: {
        alt: `${title} - Hotel DJ Palace Puri Odisha`,
        caption: 'Hotel DJ Palace Luxury Suites & Rooms, Puri, Odisha',
      },
      tags: ['djpalace', 'puri', 'hotel', 'odisha', 'hotels'],
      resource_type: 'image',
    });

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      width: uploadResult.width,
      height: uploadResult.height,
      format: uploadResult.format,
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Image upload failed to Cloudinary' },
      { status: 500 }
    );
  }
}
