'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  ShieldCheck,
  Copy,
  Check,
  QrCode,
  ArrowRight,
  Info,
  Calendar,
  User,
  CreditCard,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Lock,
  Smartphone,
  CheckCircle2,
  Sparkles,
  MapPin,
  Clock,
  Phone,
} from 'lucide-react';
import { getDatesBetween, calculateStayPricing, formatISTDate } from '@/lib/istDate';

export default function CheckoutPage() {
  const router = useRouter();
  const [bookingData, setBookingData] = useState(null);
  const [upiSettings, setUpiSettings] = useState({
    upiId: 'djpalace@upi',
    upiPayeeName: 'Hotel DJ Palace',
  });
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [upiCopied, setUpiCopied] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [datesConflict, setDatesConflict] = useState([]);
  const [guestPhone, setGuestPhone] = useState('');

  // Smart 1-Screen Toggles for Mobile
  const [showFareDetails, setShowFareDetails] = useState(false);
  const [showMobileQr, setShowMobileQr] = useState(false);

  useEffect(() => {
    // 2. Load checkout payload from session storage
    const rawData = sessionStorage.getItem('rs_pending_checkout');
    if (!rawData) {
      router.push('/rooms');
      return;
    }
    const parsed = JSON.parse(rawData);
    setBookingData(parsed);

    const initialPhone =
      parsed.customerPhone && parsed.customerPhone !== '+917008048190'
        ? parsed.customerPhone
        : '';
    if (initialPhone) {
      setGuestPhone(initialPhone);
    }

    // 1. Verify user session (live DB phone & name from /api/auth/me)
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!data.user) {
          router.push('/login?redirect=/checkout');
        } else {
          setCurrentUser(data.user);
          const resolvedPhone =
            data.user.phone ||
            (parsed.customerPhone !== '+917008048190' ? parsed.customerPhone : '') ||
            '';
          if (resolvedPhone) {
            setGuestPhone((prev) => prev || resolvedPhone);
          }
          setBookingData((prev) =>
            prev
              ? {
                  ...prev,
                  customerName:
                    prev.customerName && prev.customerName !== 'Guest User'
                      ? prev.customerName
                      : data.user.name || prev.customerName,
                  customerPhone:
                    prev.customerPhone && prev.customerPhone !== '+917008048190'
                      ? prev.customerPhone
                      : data.user.phone || '',
                  customerEmail: prev.customerEmail || data.user.email || '',
                }
              : prev
          );
        }
      })
      .catch(() => router.push('/login?redirect=/checkout'));

    // Verify room availability & live calendar pricing (IST) for chosen dates
    if (parsed.roomId) {
      fetch(`/api/rooms/${parsed.roomId}`, { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.room) {
            if (Array.isArray(data.room.bookedDates)) {
              const requestedNights = getDatesBetween(parsed.checkInDate, parsed.checkOutDate);
              const conflicts = requestedNights.filter((dStr) =>
                data.room.bookedDates.includes(dStr)
              );
              if (conflicts.length > 0) {
                setDatesConflict(conflicts);
                setErrorMsg(
                  `⚠️ This room was just booked for date(s): ${conflicts.join(', ')}. Please choose different dates.`
                );
              }
            }

            // Recompute exact live night-by-night IST totals
            const freshPricing = calculateStayPricing(
              data.room,
              parsed.checkInDate,
              parsed.checkOutDate,
              parsed.guests || 2
            );
            const freshPayable =
              parsed.paymentType === 'advance'
                ? freshPricing.totalAdvancePrice
                : freshPricing.totalFullPrice;
            const freshBalance =
              parsed.paymentType === 'advance'
                ? freshPricing.totalFullPrice - freshPricing.totalAdvancePrice
                : 0;

            setBookingData((prev) =>
              prev
                ? {
                    ...prev,
                    nights: freshPricing.nights,
                    totalAmount: freshPricing.totalFullPrice,
                    payableAmount: freshPayable,
                    balanceDue: freshBalance,
                    nightBreakdown: freshPricing.nightBreakdown,
                  }
                : prev
            );
          }
        })
        .catch(() => {});
    }

    // 3. Fetch live settings (UPI ID & Payee Name)
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setUpiSettings({
            upiId: data.settings.upiId || 'djpalace@upi',
            upiPayeeName: data.settings.upiPayeeName || 'Hotel DJ Palace',
          });
        }
      })
      .catch(() => {});
  }, [router]);

  // Generate UPI QR code
  useEffect(() => {
    if (!bookingData) return;

    const amount = bookingData.payableAmount;
    const payeeName = encodeURIComponent(upiSettings.upiPayeeName);
    const upiLink = `upi://pay?pa=${upiSettings.upiId}&pn=${payeeName}&am=${amount}&cu=INR&tn=Booking-${bookingData.roomName}`;

    QRCode.toDataURL(upiLink, {
      width: 280,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR Gen error:', err));
  }, [bookingData, upiSettings]);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiSettings.upiId);
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2500);
  };

  const isUtrValid = transactionId.trim().length >= 6;

  const handleSubmitBooking = async (e) => {
    e.preventDefault();

    if (datesConflict.length > 0) {
      setErrorMsg(`⚠️ Cannot proceed: Room is already booked on ${datesConflict.join(', ')}. Please choose different dates.`);
      return;
    }

    const cleanUtr = transactionId.trim();
    if (!cleanUtr || cleanUtr.length < 6) {
      setErrorMsg(
        'Please enter the valid 12-digit UPI Transaction ID / UTR number from your payment app (Google Pay, PhonePe, Paytm, or BHIM).'
      );
      return;
    }

    const finalPhone = (guestPhone || bookingData.customerPhone || currentUser?.phone || '').trim();
    if (!finalPhone || finalPhone.replace(/[^0-9]/g, '').length < 10) {
      setErrorMsg('Please enter your valid 10-digit WhatsApp / Mobile Phone Number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: bookingData.roomId,
          customerName:
            bookingData.customerName && bookingData.customerName !== 'Guest User'
              ? bookingData.customerName
              : currentUser?.name,
          customerPhone: finalPhone,
          customerEmail: bookingData.customerEmail || currentUser?.email,
          checkInDate: bookingData.checkInDate,
          checkOutDate: bookingData.checkOutDate,
          adults: bookingData.adults || bookingData.guests,
          children: bookingData.children || 0,
          guests: bookingData.guests,
          paymentType: bookingData.paymentType,
          upiTransactionId: cleanUtr,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Booking failed');
      }

      // Clear pending session
      sessionStorage.removeItem('rs_pending_checkout');
      router.push(`/booking-confirmation/${data.booking.bookingId || data.booking._id}`);
    } catch (err) {
      setErrorMsg(err.message || 'Payment submission failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-9 w-9 border-t-2 border-b-2 border-amber-600"></div>
          <span className="text-xs font-semibold text-slate-500">Loading Checkout...</span>
        </div>
      </div>
    );
  }

  const upiDeepLink = `upi://pay?pa=${upiSettings.upiId}&pn=${encodeURIComponent(
    upiSettings.upiPayeeName
  )}&am=${bookingData.payableAmount}&cu=INR&tn=Booking-${bookingData.roomName}`;

  return (
    <div className="min-h-screen bg-slate-50/70 py-3 sm:py-6 lg:py-8 px-3 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full">
        {/* Compact Clean Header */}
        <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-200 mb-3 sm:mb-4">
          <div className="flex items-center gap-2">
            <Link
              href="/rooms"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xs shadow-sm hover:bg-amber-400 transition-colors"
            >
              RS
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Complete Booking & Lock Room
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 flex items-center gap-1">
                <span>Direct UPI Verification</span>
                <span>•</span>
                <span className="text-amber-700 font-semibold">100m to Jagannath Mandir, Puri</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10px] sm:text-xs font-bold shrink-0">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span>100% Secure</span>
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMsg && (
          <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ============================================================== */}
        {/* MOBILE VIEW (SMART 1-SCREEN LAYOUT: Zero Scrolling Required)   */}
        {/* ============================================================== */}
        <div className="md:hidden space-y-2.5">
          {/* Card 1: All-In-One Compact Summary */}
          <div className="bg-white rounded-2xl p-3 border border-amber-300/80 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-block mb-0.5">
                  {bookingData.paymentType === 'advance' ? 'Token Advance Booking' : 'Full Online Payment'}
                </span>
                <h2 className="text-sm font-black text-slate-900 truncate">
                  {bookingData.roomName}
                </h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  📅 {bookingData.checkInDate} → {bookingData.checkOutDate} ({bookingData.nights}N • {bookingData.guests}G)
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[9px] text-slate-400 block font-medium">Payable Now</span>
                <span className="text-xl font-black text-amber-600 leading-none">
                  ₹{bookingData.payableAmount}
                </span>
              </div>
            </div>

            {/* Expandable Fare Breakdown Toggle */}
            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowFareDetails(!showFareDetails)}
                className="text-[11px] font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 active:scale-95 cursor-pointer"
              >
                <span>{showFareDetails ? 'Hide Fare Details' : 'View Fare Breakdown'}</span>
                {showFareDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <span className="text-[10px] text-slate-500 font-medium">
                {bookingData.balanceDue > 0 ? `₹${bookingData.balanceDue} due at hotel` : '₹0 due at hotel'}
              </span>
            </div>

            {/* Expanded Breakdown */}
            {showFareDetails && (
              <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] space-y-1.5 text-slate-600 bg-slate-50/70 p-2 rounded-xl animate-fadeIn">
                <div className="flex justify-between">
                  <span>Guest:</span>
                  <span className="font-semibold text-slate-800">{bookingData.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <span className="font-semibold text-slate-800">{guestPhone || bookingData.customerPhone || currentUser?.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Bill:</span>
                  <span className="font-bold text-slate-900">₹{bookingData.totalAmount}</span>
                </div>
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>Paid as Advance:</span>
                  <span>₹{bookingData.payableAmount}</span>
                </div>
                {bookingData.balanceDue > 0 && (
                  <div className="flex justify-between text-slate-700 font-medium pt-1 border-t border-slate-200">
                    <span>Balance at Check-in:</span>
                    <span>₹{bookingData.balanceDue}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Card 2: 1-Tap Pay & UPI Strip */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm space-y-2">
            {/* 1-Tap UPI Deep Link Button */}
            <a
              href={upiDeepLink}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all text-center"
            >
              <Smartphone className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>⚡ Tap to Pay ₹{bookingData.payableAmount} via GPay / PhonePe / Paytm</span>
            </a>

            {/* UPI Copy Strip & Show QR button */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 flex items-center justify-between">
                <div className="min-w-0 pr-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block leading-tight">UPI ID</span>
                  <span className="text-[11px] font-mono font-bold text-slate-800 truncate block">
                    {upiSettings.upiId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="shrink-0 px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {upiCopied ? (
                    <>
                      <Check className="w-3 h-3 text-green-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowMobileQr(!showMobileQr)}
                className="shrink-0 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer border border-slate-200"
              >
                <QrCode className="w-3.5 h-3.5 text-amber-600" />
                <span>{showMobileQr ? 'Hide' : 'QR Code'}</span>
              </button>
            </div>

            {/* Optional QR Code view for 2nd phone scanning */}
            {showMobileQr && (
              <div className="p-3 bg-slate-50 border border-dashed border-amber-300 rounded-xl text-center">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Scan UPI QR Code"
                    className="w-36 h-36 mx-auto rounded-lg shadow-sm bg-white p-1"
                  />
                )}
                <p className="text-[10px] text-slate-500 font-medium mt-1">
                  Scan with 2nd phone (GPay / PhonePe / Paytm)
                </p>
              </div>
            )}
          </div>

          {/* Card 3: Step 2 UTR Input & Submit Form (Visible Immediately!) */}
          <form
            onSubmit={handleSubmitBooking}
            className="bg-gradient-to-b from-white to-amber-50/40 rounded-2xl p-3.5 border-2 border-amber-500 shadow-md space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] flex items-center justify-center">
                  2
                </span>
                <label className="text-xs font-black text-slate-900">
                  Enter UPI Transaction ID / UTR
                </label>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  isUtrValid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isUtrValid ? '✓ Valid' : 'Required'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 shrink-0">
                <Phone className="w-3.5 h-3.5 text-amber-600" />
                <span>WhatsApp No:</span>
              </div>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="flex-1 min-w-0 text-right text-xs font-mono font-bold text-slate-900 bg-transparent focus:outline-none"
                required
              />
            </div>

            <input
              type="text"
              placeholder="Paste 12-digit UTR (e.g. 431289012345)"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              className={`w-full text-xs font-mono p-2.5 bg-white border-2 rounded-xl focus:outline-none tracking-wider uppercase font-semibold transition-all ${
                isUtrValid
                  ? 'border-green-500 focus:border-green-600 bg-green-50/20'
                  : 'border-amber-400 focus:border-amber-600'
              }`}
              required
            />

            <button
              type="submit"
              disabled={isSubmitting || !isUtrValid}
              className={`w-full py-3 rounded-xl text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all ${
                isUtrValid && !isSubmitting
                  ? 'bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 hover:from-amber-700 hover:to-yellow-700 active:scale-95 cursor-pointer shadow-amber-500/20'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
              }`}
            >
              {isSubmitting ? (
                <span>Submitting & Confirming...</span>
              ) : isUtrValid ? (
                <>
                  <span>✓ Confirm & Lock Booking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <span>Enter UPI UTR Above to Confirm</span>
              )}
            </button>
            <p className="text-[9px] text-slate-500 text-center leading-tight">
              Found in your UPI payment app receipt (Google Pay, PhonePe, Paytm, BHIM).
            </p>
          </form>
        </div>

        {/* ============================================================== */}
        {/* DESKTOP & TABLET VIEW (COMPACT 2-COLUMN: Fits within 100vh)     */}
        {/* ============================================================== */}
        <div className="hidden md:grid md:grid-cols-12 gap-5 items-start">
          {/* Left Column: QR Code & Payment Options (5 cols) */}
          <div className="md:col-span-5 bg-white rounded-3xl p-5 border border-amber-200/90 shadow-lg text-center space-y-4">
            {/* Amount Banner */}
            <div className="bg-gradient-to-r from-amber-500 to-yellow-500 p-3.5 rounded-2xl text-white shadow-md">
              <span className="text-[10px] uppercase tracking-widest font-semibold opacity-90 block">
                Total Payable Now
              </span>
              <span className="text-3xl font-serif font-black">
                ₹{bookingData.payableAmount}
              </span>
              <span className="text-[10px] block mt-0.5 font-medium bg-black/20 py-0.5 px-2 rounded-full inline-block">
                {bookingData.paymentType === 'advance'
                  ? `Advance Token (₹${bookingData.balanceDue} due at hotel)`
                  : 'Full Online Payment (₹0 due at hotel)'}
              </span>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center justify-center">
              <div className="p-2.5 bg-white border-2 border-dashed border-amber-300 rounded-2xl shadow-inner inline-block">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan UPI QR Code"
                    className="w-44 h-44 mx-auto rounded-lg"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center bg-gray-100 rounded-lg text-xs text-gray-400">
                    Generating QR Code...
                  </div>
                )}
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5 font-medium">
                Scan with Google Pay / PhonePe / Paytm / BHIM
              </p>
            </div>

            {/* UPI ID Copy Bar */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-center justify-between text-left">
              <div className="min-w-0 pr-2">
                <span className="text-[9px] uppercase font-bold text-gray-400 block">
                  Official UPI ID
                </span>
                <span className="text-xs font-mono font-bold text-gray-800 truncate block">
                  {upiSettings.upiId}
                </span>
                <span className="text-[9px] text-amber-700 block truncate">
                  Payee: {upiSettings.upiPayeeName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {upiCopied ? (
                  <>
                    <Check className="w-3 h-3 text-green-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Booking Summary & Step 2 Submission (7 cols) */}
          <div className="md:col-span-7 space-y-4">
            {/* Summary Box */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Booking Summary
                </h2>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                  Instant Confirmation
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                <div className="col-span-2 flex justify-between bg-amber-50/60 p-2 rounded-xl">
                  <span className="font-medium text-slate-700">Room:</span>
                  <span className="font-black text-slate-900">{bookingData.roomName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Guest:</span>
                  <span className="font-semibold text-slate-800">{bookingData.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="font-semibold text-slate-800">{guestPhone || bookingData.customerPhone || currentUser?.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Check-in:</span>
                  <span className="font-semibold text-slate-800">{bookingData.checkInDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Check-out:</span>
                  <span className="font-semibold text-slate-800">{bookingData.checkOutDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Stay Duration:</span>
                  <span className="font-semibold text-slate-800">{bookingData.nights} Night(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Guests:</span>
                  <span className="font-semibold text-slate-800">{bookingData.guests} Guest(s)</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Stay Bill:</span>
                  <span className="text-sm font-black text-slate-900">₹{bookingData.totalAmount}</span>
                </div>
                <div className="text-right">
                  <span className="text-amber-800 block text-[10px] font-bold">Payable Advance:</span>
                  <span className="text-sm font-black text-amber-600">₹{bookingData.payableAmount}</span>
                </div>
                {bookingData.balanceDue > 0 && (
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px]">Due at Hotel Desk:</span>
                    <span className="text-sm font-bold text-slate-700">₹{bookingData.balanceDue}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2 Form */}
            <div className="bg-white rounded-3xl p-5 border-2 border-amber-500 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center">
                      2
                    </span>
                    Enter UPI Transaction ID / UTR
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Enter the 12-digit UTR reference ID from your GPay, PhonePe, or Paytm receipt.
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    isUtrValid
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isUtrValid ? '✓ Valid' : 'Required'}
                </span>
              </div>

              <form onSubmit={handleSubmitBooking} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Confirm Your WhatsApp / Mobile Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="10-digit WhatsApp / Mobile Number"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full text-xs font-mono p-2.5 pl-9 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 focus:outline-none font-bold text-slate-900"
                      required
                    />
                    <Phone className="w-3.5 h-3.5 text-amber-600 absolute left-3 top-3" />
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Enter 12-digit UTR (e.g. 431289012345)"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className={`w-full text-sm font-mono p-3 bg-slate-50 border-2 rounded-xl focus:outline-none tracking-wider uppercase font-semibold transition-all ${
                    isUtrValid
                      ? 'border-green-500 focus:border-green-600 bg-green-50/20'
                      : 'border-amber-400 focus:border-amber-600'
                  }`}
                  required
                />

                {datesConflict.length > 0 && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-950 text-xs space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-red-700">
                      <Lock className="w-4 h-4 text-red-600" />
                      <span>Dates Already Booked</span>
                    </p>
                    <p className="text-[11px] text-red-800">
                      This room was just booked for date(s): <strong>{datesConflict.join(', ')}</strong>.
                    </p>
                    <Link
                      href="/rooms"
                      className="inline-block mt-1 text-xs font-bold text-amber-700 underline"
                    >
                      ← Back to Rooms &amp; Select Different Dates
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || !isUtrValid || datesConflict.length > 0}
                  className={`w-full py-3.5 rounded-xl text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-all ${
                    isUtrValid && !isSubmitting && datesConflict.length === 0
                      ? 'bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 hover:from-amber-700 hover:to-yellow-700 shadow-amber-500/30 cursor-pointer active:scale-95'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                  }`}
                >
                  {isSubmitting ? (
                    <span>Verifying & Submitting...</span>
                  ) : datesConflict.length > 0 ? (
                    <span>Room Already Booked for Selected Dates</span>
                  ) : isUtrValid ? (
                    <>
                      <span>Submit Payment Proof & Confirm Booking</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <span>Enter UPI UTR to Confirm Booking</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
