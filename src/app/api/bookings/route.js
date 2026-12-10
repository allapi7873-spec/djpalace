import { NextResponse } from 'next/server';
import { createBooking, getBookings, getRoomById, findUserByEmail } from '@/lib/dataStore';
import { getUserFromRequest } from '@/lib/auth';
import { sendOneSignalNotification } from '@/lib/onesignal';
import {
  getISTDateStr,
  getDatesBetween,
  parseISTDateForStorage,
  calculateStayPricing,
  getISTNowParts,
} from '@/lib/istDate';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Please login to view your bookings' }, { status: 401 });
    }

    const bookings = await getBookings(user.userId, user.email);
    return NextResponse.json({ success: true, bookings });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Please login or register to book a room' }, { status: 401 });
    }

    const body = await req.json();
    const {
      roomId,
      customerName,
      customerPhone,
      customerEmail,
      checkInDate,
      checkOutDate,
      adults,
      children,
      guests,
      paymentType, // 'full' or 'advance'
      upiTransactionId,
    } = body;

    const cleanUtr = (upiTransactionId || '').trim();
    if (!cleanUtr || cleanUtr.length < 6) {
      return NextResponse.json(
        { error: 'Valid UPI Transaction ID / UTR number (at least 6 characters) is strictly mandatory to verify your booking.' },
        { status: 400 }
      );
    }

    // Ensure authentic customer name & phone from registered account (never accidental admin number fallback)
    let dbUser = null;
    if (user.email && user.role !== 'admin') {
      try {
        dbUser = await findUserByEmail(user.email);
      } catch (e) {}
    }

    let finalName = (customerName || '').trim();
    if (!finalName || finalName === 'Guest User' || finalName === 'Guest') {
      finalName = dbUser?.name || user.name || finalName;
    }

    let finalPhone = (customerPhone || '').trim();
    if (
      !finalPhone ||
      (user.role !== 'admin' && finalPhone === '+917008048190')
    ) {
      finalPhone = dbUser?.phone || (user.role === 'admin' ? user.phone : '') || finalPhone;
    }

    const finalEmail = (customerEmail || dbUser?.email || user.email || '').toLowerCase().trim();

    if (!roomId || !finalName || !finalPhone || !checkInDate || !checkOutDate) {
      return NextResponse.json({ error: 'Please fill in all booking details including your valid phone number' }, { status: 400 });
    }

    const room = await getRoomById(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Selected room not found' }, { status: 404 });
    }

    // Strict IST (Asia/Kolkata) date validation & overlap check
    const checkInStr = getISTDateStr(checkInDate);
    const checkOutStr = getISTDateStr(checkOutDate);
    if (!checkInStr || !checkOutStr || checkInStr >= checkOutStr) {
      return NextResponse.json({ error: 'Check-out date must be after Check-in date.' }, { status: 400 });
    }

    const existingBooked = Array.isArray(room.bookedDates) ? room.bookedDates : [];
    const requestedNights = getDatesBetween(checkInStr, checkOutStr);
    const overlap = requestedNights.find((d) => existingBooked.includes(d));
    if (overlap) {
      return NextResponse.json(
        { error: `This room is already booked on ${overlap}. Please choose different dates.` },
        { status: 400 }
      );
    }

    // Smart Guest Count (Adults + Children)
    const adultsCount = Number(adults) > 0 ? Number(adults) : Math.max(1, Number(guests) || 1);
    const childrenCount = Number(children) >= 0 ? Number(children) : 0;
    const guestsCount = adultsCount + childrenCount;

    // Night-by-night dynamic pricing in Asia/Kolkata IST (honoring admin calendar datePrices)
    const pricing = calculateStayPricing(room, checkInStr, checkOutStr, guestsCount);
    const nights = pricing.nights;
    const totalAmount = pricing.totalFullPrice;

    let amountPaid = 0;
    let balanceDue = 0;

    if (paymentType === 'advance') {
      amountPaid = pricing.totalAdvancePrice;
      balanceDue = totalAmount - amountPaid;
    } else {
      amountPaid = totalAmount;
      balanceDue = 0;
    }

    const istNow = getISTNowParts();
    const bookingId = `RS-${istNow.year}-${Math.floor(1000 + Math.random() * 9000)}`;

    const startDateObj = parseISTDateForStorage(checkInStr, '09:00:00');
    const endDateObj = parseISTDateForStorage(checkOutStr, '08:00:00');

    const booking = await createBooking({
      bookingId,
      user: dbUser?._id || user.userId || user.id,
      room: room._id,
      roomName: room.name,
      customerName: finalName,
      customerPhone: finalPhone,
      customerEmail: finalEmail,
      checkInDate: startDateObj,
      checkOutDate: endDateObj,
      nights,
      adults: adultsCount,
      children: childrenCount,
      guests: guestsCount,
      paymentType: paymentType || 'advance',
      totalAmount,
      amountPaid,
      balanceDue,
      upiTransactionId: cleanUtr,
      status: 'pending',
    });

    // Send OneSignal push alert to Admin
    try {
      await sendOneSignalNotification({
        heading: '🛎️ New Guest Booking Received!',
        message: `${finalName} (${finalPhone}) booked ${room.name} (₹${amountPaid} paid via UPI: ${cleanUtr})`,
        url: '/admin',
        data: { bookingId: booking.bookingId },
      });
    } catch (e) {
      console.warn('OneSignal trigger note:', e.message);
    }

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (err) {
    console.error('Booking creation error:', err);
    return NextResponse.json({ error: 'Failed to process booking' }, { status: 500 });
  }
}
