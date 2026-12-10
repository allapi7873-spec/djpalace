import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import OneSignalInit from '@/components/OneSignalInit';
import SitePreloader from '@/components/SitePreloader';
import { BRAND } from '@/lib/brand';

export const metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'DJP Admin',
  },
  title: {
    default: 'Hotel DJ Palace | Suite, Deluxe & Super Deluxe Rooms | Baliapanda Road, Puri',
    template: '%s | Hotel DJ Palace Puri',
  },
  description:
    'Welcome to Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Book luxury Suite Rooms, Super Deluxe Rooms, and Deluxe Rooms with 24x7 Free WiFi, 24/7 hot water, and instant online booking.',
  keywords: [
    'Hotel DJ Palace',
    'Hotel DJ Palace Puri',
    'Hotels in Baliapanda Road Puri',
    'Hotel near Light House Puri',
    'Hotel near Kriyayogo Asram Puri',
    'Suite Rooms in Puri',
    'Super Deluxe Rooms Puri',
    'Deluxe Rooms Puri 752001',
    '24x7 Free WiFi Hotel Puri',
    'Best Luxury Hotel in Puri Odisha',
  ],
  authors: [{ name: BRAND.name }],
  creator: BRAND.name,
  openGraph: {
    title: 'Hotel DJ Palace | Luxury Suite & Super Deluxe Rooms in Puri',
    description:
      'Stay at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Suite, Deluxe & Super Deluxe rooms with 24x7 Free WiFi.',
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    images: [
      {
        url: '/rooms/room-1.jpg',
        width: 1200,
        height: 630,
        alt: 'Hotel DJ Palace Puri Luxury Rooms & Suites',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hotel DJ Palace | Puri - 752001',
    description: 'Suite Rooms, Deluxe Rooms, Super Deluxe Rooms & 24x7 Free WiFi in Puri.',
    images: ['/rooms/room-1.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: BRAND.name,
    image: `${BRAND.siteUrl}/rooms/room-1.jpg`,
    '@id': BRAND.siteUrl,
    url: BRAND.siteUrl,
    telephone: '+917008048190',
    email: BRAND.email,
    priceRange: '₹1800 - ₹4500',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Light House Baliapanda Road, Near Kriyayogo Asram',
      addressLocality: 'Puri',
      addressRegion: 'Odisha',
      postalCode: '752001',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 19.7945,
      longitude: 85.8147,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: '24x7 Free WiFi', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Suite Rooms', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Super Deluxe Rooms', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Deluxe Rooms', value: true },
    ],
    contactPoint: BRAND.phones.map((p) => ({
      '@type': 'ContactPoint',
      telephone: p.display,
      contactType: 'reservations',
      areaServed: 'IN',
    })),
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '142',
    },
  };

  return (
    <html lang="en" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
        <meta name="theme-color" content="#dc2626" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="DJP Admin" />
        <link rel="icon" href="/djp-logo.png" />
        <link rel="apple-touch-icon" href="/djp-logo.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preload" as="image" href="/djp-logo.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#070709] text-zinc-100 antialiased selection:bg-red-600/40 selection:text-white">
        <SitePreloader />
        <OneSignalInit />
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <MobileBottomNav />
      </body>
    </html>
  );
}
