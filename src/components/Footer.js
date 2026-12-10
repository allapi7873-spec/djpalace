'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ExternalLink, ShieldCheck, Star, Wifi } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#050507] text-zinc-300 pt-12 md:pt-16 pb-24 md:pb-12 border-t-2 border-red-700/80 relative overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[160px] bg-red-600/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {/* Col 1: Hotel Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-black p-[1.5px] shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                <div className="w-full h-full bg-[#09090C] rounded-[10px] flex items-center justify-center">
                  <span className="font-serif font-black text-base text-white">
                    DJ<span className="text-red-500">P</span>
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-serif font-black text-white tracking-wider">
                  HOTEL DJ PALACE
                </h3>
                <p className="text-[11px] text-red-400 font-bold tracking-widest uppercase">
                  Puri • Odisha 752001
                </p>
              </div>
            </div>

            <p className="text-sm text-zinc-400 leading-relaxed">
              Experience ultra-premium hospitality at {BRAND.name}, located at {BRAND.address}. Offering Suite Rooms, Deluxe Rooms &amp; Super Deluxe Rooms with 24x7 Free WiFi.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-red-800/40">
                <div className="flex text-red-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-white">4.9 / 5.0</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/50 border border-red-700/40 text-xs font-semibold text-red-200">
                <Wifi className="w-3.5 h-3.5 text-red-400" />
                <span>24x7 Free WiFi</span>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="hidden md:block">
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest font-serif border-b border-red-900/40 pb-2">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-red-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-red-400 transition-colors">
                  Suite, Deluxe &amp; Super Deluxe
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-red-400 transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-red-400 transition-colors">
                  About Hotel DJ Palace
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-red-400 transition-colors">
                  Contact &amp; Directions
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-red-400 transition-colors text-red-400 font-semibold">
                  My Bookings &amp; Invoices
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Policies & Trust */}
          <div className="hidden md:block">
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest font-serif border-b border-red-900/40 pb-2">
              Guest Policies
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/terms" className="hover:text-red-400 transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-red-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-red-400 transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/house-rules" className="hover:text-red-400 transition-colors">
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
                  className="flex-1 py-1.5 text-center rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-zinc-300 hover:text-white hover:border-red-600 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Col 4: All Visiting Card Contact Details */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-widest font-serif border-b border-red-900/40 pb-2">
              Reach Us
            </h4>
            <div className="space-y-2.5 text-sm text-zinc-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-1" />
                <span className="text-xs sm:text-sm leading-relaxed">
                  {BRAND.name}, {BRAND.address}
                </span>
              </p>

              <div className="space-y-1.5 pt-1">
                {BRAND.phones.map((p) => (
                  <p key={p.display} className="flex items-center gap-2.5">
                    <Phone className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <a href={p.href} className="hover:text-red-400 font-semibold text-xs sm:text-sm transition-colors">
                      {p.display}
                    </a>
                  </p>
                ))}
              </div>

              <p className="flex items-center gap-2.5 pt-1">
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-red-400 text-xs sm:text-sm transition-colors">
                  {BRAND.email}
                </a>
              </p>
            </div>

            <div className="pt-1">
              <a
                href={BRAND.mapQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs transition-all shadow-lg shadow-red-950/60"
              >
                <span>Open Location on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-800/80 text-center text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {BRAND.name}, Puri. All Rights Reserved.</p>
          <div className="flex items-center gap-2 text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-red-500" />
            <span>100% Verified Direct Reservations &amp; Official Invoices</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
