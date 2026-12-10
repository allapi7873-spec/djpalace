'use client';
import { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { BRAND } from '@/lib/brand';

function PreloaderInternal() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [showSplash, setShowSplash] = useState(true);
  const [splashOpacity, setSplashOpacity] = useState(1);
  const [progress, setProgress] = useState(25);

  const [isNavigating, setIsNavigating] = useState(false);
  const [navProgress, setNavProgress] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => setProgress(60), 100);
    const timer2 = setTimeout(() => setProgress(88), 240);
    const timer3 = setTimeout(() => setProgress(100), 400);

    const fadeTimer = setTimeout(() => {
      setSplashOpacity(0);
    }, 550);

    const removeTimer = setTimeout(() => {
      setShowSplash(false);
    }, 850);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  useEffect(() => {
    setIsNavigating(true);
    setNavProgress(35);

    const midTimer = setTimeout(() => {
      setNavProgress(80);
    }, 70);

    const endTimer = setTimeout(() => {
      setNavProgress(100);
    }, 180);

    const hideTimer = setTimeout(() => {
      setIsNavigating(false);
      setNavProgress(0);
    }, 380);

    return () => {
      clearTimeout(midTimer);
      clearTimeout(endTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname, searchParams]);

  return (
    <>
      {isNavigating && (
        <div className="fixed top-0 inset-x-0 h-1 z-[99999] pointer-events-none bg-black/40">
          <div
            className="h-full bg-gradient-to-r from-red-500 via-rose-400 to-red-600 shadow-[0_0_14px_rgba(239,68,68,0.95)] transition-all duration-200 ease-out"
            style={{ width: `${navProgress}%` }}
          />
        </div>
      )}

      {showSplash && (
        <div
          className="fixed inset-0 z-[99999] bg-[#050507] flex flex-col items-center justify-center select-none transition-all duration-500 ease-out"
          style={{
            opacity: splashOpacity,
            pointerEvents: splashOpacity === 0 ? 'none' : 'auto',
          }}
        >
          <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-red-600/20 blur-3xl pointer-events-none animate-pulse" />

          <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-sm">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-5">
              <div className="absolute inset-0 rounded-full border-2 border-red-500/20 border-t-red-500 animate-spin" />
              <div className="absolute inset-2 rounded-full border border-rose-500/30 animate-pulse" />

              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-red-600 to-rose-900 p-0.5 shadow-[0_0_35px_rgba(220,38,38,0.55)]">
                <div className="w-full h-full bg-[#09090C] rounded-2xl flex items-center justify-center p-1.5 overflow-hidden">
                  <Image
                    src="/djp-logo.png"
                    alt="Hotel DJ Palace"
                    width={64}
                    height={64}
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-black tracking-widest text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              HOTEL DJ PALACE
            </h1>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-red-400 font-extrabold mt-1">
              {BRAND.tagline}
            </p>

            <div className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300 text-[10px] font-bold shadow-sm">
              <span>Light House Baliapanda Road • Puri</span>
            </div>

            <div className="w-48 sm:w-56 h-1.5 bg-white/10 rounded-full overflow-hidden mt-6 shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-rose-400 to-red-600 rounded-full transition-all duration-300 ease-out shadow-[0_0_12px_rgba(239,68,68,0.9)]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-[10px] text-zinc-400 font-medium mt-2.5 tracking-wide animate-pulse flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-red-400" />
              <span>Preparing Luxury Experience...</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function SitePreloader() {
  return (
    <Suspense fallback={null}>
      <PreloaderInternal />
    </Suspense>
  );
}
