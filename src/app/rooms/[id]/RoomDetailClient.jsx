'use client';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Bed,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  CreditCard,
  QrCode,
  ArrowRight,
  Info,
  Clock,
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  Sparkles,
  MapPin,
  FileText,
  X,
  Lock,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';
import AuthModal from '@/components/AuthModal';
import {
  getISTDateStr,
  getISTNowParts,
  addDaysToDateStr,
  getDatesBetween,
  formatISTDate,
  getRoomPriceForDate,
  calculateStayPricing,
  getMsUntilNextISTMidnight,
} from '@/lib/istDate';

export default function RoomDetailClient({ initialRoom, id }) {
  const router = useRouter();
  const [room, setRoom] = useState(initialRoom);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Handle mobile hardware/gesture back button to close drawer instead of closing PWA app
  useEffect(() => {
    if (!isMobileDrawerOpen) return;

    if (typeof window !== 'undefined') {
      window.history.pushState({ roomDrawerOpen: true }, '');
    }

    const handlePopState = () => {
      setIsMobileDrawerOpen(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isMobileDrawerOpen]);

  const closeMobileDrawer = () => {
    if (typeof window !== 'undefined' && window.history.state?.roomDrawerOpen) {
      window.history.back();
    } else {
      setIsMobileDrawerOpen(false);
    }
  };

  // Lock background scroll when mobile bottom sheet is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen]);

  // Live India/Kolkata IST Today state (auto-updates right at 12:00 AM IST midnight)
  const [istToday, setIstToday] = useState(() => getISTDateStr());

  useEffect(() => {
    setIstToday(getISTDateStr());
    let timerId;
    const scheduleMidnightTick = () => {
      const ms = getMsUntilNextISTMidnight();
      timerId = setTimeout(() => {
        setIstToday(getISTDateStr());
        scheduleMidnightTick();
      }, ms);
    };
    scheduleMidnightTick();
    return () => clearTimeout(timerId);
  }, []);

  // Booking Form State (Initialized strictly in India/Kolkata IST)
  const [checkIn, setCheckIn] = useState(() => addDaysToDateStr(getISTDateStr(), 1));
  const [checkOut, setCheckOut] = useState(() => addDaysToDateStr(getISTDateStr(), 2));
  const [adults, setAdults] = useState(initialRoom?.baseGuests || 2);
  const [children, setChildren] = useState(0);
  const [paymentType, setPaymentType] = useState('advance'); // 'advance' or 'full'
  const [guestCalendarMonth, setGuestCalendarMonth] = useState(() => {
    const now = getISTNowParts();
    return new Date(now.year, now.monthIndex, 1);
  });

  const bookingFormRef = useRef(null);

  // Bandwidth-optimized live sync (uses ?lite=1 without images, pauses when tab hidden, syncs on focus/30s)
  useEffect(() => {
    const fetchRoomLite = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      fetch(`/api/rooms/${id}?lite=1`, { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.room) {
            setRoom((prev) => {
              if (!prev) return data.room;
              const merged = { ...prev, ...data.room, images: prev.images };
              if (JSON.stringify(prev) !== JSON.stringify(merged)) {
                return merged;
              }
              return prev;
            });
          }
        })
        .catch(() => {});
    };

    const interval = setInterval(fetchRoomLite, 30000);
    window.addEventListener('focus', fetchRoomLite);

    // Fetch user details if logged in
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', fetchRoomLite);
    };
  }, [id]);

  if (!room) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-white">
        <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Room Not Found</h2>
        <p className="text-gray-500 mb-6 text-sm">The requested room does not exist or has been updated.</p>
        <Link href="/rooms" className="px-6 py-2.5 rounded-xl bg-amber-600 text-white font-semibold text-sm">
          Browse All Rooms
        </Link>
      </div>
    );
  }

  // Today's live IST Rate & Night-by-Night Stay Calculation (Honors Admin Calendar datePrices)
  const totalGuests = adults + children;
  const todayRate = getRoomPriceForDate(room, istToday);
  const stayPricing = calculateStayPricing(room, checkIn, checkOut, totalGuests);

  const nights = stayPricing.nights;
  const baseGuests = stayPricing.baseGuests;
  const maxCapacity =
    room.maxGuests && Number(room.maxGuests) > baseGuests && Number(room.extraGuestPrice) > 0
      ? Number(room.maxGuests)
      : baseGuests;
  const hasExtraGuests = maxCapacity > baseGuests;
  const extraGuestPrice = stayPricing.extraGuestPrice;
  const extraGuestsCount = stayPricing.extraGuestsCount;
  const extraGuestTotal = stayPricing.extraGuestTotal;

  const roomBaseTotal = stayPricing.roomBaseTotal;
  const totalFullPrice = stayPricing.totalFullPrice;

  const advanceBaseTotal = stayPricing.advanceBaseTotal;
  const totalAdvancePrice = stayPricing.totalAdvancePrice;

  const payableAmount = paymentType === 'advance' ? totalAdvancePrice : totalFullPrice;
  const balanceDue = paymentType === 'advance' ? totalFullPrice - totalAdvancePrice : 0;

  // Calculate booked dates & conflict check strictly in IST
  const bookedDatesList = Array.isArray(room.bookedDates) ? room.bookedDates : [];
  const requestedNightDates = getDatesBetween(checkIn, checkOut);
  const conflictingDates = requestedNightDates.filter((dStr) => bookedDatesList.includes(dStr));
  const isDateRangeBooked = conflictingDates.length > 0;

  const imagesList = room.images && room.images.length > 0 ? room.images : ['/rooms/room-1.jpg'];

  const handleNextImage = () => {
    setSelectedImage((prev) => (prev + 1) % imagesList.length);
  };

  const handlePrevImage = () => {
    setSelectedImage((prev) => (prev - 1 + imagesList.length) % imagesList.length);
  };

  const scrollToBooking = () => {
    bookingFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const buildCheckoutData = (userObj = null) => {
    const u = userObj || currentUser;
    return {
      roomId: room._id,
      roomName: room.name,
      roomType: room.roomType || '',
      fullPrice: todayRate.fullPrice,
      advancePrice: todayRate.advancePrice,
      baseGuests,
      maxGuests: maxCapacity,
      extraGuestPrice,
      extraGuestsCount,
      extraGuestTotal,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      nights,
      adults,
      children,
      guests: totalGuests,
      paymentType,
      totalAmount: totalFullPrice,
      payableAmount,
      balanceDue,
      nightBreakdown: stayPricing.nightBreakdown,
      customerName: u?.name || '',
      customerPhone: u?.phone || '',
      customerEmail: u?.email || '',
    };
  };

  const handleProceedToPayment = (e) => {
    if (e) e.preventDefault();

    if (isDateRangeBooked) {
      alert(`⚠️ This room is already booked on ${conflictingDates.join(', ')}. Please select different dates.`);
      return;
    }

    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    setIsMobileDrawerOpen(false);
    const checkoutData = buildCheckoutData();
    sessionStorage.setItem('rs_pending_checkout', JSON.stringify(checkoutData));
    router.push('/checkout');
  };

  const handleAuthSuccess = (loggedUser) => {
    setCurrentUser(loggedUser);
    setShowAuthModal(false);
    setIsMobileDrawerOpen(false);
    const checkoutData = buildCheckoutData(loggedUser);
    sessionStorage.setItem('rs_pending_checkout', JSON.stringify(checkoutData));
    router.push('/checkout');
  };

  const renderBookingWidget = (isInsideDrawer = false) => (
    <div
      className={
        isInsideDrawer
          ? 'space-y-4'
          : 'lg:sticky lg:top-24 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-amber-200/80 shadow-xl space-y-4 sm:space-y-5'
      }
    >
      {/* Pricing Header (Today's Live IST Rate) */}
      <div className="flex items-baseline justify-between pb-3 border-b border-gray-100">
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1">
            <span>{todayRate.isCustomPrice ? "Today's Special Rate (IST)" : 'Full Night Rate'}</span>
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-gray-900">₹{todayRate.fullPrice}</span>
            <span className="text-xs text-gray-500 font-medium">/ night</span>
            {todayRate.isCustomPrice && (
              <span className="text-[11px] text-gray-400 line-through">₹{room.fullPrice}</span>
            )}
          </div>
        </div>

        <div className="text-right bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
          <span className="text-[10px] uppercase font-extrabold text-amber-800 tracking-wider block">
            Advance Token
          </span>
          <span className="text-base font-black text-amber-700">₹{todayRate.advancePrice}</span>
        </div>
      </div>

      {/* Booking Form */}
      <form onSubmit={handleProceedToPayment} className="space-y-3.5">
        {/* Dates (2 columns) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Check-In Date *
            </label>
            <input
              type="date"
              value={checkIn}
              min={istToday}
              onChange={(e) => {
                const newIn = e.target.value;
                setCheckIn(newIn);
                if (checkOut <= newIn) {
                  setCheckOut(addDaysToDateStr(newIn, 1));
                }
              }}
              className={`w-full text-xs p-2.5 rounded-xl border focus:outline-none focus:ring-2 font-medium ${
                isDateRangeBooked
                  ? 'border-red-300 bg-red-50/40 focus:ring-red-400 text-red-950'
                  : 'border-gray-200 focus:ring-amber-500 bg-gray-50/50 text-gray-900'
              }`}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Check-Out Date *
            </label>
            <input
              type="date"
              value={checkOut}
              min={addDaysToDateStr(checkIn || istToday, 1)}
              onChange={(e) => setCheckOut(e.target.value)}
              className={`w-full text-xs p-2.5 rounded-xl border focus:outline-none focus:ring-2 font-medium ${
                isDateRangeBooked
                  ? 'border-red-300 bg-red-50/40 focus:ring-red-400 text-red-950'
                  : 'border-gray-200 focus:ring-amber-500 bg-gray-50/50 text-gray-900'
              }`}
              required
            />
          </div>
        </div>

        {/* Live Availability Status / Booked Dates Conflict Alert */}
        {isDateRangeBooked ? (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200/90 text-red-950 text-xs space-y-1 animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5 font-bold text-red-700">
              <Lock className="w-4 h-4 text-red-600 shrink-0" />
              <span>Room Already Booked on Selected Date(s)!</span>
            </div>
            <p className="text-[11px] text-red-800 leading-snug">
              This room is already reserved on:{' '}
              <strong className="font-black underline decoration-red-400">
                {conflictingDates
                  .map((d) =>
                    formatISTDate(d, {
                      day: 'numeric',
                      month: 'short',
                    })
                  )
                  .join(', ')}
              </strong>
              . Please choose different dates from the calendar below.
            </p>
          </div>
        ) : (
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Room is Available for your dates ({nights} {nights === 1 ? 'night' : 'nights'})!</span>
          </div>
        )}

        {/* Guests Selection */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Adults (12+ yrs)
            </label>
            <select
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50 font-medium"
            >
              {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">
              Children (0-11 yrs)
            </label>
            <select
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-50/50 font-medium"
            >
              <option value={0}>0 Children</option>
              <option value={1}>1 Child</option>
              <option value={2}>2 Children</option>
              <option value={3}>3 Children</option>
            </select>
          </div>
        </div>

        {/* Extra Guest Pricing Alert */}
        {extraGuestsCount > 0 && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {extraGuestsCount} extra {extraGuestsCount === 1 ? 'guest' : 'guests'} added (+₹{extraGuestPrice}/night each).
            </span>
          </div>
        )}

        {/* Payment Option Toggle (Advance vs Full) */}
        <div className="pt-2">
          <span className="block text-[11px] font-bold text-gray-700 mb-2">
            Payment Plan *
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentType('advance')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                paymentType === 'advance'
                  ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-500 shadow-xs'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold text-amber-800 uppercase block tracking-wider">
                Advance Token
              </span>
              <span className="text-sm font-black text-gray-900 block mt-0.5">
                ₹{totalAdvancePrice}
              </span>
              <span className="text-[10px] text-gray-500 block">Balance at check-in</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentType('full')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                paymentType === 'full'
                  ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-500 shadow-xs'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold text-gray-600 uppercase block tracking-wider">
                Full Payment
              </span>
              <span className="text-sm font-black text-gray-900 block mt-0.5">
                ₹{totalFullPrice}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block">Zero due later</span>
            </button>
          </div>
        </div>

        {/* Cost Summary Box */}
        <div className="bg-gray-50/80 p-3.5 rounded-xl border border-gray-200/70 space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>Base Fare ({nights} {nights === 1 ? 'night' : 'nights'}):</span>
            <span>₹{roomBaseTotal}</span>
          </div>
          {stayPricing.hasCustomOrVariedRates && (
            <div className="pl-2 border-l-2 border-amber-300 space-y-0.5 text-[10px] text-gray-500">
              {stayPricing.nightBreakdown.map((n) => (
                <div key={n.date} className="flex justify-between">
                  <span>
                    {formatISTDate(n.date, { day: '2-digit', month: 'short' })}
                    {n.isCustomPrice ? ' (Special Rate)' : ''}:
                  </span>
                  <span className="font-semibold text-gray-700">₹{n.fullPrice}</span>
                </div>
              ))}
            </div>
          )}
          {extraGuestTotal > 0 && (
            <div className="flex justify-between text-amber-800">
              <span>Extra Guests ({extraGuestsCount} pax):</span>
              <span>+₹{extraGuestTotal}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 pt-1.5 border-t border-gray-200">
            <span>Total Reservation Value:</span>
            <span>₹{totalFullPrice}</span>
          </div>
          {paymentType === 'advance' && (
            <>
              <div className="flex justify-between text-amber-800 font-black text-xs pt-1">
                <span>Payable Right Now:</span>
                <span>₹{totalAdvancePrice}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-[11px]">
                <span>Due Upon Arrival:</span>
                <span>₹{balanceDue}</span>
              </div>
            </>
          )}
        </div>

        {/* Submit / Proceed to Payment Button (Desktop view only; on mobile drawer it is fixed in footer) */}
        {!isInsideDrawer && (
          <>
            <button
              type="submit"
              disabled={isDateRangeBooked}
              className={`w-full py-3.5 px-4 rounded-xl font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                isDateRangeBooked
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white shadow-amber-600/20 hover:shadow-lg cursor-pointer active:scale-98'
              }`}
            >
              {isDateRangeBooked ? (
                <>
                  <Lock className="w-4 h-4 text-slate-500" />
                  <span>Dates Unavailable • Already Booked</span>
                </>
              ) : (
                <>
                  <span>Proceed to Instant UPI Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-gray-500 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Verified Instant Booking & Official Invoice</span>
            </p>
          </>
        )}
      </form>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen py-4 sm:py-8 pb-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Breadcrumb Link */}
        <div className="mb-3 sm:mb-5">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-900 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Back to Accommodations
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ======================================================== */}
          {/* LEFT COLUMN: PHOTOS & ROOM DETAILS (COMPACT & SLEEK) */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            {/* Compact Photo Carousel */}
            <div className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-200/80 shadow-md">
              <div className="relative h-64 sm:h-80 md:h-96 w-full bg-gray-900 group">
                <Image
                  src={imagesList[selectedImage] || '/rooms/room-1.jpg'}
                  alt={room.name}
                  fill
                  className="object-cover"
                  priority
                />

                {/* Badges on Image - Clean Responsive Corners */}
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-10">
                  <span
                    className={`text-xs font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 ${
                      room.isAC !== false ? 'bg-blue-600 text-white' : 'bg-amber-600 text-white'
                    }`}
                  >
                    {room.isAC !== false ? '❄️ AC Room' : '🌀 Non-AC Room'}
                  </span>
                </div>

                {room.isFeatured && (
                  <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 bg-yellow-400 text-gray-950 text-xs font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-gray-950" /> Popular Choice
                  </div>
                )}

                {imagesList.length > 1 && (
                  <div className="absolute bottom-3 right-3 z-10 bg-black/75 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                    📸 {selectedImage + 1} / {imagesList.length} Photos
                  </div>
                )}

                {/* Left/Right Arrow Controls */}
                {imagesList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-900 shadow-md transition-all sm:opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-900 shadow-md transition-all sm:opacity-0 group-hover:opacity-100 cursor-pointer z-10"
                      aria-label="Next image"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Compact Thumbnail Strip */}
              {imagesList.length > 1 && (
                <div className="flex gap-2 p-2.5 overflow-x-auto bg-gray-50 border-t border-gray-100">
                  {imagesList.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        selectedImage === idx
                          ? 'border-amber-600 scale-102 shadow-sm ring-1 ring-amber-500'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Image src={img} alt="" fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Title & Key Highlights Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-amber-200/80 shadow-xs space-y-4">
              {/* Prime Location & Rooftop Darshan Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 border border-amber-200/90 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🛕</span>
                  <div>
                    <p className="font-black text-amber-950 text-xs sm:text-sm">
                      Prime Location: Only 100 Meters to Shree Jagannath Temple, Puri!
                    </p>
                    <p className="text-[11px] text-amber-800">
                      Just 2 mins walk • Direct live view of Jagannath Mandir &amp; Patitapabana flag from building rooftop terrace.
                    </p>
                  </div>
                </div>
                <span className="bg-amber-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 shadow-xs">
                  100m Walk
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs text-amber-700 font-bold mb-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>4.9 / 5 Guest Rating • Verified Stay</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-gray-900">
                  {room.name}
                </h1>

                {/* Compact Spec Badges */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 text-xs">
                  <span
                    className={`flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg ${
                      room.isAC !== false
                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {room.isAC !== false ? '❄️ AC Room' : '🌀 Non-AC Room'}
                  </span>
                  {room.hasTV !== false && (
                    <span className="flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                      📺 Smart LED TV
                    </span>
                  )}
                  {hasExtraGuests ? (
                    <>
                      <span className="flex items-center gap-1.5 bg-gray-100 text-gray-800 font-semibold px-2.5 py-1 rounded-lg">
                        <Users className="w-3.5 h-3.5 text-amber-700" /> Up to {maxCapacity} Guests ({baseGuests} included)
                      </span>
                      {extraGuestPrice > 0 && (
                        <span className="flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 font-bold px-2.5 py-1 rounded-lg">
                          +₹{extraGuestPrice}/night extra guest
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-gray-100 text-gray-800 font-semibold px-2.5 py-1 rounded-lg">
                      <Users className="w-3.5 h-3.5 text-amber-700" /> {baseGuests} Guests
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 bg-gray-100 text-gray-800 font-semibold px-2.5 py-1 rounded-lg">
                    <Bed className="w-3.5 h-3.5 text-amber-700" /> {room.bedType}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                  {room.description}
                </p>
              </div>

              {/* Amenities Grid (Clean 2-col, compact - shows only admin-selected amenities) */}
              <div className="pt-3 border-t border-gray-100 space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Room Features & Amenities
                </h2>
                {room.amenities && room.amenities.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {room.amenities.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-gray-700 bg-gray-50/80 px-2.5 py-1.5 rounded-lg border border-gray-100"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 italic">Standard homestay amenities included.</p>
                )}
              </div>

              {/* Check-in & House Policy (Compact) */}
              <div className="pt-3 border-t border-gray-100 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-950">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Check-In: 9:00 AM • Check-Out: 8:00 AM</p>
                  <p className="text-amber-800 text-[11px]">
                    Valid Govt ID required at check-in. If paying token advance, remainder can be cleared via UPI or Cash upon arrival.
                  </p>
                </div>
              </div>

              {/* Mobile Quick Action Banner to Open Drawer */}
              <div className="lg:hidden p-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-white shadow-md text-center space-y-2">
                <span className="text-[10px] uppercase tracking-widest font-extrabold opacity-90 block">
                  Reserve This Room
                </span>
                <h3 className="text-base font-black font-serif">
                  Book {room.name}
                </h3>
                <p className="text-xs text-amber-100 font-medium">
                  Small token advance ₹{todayRate.advancePrice} • Live rooftop Mandir view
                </p>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(true)}
                  className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  <span>Select Dates & Reserve Room</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>

            {/* ============================================================ */}
            {/* LIVE ROOM AVAILABILITY CALENDAR                             */}
            {/* ============================================================ */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-amber-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-serif font-black text-gray-900 leading-tight">
                      Live Room Availability Calendar
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Tap any open date to select your check-in &amp; check-out
                    </p>
                  </div>
                </div>

                {/* Month Switcher */}
                <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      const prev = new Date(guestCalendarMonth);
                      prev.setMonth(prev.getMonth() - 1);
                      setGuestCalendarMonth(prev);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white text-gray-700 transition-colors cursor-pointer"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-black text-gray-900 min-w-[85px] text-center select-none">
                    {guestCalendarMonth.toLocaleString('en-IN', { month: 'short', year: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = new Date(guestCalendarMonth);
                      next.setMonth(next.getMonth() + 1);
                      setGuestCalendarMonth(next);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white text-gray-700 transition-colors cursor-pointer"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[11px] text-gray-600 bg-gray-50/70 p-2.5 rounded-xl border border-gray-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-emerald-500 shadow-2xs"></span>
                  <span className="font-semibold text-emerald-800">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-red-500 shadow-2xs"></span>
                  <span className="font-black text-red-600">Already Booked</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-amber-400 shadow-2xs"></span>
                  <span className="font-black text-amber-900">Your Dates</span>
                </div>
              </div>

              {/* Month Grid */}
              {(() => {
                const yr = guestCalendarMonth.getFullYear();
                const mo = guestCalendarMonth.getMonth();
                const firstDay = new Date(yr, mo, 1).getDay();
                const daysCount = new Date(yr, mo + 1, 0).getDate();
                const todayStr = istToday;
                const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

                return (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-gray-400 uppercase py-1">
                      {dayLabels.map((lbl) => (
                        <div key={lbl}>{lbl}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                      {Array.from({ length: firstDay }).map((_, i) => (
                        <div key={`cal-pad-${i}`} className="h-13 sm:h-14 rounded-xl bg-gray-50/40" />
                      ))}

                      {Array.from({ length: daysCount }, (_, i) => i + 1).map((d) => {
                        const dStr = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                        const isPast = dStr < todayStr;
                        const isBooked = bookedDatesList.includes(dStr);
                        const isSelected = checkIn && checkOut && dStr >= checkIn && dStr < checkOut;
                        const dayRate = getRoomPriceForDate(room, dStr);

                        let cellStyle = 'bg-white hover:bg-emerald-50 text-slate-800 border border-gray-200/90 hover:border-emerald-300';
                        if (isPast) {
                          cellStyle = 'bg-gray-100 text-gray-300 border border-transparent cursor-not-allowed';
                        } else if (isBooked) {
                          cellStyle = 'bg-red-500 text-white font-black shadow-xs ring-1 ring-red-400 cursor-not-allowed';
                        } else if (isSelected) {
                          cellStyle = 'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 font-black ring-2 ring-amber-500 shadow-sm';
                        }

                        return (
                          <button
                            key={dStr}
                            type="button"
                            disabled={isPast || isBooked}
                            onClick={() => {
                              if (isPast || isBooked) return;
                              setCheckIn(dStr);
                              setCheckOut(addDaysToDateStr(dStr, 1));
                            }}
                            className={`h-13 sm:h-14 rounded-xl p-1 flex flex-col items-center justify-between text-center transition-all select-none active:scale-95 cursor-pointer ${cellStyle}`}
                          >
                            <span className="text-[11px] sm:text-xs font-black leading-none">{d}</span>
                            <span className="text-[8px] sm:text-[9px] tracking-tighter font-extrabold block leading-none">
                              {isPast
                                ? 'Past'
                                : isBooked
                                ? 'Booked'
                                : `₹${dayRate.fullPrice}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: BOOKING WIDGET (DESKTOP STICKY VIEW)       */}
          {/* ======================================================== */}
          <div ref={bookingFormRef} className="hidden lg:block lg:col-span-5">
            {renderBookingWidget(false)}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE SLIDE-UP BOTTOM SHEET (POPUP ON CLICKING RESERVE ROOM) */}
      {/* ============================================================ */}
      {/* Dimmed Backdrop */}
      <div
        className={`lg:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 transition-opacity duration-300 ${
          isMobileDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMobileDrawer}
      />

      {/* Slide-Up Container */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out flex flex-col max-h-[88vh] ${
          isMobileDrawerOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        {/* Top Handle & Header (Fixed at top of popup) */}
        <div className="pt-3 pb-2.5 px-4 border-b border-gray-100 flex items-center justify-between relative shrink-0 bg-slate-50/90 rounded-t-3xl">
          <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-2" />
          <div className="pt-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
              Select Dates & Plan
            </span>
            <h3 className="text-sm font-black text-slate-900 mt-0.5 truncate max-w-[220px]">
              {room.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeMobileDrawer}
            className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center active:scale-90 transition-transform cursor-pointer mt-1"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body (Middle scrollable area) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {renderBookingWidget(true)}
        </div>

        {/* FIXED FOOTER IN POPUP (PROCEED BUTTON ALWAYS VISIBLE) */}
        <div className="shrink-0 p-3.5 sm:p-4 bg-white border-t border-slate-200 shadow-[0_-6px_25px_rgba(0,0,0,0.12)] safe-area-bottom space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-400 block leading-tight">
                {paymentType === 'advance' ? 'Token Advance Payable Now' : 'Total Full Payment'}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-amber-600">₹{payableAmount}</span>
                <span className="text-[10px] text-slate-500 font-medium">({nights}N • {totalGuests} Guests)</span>
              </div>
            </div>
            {paymentType === 'advance' && (
              <span className="text-[10px] text-slate-600 bg-amber-50 border border-amber-200/80 px-2 py-1 rounded-md font-semibold">
                Hotel Due: ₹{balanceDue}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isDateRangeBooked}
            onClick={handleProceedToPayment}
            className={`w-full py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
              isDateRangeBooked
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-amber-600 via-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white shadow-amber-600/25 active:scale-98 cursor-pointer'
            }`}
          >
            {isDateRangeBooked ? (
              <>
                <Lock className="w-4 h-4 text-slate-500" />
                <span>Dates Unavailable • Already Booked</span>
              </>
            ) : (
              <>
                <span>Proceed to Instant UPI Booking</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Verified Instant Booking & Official Invoice</span>
          </p>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MOBILE STICKY BOTTOM BAR (QUICK APP-LIKE ACTION) - SOLID OPAQUE */}
      {/* ============================================================ */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-amber-200/90 px-4 py-3 shadow-[0_-6px_25px_rgba(0,0,0,0.12)] z-40 flex items-center justify-between safe-area-bottom">
        <div className="bg-white">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
            {paymentType === 'advance' ? 'Advance Token' : 'Total Fare'}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-gray-900">₹{payableAmount}</span>
            <span className="text-[10px] text-gray-500">for {nights}N • {totalGuests} Guests</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white font-black text-xs shadow-md transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
        >
          <span>Reserve Room</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Login / Register Popup Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
