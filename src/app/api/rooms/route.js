import { NextResponse } from 'next/server';
import { getRooms, createRoom } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';
import { sanitizeDatePrices } from '@/lib/istDate';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  try {
    const isLite = req?.nextUrl?.searchParams?.get('lite') === '1';
    const rooms = await getRooms();
    if (isLite) {
      const liteRooms = rooms.map(({ images, ...rest }) => rest);
      return NextResponse.json({ success: true, rooms: liteRooms });
    }
    return NextResponse.json({ success: true, rooms });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch rooms' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      description,
      fullPrice,
      advancePrice,
      roomType,
      isAC,
      hasTV,
      baseGuests,
      maxGuests,
      extraGuestPrice,
      bedType,
      amenities,
      images,
      isFeatured,
      isAvailable,
    } = body;

    if (!name || !fullPrice || !advancePrice) {
      return NextResponse.json({ error: 'Room name, full price, and advance price are required' }, { status: 400 });
    }

    const acValue = isAC !== undefined ? !!isAC : true;
    const tvValue = hasTV !== undefined ? !!hasTV : true;

    // Guaranteed fixed amenities for every room
    const fixedAmenities = [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Private Attached Bathroom',
      '24/7 Electricity Backup',
      'Near Light House & Puri Beach',
      'Dedicated 24/7 Room Service',
      ...(acValue ? ['Air Conditioned (AC)'] : ['Ceiling Fan Cooling (Non-AC)']),
      ...(tvValue ? ['Smart LED TV'] : []),
    ];

    const autoDescription =
      description ||
      `${name} at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Features ${acValue ? 'cooling Air Conditioning' : 'cooling ceiling fan ventilation'
      }, private attached bathroom with 24/7 hot water geyser, and 24x7 Free WiFi.`;

    const baseGuestsNum = Number(baseGuests) || 2;
    const maxGuestsNum = Number(maxGuests) || 0;
    const extraPriceNum = maxGuestsNum > baseGuestsNum ? Number(extraGuestPrice) || 0 : 0;

    const room = await createRoom({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      roomType: roomType || (acValue ? 'AC Deluxe Room' : 'Non-AC Budget Room'),
      isAC: acValue,
      hasTV: tvValue,
      description: autoDescription,
      fullPrice: Number(fullPrice),
      advancePrice: Number(advancePrice),
      baseGuests: baseGuestsNum,
      maxGuests: maxGuestsNum,
      extraGuestPrice: extraPriceNum,
      bedType: bedType || 'King Size Bed',
      amenities: fixedAmenities,
      images: Array.isArray(images) && images.length > 0 ? images : ['/rooms/room-1.jpg'],
      isAvailable: isAvailable !== undefined ? !!isAvailable : true,
      isFeatured: !!isFeatured,
      bookedDates: Array.isArray(body.bookedDates) ? body.bookedDates : [],
      datePrices: sanitizeDatePrices(body.datePrices),
    });

    return NextResponse.json({ success: true, room }, { status: 201 });
  } catch (err) {
    console.error('Create room error:', err);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}
