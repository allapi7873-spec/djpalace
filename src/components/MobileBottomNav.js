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
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-red-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5 safe-area-bottom">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = !item.isExternal && (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)));

          if (item.isExternal) {
            return (
              <a
                key={item.name}
                href={item.href}
                className="flex flex-col items-center justify-center py-1 px-2.5 text-gray-800 hover:text-red-600 active:scale-90 transition-transform"
              >
                <div className="p-1 rounded-xl">
                  <Icon className="w-5 h-5 text-red-600" />
                </div>
                <span className="text-[10px] font-bold tracking-tight text-black">{item.name}</span>
              </a>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 active:scale-90 transition-all ${
                isActive ? 'text-red-600' : 'text-gray-700 hover:text-black'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? 'bg-red-50 text-red-600 border border-red-200 shadow-2xs' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span className={`text-[10px] ${isActive ? 'font-bold text-red-600' : 'font-semibold text-gray-800'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
