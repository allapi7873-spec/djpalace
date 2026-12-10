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
    <span className="bg-emerald-600/90 text-white text-[9px] font-bold px-2.5 py-1 rounded-full shadow-md">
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
      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] text-zinc-400 block">
              {priceInfo.isCustomPrice ? "Today's Rate" : 'Full Price'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black text-white">₹{priceInfo.fullPrice}</span>
              <span className="text-xs text-zinc-400">/night</span>
            </div>
          </div>

          <div className="text-right bg-red-950/60 px-3 py-1.5 rounded-xl border border-red-700/50">
            <span className="text-[10px] font-bold text-red-300 uppercase tracking-tight block">
              Book with Advance
            </span>
            <span className="text-base font-black text-red-400">₹{priceInfo.advancePrice}</span>
          </div>
        </div>

        <Link
          href={`/rooms/${room.slug || room._id}`}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-sm shadow-lg shadow-red-950/60 flex items-center justify-center gap-1.5 transition-all"
        >
          <span>View &amp; Book Room</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-3 flex items-center justify-between border-t border-white/10 mt-2">
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg sm:text-xl font-black text-white">₹{priceInfo.fullPrice}</span>
          <span className="text-[10px] text-zinc-400">/ night</span>
        </div>
        <div className="text-[10px] font-bold text-red-300 flex items-center gap-1">
          <span>Advance:</span>
          <span className="bg-red-950/80 border border-red-700/50 text-red-300 px-1.5 py-0.5 rounded font-black">
            ₹{priceInfo.advancePrice}
          </span>
        </div>
      </div>

      <Link
        href={`/rooms/${room.slug || room._id}`}
        prefetch={false}
        className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-950/50 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <span>Book Room</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
