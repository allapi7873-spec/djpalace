import { cache } from 'react';
import { getRooms, getRoomById } from '@/lib/dataStore';
import RoomDetailClient from './RoomDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const dynamicParams = true;

// React cache to de-duplicate fetch between metadata & page render
const getCachedRoom = cache(async (idOrSlug) => {
  return await getRoomById(idOrSlug);
});

// Pre-render all room pages at build time for INSTANT 0ms page loads!
export async function generateStaticParams() {
  try {
    const rooms = await getRooms();
    const paramsList = [];
    rooms.forEach((r) => {
      if (r._id) paramsList.push({ id: String(r._id) });
      if (r.slug) paramsList.push({ id: r.slug });
    });
    return paramsList;
  } catch (err) {
    console.warn('[generateStaticParams fallback]:', err);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const id = resolvedParams?.id;
  const room = await getCachedRoom(id);
  if (!room) {
    return {
      title: 'Room Not Found | Hotel DJ Palace Puri',
    };
  }
  return {
    title: `${room.name} | Hotel DJ Palace Puri`,
    description:
      room.description ||
      `Book ${room.name} at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. 24x7 Free WiFi & modern amenities.`,
  };
}

export default async function RoomDetailPage({ params }) {
  const resolvedParams = await params;
  const id = resolvedParams?.id;
  const initialRoom = await getCachedRoom(id);

  return <RoomDetailClient initialRoom={initialRoom} id={id} />;
}
