import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'Terms & Conditions | Hotel DJ Palace Puri',
  description: 'Terms and Conditions for booking and staying at Hotel DJ Palace, Puri.',
};

export default function TermsPage() {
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
              Legal &amp; Trust
            </span>
            <h1 className="text-3xl font-serif font-black text-white mt-3">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs text-zinc-400 mt-1">Last updated: December 2026</p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-zinc-300">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
              <p>
                By accessing and making a reservation at <strong className="text-white">{BRAND.name}</strong> via our official website, you agree to comply with and be bound by the following terms and conditions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">2. Booking &amp; Payment Verification</h2>
              <p>
                All room reservations require either an <strong>Advance Booking Payment</strong> or <strong>Full Online Payment</strong> via our authorized UPI ID. Bookings remain in <em>Pending Verification</em> status until our management verifies the submitted UPI Transaction ID / UTR.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">3. Check-in &amp; Identity Verification</h2>
              <p>
                Standard Check-in time is <strong>9:00 AM</strong> and Check-out time is <strong>8:00 AM</strong>. Every adult guest must present a valid Government-issued photo ID upon check-in.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">4. Outstanding Balances</h2>
              <p>
                Guests who selected the Advance Payment option agree to settle the remaining balance at the reception during check-in via UPI, Card, or Cash.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">5. Guest Conduct &amp; Property Care</h2>
              <p>
                Guests are expected to treat the property, furnishings, and fellow residents with respect. Any intentional damage to hotel property will be billed to the primary guest.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
