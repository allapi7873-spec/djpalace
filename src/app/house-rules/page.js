import Link from 'next/link';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'House Rules & Check-in Guidelines | Hotel DJ Palace Puri',
  description: 'Important house rules, check-in timings, and visitor policies at Hotel DJ Palace, Puri.',
};

export default function HouseRulesPage() {
  const rules = [
    {
      title: 'Timings',
      desc: 'Check-in begins at 9:00 AM. Check-out is by 8:00 AM. Early check-in or late check-out is subject to room availability upon prior request.',
    },
    {
      title: 'Identification',
      desc: 'Every adult guest must present a valid government-issued photo ID (Aadhaar, Passport, Voter ID, or Driving License) at reception.',
    },
    {
      title: 'Quiet Hours',
      desc: 'To preserve comfort and peace for all guests, quiet hours are observed from 10:30 PM to 7:00 AM.',
    },
    {
      title: 'Smoking & Room Care',
      desc: 'Indoor rooms are strictly smoke-free. Please help us maintain spotless hygiene for every guest.',
    },
    {
      title: 'Visitors Policy',
      desc: 'Outside visitors are permitted in the reception lounge until 8:00 PM. Overnight stay is strictly for registered guests.',
    },
    {
      title: 'WiFi & Utilities',
      desc: 'Enjoy complimentary 24x7 Free WiFi, 24/7 hot water geyser, and power backup throughout your stay.',
    },
  ];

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
              Guest Guidelines
            </span>
            <h1 className="text-3xl font-serif font-black text-black mt-3">
              House Rules &amp; Check-in Guide
            </h1>
            <p className="text-xs text-gray-600 mt-1">
              Guidelines to ensure a delightful and harmonious stay at {BRAND.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rules.map((rule, idx) => (
              <div key={idx} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-2">
                <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
                  <CheckCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{rule.title}</span>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed pl-6">{rule.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-red-50 p-6 rounded-2xl border border-red-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-black text-sm">Have a special request?</h3>
              <p className="text-xs text-gray-700 mt-0.5">
                Traveling with family or elderly guests? Inform our reception in advance.
              </p>
            </div>
            <a
              href={BRAND.primaryPhoneHref}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-black text-white font-bold text-xs shadow-md shrink-0 hover:from-red-700 transition-colors"
            >
              Call Reception ({BRAND.primaryPhone})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
