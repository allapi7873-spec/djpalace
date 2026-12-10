'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import InvoiceModal from '@/components/InvoiceModal';
import { formatISTDate } from '@/lib/istDate';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  LogOut,
  BedDouble,
  ShieldCheck,
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  Copy,
  Sparkles,
  ExternalLink,
  RefreshCw,
  Check,
  ChevronRight,
  Hotel,
  Compass,
} from 'lucide-react';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBookingForInvoice, setSelectedBookingForInvoice] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'confirmed' | 'pending'
  const [copiedId, setCopiedId] = useState(null);
  const [copiedUtr, setCopiedUtr] = useState(null);

  const fetchDashboardData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      // 1. Fetch user session
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meData.user) {
        router.push('/login');
        return;
      }
      setUser(meData.user);

      // 2. Fetch customer bookings
      const bRes = await fetch('/api/bookings');
      const bData = await bRes.json();
      if (bData && bData.bookings) {
        setBookings(bData.bookings);
      }
    } catch (err) {
      console.warn('Dashboard fetch notice:', err);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Bandwidth-safe live background sync (every 20s ONLY while tab is visible + instant on focus)
    const syncBookings = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      fetch('/api/bookings')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.bookings) {
            setBookings(data.bookings);
          }
        })
        .catch(() => {});
    };

    const interval = setInterval(syncBookings, 20000);
    window.addEventListener('focus', syncBookings);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncBookings);
    };
  }, [router]);

  const handleLogout = async () => {
    const ok = window.confirm('Are you sure you want to sign out from Hotel DJ Palace?');
    if (!ok) return;
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleCopy = (text, type, id) => {
    navigator.clipboard.writeText(text);
    if (type === 'bookingId') {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } else if (type === 'utr') {
      setCopiedUtr(id);
      setTimeout(() => setCopiedUtr(null), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="w-10 h-10 border-3 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading RS Guest Portal...</p>
      </div>
    );
  }

  // Derived counts
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const totalPaid = bookings.reduce((sum, b) => sum + (Number(b.amountPaid) || 0), 0);

  // Filtered list
  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'confirmed') return b.status === 'confirmed';
    if (filterStatus === 'pending') return b.status === 'pending';
    return true;
  });

  return (
    <div className="bg-slate-50 min-h-screen py-4 sm:py-8 pb-24 sm:pb-28">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">

        {/* ============================================================ */}
        {/* 1. TOP HEADER / APP HERO BAR */}
        {/* ============================================================ */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-amber-500/30 shadow-xl relative overflow-hidden">
          {/* Subtle Golden Glow Accents */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-600/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            {/* User Profile Info */}
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="relative">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-slate-950 flex items-center justify-center text-xl sm:text-2xl font-black shadow-lg shadow-amber-500/30 ring-2 ring-amber-300/60">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full ring-2 ring-slate-950 shadow-xs" title="Verified Account">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-400/30 px-2 py-0.5 rounded-md">
                    Verified Guest
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Live Sync Active
                  </span>
                </div>
                <h1 className="text-lg sm:text-2xl font-serif font-black text-white truncate mt-0.5">
                  Welcome, {user?.name}
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-400 truncate mt-0.5">
                  {user?.phone} {user?.email ? `• ${user.email}` : ''}
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              <button
                type="button"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-white/10 active:scale-95 transition-all cursor-pointer"
                title="Refresh Bookings"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-400' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <Link
                href="/rooms"
                className="px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-500/30 active:scale-95 transition-all cursor-pointer"
              >
                <BedDouble className="w-3.5 h-3.5" />
                <span>Book Room</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-bold flex items-center gap-1.5 border border-red-500/30 active:scale-95 transition-all cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Glance Bar */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 sm:mt-6 pt-4 border-t border-white/10">
            <div className="bg-white/5 rounded-xl p-2.5 sm:p-3 border border-white/5">
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Bookings
              </span>
              <span className="text-base sm:text-2xl font-black text-white mt-0.5 block">
                {bookings.length}
              </span>
            </div>

            <div className="bg-white/5 rounded-xl p-2.5 sm:p-3 border border-white/5">
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                Confirmed Stays
              </span>
              <span className="text-base sm:text-2xl font-black text-emerald-400 mt-0.5 block">
                {confirmedCount}
              </span>
            </div>

            <div className="bg-white/5 rounded-xl p-2.5 sm:p-3 border border-white/5">
              <span className="text-[9px] sm:text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                Total UPI Paid
              </span>
              <span className="text-base sm:text-2xl font-black text-amber-400 mt-0.5 block truncate">
                ₹{totalPaid}
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. TWO-COLUMN LAYOUT (DESKTOP) / STACKED (MOBILE) */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">

          {/* ---------------------------------------------------------- */}
          {/* LEFT COLUMN: CONCIERGE & TEMPLE GUIDE (COL 1-4) */}
          {/* ---------------------------------------------------------- */}
          <div className="lg:col-span-4 space-y-4">

            {/* Quick 1-Tap Front Desk & WhatsApp Hotline */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                  Guest Concierge 24/7
                </span>
                <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Manager Online
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-serif font-black text-slate-900 leading-snug">
                Need Help with Check-in or UTR Verification?
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Our hotel reception is located just 100 meters from Shree Jagannath Temple. Reach out directly for priority service.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={`https://wa.me/917008048190?text=${encodeURIComponent(
                    `Namaste Hotel DJ Palace! I am ${user?.name || 'Guest'} (${user?.phone || ''}). I need assistance with my room reservation.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href="tel:+917008048190"
                  className="px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Call Desk</span>
                </a>
              </div>
            </div>

            {/* Homestay Highlights & Timings Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-2xs space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-600" />
                <span>Puri Homestay Guide</span>
              </h4>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
                  <span className="text-base shrink-0">🛕</span>
                  <div>
                    <strong className="block text-[11px] text-amber-950 font-bold">100m to Shree Jagannath Temple</strong>
                    <span className="text-[10px] text-amber-800 leading-tight block">
                      Light House Baliapanda Road, Near Kriyayogo Asram. Walk to temple in 2 minutes.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
                  <span className="text-base shrink-0">🚩</span>
                  <div>
                    <strong className="block text-[11px] text-slate-900 font-bold">Rooftop Patitapabana Flag Darshan</strong>
                    <span className="text-[10px] text-slate-500 leading-tight block">
                      Enjoy magnificent live temple view and evening Aarti from our rooftop.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
                  <span className="text-base shrink-0">⏰</span>
                  <div>
                    <strong className="block text-[11px] text-slate-900 font-bold">Official Standard Timings</strong>
                    <span className="text-[10px] text-slate-500 leading-tight block">
                      Check-in: <strong>9:00 AM</strong> • Check-out: <strong>8:00 AM</strong>
                    </span>
                  </div>
                </div>
              </div>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Hotel+DJ+Palace+Light+House+Baliapanda+Road+Near+Kriyayogo+Asram+Puri+752001"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-700" />
                <span>Open Google Maps Navigation</span>
                <ExternalLink className="w-3 h-3 text-amber-600" />
              </a>
            </div>
          </div>

          {/* ---------------------------------------------------------- */}
          {/* RIGHT COLUMN: BOOKINGS & OFFICIAL INVOICES (COL 5-12) */}
          {/* ---------------------------------------------------------- */}
          <div className="lg:col-span-8 space-y-3 sm:space-y-4">

            {/* Segmented Filter Control */}
            <div className="bg-white p-1.5 rounded-2xl border border-amber-200/80 shadow-2xs flex items-center justify-between gap-1 text-xs">
              <div className="flex items-center gap-1 flex-1">
                <button
                  type="button"
                  onClick={() => setFilterStatus('all')}
                  className={`flex-1 py-1.5 sm:py-2 rounded-xl text-center font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                    filterStatus === 'all'
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  All ({bookings.length})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterStatus('confirmed')}
                  className={`flex-1 py-1.5 sm:py-2 rounded-xl text-center font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                    filterStatus === 'confirmed'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Confirmed ({confirmedCount})
                </button>

                <button
                  type="button"
                  onClick={() => setFilterStatus('pending')}
                  className={`flex-1 py-1.5 sm:py-2 rounded-xl text-center font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                    filterStatus === 'pending'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Pending ({pendingCount})
                </button>
              </div>
            </div>

            {/* Bookings List Container */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center border border-dashed border-slate-300 space-y-3.5 shadow-2xs">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-serif font-black text-slate-900">
                  {filterStatus === 'all'
                    ? 'No Reservations Found'
                    : filterStatus === 'confirmed'
                    ? 'No Confirmed Bookings'
                    : 'No Pending Bookings'}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  {filterStatus === 'all'
                    ? 'You have not booked any rooms yet. Explore our luxury suites just 100 meters from Shree Jagannath Temple.'
                    : `No bookings match the "${filterStatus}" filter.`}
                </p>
                <Link
                  href="/rooms"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-600 to-yellow-600 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <BedDouble className="w-4 h-4" />
                  <span>Browse Available Rooms</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {filteredBookings.map((b) => {
                  const isConfirmed = b.status === 'confirmed';
                  const isPending = b.status === 'pending';
                  const isCancelled = b.status === 'cancelled';

                  const checkIn = new Date(b.checkInDate);
                  const checkOut = new Date(b.checkOutDate);

                  return (
                    <div
                      key={b._id}
                      className="bg-white rounded-2xl sm:rounded-3xl border border-amber-200/90 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col"
                    >
                      {/* Top Bar: Booking ID & Status Pill */}
                      <div className="bg-slate-900 text-white px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-black text-amber-400 text-xs sm:text-sm tracking-wide truncate">
                            #{b.bookingId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(b.bookingId, 'bookingId', b._id)}
                            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title="Copy Booking ID"
                          >
                            {copiedId === b._id ? (
                              <span className="text-[10px] text-emerald-400 font-bold">✓ Copied</span>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {isConfirmed && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              VERIFIED
                            </span>
                          )}
                          {isPending && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                              VERIFYING
                            </span>
                          )}
                          {isCancelled && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-red-500/20 text-red-400 border border-red-500/30">
                              <XCircle className="w-3 h-3 text-red-400" />
                              CANCELLED
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Main Card Content */}
                      <div className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
                        {/* Room Title & Location Chip */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                          <div>
                            <h3 className="text-base sm:text-lg font-serif font-black text-slate-900">
                              {b.roomName}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[10px] text-amber-900 font-semibold mt-0.5">
                              <span>🛕 100m to Shree Jagannath Temple</span>
                              <span>•</span>
                              <span>🚩 Rooftop View</span>
                            </div>
                          </div>

                          <div className="text-[11px] text-slate-500">
                            Booked for: <strong className="text-slate-900 font-bold">{b.customerName}</strong>
                          </div>
                        </div>

                        {/* Stay Dates Boarding Pass Strip */}
                        <div className="bg-slate-50/80 rounded-xl p-2.5 sm:p-3 border border-slate-200/80 flex items-center justify-between gap-2">
                          {/* Check-In */}
                          <div className="min-w-0">
                            <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Check-In (9 AM)
                            </span>
                            <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                              {formatISTDate(b.checkInDate, { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className="text-[9px] text-slate-500 hidden sm:block">
                              {formatISTDate(b.checkInDate, { weekday: 'short' })}
                            </span>
                          </div>

                          {/* Center Duration Divider */}
                          <div className="flex flex-col items-center justify-center shrink-0 px-2 text-center">
                            <span className="text-[10px] sm:text-xs font-black text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-full border border-amber-200/60">
                              {b.nights} Night{b.nights > 1 ? 's' : ''}
                            </span>
                            <span className="text-[9px] text-slate-400 mt-0.5">
                              {b.adults ? `${b.adults} Adults${b.children ? ` + ${b.children} Child` : ''}` : `${b.guests} Guests`}
                            </span>
                          </div>

                          {/* Check-Out */}
                          <div className="text-right min-w-0">
                            <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Check-Out (8 AM)
                            </span>
                            <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                              {formatISTDate(b.checkOutDate, { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className="text-[9px] text-slate-500 hidden sm:block">
                              {formatISTDate(b.checkOutDate, { weekday: 'short' })}
                            </span>
                          </div>
                        </div>

                        {/* Payment Breakdown Cards */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="bg-amber-50/60 p-2 sm:p-2.5 rounded-xl border border-amber-200/60">
                            <span className="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold block">
                              Total Fare
                            </span>
                            <span className="text-xs sm:text-sm font-black text-slate-900 block mt-0.5">
                              ₹{b.totalAmount}
                            </span>
                          </div>

                          <div className="bg-emerald-50/60 p-2 sm:p-2.5 rounded-xl border border-emerald-200/60">
                            <span className="text-[9px] sm:text-[10px] text-emerald-800 uppercase font-bold block">
                              UPI Token Paid
                            </span>
                            <span className="text-xs sm:text-sm font-black text-emerald-700 block mt-0.5">
                              ₹{b.amountPaid}
                            </span>
                          </div>

                          <div className="bg-slate-100/80 p-2 sm:p-2.5 rounded-xl border border-slate-200">
                            <span className="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold block">
                              Due at Hotel
                            </span>
                            <span className="text-xs sm:text-sm font-black text-slate-900 block mt-0.5">
                              ₹{b.balanceDue}
                            </span>
                          </div>
                        </div>

                        {/* UPI Transaction ID / UTR Card */}
                        <div className="bg-slate-950 text-white rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider block">
                              Your UPI Transaction ID / UTR
                            </span>
                            <span className="font-mono text-xs sm:text-sm font-black text-white tracking-wider truncate block mt-0.5">
                              {b.upiTransactionId}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopy(b.upiTransactionId, 'utr', b._id)}
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-transform"
                          >
                            {copiedUtr === b._id ? (
                              <span className="text-emerald-400">✓ Copied</span>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-amber-400" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Action / Invoice Area */}
                        <div className="pt-1">
                          {isConfirmed ? (
                            <div className="space-y-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedBookingForInvoice(b)}
                                className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 via-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white font-black text-xs sm:text-sm shadow-md shadow-amber-600/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                              >
                                <FileText className="w-4 h-4" />
                                <span>View & Download Official Invoice (PDF)</span>
                              </button>
                              <span className="text-[10px] text-emerald-700 font-bold text-center block">
                                ✓ Verified by Hotel Admin • Official Invoice Active for GST & Check-in
                              </span>
                            </div>
                          ) : (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/90 space-y-2">
                              <div className="flex items-start gap-2 text-amber-900">
                                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <div className="text-xs">
                                  <strong className="block font-bold">UPI Verification in Progress</strong>
                                  <p className="text-[11px] text-amber-800 leading-tight mt-0.5">
                                    Our manager verifies UTR against bank statement (usually 2-5 minutes). Once confirmed, your official printable invoice unlocks here instantly.
                                  </p>
                                </div>
                              </div>

                              <a
                                href={`https://wa.me/917008048190?text=${encodeURIComponent(
                                  `Namaste Hotel DJ Palace! Please verify my reservation #${b.bookingId} for ${b.roomName}. My UPI UTR is ${b.upiTransactionId} (Advance Paid: ₹${b.amountPaid}).`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-transform"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Verify Instantly on WhatsApp</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Official Tax Invoice Modal Preview */}
      {selectedBookingForInvoice && (
        <InvoiceModal
          booking={selectedBookingForInvoice}
          onClose={() => setSelectedBookingForInvoice(null)}
        />
      )}
    </div>
  );
}
