import Link from 'next/link';
import Image from 'next/image';
import { getRooms } from '@/lib/dataStore';
import { getISTDateStr } from '@/lib/istDate';
import { LiveRoomStatusBadge, LiveRoomCardPricing } from '@/components/LiveRoomPricing';
import { Users, Bed, Sparkles } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Suite, Deluxe & Super Deluxe Rooms | Hotel DJ Palace Puri',
  description:
    'Explore Suite Rooms, Super Deluxe Rooms, and Deluxe Rooms at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. 24x7 Free WiFi & instant online booking.',
  alternates: {
    canonical: `${BRAND.siteUrl}/rooms`,
  },
  openGraph: {
    title: 'Suite, Deluxe & Super Deluxe Rooms | Hotel DJ Palace Puri',
    description:
      'Book Suite Rooms, Deluxe Rooms & Super Deluxe Rooms at Hotel DJ Palace, Puri with 24x7 Free WiFi.',
    url: `${BRAND.siteUrl}/rooms`,
    siteName: BRAND.name,
    images: [{ url: '/rooms/room-1.jpg', width: 1200, height: 630, alt: 'Hotel DJ Palace Puri Luxury Rooms' }],
  },
};

export default async function RoomsPage() {
  const rooms = await getRooms();
  const istToday = getISTDateStr();

  return (
    <div className="bg-[#070709] text-zinc-100 min-h-screen py-8 sm:py-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center">
        <span className="text-[10px] sm:text-xs font-bold text-red-400 uppercase tracking-widest bg-red-950/60 border border-red-700/50 px-3.5 py-1 rounded-full inline-block">
          Our Accommodations
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-black text-white mt-3 mb-2">
          Rooms &amp; Suites at <span className="red-gradient-text">Hotel DJ Palace</span>
        </h1>
        <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
          {BRAND.address} • Suite Rooms, Deluxe Rooms &amp; Super Deluxe Rooms with 24x7 Free WiFi.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!rooms || rooms.length === 0 ? (
          <div className="obsidian-card rounded-3xl p-8 sm:p-14 text-center space-y-4 max-w-2xl mx-auto shadow-obsidian">
            <div className="w-16 h-16 rounded-full bg-red-950/60 border border-red-700/50 text-red-400 flex items-center justify-center mx-auto text-2xl font-serif font-black">
              DJP
            </div>
            <div className="space-y-2">
              <h2 className="font-serif font-black text-xl text-white">
                Suites &amp; Rooms Catalog Updating
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                We are updating our room inventory. Call {BRAND.name} directly for instant room booking at Light House Baliapanda Road, Puri.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`https://wa.me/${BRAND.whatsappNumber}?text=Hello%20Hotel%20DJ%20Palace,%20I%20would%20like%20to%20inquire%20about%20room%20availability%20in%20Puri.`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95"
              >
                Chat on WhatsApp ({BRAND.primaryPhone})
              </a>
              <a
                href={BRAND.primaryPhoneHref}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
              >
                Call Front Desk
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {rooms.map((room) => {
              const hasExtraGuests = room.maxGuests && room.maxGuests > (room.baseGuests || 2) && room.extraGuestPrice;
              return (
                <div
                  key={room._id}
                  className="bg-[#121218] rounded-2xl border border-white/10 hover:border-red-600/60 overflow-hidden shadow-obsidian hover:shadow-luxury transition-all duration-300 flex flex-col group"
                >
                  <Link
                    href={`/rooms/${room.slug || room._id}`}
                    prefetch={false}
                    className="block relative h-48 sm:h-54 w-full overflow-hidden bg-zinc-900 cursor-pointer"
                  >
                    <Image
                      src={room.images?.[0] || '/rooms/room-1.jpg'}
                      alt={`${room.name} - Hotel DJ Palace Puri`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-transparent to-black/30" />

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 ${
                          room.isAC !== false ? 'bg-zinc-950/90 text-red-300 border border-red-500/40' : 'bg-zinc-800 text-zinc-200'
                        }`}
                      >
                        {room.isAC !== false ? 'AC Room' : 'Non-AC'}
                      </span>
                      <LiveRoomStatusBadge bookedDates={room.bookedDates} initialTodayStr={istToday} />
                    </div>

                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {room.isFeatured ? (
                        <span className="bg-gradient-to-r from-red-600 to-rose-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Popular
                        </span>
                      ) : (
                        <span className="bg-black/80 text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs border border-red-500/30">
                          {room.roomType || 'Deluxe'}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white text-[10px] sm:text-[11px] font-semibold">
                      <span className="bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center gap-1 border border-white/10">
                        <Users className="w-3 h-3 text-red-400" />
                        {hasExtraGuests ? `Up to ${room.maxGuests} Guests` : `${room.baseGuests || 2} Guests`}
                      </span>
                      <span className="bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center gap-1 border border-white/10">
                        <Bed className="w-3 h-3 text-red-400" />
                        {room.bedType || 'King Bed'}
                      </span>
                    </div>
                  </Link>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <Link href={`/rooms/${room.slug || room._id}`} prefetch={false}>
                        <h2 className="text-base sm:text-lg font-serif font-bold text-white group-hover:text-red-400 transition-colors line-clamp-1 cursor-pointer">
                          {room.name}
                        </h2>
                      </Link>

                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-red-300 mt-1.5">
                        <span className="bg-red-950/60 border border-red-800/40 px-2 py-0.5 rounded truncate">
                          Light House Baliapanda Rd
                        </span>
                        <span className="bg-zinc-900 border border-white/10 text-zinc-200 px-1.5 py-0.5 rounded shrink-0">
                          24x7 Free WiFi
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded font-medium border border-white/10">
                          ✓ 24/7 Hot Geyser
                        </span>
                        <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded font-medium border border-white/10">
                          ✓ 24x7 Free WiFi
                        </span>
                        {room.hasTV !== false && (
                          <span className="text-[10px] bg-red-950/40 text-red-300 border border-red-800/40 px-1.5 py-0.5 rounded font-semibold">
                            ✓ Smart TV
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] sm:text-xs text-zinc-400 mt-2.5 line-clamp-2 leading-relaxed">
                        {room.description}
                      </p>
                    </div>

                    <LiveRoomCardPricing room={room} initialTodayStr={istToday} variant="compact" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
