'use client';
import Image from 'next/image';
import { X, Printer, ShieldCheck, CheckCircle2, Download } from 'lucide-react';
import { formatISTDate } from '@/lib/istDate';

export default function InvoiceModal({ booking, onClose }) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-red-500/50 my-8">
        {/* Top Modal Controls (Hidden in print) */}
        <div className="no-print bg-[#09090C] text-white px-6 py-4 flex items-center justify-between border-b border-red-800/40">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-400">
            <ShieldCheck className="w-5 h-5 text-red-500" />
            <span>Official Booking Receipt & Invoice</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div id="printable-invoice" className="p-8 sm:p-10 text-gray-900 space-y-6">
          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-red-600 pb-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#09090C] border-2 border-red-600 flex items-center justify-center shrink-0">
                <span className="font-serif font-black text-lg text-white">
                  DJ<span className="text-red-500">P</span>
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-serif font-black tracking-tight text-gray-900">
                  HOTEL DJ PALACE
                </h1>
                <p className="text-xs text-red-700 font-semibold tracking-widest uppercase">
                  Suite • Deluxe • Super Deluxe Rooms
                </p>
                <p className="text-[11px] text-gray-600">
                  Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001 | +91 7008048190
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                Invoice & Confirmation
              </span>
              <span className="text-lg font-mono font-black text-red-700">
                #{booking.bookingId}
              </span>
              <p className="text-xs text-gray-500 mt-0.5">
                Date: {formatISTDate(booking.confirmedAt || booking.createdAt, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })} (IST)
              </p>
            </div>
          </div>

          {/* Guest & Reservation Info */}
          <div className="grid grid-cols-2 gap-6 text-xs bg-gray-50 p-4 rounded-2xl border border-gray-200">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Billed To (Guest)
              </span>
              <p className="text-sm font-bold text-gray-900">{booking.customerName}</p>
              <p className="text-gray-600 mt-0.5">Phone: {booking.customerPhone}</p>
              {booking.customerEmail && <p className="text-gray-600">Email: {booking.customerEmail}</p>}
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Stay Details
              </span>
              <p className="text-sm font-bold text-red-800">{booking.roomName}</p>
              <p className="text-gray-600 mt-0.5">
                Check-in: {formatISTDate(booking.checkInDate)} (9:00 AM IST)
              </p>
              <p className="text-gray-600">
                Check-out: {formatISTDate(booking.checkOutDate)} (8:00 AM IST)
              </p>
              <p className="text-gray-600 font-medium">
                {booking.nights} {booking.nights === 1 ? 'Night' : 'Nights'} • {booking.adults ? `${booking.adults} Adults${booking.children ? `, ${booking.children} Children` : ''} (${booking.guests} Guests)` : `${booking.guests} Guests`}
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-red-50 text-red-950 font-bold border-b border-gray-200">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-center">Nights</th>
                  <th className="p-3 text-right">Rate</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="p-3">
                    <p className="font-bold text-gray-900">{booking.roomName}</p>
                    <p className="text-[11px] text-gray-500">
                      Sanitised luxury AC room with 24x7 Free Wi-Fi &amp; attached modern bath
                    </p>
                  </td>
                  <td className="p-3 text-center font-medium">{booking.nights}</td>
                  <td className="p-3 text-right font-medium">
                    ₹{Math.round(booking.totalAmount / booking.nights)}
                  </td>
                  <td className="p-3 text-right font-bold text-gray-900">
                    ₹{booking.totalAmount}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Breakdown & Official Stamp */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pt-2">
            {/* Stamp Box */}
            <div className="border-2 border-green-600/70 p-3.5 rounded-2xl text-center bg-green-50/50">
              <div className="flex items-center justify-center gap-1.5 text-green-700 font-black text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                VERIFIED & CONFIRMED
              </div>
              <p className="text-[10px] text-green-800 font-mono mt-1">
                UPI Ref: {booking.upiTransactionId}
              </p>
              <p className="text-[9px] text-gray-500">Authorized by Hotel DJ Palace Management</p>
            </div>

            {/* Totals */}
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Total Room Bill:</span>
                <span className="font-semibold text-gray-900">₹{booking.totalAmount}</span>
              </div>
              <div className="flex justify-between font-bold text-green-700">
                <span>Amount Paid via UPI:</span>
                <span>₹{booking.amountPaid}</span>
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-sm text-gray-900">
                <span>Remaining at Check-in:</span>
                <span className={booking.balanceDue > 0 ? 'text-red-700 font-black' : 'text-green-700 font-black'}>
                  {booking.balanceDue > 0 ? `₹${booking.balanceDue}` : '₹0 (Fully Paid)'}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="border-t border-gray-200 pt-4 text-[10px] text-gray-500 text-center space-y-1">
            <p>Thank you for choosing Hotel DJ Palace, Puri for your stay.</p>
            <p>
              Check-in requires any Government Photo ID (Aadhaar / Voter ID / Passport / Driving License).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
