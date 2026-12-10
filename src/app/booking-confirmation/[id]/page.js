'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle, Clock, ShieldCheck, FileText, ArrowRight, Home, Phone } from 'lucide-react';

export default function BookingConfirmationPage() {
  const routeParams = useParams();
  const id = routeParams?.id;
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.booking) setBooking(data.booking);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12 pb-28 flex items-center justify-center">
      <div className="max-w-xl w-full mx-auto px-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-2xl text-center space-y-6">
          {/* Success Icon */}
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
            <Clock className="w-8 h-8 text-amber-600" />
          </div>

          <div>
            <span className="text-xs font-bold text-amber-800 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Booking Received
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-gray-900 mt-3">
              Payment Submitted For Verification!
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm mt-2 leading-relaxed">
              Your booking request has been successfully received. Our front-desk team is verifying your UPI Transaction ID{' '}
              <span className="font-mono font-bold text-gray-800">
                ({booking?.upiTransactionId || 'Submitted'})
              </span>{' '}
              with bank records and will confirm your reservation shortly.
            </p>
          </div>

          {/* Booking Summary Box */}
          <div className="bg-amber-50/70 p-5 rounded-2xl border border-amber-200 text-left text-xs space-y-2">
            <div className="flex justify-between font-bold text-gray-900 border-b border-amber-200/60 pb-2">
              <span>Booking Reference:</span>
              <span className="font-mono text-amber-800">{booking?.bookingId || id}</span>
            </div>
            <div className="flex justify-between text-gray-600 pt-1">
              <span>Room:</span>
              <span className="font-semibold text-gray-900">{booking?.roomName}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Guest:</span>
              <span className="font-semibold text-gray-900">{booking?.customerName}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Amount Paid via UPI:</span>
              <span className="font-black text-amber-700 text-sm">₹{booking?.amountPaid}</span>
            </div>
            {booking?.balanceDue > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Balance to pay at Check-in:</span>
                <span className="font-semibold text-gray-900">₹{booking?.balanceDue}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600 pt-2 border-t border-amber-200/60">
              <span>Current Status:</span>
              <span className="font-bold text-amber-700 uppercase bg-amber-100 px-2 py-0.5 rounded">
                Pending Verification
              </span>
            </div>
          </div>

          {/* User Instructions */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-left text-xs text-gray-600 space-y-1.5">
            <p className="font-bold text-gray-800 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-600" />
              Where is my Official Tax Invoice?
            </p>
            <p>
              As soon as our admin team verifies your payment and marks it <strong>Confirmed</strong>, your official downloadable and printable tax invoice will automatically unlock in your account dashboard.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/dashboard"
              className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Go to My Account & Invoices</span>
            </Link>
            <Link
              href="/"
              className="py-3.5 px-5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span>Back Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
