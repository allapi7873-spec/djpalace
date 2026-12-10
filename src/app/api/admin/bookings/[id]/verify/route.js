import { NextResponse } from 'next/server';
import { updateBookingStatus, getBookingById } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';
import { sendOneSignalNotification } from '@/lib/onesignal';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function PUT(req, { params }) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();
    const { status, adminNotes } = body;

    if (!['confirmed', 'cancelled', 'completed', 'pending'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const updated = await updateBookingStatus(id, status, adminNotes || '');
    if (!updated) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // If confirmed, send OneSignal notification to customer
    if (status === 'confirmed') {
      try {
        await sendOneSignalNotification({
          heading: '🎉 Booking Confirmed - Hotel DJ Palace',
          message: `Greetings ${updated.customerName}! Your reservation (${updated.bookingId}) is verified and confirmed. You can now download your official invoice in your dashboard.`,
          url: `/dashboard`,
          data: { bookingId: updated.bookingId, status: 'confirmed' },
        });
      } catch (err) {
        console.warn('OneSignal customer alert notice:', err.message);
      }
    }

    return NextResponse.json({ success: true, booking: updated });
  } catch (err) {
    console.error('Verify booking error:', err);
    return NextResponse.json({ error: 'Failed to update booking status' }, { status: 500 });
  }
}
