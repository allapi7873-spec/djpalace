'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Camera,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Maximize2,
  BedDouble,
  ArrowRight,
  Filter,
} from 'lucide-react';

export default function GalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Initial load + smart focus refresh (eliminates wasteful 5s background polling)
  useEffect(() => {
    let lastFetchTime = 0;
    const fetchGallery = (force = false) => {
      const now = Date.now();
      if (!force && now - lastFetchTime < 45000) return;
      lastFetchTime = now;

      fetch('/api/gallery')
        .then((res) => res.json())
        .then((data) => {
          if (data.photos && Array.isArray(data.photos)) {
            setPhotos(data.photos);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };

    fetchGallery(true);
    const onFocus = () => fetchGallery(false);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  // Compute available categories
  const categories = ['All', ...new Set(photos.map((p) => p.category || 'Rooms'))];

  // Filtered photos
  const filteredPhotos =
    activeCategory === 'All'
      ? photos
      : photos.filter((p) => (p.category || 'Rooms').toLowerCase() === activeCategory.toLowerCase());

  // Lightbox navigation with Android Back Button & PWA safety
  const openLightbox = (index) => {
    setLightboxIndex(index);
    if (typeof window !== 'undefined') {
      window.history.pushState({ galleryLightboxOpen: true }, '');
    }
  };

  const closeLightbox = () => {
    if (typeof window !== 'undefined' && window.history.state?.galleryLightboxOpen) {
      window.history.back();
    } else {
      setLightboxIndex(null);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      if (lightboxIndex !== null) {
        setLightboxIndex(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [lightboxIndex]);
  const nextImage = (e) => {
    e?.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev + 1) % filteredPhotos.length);
    }
  };
  const prevImage = (e) => {
    e?.stopPropagation();
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
    }
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  // Schema.org ImageGallery Structured Data for Google SEO Image Indexing
  const imageGallerySchema = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: 'Hotel DJ Palace Photo Gallery - Puri Odisha',
    description:
      'Official photo gallery of Hotel DJ Palace on Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. View Suite Rooms, Deluxe Rooms, Super Deluxe Rooms & modern amenities.',
    url: 'https://djpalace.vercel.app/gallery',
    image: photos.map((p) => ({
      '@type': 'ImageObject',
      contentUrl: p.url.startsWith('http') ? p.url : `https://djpalace.vercel.app${p.url}`,
      name: p.title || 'Hotel DJ Palace Luxury Stay',
      description: p.altText || `${p.title} - Hotel DJ Palace Puri Odisha`,
    })),
  };

  return (
    <div className="bg-[#070709] text-zinc-100 min-h-screen py-10 pb-28">
      {/* Google SEO Structured Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageGallerySchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-red-950/60 border border-red-700/50 text-red-300 text-xs font-bold">
            <Camera className="w-4 h-4 text-red-400" />
            <span>Official Photo Gallery & Visual Tour</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white tracking-tight">
            Glimpse of <span className="red-gradient-text">Hotel DJ Palace</span>
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Explore our Suite Rooms, Super Deluxe Rooms, Deluxe Rooms, and modern attached washrooms at Light House Baliapanda Road, Puri - 752001.
          </p>
        </div>

        {/* Category Filter Pills (Smooth 1-line horizontal slider on mobile, centered on desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 px-1 justify-start sm:justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-red-600 text-white shadow-md shadow-red-950/50 scale-102'
                  : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="py-20 flex justify-center items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600"></div>
          </div>
        )}

        {/* Photos Grid - Pinterest / Staggered Masonry Collage (Random Heights in 2-Columns on Mobile!) */}
        {!loading && (
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-2.5 sm:gap-4 space-y-2.5 sm:space-y-4">
            {filteredPhotos.map((item, idx) => {
              // Varied organic aspect ratios for natural Pinterest-style staggered mosaic
              const aspectRatios = [
                'aspect-[3/4]',    // Tall portrait
                'aspect-square',   // Square
                'aspect-[4/5]',    // Medium portrait
                'aspect-[16/11]',  // Landscape
                'aspect-[3/4]',    // Tall portrait
                'aspect-square',   // Square
                'aspect-[4/5]',    // Medium portrait
              ];
              const aspectClass = aspectRatios[idx % aspectRatios.length];

              return (
                <div
                  key={item._id || idx}
                  onClick={() => openLightbox(idx)}
                  className={`break-inside-avoid group relative ${aspectClass} rounded-2xl sm:rounded-3xl overflow-hidden shadow-obsidian hover:shadow-luxury border border-red-900/40 bg-zinc-950 cursor-pointer transition-all duration-300 transform active:scale-98`}
                >
                  <Image
                    src={item.url}
                    alt={item.altText || `${item.title} - Hotel DJ Palace Puri Odisha`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 opacity-95 group-hover:opacity-100"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    loading="lazy"
                  />

                  {/* Top Category Badge */}
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10">
                    <span className="bg-slate-950/80 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs shadow-md border border-white/10">
                      {item.category || 'Rooms'}
                    </span>
                  </div>

                  {/* Quick Expand Icon on Mobile */}
                  <div className="absolute top-2 right-2 sm:hidden bg-black/40 backdrop-blur-xs text-white p-1 rounded-full shadow-xs">
                    <Maximize2 className="w-3 h-3" />
                  </div>

                  {/* Hover/Tap Overlay with Image Title & Details */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4 text-white">
                    <div className="flex items-end justify-between gap-1">
                      <div>
                        <h3 className="text-xs sm:text-sm font-serif font-bold text-white line-clamp-1">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="text-[10px] sm:text-[11px] text-red-200/90 line-clamp-1 mt-0.5">
                            {item.caption}
                          </p>
                        )}
                      </div>
                      <div className="w-7 h-7 rounded-full bg-red-600 text-white hidden sm:flex items-center justify-center shrink-0 shadow-md">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Fullscreen Lightbox Modal */}
        {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
          <div
            onClick={closeLightbox}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Close Preview"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Left Nav Button */}
            <button
              onClick={prevImage}
              className="absolute left-3 sm:left-6 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Previous Photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Right Nav Button */}
            <button
              onClick={nextImage}
              className="absolute right-3 sm:right-6 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Next Photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Lightbox Content Container */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
            >
              <div className="relative w-full h-[60vh] sm:h-[72vh] rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src={filteredPhotos[lightboxIndex].url}
                  alt={
                    filteredPhotos[lightboxIndex].altText ||
                    `${filteredPhotos[lightboxIndex].title} - Hotel DJ Palace Puri Odisha`
                  }
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              {/* Photo Caption & CTA Bar */}
              <div className="mt-4 w-full bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-red-400 text-xs font-bold uppercase tracking-wider">
                      {filteredPhotos[lightboxIndex].category || 'Rooms'}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-400">
                      {lightboxIndex + 1} / {filteredPhotos.length}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-white mt-0.5">
                    {filteredPhotos[lightboxIndex].title}
                  </h2>
                  {filteredPhotos[lightboxIndex].caption && (
                    <p className="text-xs text-gray-300 mt-0.5">
                      {filteredPhotos[lightboxIndex].caption}
                    </p>
                  )}
                </div>

                <Link
                  href="/rooms"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg transition-transform active:scale-95 shrink-0"
                >
                  <BedDouble className="w-4 h-4" />
                  <span>Reserve a Room</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Booking CTA */}
        <div className="bg-gradient-to-r from-red-900 via-red-700 to-rose-900 rounded-3xl p-8 sm:p-12 text-white text-center space-y-4 shadow-luxury-lg border border-red-500/30">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 border border-red-400/30 text-red-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Best Rates Guaranteed
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-black">
            Ready to Experience Hotel DJ Palace?
          </h2>
          <p className="text-red-100 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Book directly through our official website for Suite, Deluxe &amp; Super Deluxe rooms with 24x7 Free WiFi and verified invoices.
          </p>
          <div className="pt-2">
            <Link
              href="/rooms"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#070709] hover:bg-black border border-red-500/40 text-white font-bold text-xs sm:text-sm shadow-xl transition-transform active:scale-95"
            >
              <Calendar className="w-4 h-4 text-red-400" />
              <span>Book Your Luxury Stay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
