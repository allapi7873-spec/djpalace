import { NextResponse } from 'next/server';
import { getRoomById, updateRoom, deleteRoom } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';
import { sanitizeDatePrices } from '@/lib/istDate';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req, { params }) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    const isLite = req?.nextUrl?.searchParams?.get('lite') === '1';
    const room = await getRoomById(id);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    if (isLite) {
      const { images, ...rest } = room;
      return NextResponse.json({ success: true, room: rest });
    }
    return NextResponse.json({ success: true, room });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch room' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();
    const acValue = body.isAC !== undefined ? !!body.isAC : true;
    const tvValue = body.hasTV !== undefined ? !!body.hasTV : true;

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

    const baseGuestsNum = Number(body.baseGuests) || 2;
    const maxGuestsNum = Number(body.maxGuests) || 0;
    const extraPriceNum = maxGuestsNum > baseGuestsNum ? Number(body.extraGuestPrice) || 0 : 0;

    const dataToUpdate = {
      ...body,
      isAC: acValue,
      hasTV: tvValue,
      baseGuests: baseGuestsNum,
      maxGuests: maxGuestsNum,
      extraGuestPrice: extraPriceNum,
      amenities: fixedAmenities,
      ...(body.bookedDates !== undefined
        ? { bookedDates: Array.isArray(body.bookedDates) ? body.bookedDates : [] }
        : {}),
      ...(body.datePrices !== undefined
        ? { datePrices: sanitizeDatePrices(body.datePrices) }
        : {}),
      description:
        body.description ||
        `${body.name || 'Luxury Room'} at Hotel DJ Palace, at Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Features ${
          acValue ? 'cooling Air Conditioning' : 'cooling ceiling fan ventilation'
        }, private attached bathroom with 24/7 hot water geyser, free high-speed Wi-Fi, and live temple rooftop view.`,
    };

    const updated = await updateRoom(id, dataToUpdate);

    if (!updated) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, room: updated });
  } catch (err) {
    console.error('API UPDATE ROOM ERROR:', err);
    return NextResponse.json({ error: 'Failed to update room: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;
    await deleteRoom(id);
    return NextResponse.json({ success: true, message: 'Room deleted' });
  } catch (err) {
    console.error('API DELETE ROOM ERROR:', err);
    return NextResponse.json({ error: 'Failed to delete room: ' + err.message }, { status: 500 });
  }
}
