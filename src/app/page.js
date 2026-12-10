import Link from 'next/link';
import Image from 'next/image';
import { getRooms } from '@/lib/dataStore';
import { getISTDateStr } from '@/lib/istDate';
import { LiveRoomCardPricing } from '@/components/LiveRoomPricing';
import { BRAND } from '@/lib/brand';
import {
  Wifi,
  Shield,
  Star,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  ArrowRight,
  Phone,
  Sparkles,
  Award,
  Zap,
  ShieldCheck,
  Check,
  Mail,
  BedDouble,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const rooms = await getRooms();
  const featuredRooms = rooms.slice(0, 3);
  const istToday = getISTDateStr();

  const reviews = [
    {
      name: 'Subhashree Mohanty',
      rating: 5,
      date: 'Verified Guest',
      text: 'Superb stay at Hotel DJ Palace! The Suite Room was spotless, 24x7 Free WiFi worked seamlessly, and the location on Light House Baliapanda Road is super convenient.',
    },
    {
      name: 'Amitabh Sen',
      rating: 5,
      date: 'Verified Guest',
      text: 'Booked a Super Deluxe Room for our family trip to Puri. Spacious beds, 24/7 hot water, and very helpful front desk staff. Great value and luxury feel!',
    },
    {
      name: 'Priyanka Das',
      rating: 5,
      date: 'Verified Guest',
      text: 'Quick online booking and instant confirmation. Very clean Deluxe Rooms near Kriyayogo Asram with peaceful ambiance and fast check-in.',
    },
  ];

  return (
    <div className="bg-white text-gray-950">
      {/* 1. HERO SECTION (Crystal Clear PC & Mobile Hero Backgrounds) */}
      <section className="relative min-h-[75vh] sm:min-h-[68vh] lg:min-h-[74vh] flex flex-col justify-end overflow-hidden bg-black text-white">
        <div className="absolute inset-0 z-0">
          <div className="block sm:hidden relative w-full h-full">
            <Image
              src="/hero-mobile.png"
              alt="Hotel DJ Palace Puri - Mobile View"
              fill
              className="object-cover object-center opacity-100"
              priority
              sizes="100vw"
            />
          </div>
          <div className="hidden sm:block relative w-full h-full">
            <Image
              src="/hero-pc.png"
              alt="Hotel DJ Palace Puri - Desktop & Tablet View"
              fill
              className="object-cover object-center opacity-100"
              priority
              sizes="100vw"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 via-40% to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pb-7 sm:pb-12 text-center w-full">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 border border-red-500 text-black text-[11px] sm:text-xs font-bold mb-3 shadow-lg">
            <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{BRAND.address}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] mb-3">
            HOTEL <span className="text-red-500">DJ PALACE</span>
          </h1>

          <p className="text-xs sm:text-base text-gray-100 max-w-2xl mx-auto mb-5 font-medium drop-shadow">
            Suite Rooms • Deluxe Rooms • Super Deluxe Rooms • 24x7 Free WiFi
          </p>

          <div className="flex flex-row items-center justify-center gap-2.5 sm:gap-4">
            <Link
              href="/rooms"
              className="inline-flex items-center justify-center gap-1.5 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 shadow-xl border border-red-400/40 hover:scale-105 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Explore Rooms &amp; Book</span>
            </Link>

            <a
              href={BRAND.primaryPhoneHref}
              className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold text-black bg-white hover:bg-red-50 border border-red-200 transition-all shadow-lg"
            >
              <Phone className="w-4 h-4 text-red-600" />
              <span>{BRAND.primaryPhone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. LIGHT WHITE LUXURY BENTO EXPERIENCE (RED & BLACK ACCENTS) */}
      <section className="py-20 sm:py-24 bg-gradient-to-b from-white via-red-50/30 to-white relative overflow-hidden">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -right-48 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-black uppercase tracking-widest shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-red-600" />
                <span>The DJ Palace Signature</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-serif font-black text-black mt-4 tracking-tight leading-tight">
                Crafted For <span className="text-red-600">Luxury</span>, Comfort &amp; Coastal Serenity
              </h2>
            </div>
            <p className="text-gray-700 text-sm sm:text-base max-w-md leading-relaxed border-l-2 border-red-600 pl-4 py-1">
              Located on Light House Baliapanda Road near Kriyayogo Asram, Puri — offering refined rooms, 24x7 Free WiFi, and seamless direct reservations.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Card 01: Prime Address */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] p-8 sm:p-10 border-2 border-red-100 shadow-lg relative overflow-hidden flex flex-col justify-between group hover:border-red-500 transition-all">
              <span className="absolute top-6 right-8 text-7xl sm:text-8xl font-serif font-black text-red-600/[0.06] select-none pointer-events-none">
                01
              </span>

              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  <span>Prime Puri Location</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-black text-black leading-snug">
                  Light House Baliapanda Road, <span className="text-red-600">Near Kriyayogo Asram</span>
                </h3>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-xl">
                  Stay at the heart of Puri&apos;s peaceful coastal belt (PIN: 752001) with quick access to Puri Beach, Light House, and major city attractions.
                </p>
              </div>

              <div className="relative z-10 mt-8 pt-6 border-t border-red-100 flex flex-wrap items-center gap-4 sm:gap-8 text-xs font-bold text-black">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-600" /> Puri - 752001
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-600" /> Near Kriyayogo Asram
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-600" /> 24/7 Front Desk
                </span>
              </div>
            </div>

            {/* Card 02: Room Categories */}
            <div className="lg:col-span-5 bg-white rounded-[2rem] p-8 sm:p-10 border border-gray-200 shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-red-500 transition-all">
              <span className="absolute top-6 right-8 text-7xl font-serif font-black text-black/[0.04] select-none pointer-events-none">
                02
              </span>
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-black flex items-center justify-center shadow-md">
                  <BedDouble className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-serif font-black text-black">
                  Suite, <span className="text-red-600">Deluxe</span> &amp; Super Deluxe
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Choose from elegantly furnished Suite Rooms, Super Deluxe Rooms, and Deluxe Rooms designed for solo travelers, couples, and families.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-red-600">
                  <Sparkles className="w-4 h-4" /> AC &amp; Attached Bath
                </span>
                <Link href="/rooms" className="text-black hover:text-red-600 transition-colors">
                  Explore Rooms →
                </Link>
              </div>
            </div>

            {/* Card 03: 24x7 Free WiFi */}
            <div className="lg:col-span-5 bg-white rounded-[2rem] p-8 sm:p-10 border border-gray-200 shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-red-500 transition-all">
              <span className="absolute top-6 right-8 text-7xl font-serif font-black text-black/[0.04] select-none pointer-events-none">
                03
              </span>
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shadow-xs">
                  <Wifi className="w-7 h-7 text-red-600" />
                </div>
                <h3 className="text-2xl font-serif font-black text-black">
                  <span className="text-red-600">24x7 Free</span> High-Speed WiFi
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Stay connected around the clock with complimentary 24x7 Free WiFi, uninterrupted power backup, 24/7 hot water geyser, and Smart LED TVs.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {['24x7 Free WiFi', '24/7 Hot Water', 'Power Backup', 'Room Service'].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 04: Direct Reservation & Support */}
            <div className="lg:col-span-7 bg-white rounded-[2rem] p-8 sm:p-10 border-2 border-red-100 shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-red-500 transition-all">
              <span className="absolute top-6 right-8 text-7xl sm:text-8xl font-serif font-black text-red-600/[0.06] select-none pointer-events-none">
                04
              </span>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
                  <span>Direct Hotel Reservation Desk</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-black text-black leading-snug">
                  Instant Online Booking &amp; <span className="text-red-600">24/7 Phone Support</span>
                </h3>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-xl">
                  Reserve your room online with instant invoice generation, or call any of our 4 dedicated reception numbers anytime for immediate assistance.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BRAND.phones.map((p) => (
                  <a
                    key={p.display}
                    href={p.href}
                    className="px-3 py-2.5 rounded-xl bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-400 text-center transition-colors"
                  >
                    <span className="block text-[10px] text-gray-500 font-medium">{p.label}</span>
                    <span className="block text-xs font-black text-black mt-0.5">{p.display}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED ROOMS SHOWCASE */}
      <section className="py-20 bg-gray-50 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-2">
                Curated Accommodations
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-black">
                Suite, <span className="text-red-600">Deluxe</span> &amp; Super Deluxe Rooms
              </h2>
            </div>

            <Link
              href="/rooms"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600 hover:text-black transition-colors"
            >
              <span>View All Rooms</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <div
                key={room._id}
                className="group bg-white rounded-3xl overflow-hidden border border-red-100 hover:border-red-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-64 overflow-hidden bg-gray-100">
                  <Image
                    src={room.images?.[0] || '/rooms/room-1.jpg'}
                    alt={`${room.name} - Hotel DJ Palace Puri`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-red-200 px-3 py-1 rounded-full text-xs font-bold text-red-700 shadow-sm">
                    {room.roomType || 'Deluxe Room'}
                  </div>
                  {room.isFeatured && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-red-600 to-black text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-md flex items-center gap-1">
                      <Award className="w-3 h-3" /> Popular
                    </div>
                  )}
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-xl font-serif font-black text-black group-hover:text-red-600 transition-colors">
                        {room.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs font-bold text-gray-700">
                        <Users className="w-3.5 h-3.5 text-red-600" />
                        <span>Max {room.maxGuests || room.baseGuests || 2}</span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed">
                      {room.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(room.amenities || []).slice(0, 3).map((am, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-red-50 text-red-800 text-[11px] font-semibold border border-red-100"
                      >
                        {am}
                      </span>
                    ))}
                  </div>

                  <LiveRoomCardPricing room={room} initialTodayStr={istToday} variant="home" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE HOTEL DJ PALACE */}
      <section className="py-20 bg-white text-black relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold text-red-600 uppercase tracking-widest">
                Transparent Direct Booking
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-black leading-tight">
                Book Directly With <span className="text-red-600">Hotel DJ Palace</span>
              </h2>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Zero middleman fees. Reserve your Suite, Deluxe, or Super Deluxe room directly on our official portal and receive an instant verified booking invoice.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  { icon: Zap, title: 'Instant Advance Booking', desc: 'Confirm your dates immediately with low advance payment.' },
                  { icon: Wifi, title: '24x7 Free WiFi & Modern Comfort', desc: 'High-speed WiFi, AC rooms, hot water geyser & power backup.' },
                  { icon: Shield, title: 'Official Digital Invoice', desc: 'Download your verified hotel booking receipt right away.' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-black text-sm">{item.title}</h4>
                        <p className="text-xs text-gray-600">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border-2 border-red-200 rounded-3xl p-8 space-y-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-red-100 pb-4">
                <div>
                  <span className="text-xs text-red-600 font-bold uppercase tracking-wider block">
                    Official Contact Card
                  </span>
                  <h4 className="text-xl font-serif font-black text-black">{BRAND.name}</h4>
                </div>
                <span className="px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                  Puri - 752001
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3 text-gray-800 font-medium">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-1" />
                  <span>{BRAND.address}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-800 font-medium">
                  <Mail className="w-4 h-4 text-red-600 shrink-0" />
                  <a href={`mailto:${BRAND.email}`} className="hover:text-red-600 transition-colors">
                    {BRAND.email}
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {BRAND.phones.map((p) => (
                    <a
                      key={p.display}
                      href={p.href}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 hover:border-red-500 hover:bg-red-50 text-xs font-bold text-black transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>{p.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <Link
                href="/rooms"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Check Room Availability</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. GUEST REVIEWS */}
      <section className="py-20 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest block mb-2">
              Guest Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-black">
              Loved by <span className="text-red-600">Guests</span> Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-3xl border border-red-100 shadow-md flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex text-red-600 mb-3">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-red-600 text-red-600" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed italic">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-black text-sm">{rev.name}</h4>
                    <span className="text-[11px] text-gray-500">{rev.date}</span>
                  </div>
                  <span className="text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
