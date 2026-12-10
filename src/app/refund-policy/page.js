import Link from 'next/link';
import { ArrowLeft, Clock } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'Refund & Cancellation Policy | Hotel DJ Palace Puri',
  description: 'Understand the cancellation timeline and refund procedures of Hotel DJ Palace, Puri.',
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#070709] text-zinc-100 min-h-screen py-12 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="obsidian-card rounded-3xl p-8 sm:p-12 shadow-obsidian space-y-8">
          <div className="border-b border-white/10 pb-6">
            <span className="text-xs font-bold text-red-400 uppercase tracking-widest bg-red-950/60 border border-red-700/50 px-3 py-1 rounded-full">
              Cancellation Rules
            </span>
            <h1 className="text-3xl font-serif font-black text-white mt-3">
              Refund &amp; Cancellation Policy
            </h1>
            <p className="text-xs text-zinc-400 mt-1">Clear, transparent &amp; traveler-friendly policies.</p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-zinc-300">
            <div className="bg-red-950/40 p-5 rounded-2xl border border-red-700/40 text-zinc-200 space-y-2">
              <h3 className="font-bold flex items-center gap-2 text-white">
                <Clock className="w-4 h-4 text-red-400" /> Cancellation Timeline
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-300">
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
              <h2 className="text-lg font-bold text-white">1. How to Request Cancellation</h2>
              <p>
                To cancel or reschedule your reservation, please call our reception desk at{' '}
                <strong className="text-red-400">{BRAND.primaryPhone}</strong> or{' '}
                <strong className="text-red-400">+91 9776338888</strong> with your Booking ID.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">2. Refund Processing Time</h2>
              <p>
                Approved refunds are processed directly back to the original UPI ID or Bank Account within{' '}
                <strong>2 to 4 business days</strong>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">3. Date Rescheduling</h2>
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
