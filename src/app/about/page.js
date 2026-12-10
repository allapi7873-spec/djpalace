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
    <div className="bg-white text-gray-950 min-h-screen py-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold text-red-700 uppercase tracking-widest bg-red-50 border border-red-200 px-3.5 py-1 rounded-full">
            Our Hospitality Story
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-black mt-4 mb-4">
            Welcome to <span className="text-red-600">Hotel DJ Palace</span>
          </h1>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
            Ultra-premium comfort, spotless hygiene, and warm coastal hospitality in Puri, Odisha.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative h-96 sm:h-[480px] rounded-3xl overflow-hidden shadow-2xl border-2 border-red-200 bg-gray-100 group">
            <Image
              src="/rooms/room-1.jpg"
              alt="Hotel DJ Palace Puri Luxury Suite"
              fill
              className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="text-xs uppercase tracking-widest text-red-400 font-bold block mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Light House Baliapanda Road, Puri
              </span>
              <p className="text-base sm:text-lg font-serif font-bold leading-tight">
                Near Kriyayogo Asram • Puri - 752001
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-black">
              Luxury Rooms Designed For <span className="text-red-600">Memorable Stays</span> in Puri
            </h2>
            <p>
              <strong className="text-black">{BRAND.name}</strong> is crafted for guests who value comfort, cleanliness, and prime location. Whether you are visiting Puri for a family vacation, beach getaway, or pilgrimage, we deliver a refined hotel experience.
            </p>
            <p>
              Situated at <strong className="text-black">{BRAND.address}</strong>, we offer thoughtfully designed{' '}
              <strong className="text-red-600">Suite Rooms</strong>, <strong className="text-red-600">Super Deluxe Rooms</strong>, and{' '}
              <strong className="text-red-600">Deluxe Rooms</strong> with <strong className="text-black">24x7 Free WiFi</strong>, attached modern washrooms, 24/7 hot water, and attentive round-the-clock room service.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
                <span className="text-2xl font-black text-red-600 block">4.9★</span>
                <span className="text-xs font-bold text-black">Guest Satisfaction</span>
              </div>
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
                <span className="text-2xl font-black text-red-600 flex items-center gap-1.5">
                  <Wifi className="w-5 h-5" /> 24x7
                </span>
                <span className="text-xs font-bold text-black">Free High-Speed WiFi</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-xs shadow-md transition-all"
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
