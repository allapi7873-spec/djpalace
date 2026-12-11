'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ExternalLink, ShieldCheck, Star, Wifi } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-gray-50 text-gray-800 pt-12 md:pt-16 pb-24 md:pb-12 border-t-4 border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {/* Col 1: Hotel Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white p-0.5 border border-red-200 shadow-xs shrink-0">
                <Image
                  src="/djp-logo.png"
                  alt="Hotel DJ Palace Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="text-xl font-serif font-black text-black tracking-wide">
                  HOTEL <span className="text-red-600">DJ PALACE</span>
                </h3>
                <p className="text-[11px] text-red-700 font-bold tracking-widest uppercase">
                  Puri • Odisha 752001
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">
              Experience ultra-premium hospitality at {BRAND.name}, located at {BRAND.address}. Offering Suite Rooms, Deluxe Rooms &amp; Super Deluxe Rooms with 24x7 Free WiFi.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-red-200 shadow-2xs">
                <div className="flex text-red-600">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-red-600 text-red-600" />
                  ))}
                </div>
                <span className="text-xs font-bold text-black">4.9 / 5.0</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                <Wifi className="w-3.5 h-3.5 text-red-600" />
                <span>24x7 Free WiFi</span>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="hidden md:block">
            <h4 className="text-sm font-black text-black mb-4 uppercase tracking-widest font-serif border-b border-red-200 pb-2">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-700">
              <li>
                <Link href="/" className="hover:text-red-600 font-medium transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-red-600 font-medium transition-colors">
                  Suite, Deluxe &amp; Super Deluxe
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-red-600 font-medium transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-red-600 font-medium transition-colors">
                  About Hotel DJ Palace
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-red-600 font-medium transition-colors">
                  Contact &amp; Directions
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-red-700 text-red-600 font-bold transition-colors">
                  My Bookings &amp; Invoices
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Policies & Trust */}
          <div className="hidden md:block">
            <h4 className="text-sm font-black text-black mb-4 uppercase tracking-widest font-serif border-b border-red-200 pb-2">
              Guest Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-700">
              <li>
                <Link href="/terms" className="hover:text-red-600 font-medium transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-red-600 font-medium transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-red-600 font-medium transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/house-rules" className="hover:text-red-600 font-medium transition-colors">
                  House Rules &amp; Check-in Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Mobile Compact Policy Buttons */}
          <div className="md:hidden py-1">
            <div className="flex items-center justify-between gap-1.5">
              {[
                { label: 'Terms', href: '/terms' },
                { label: 'Privacy', href: '/privacy-policy' },
                { label: 'Refund', href: '/refund-policy' },
                { label: 'Rules', href: '/house-rules' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex-1 py-1.5 text-center rounded-lg bg-white border border-red-200 text-[11px] font-bold text-black hover:text-red-600 hover:border-red-500 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 4: All Visiting Card Contact Details */}
          <div className="space-y-4">
            <h4 className="text-sm font-black text-black mb-4 uppercase tracking-widest font-serif border-b border-red-200 pb-2">
              Reach Us
            </h4>
            <div className="space-y-2.5 text-sm text-gray-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-1" />
                <span className="text-xs sm:text-sm leading-relaxed font-medium text-gray-900">
                  {BRAND.name}, {BRAND.address}
                </span>
              </p>

              <div className="space-y-1.5 pt-1">
                {BRAND.phones.map((p) => (
                  <p key={p.display} className="flex items-center gap-2.5">
                    <Phone className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <a href={p.href} className="hover:text-red-600 text-black font-bold text-xs sm:text-sm transition-colors">
                      {p.display}
                    </a>
                  </p>
                ))}
              </div>

              <p className="flex items-center gap-2.5 pt-1">
                <Mail className="w-4 h-4 text-red-600 shrink-0" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-red-600 text-gray-800 font-medium text-xs sm:text-sm transition-colors">
                  {BRAND.email}
                </a>
              </p>
            </div>

            <div className="pt-1">
              <a
                href={BRAND.mapQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-xs transition-all shadow-md"
              >
                <span>Open Location on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-xs text-gray-600 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium text-black">© {new Date().getFullYear()} {BRAND.name}, Puri. All Rights Reserved.</p>
          <p className="font-medium text-gray-700">
            Developed by{' '}
            <a
              href="https://utkalnexgen.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-red-600 hover:text-black underline-offset-2 hover:underline transition-colors"
            >
              Utkalnexgen
            </a>
          </p>
          <div className="flex items-center gap-2 text-gray-700 font-medium">
            <ShieldCheck className="w-4 h-4 text-red-600" />
            <span>100% Verified Direct Reservations &amp; Official Invoices</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
