import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'Privacy Policy | Hotel DJ Palace Puri',
  description: 'Privacy Policy and data protection commitments of Hotel DJ Palace, Puri.',
};

export default function PrivacyPolicyPage() {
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
              Data Protection
            </span>
            <h1 className="text-3xl font-serif font-black text-white mt-3">
              Privacy Policy
            </h1>
            <p className="text-xs text-zinc-400 mt-1">Last updated: December 2026</p>
          </div>

          <div className="space-y-6 text-sm leading-relaxed text-zinc-300">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
              <p>
                When reserving accommodations at {BRAND.name}, we collect your Name, Phone Number, Email Address, reservation dates, and the UPI Transaction ID provided during payment verification.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">2. Purpose of Collection</h2>
              <p>Your personal details are strictly utilized to:</p>
              <ul className="list-disc pl-5 space-y-1 text-zinc-400">
                <li>Verify your payment transaction with our banking records.</li>
                <li>Issue your official booking confirmation and printable invoice.</li>
                <li>Communicate check-in instructions and directions to {BRAND.address}.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">3. Non-Disclosure &amp; Security</h2>
              <p>
                We respect your personal privacy. We never sell, rent, or trade your contact information to third-party advertisers. All database records are stored securely.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white">4. Contact Privacy Officer</h2>
              <p>
                If you have questions about your personal data, please contact us at{' '}
                <strong className="text-red-400">{BRAND.email}</strong> or call{' '}
                <strong className="text-red-400">{BRAND.primaryPhone}</strong>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
