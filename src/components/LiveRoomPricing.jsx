'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getISTDateStr, getRoomPriceForDate, getMsUntilNextISTMidnight } from '@/lib/istDate';

export function LiveRoomStatusBadge({ bookedDates = [], initialTodayStr }) {
  const [istToday, setIstToday] = useState(() => initialTodayStr || getISTDateStr());

  useEffect(() => {
    setIstToday(getISTDateStr());
    let timerId;
    const scheduleTick = () => {
      const ms = getMsUntilNextISTMidnight();
      timerId = setTimeout(() => {
        setIstToday(getISTDateStr());
        scheduleTick();
      }, ms);
    };
    scheduleTick();
    return () => clearTimeout(timerId);
  }, []);

  const isBookedToday = Array.isArray(bookedDates) && bookedDates.includes(istToday);

  return isBookedToday ? (
    <span className="bg-red-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full shadow-md">
      Booked Today
    </span>
  ) : (
    <span className="bg-emerald-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full shadow-md">
      Available
    </span>
  );
}

export function LiveRoomCardPricing({ room, initialTodayStr, variant = 'compact' }) {
  const [istToday, setIstToday] = useState(() => initialTodayStr || getISTDateStr());

  useEffect(() => {
    setIstToday(getISTDateStr());
    let timerId;
    const scheduleTick = () => {
      const ms = getMsUntilNextISTMidnight();
      timerId = setTimeout(() => {
        setIstToday(getISTDateStr());
        scheduleTick();
      }, ms);
    };
    scheduleTick();
    return () => clearTimeout(timerId);
  }, []);

  const priceInfo = getRoomPriceForDate(room, istToday);

  if (variant === 'home') {
    return (
      <div className="pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] text-gray-500 block font-medium">
              {priceInfo.isCustomPrice ? "Today's Rate" : 'Full Price'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-black">₹{priceInfo.fullPrice}</span>
              <span className="text-xs text-gray-500">/night</span>
            </div>
          </div>

          <div className="text-right bg-red-50 px-3 py-1.5 rounded-xl border border-red-200">
            <span className="text-[10px] font-bold text-red-700 uppercase tracking-tight block">
              Book with Advance
            </span>
            <span className="text-base font-black text-red-600">₹{priceInfo.advancePrice}</span>
          </div>
        </div>

        <Link
          href={`/rooms/${room.slug || room._id}`}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-sm shadow-md flex items-center justify-center gap-1.5 transition-all"
        >
          <span>View &amp; Book Room</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-3 flex items-center justify-between border-t border-gray-100 mt-2">
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg sm:text-xl font-black text-black">₹{priceInfo.fullPrice}</span>
          <span className="text-[10px] text-gray-500">/ night</span>
        </div>
        <div className="text-[10px] font-bold text-red-700 flex items-center gap-1">
          <span>Advance:</span>
          <span className="bg-red-50 border border-red-200 text-red-600 px-1.5 py-0.5 rounded font-black">
            ₹{priceInfo.advancePrice}
          </span>
        </div>
      </div>

      <Link
        href={`/rooms/${room.slug || room._id}`}
        prefetch={false}
        className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <span>Book Room</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
