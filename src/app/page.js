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
    <div className="bg-[#070709] text-zinc-100">
      {/* 1. ULTRA-PREMIUM RED & BLACK HERO SECTION */}
      <section className="relative min-h-[78vh] sm:min-h-[72vh] lg:min-h-[78vh] flex flex-col justify-end overflow-hidden bg-[#050507] text-white border-b border-red-900/40">
        {/* Background Room Visual + Deep Obsidian & Crimson Vignette */}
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
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/45 via-45% to-black/20" />
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pb-8 sm:pb-14 pt-20 text-center w-full">
          {/* Location Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/75 border border-red-500/50 backdrop-blur-md text-red-300 text-[11px] sm:text-xs font-bold mb-4 shadow-[0_0_25px_rgba(220,38,38,0.25)]">
            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span>{BRAND.address}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] mb-4 leading-tight">
            HOTEL <span className="red-gradient-text">DJ PALACE</span>
          </h1>

          <p className="text-sm sm:text-lg text-zinc-300 max-w-2xl mx-auto mb-6 font-medium">
            Ultra-Premium Stay in Puri featuring{' '}
            <span className="text-white font-bold">Suite Rooms</span>,{' '}
            <span className="text-white font-bold">Super Deluxe Rooms</span> &amp;{' '}
            <span className="text-white font-bold">Deluxe Rooms</span> with{' '}
            <span className="text-red-400 font-bold">24x7 Free WiFi</span>.
          </p>

          {/* Highlight Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
            {BRAND.highlights.map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-zinc-900/90 border border-red-800/40 text-zinc-200 text-[11px] font-semibold backdrop-blur-sm"
              >
                {item}
              </span>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/rooms"
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 via-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-[0_10px_30px_rgba(220,38,38,0.45)] hover:scale-105 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Explore Rooms &amp; Book</span>
            </Link>

            <a
              href={BRAND.primaryPhoneHref}
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-black/70 hover:bg-zinc-900 border border-red-500/40 backdrop-blur-md transition-all shadow-lg"
            >
              <Phone className="w-4 h-4 text-red-400" />
              <span>Call {BRAND.primaryPhone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. BESPOKE RED & BLACK LUXURY BENTO EXPERIENCE */}
      <section className="py-20 sm:py-24 bg-[#070709] relative overflow-hidden">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -right-48 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/60 border border-red-700/50 text-red-300 text-xs font-black uppercase tracking-widest shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                <span>The DJ Palace Signature</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-serif font-black text-white mt-4 tracking-tight leading-tight">
                Crafted For Luxury, Comfort &amp; Coastal Serenity
              </h2>
            </div>
            <p className="text-zinc-400 text-sm sm:text-base max-w-md leading-relaxed border-l-2 border-red-600 pl-4 py-1">
              Located on Light House Baliapanda Road near Kriyayogo Asram, Puri — offering refined rooms, 24x7 Free WiFi, and seamless direct reservations.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Card 01: Prime Address */}
            <div className="lg:col-span-7 bg-gradient-to-br from-[#121218] via-[#0c0c10] to-red-950/50 text-white rounded-[2rem] p-8 sm:p-10 border border-red-800/40 shadow-obsidian relative overflow-hidden flex flex-col justify-between group">
              <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-600/15 rounded-full blur-3xl group-hover:bg-red-600/25 transition-all duration-700" />
              <span className="absolute top-6 right-8 text-7xl sm:text-8xl font-serif font-black text-white/[0.04] select-none pointer-events-none">
                01
              </span>

              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-bold">
                  <MapPin className="w-3.5 h-3.5 text-red-400" />
                  <span>Prime Puri Location</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold leading-snug">
                  Light House Baliapanda Road, Near Kriyayogo Asram
                </h3>
                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Stay at the heart of Puri&apos;s peaceful coastal belt (PIN: 752001) with quick access to Puri Beach, Light House, and major city attractions.
                </p>
              </div>

              <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-4 sm:gap-8 text-xs font-bold text-red-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500" /> Puri - 752001
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500" /> Near Kriyayogo Asram
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-red-500" /> 24/7 Front Desk
                </span>
              </div>
            </div>

            {/* Card 02: Room Categories */}
            <div className="lg:col-span-5 obsidian-card rounded-[2rem] p-8 sm:p-10 shadow-obsidian flex flex-col justify-between relative overflow-hidden group hover:border-red-600/60 transition-all">
              <span className="absolute top-6 right-8 text-7xl font-serif font-black text-white/[0.04] select-none pointer-events-none">
                02
              </span>
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-rose-800 flex items-center justify-center shadow-lg shadow-red-900/50">
                  <BedDouble className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-serif font-black text-white">
                  Suite, Deluxe &amp; Super Deluxe
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Choose from elegantly furnished Suite Rooms, Super Deluxe Rooms, and Deluxe Rooms designed for solo travelers, couples, and families.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between text-xs font-bold text-zinc-300">
                <span className="flex items-center gap-1.5 text-red-400">
                  <Sparkles className="w-4 h-4" /> AC &amp; Attached Bath
                </span>
                <Link href="/rooms" className="text-white hover:text-red-400 transition-colors">
                  Explore Rooms →
                </Link>
              </div>
            </div>

            {/* Card 03: 24x7 Free WiFi & Amenities */}
            <div className="lg:col-span-5 obsidian-card rounded-[2rem] p-8 sm:p-10 shadow-obsidian flex flex-col justify-between relative overflow-hidden group hover:border-red-600/60 transition-all">
              <span className="absolute top-6 right-8 text-7xl font-serif font-black text-white/[0.04] select-none pointer-events-none">
                03
              </span>
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-red-600/50 flex items-center justify-center shadow-lg">
                  <Wifi className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-2xl font-serif font-black text-white">
                  24x7 Free High-Speed WiFi
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Stay connected around the clock with complimentary 24x7 Free WiFi, uninterrupted power backup, 24/7 hot water geyser, and Smart LED TVs.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {['24x7 Free WiFi', '24/7 Hot Water', 'Power Backup', 'Room Service'].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full bg-red-950/50 border border-red-800/40 text-red-200 text-xs font-bold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Card 04: Direct Reservation & Support */}
            <div className="lg:col-span-7 bg-gradient-to-r from-[#14141b] via-[#190c0f] to-[#121218] rounded-[2rem] p-8 sm:p-10 border border-red-800/40 shadow-obsidian flex flex-col justify-between relative overflow-hidden group">
              <span className="absolute top-6 right-8 text-7xl sm:text-8xl font-serif font-black text-white/[0.04] select-none pointer-events-none">
                04
              </span>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Direct Hotel Reservation Desk</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif font-black text-white leading-snug">
                  Instant Online Booking &amp; 24/7 Phone Support
                </h3>
                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Reserve your room online with instant invoice generation, or call any of our 4 dedicated reception numbers anytime for immediate assistance.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {BRAND.phones.map((p) => (
                  <a
                    key={p.display}
                    href={p.href}
                    className="px-3 py-2.5 rounded-xl bg-black/60 hover:bg-red-950/60 border border-red-800/40 text-center transition-colors"
                  >
                    <span className="block text-[10px] text-zinc-400">{p.label}</span>
                    <span className="block text-xs font-bold text-white mt-0.5">{p.display}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED ROOMS SHOWCASE */}
      <section className="py-20 bg-[#0b0b0f] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-bold text-red-400 uppercase tracking-widest block mb-2">
                Curated Accommodations
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-white">
                Suite, Deluxe &amp; Super Deluxe Rooms
              </h2>
            </div>

            <Link
              href="/rooms"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-red-400 hover:text-red-300 transition-colors"
            >
              <span>View All Rooms</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <div
                key={room._id}
                className="group bg-[#121218] rounded-3xl overflow-hidden border border-white/10 hover:border-red-600/60 shadow-obsidian hover:shadow-luxury transition-all duration-300 flex flex-col"
              >
                <div className="relative h-64 overflow-hidden bg-zinc-900">
                  <Image
                    src={room.images?.[0] || '/rooms/room-1.jpg'}
                    alt={`${room.name} - Hotel DJ Palace Puri`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-md border border-red-500/40 px-3 py-1 rounded-full text-xs font-bold text-red-300 shadow-sm">
                    {room.roomType || 'Deluxe Room'}
                  </div>
                  {room.isFeatured && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-red-600 to-rose-700 text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-md flex items-center gap-1">
                      <Award className="w-3 h-3" /> Popular
                    </div>
                  )}
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-xl font-serif font-bold text-white group-hover:text-red-400 transition-colors">
                        {room.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs font-semibold text-zinc-400">
                        <Users className="w-3.5 h-3.5 text-red-500" />
                        <span>Max {room.maxGuests || room.baseGuests || 2}</span>
                      </div>
                    </div>
                    <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                      {room.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(room.amenities || []).slice(0, 3).map((am, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 text-[11px] font-medium border border-white/10"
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
      <section className="py-20 bg-[#070709] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold text-red-400 uppercase tracking-widest">
                Transparent Direct Booking
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-black leading-tight">
                Book Directly With <span className="red-gradient-text">Hotel DJ Palace</span>
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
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
                      <div className="w-8 h-8 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-red-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">{item.title}</h4>
                        <p className="text-xs text-zinc-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#14141b] to-[#0b0b0f] border border-red-800/40 rounded-3xl p-8 space-y-6 shadow-obsidian">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs text-red-400 font-bold uppercase tracking-wider block">
                    Official Contact Card
                  </span>
                  <h4 className="text-xl font-serif font-black text-white">{BRAND.name}</h4>
                </div>
                <span className="px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-bold">
                  Puri - 752001
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3 text-zinc-300">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-1" />
                  <span>{BRAND.address}</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-300">
                  <Mail className="w-4 h-4 text-red-500 shrink-0" />
                  <a href={`mailto:${BRAND.email}`} className="hover:text-red-400 transition-colors">
                    {BRAND.email}
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {BRAND.phones.map((p) => (
                    <a
                      key={p.display}
                      href={p.href}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/50 border border-white/10 hover:border-red-500/50 text-xs font-bold text-white transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span>{p.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <Link
                href="/rooms"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Check Room Availability</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. GUEST REVIEWS */}
      <section className="py-20 bg-[#0b0b0f] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-red-400 uppercase tracking-widest block mb-2">
              Guest Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-white">
              Loved by Guests Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="obsidian-card p-6 rounded-3xl shadow-obsidian flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex text-red-500 mb-3">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-red-500 text-red-500" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed italic">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm">{rev.name}</h4>
                    <span className="text-[11px] text-zinc-500">{rev.date}</span>
                  </div>
                  <span className="text-[11px] font-bold text-red-400 bg-red-950/60 border border-red-800/40 px-2.5 py-0.5 rounded-full">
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
