import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Wifi, MapPin } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const metadata = {
  title: 'About Us | Hotel DJ Palace Puri',
  description:
    'Learn about Hotel DJ Palace on Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Suite Rooms, Deluxe Rooms, Super Deluxe Rooms & 24x7 Free WiFi.',
};

export default function AboutPage() {
  return (
    <div className="bg-[#070709] text-zinc-100 min-h-screen py-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold text-red-400 uppercase tracking-widest bg-red-950/60 border border-red-700/50 px-3.5 py-1 rounded-full">
            Our Hospitality Story
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white mt-4 mb-4">
            Welcome to <span className="red-gradient-text">Hotel DJ Palace</span>
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Ultra-premium comfort, spotless hygiene, and warm coastal hospitality in Puri, Odisha.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative h-96 sm:h-[480px] rounded-3xl overflow-hidden shadow-obsidian border border-red-800/40 bg-zinc-900 group">
            <Image
              src="/rooms/room-1.jpg"
              alt="Hotel DJ Palace Puri Luxury Suite"
              fill
              className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#070709]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-xs uppercase tracking-widest text-red-400 font-bold block mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Light House Baliapanda Road, Puri
              </span>
              <p className="text-base sm:text-lg font-serif font-bold leading-tight">
                Near Kriyayogo Asram • Puri - 752001
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm text-zinc-300 leading-relaxed">
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-white">
              Luxury Rooms Designed For Memorable Stays in Puri
            </h2>
            <p>
              <strong>{BRAND.name}</strong> is crafted for guests who value comfort, cleanliness, and prime location. Whether you are visiting Puri for a family vacation, beach getaway, or pilgrimage, we deliver a refined hotel experience.
            </p>
            <p>
              Situated at <strong>{BRAND.address}</strong>, we offer thoughtfully designed{' '}
              <strong>Suite Rooms</strong>, <strong>Super Deluxe Rooms</strong>, and{' '}
              <strong>Deluxe Rooms</strong> with <strong>24x7 Free WiFi</strong>, attached modern washrooms, 24/7 hot water, and attentive round-the-clock room service.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="p-4 rounded-2xl obsidian-card">
                <span className="text-2xl font-black text-red-500 block">4.9★</span>
                <span className="text-xs font-semibold text-zinc-300">Guest Satisfaction</span>
              </div>
              <div className="p-4 rounded-2xl obsidian-card">
                <span className="text-2xl font-black text-red-500 flex items-center gap-1.5">
                  <Wifi className="w-5 h-5" /> 24x7
                </span>
                <span className="text-xs font-semibold text-zinc-300">Free High-Speed WiFi</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg shadow-red-950/60 transition-all"
              >
                <span>Explore Rooms &amp; Book</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
