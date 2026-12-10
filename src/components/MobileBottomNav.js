'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BedDouble, Images, User, PhoneCall } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function MobileBottomNav() {
  const pathname = usePathname();

  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/booking-confirmation') ||
    (pathname.startsWith('/rooms/') && pathname !== '/rooms')
  ) {
    return null;
  }

  const items = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Rooms', href: '/rooms', icon: BedDouble },
    { name: 'Gallery', href: '/gallery', icon: Images },
    { name: 'Account', href: '/dashboard', icon: User },
    { name: 'Call Us', href: BRAND.primaryPhoneHref, icon: PhoneCall, isExternal: true },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090C]/95 backdrop-blur-xl border-t border-red-900/50 shadow-[0_-8px_25px_rgba(0,0,0,0.85)] px-2 py-1.5 safe-area-bottom">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = !item.isExternal && (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)));

          if (item.isExternal) {
            return (
              <a
                key={item.name}
                href={item.href}
                className="flex flex-col items-center justify-center py-1 px-2.5 text-zinc-400 hover:text-red-400 active:scale-90 transition-transform"
              >
                <div className="p-1 rounded-xl">
                  <Icon className="w-5 h-5 text-red-500" />
                </div>
                <span className="text-[10px] font-semibold tracking-tight">{item.name}</span>
              </a>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 active:scale-90 transition-all ${
                isActive ? 'text-red-400' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? 'bg-red-600/20 text-red-400 border border-red-500/30 shadow-sm' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span className={`text-[10px] ${isActive ? 'font-bold text-red-400' : 'font-medium'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
