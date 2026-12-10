'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
      {/* Top Red & Black Luxury Announcement Bar */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-black text-white text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-6 shadow-xs overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 font-bold bg-black/35 px-2.5 py-0.5 rounded-full text-[10px] text-white border border-white/20">
              <Wifi className="w-2.5 h-2.5 text-red-200 shrink-0" />
              <span>24x7 Free WiFi</span>
            </span>
            <a
              href={BRAND.mapQueryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 hover:underline text-red-100 text-[10px]"
            >
              <MapPin className="w-2.5 h-2.5 shrink-0" />
              <span>Light House Baliapanda Road, Puri</span>
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-white font-semibold text-[11px] tracking-wide truncate">
            <span>Suite Rooms</span>
            <span className="text-red-300">•</span>
            <span>Deluxe Rooms</span>
            <span className="text-red-300">•</span>
            <span>Super Deluxe Rooms</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={BRAND.primaryPhoneHref}
              className="inline-flex items-center gap-1 font-bold hover:text-red-200 text-[10px] sm:text-xs transition-colors"
            >
              <Phone className="w-2.5 h-2.5 text-red-200 shrink-0" />
              <span>{BRAND.primaryPhone}</span>
            </a>

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded-md font-bold text-white inline-flex items-center gap-1 text-[10px] border border-white/30 transition-colors shrink-0"
              >
                <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main White Sticky Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md py-1.5 sm:py-2 border-b border-red-100'
            : 'bg-white py-2 sm:py-2.5 border-b border-red-100 shadow-2xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 overflow-hidden rounded-xl border border-red-200 shadow-xs bg-white p-0.5 shrink-0">
              <Image
                src="/djp-logo.png"
                alt="Hotel DJ Palace Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="shrink-0">
              <span className="text-base sm:text-lg font-serif font-black text-black tracking-tight group-hover:text-red-600 transition-colors block leading-tight whitespace-nowrap">
                HOTEL <span className="text-red-600">DJ PALACE</span>
              </span>
              <p className="text-[9px] sm:text-[10px] font-bold text-red-700 tracking-widest uppercase leading-none whitespace-nowrap">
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
                  className={`text-xs sm:text-sm font-semibold transition-colors relative py-1 whitespace-nowrap ${
                    isActive
                      ? 'text-red-600 font-bold'
                      : 'text-gray-900 hover:text-red-600'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 rounded-full" />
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
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-black bg-red-50 hover:bg-red-100 border border-red-200 transition-all shadow-2xs shrink-0 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-900 hover:text-red-600 hover:bg-red-50 border border-gray-200 transition-all shrink-0 whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>Login</span>
              </Link>
            )}

            <Link
              href="/rooms"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 shadow-sm hover:shadow transition-all transform active:scale-95 shrink-0 whitespace-nowrap"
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
