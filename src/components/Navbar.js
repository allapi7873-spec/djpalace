'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, User, Calendar, ShieldCheck, MapPin, Wifi } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Rooms & Suites', href: '/rooms' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'About Us', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Top Crimson & Obsidian Announcement Bar */}
      <div className="bg-gradient-to-r from-red-950 via-red-800 to-red-950 text-white text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-6 border-b border-red-500/30 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 font-bold bg-black/50 border border-red-500/40 px-2.5 py-0.5 rounded-full text-[10px] text-red-200">
              <Wifi className="w-2.5 h-2.5 text-red-400 shrink-0" />
              <span>24x7 Free WiFi</span>
            </span>
            <a
              href={BRAND.mapQueryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 hover:text-red-200 text-zinc-200 text-[10px] transition-colors"
            >
              <MapPin className="w-2.5 h-2.5 text-red-400 shrink-0" />
              <span>Light House Baliapanda Road, Puri</span>
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-red-100 font-semibold text-[11px] tracking-wide truncate">
            <span>Suite Rooms</span>
            <span className="text-red-400">•</span>
            <span>Deluxe Rooms</span>
            <span className="text-red-400">•</span>
            <span>Super Deluxe Rooms</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={BRAND.primaryPhoneHref}
              className="inline-flex items-center gap-1 font-bold text-white hover:text-red-200 text-[10px] sm:text-xs transition-colors"
            >
              <Phone className="w-2.5 h-2.5 text-red-300 shrink-0" />
              <span>{BRAND.primaryPhone}</span>
            </a>

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="bg-black/60 hover:bg-black px-2 py-0.5 rounded-md font-bold text-red-300 inline-flex items-center gap-1 text-[10px] border border-red-500/40 transition-colors shrink-0"
              >
                <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Obsidian Glass Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#070709]/95 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.85)] py-2 border-b border-red-900/40'
            : 'bg-[#09090c]/90 backdrop-blur-md py-2.5 border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Brand Logo Emblem */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-red-600 via-red-700 to-black p-[1.5px] shadow-[0_0_18px_rgba(220,38,38,0.45)] group-hover:shadow-[0_0_24px_rgba(239,68,68,0.7)] transition-all shrink-0">
              <div className="w-full h-full bg-[#09090C] rounded-[10px] flex items-center justify-center">
                <span className="font-serif font-black text-xs sm:text-sm tracking-tighter text-white">
                  DJ<span className="text-red-500">P</span>
                </span>
              </div>
            </div>
            <div className="shrink-0">
              <span className="text-base sm:text-lg font-serif font-black text-white tracking-wider group-hover:text-red-400 transition-colors block leading-tight whitespace-nowrap">
                HOTEL DJ PALACE
              </span>
              <p className="text-[9px] sm:text-[10px] font-bold text-red-400 tracking-widest uppercase leading-none whitespace-nowrap">
                {BRAND.tagline}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 shrink-0">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-xs sm:text-sm font-semibold transition-colors relative py-1.5 whitespace-nowrap ${
                    isActive
                      ? 'text-red-400 font-bold'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-red-500 to-rose-600 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-100 bg-zinc-900 hover:bg-zinc-800 border border-red-900/40 transition-all shrink-0 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/5 border border-white/10 transition-all shrink-0 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>Login</span>
              </Link>
            )}

            <Link
              href="/rooms"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 via-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-[0_4px_20px_rgba(220,38,38,0.45)] hover:shadow-[0_6px_25px_rgba(239,68,68,0.65)] transition-all transform active:scale-95 shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Book Now</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
