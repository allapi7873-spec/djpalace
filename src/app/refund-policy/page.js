import Link from 'next/link';
import { ArrowLeft, Clock } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'Refund & Cancellation Policy | Hotel DJ Palace Puri',
  description: 'Understand the cancellation timeline and refund procedures of Hotel DJ Palace, Puri.',
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-gray-50 text-gray-950 min-h-screen py-12 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-black mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-red-200 shadow-md space-y-8">
          <div className="border-b border-gray-100 pb-6">
            <span className="text-xs font-bold text-red-700 uppercase tracking-widest bg-red-50 border border-red-200 px-3 py-1 rounded-full">
              Cancellation Rules
            </span>
            <h1 className="text-3xl font-serif font-black text-black mt-3">
              Refund &amp; Cancellation Policy
            </h1>
            <p className="text-xs text-gray-600 mt-1">Clear, transparent &amp; traveler-friendly policies.</p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-gray-700">
            <div className="bg-red-50 p-5 rounded-2xl border border-red-200 text-gray-900 space-y-2">
              <h3 className="font-bold flex items-center gap-2 text-black">
                <Clock className="w-4 h-4 text-red-600" /> Cancellation Timeline
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-gray-800">
                <li>
                  <strong>Cancellation 48+ hours before check-in:</strong> 100% full refund of the amount paid.
                </li>
                <li>
                  <strong>Cancellation 24 to 48 hours before check-in:</strong> 50% refund of the amount paid.
                </li>
                <li>
                  <strong>Cancellation under 24 hours or No-Show:</strong> Advance amount is non-refundable as room remains reserved for you.
                </li>
              </ul>
            </div>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-black">1. How to Request Cancellation</h2>
              <p>
                To cancel or reschedule your reservation, please call our reception desk at{' '}
                <strong className="text-red-600">{BRAND.primaryPhone}</strong> or{' '}
                <strong className="text-red-600">+91 9776338888</strong> with your Booking ID.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-black">2. Refund Processing Time</h2>
              <p>
                Approved refunds are processed directly back to the original UPI ID or Bank Account within{' '}
                <strong>2 to 4 business days</strong>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-black">3. Date Rescheduling</h2>
              <p>
                Guests are welcome to reschedule their booking dates free of charge up to 24 hours prior to check-in, subject to room availability.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
