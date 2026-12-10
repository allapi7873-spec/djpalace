import { NextResponse } from 'next/server';
import { getBookingById } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req, { params }) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    const booking = await getBookingById(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, booking });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 });
  }
}
