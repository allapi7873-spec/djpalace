import { NextResponse } from 'next/server';
import { getRooms, getGalleryPhotos } from '@/lib/dataStore';
import { getISTDateStr } from '@/lib/istDate';

export const dynamic = 'force-dynamic';

function escapeXml(unsafe) {
  if (!unsafe) return '';
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case '\'':
        return '&apos;';
      case '"':
        return '&quot;';
    }
  });
}

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://djpalace.vercel.app';

  let rooms = [];
  let gallery = [];
  try {
    rooms = await getRooms();
  } catch (e) {}

  try {
    gallery = await getGalleryPhotos();
  } catch (e) {}

  const staticPages = [
    { url: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
    { url: `${baseUrl}/rooms`, priority: '0.9', changefreq: 'daily' },
    { url: `${baseUrl}/gallery`, priority: '0.9', changefreq: 'daily' },
    { url: `${baseUrl}/about`, priority: '0.7', changefreq: 'weekly' },
    { url: `${baseUrl}/contact`, priority: '0.7', changefreq: 'weekly' },
    { url: `${baseUrl}/terms`, priority: '0.3', changefreq: 'monthly' },
    { url: `${baseUrl}/privacy-policy`, priority: '0.3', changefreq: 'monthly' },
    { url: `${baseUrl}/refund-policy`, priority: '0.3', changefreq: 'monthly' },
    { url: `${baseUrl}/house-rules`, priority: '0.4', changefreq: 'monthly' },
  ];

  // Dynamic Room Pages with Google Image Tags
  const roomPages = rooms.map((r) => {
    const imagesXml = (r.images || [])
      .map((img) => {
        const fullImgUrl = img.startsWith('http') ? img : `${baseUrl}${img}`;
        return `
      <image:image>
        <image:loc>${escapeXml(fullImgUrl)}</image:loc>
        <image:title>${escapeXml(r.name)} - Hotel DJ Palace Puri Odisha</image:title>
        <image:caption>${escapeXml(r.description || r.name)} - Luxury Hotel on Light House Baliapanda Road, Puri</image:caption>
        <image:geo_location>Puri, Odisha, India</image:geo_location>
      </image:image>`;
      })
      .join('');

    return `
    <url>
      <loc>${escapeXml(`${baseUrl}/rooms/${r.slug || r._id}`)}</loc>
      <lastmod>${getISTDateStr()}</lastmod>
      <changefreq>daily</changefreq>
      <priority>0.85</priority>${imagesXml}
    </url>`;
  });

  // Gallery Page with all gallery images indexed for Google Image Search
  const galleryImagesXml = gallery
    .map((g) => {
      const fullImgUrl = g.url.startsWith('http') ? g.url : `${baseUrl}${g.url}`;
      const title = g.title || 'Hotel DJ Palace Luxury Photo';
      const alt = g.altText || `${title} - Hotel DJ Palace Puri Odisha`;
      return `
      <image:image>
        <image:loc>${escapeXml(fullImgUrl)}</image:loc>
        <image:title>${escapeXml(title)} - Hotel DJ Palace Puri Odisha</image:title>
        <image:caption>${escapeXml(alt)} - Suite, Deluxe &amp; Super Deluxe Rooms in Puri</image:caption>
        <image:geo_location>Puri, Odisha, India</image:geo_location>
      </image:image>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${staticPages
    .map((p) => {
      const isGallery = p.url.endsWith('/gallery');
      return `
    <url>
      <loc>${escapeXml(p.url)}</loc>
      <lastmod>${getISTDateStr()}</lastmod>
      <changefreq>${p.changefreq}</changefreq>
      <priority>${p.priority}</priority>${isGallery ? galleryImagesXml : ''}
    </url>`;
    })
    .join('')}
  ${roomPages.join('')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
