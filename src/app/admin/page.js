'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  BedDouble,
  Calendar,
  Settings,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  Phone,
  Mail,
  LogOut,
  Sparkles,
  DollarSign,
  AlertCircle,
  Eye,
  RefreshCw,
  LayoutDashboard,
  Search,
  Upload,
  Image as ImageIcon,
  MessageSquare,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
  Star,
  MapPin,
  CheckCheck,
  Smartphone,
  Download,
  ChevronLeft,
  Lock,
  Unlock,
  CalendarDays,
  IndianRupee,
  RotateCcw,
} from 'lucide-react';
import {
  getISTDateStr,
  getISTNowParts,
  addDaysToDateStr,
  formatISTDate,
  formatISTDateTime,
  getRoomPriceForDate,
  getMsUntilNextISTMidnight,
  sanitizeDatePrices,
} from '@/lib/istDate';

export default function AdminDashboardPage() {
  const router = useRouter();

  // Navigation: 'overview' | 'bookings' | 'rooms' | 'settings'
  const [activeSection, setActiveSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // User & Data states
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [settingsData, setSettingsData] = useState({
    hotelName: 'Hotel DJ Palace',
    upiId: 'djpalace@upi',
    upiPayeeName: 'Hotel DJ Palace',
    phone: '+91 70080 48190',
    email: 'djpalace01@gmail.com',
    address: 'Light House Baliapanda Road, Near Kriyayogo Asram, Puri, Odisha 752001',
    googleBusinessLink: 'https://www.google.com/maps/search/?api=1&query=Hotel+DJ+Palace+Light+House+Baliapanda+Road+Near+Kriyayogo+Asram+Puri+752001',
    oneSignalAppId: '',
  });

  // Filter & Search states for Bookings
  const [bookingFilter, setBookingFilter] = useState('all'); // 'all', 'pending', 'confirmed', 'cancelled'
  const [bookingSearch, setBookingSearch] = useState('');
  const [copiedText, setCopiedText] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Gallery Management States (Cloudinary & Google SEO)
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [galleryFormData, setGalleryFormData] = useState({
    title: '',
    category: 'Rooms',
    altText: '',
    caption: '',
    imageData: '',
  });
  const galleryFileInputRef = useRef(null);
  const [viewingGalleryPhoto, setViewingGalleryPhoto] = useState(null);

  // Gallery Photo Fullscreen Viewer with Android Back Button & PWA Safety
  const openGalleryPhotoViewer = (photo) => {
    setViewingGalleryPhoto(photo);
    if (typeof window !== 'undefined') {
      window.history.pushState({ adminPhotoViewerOpen: true }, '');
    }
  };

  const closeGalleryPhotoViewer = () => {
    if (typeof window !== 'undefined' && window.history.state?.adminPhotoViewerOpen) {
      window.history.back();
    } else {
      setViewingGalleryPhoto(null);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      if (viewingGalleryPhoto) {
        setViewingGalleryPhoto(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [viewingGalleryPhoto]);

  // Add / Edit Room Modal State
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [isSubmittingRoom, setIsSubmittingRoom] = useState(false);
  const [roomFormData, setRoomFormData] = useState({
    name: '',
    roomType: 'Deluxe Room',
    isAC: true,
    hasTV: true,
    description: '',
    fullPrice: '',
    advancePrice: '',
    baseGuests: 2,
    maxGuests: 4,
    extraGuestPrice: 500,
    bedType: 'King Size Bed',
    amenities: [],
    images: [],
    isAvailable: true,
    isFeatured: false,
    bookedDates: [],
    datePrices: {},
  });

  // Live India/Kolkata IST Today state (auto-updates at 12:00 AM IST midnight)
  const [istToday, setIstToday] = useState(() => getISTDateStr());

  useEffect(() => {
    let timerId;
    const scheduleMidnightTick = () => {
      const ms = getMsUntilNextISTMidnight();
      timerId = setTimeout(() => {
        setIstToday(getISTDateStr());
        scheduleMidnightTick();
      }, ms);
    };
    scheduleMidnightTick();
    return () => clearTimeout(timerId);
  }, []);

  // Room Calendar & Booked Dates + Price Manager Modal State
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [calendarMode, setCalendarMode] = useState('price'); // 'price' | 'booked'
  const [selectedRoomForCalendar, setSelectedRoomForCalendar] = useState(null);
  const [calendarBookedDates, setCalendarBookedDates] = useState([]);
  const [calendarDatePrices, setCalendarDatePrices] = useState({});
  const [calendarCurrentDate, setCalendarCurrentDate] = useState(() => {
    const now = getISTNowParts();
    return new Date(now.year, now.monthIndex, 1);
  });
  const [isSavingCalendar, setIsSavingCalendar] = useState(false);
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [priceStart, setPriceStart] = useState('');
  const [priceEnd, setPriceEnd] = useState('');
  const [customFullInput, setCustomFullInput] = useState('');
  const [customAdvInput, setCustomAdvInput] = useState('');
  const [priceInputDirty, setPriceInputDirty] = useState(false);

  const fileInputRef = useRef(null);
  const [isCompressingImages, setIsCompressingImages] = useState(false);

  // Master Amenities list (editable, deletable & expandable by Admin)
  const defaultMasterAmenities = [
    'Free High-Speed Wi-Fi',
    'Air Conditioning (AC)',
    '24/7 Hot Water Geyser',
    'Smart LED TV',
    'Near Light House & Puri Beach',
    'Super King Bed',
    'Dedicated Room Service',
    'Power Backup 24/7',
    'Attached Modern Bathroom',
    'Organic Bath Toiletries',
    'Daily Housekeeping',
  ];

  const [availableAmenities, setAvailableAmenities] = useState(defaultMasterAmenities);
  const [newAmenityInput, setNewAmenityInput] = useState('');
  const [editingAmenityIndex, setEditingAmenityIndex] = useState(null);
  const [editingAmenityText, setEditingAmenityText] = useState('');

  // PWA Mobile App Install State
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isStandaloneMode =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsStandalone(isStandaloneMode);

      const handleBeforeInstall = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstall);
      return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    }
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsStandalone(true);
      }
    } else {
      setShowInstallHelp(true);
    }
  };

  // Universal authenticated fetch helper for Admin panel (resilient across cookies & localStorage)
  const adminFetch = (url, options = {}) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('rs_auth_token') : null;
    const headers = {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    return fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  };

  // Load all initial data in parallel
  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      // 1. Session verification
      const meRes = await adminFetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meData.user || meData.user.role !== 'admin') {
        window.location.replace('/admin/login');
        return;
      }
      if (meData.token) {
        localStorage.setItem('rs_auth_token', meData.token);
      }
      setUser(meData.user);

      // 2. Fetch all collections in parallel
      const [bRes, rRes, sRes, gRes] = await Promise.all([
        adminFetch('/api/admin/bookings').then((r) => r.json()).catch(() => ({})),
        adminFetch('/api/rooms').then((r) => r.json()).catch(() => ({})),
        adminFetch('/api/admin/settings').then((r) => r.json()).catch(() => ({})),
        adminFetch('/api/gallery').then((r) => r.json()).catch(() => ({})),
      ]);

      if (bRes.bookings) setBookings(bRes.bookings);
      if (rRes.rooms) setRooms(rRes.rooms);
      if (gRes.photos) setGalleryPhotos(gRes.photos);
      if (sRes.settings) {
        setSettingsData(sRes.settings);
        if (Array.isArray(sRes.settings.availableAmenities) && sRes.settings.availableAmenities.length > 0) {
          setAvailableAmenities(sRes.settings.availableAmenities);
        }
      }
    } catch (err) {
      console.error('Data load error:', err);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // Bandwidth-safe live background sync (every 20s ONLY when Admin tab is open & active; uses ?lite=1 so room images aren't re-downloaded)
    const syncActive = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      Promise.all([
        adminFetch('/api/admin/bookings').then((r) => r.json()).catch(() => ({})),
        adminFetch('/api/rooms?lite=1').then((r) => r.json()).catch(() => ({})),
      ])
        .then(([bRes, rRes]) => {
          if (bRes.bookings) setBookings(bRes.bookings);
          if (rRes.rooms) {
            setRooms((prev) =>
              rRes.rooms.map((liteRoom) => {
                const existing = prev.find((p) => String(p._id) === String(liteRoom._id));
                return existing ? { ...existing, ...liteRoom, images: existing.images } : liteRoom;
              })
            );
          }
        })
        .catch(() => {});
    };

    const interval = setInterval(syncActive, 20000);
    window.addEventListener('focus', syncActive);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncActive);
    };
  }, [router]);

  const notify = (msg) => {
    setSuccessNotice(msg);
    setTimeout(() => setSuccessNotice(''), 3500);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(''), 2500);
  };

  const handleLogout = async () => {
    await adminFetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  // -------------------------------------------------------------
  // BOOKINGS ACTIONS (Verify / Cancel)
  // -------------------------------------------------------------
  const handleVerifyBooking = async (id, status) => {
    const isConfirm = status === 'confirmed';
    const proceed = window.confirm(
      isConfirm
        ? 'Have you verified the customer UPI payment? Confirming will issue their official invoice and automatically mark these dates as BOOKED on the website calendar.'
        : 'Are you sure you want to cancel this booking? This will free up the dates on the website calendar.'
    );
    if (!proceed) return;

    try {
      const res = await adminFetch(`/api/admin/bookings/${id}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        notify(
          isConfirm
            ? '✓ Booking Confirmed & Room Dates Marked as Booked on Website!'
            : 'Booking Cancelled & Dates Freed Up on Website.'
        );
        loadData();
      } else {
        alert(data.error || 'Action failed');
      }
    } catch (e) {
      alert('Error updating booking: ' + e.message);
    }
  };

  // -------------------------------------------------------------
  // DIRECT IMAGE UPLOAD & CLIENT COMPRESSION
  // -------------------------------------------------------------
  const handleImageFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setIsCompressingImages(true);

    try {
      const compressedUrls = await Promise.all(
        files.map((file) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
              const img = document.createElement('img');
              img.src = event.target.result;
              img.onload = () => {
                // Auto resize to crisp web HD max 960px maintaining aspect ratio (ultra light WebP ~35-70KB)
                const maxDim = 960;
                let width = img.width;
                let height = img.height;
                if (width > height && width > maxDim) {
                  height = Math.round((height * maxDim) / width);
                  width = maxDim;
                } else if (height > maxDim) {
                  width = Math.round((width * maxDim) / height);
                  height = maxDim;
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                // Prefer compact WebP (fallback JPEG) so each photo uses ~70% less bandwidth
                let dataUrl = canvas.toDataURL('image/webp', 0.76);
                if (!dataUrl.startsWith('data:image/webp')) {
                  dataUrl = canvas.toDataURL('image/jpeg', 0.76);
                }
                resolve(dataUrl);
              };
              img.onerror = (err) => reject(err);
            };
            reader.onerror = (err) => reject(err);
          });
        })
      );

      // Upload each compressed photo directly to Cloudinary
      let usedFallback = false;
      const uploadedCloudinaryUrls = await Promise.all(
        compressedUrls.map(async (dataUrl) => {
          try {
            const upRes = await adminFetch('/api/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                image: dataUrl,
                folder: 'djpalace/rooms',
                title: roomFormData.name || 'Hotel DJ Palace Room',
              }),
            });
            const upData = await upRes.json();
            if (upRes.ok && upData.url) {
              return upData.url.includes('/upload/')
                ? upData.url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/')
                : upData.url;
            }
            usedFallback = true;
            return dataUrl;
          } catch {
            usedFallback = true;
            return dataUrl;
          }
        })
      );

      setRoomFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedCloudinaryUrls],
      }));
      notify(
        usedFallback
          ? `✓ ${uploadedCloudinaryUrls.length} WebP Photo(s) compressed & attached (Check Cloudinary API key upload permissions)`
          : `✓ ${uploadedCloudinaryUrls.length} Photo(s) uploaded to Cloudinary CDN!`
      );
    } catch (err) {
      alert('Image upload failed: ' + err.message);
    } finally {
      setIsCompressingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    if (typeof window !== 'undefined') {
      const ok = window.confirm('Are you sure you want to remove this photo from this room?');
      if (!ok) return;
    }
    setRoomFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
    notify('Photo removed from room preview');
  };

  // -------------------------------------------------------------
  // GALLERY MANAGEMENT ACTIONS (Cloudinary & Google SEO)
  // -------------------------------------------------------------
  const openAddGalleryModal = () => {
    setGalleryFormData({
      title: '',
      category: 'Rooms',
      altText: '',
      caption: '',
      imageData: '',
    });
    setShowGalleryModal(true);
  };

  const handleGalleryFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = document.createElement('img');
      img.src = event.target.result;
      img.onload = () => {
        const maxDim = 1600;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        const defaultTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setGalleryFormData((prev) => ({
          ...prev,
          imageData: dataUrl,
          title: prev.title || defaultTitle,
          altText:
            prev.altText ||
            `${prev.title || defaultTitle} - Hotel DJ Palace Puri Odisha Light House Baliapanda Road Puri`,
        }));
      };
    };
    reader.readAsDataURL(file);
  };

  const handleSaveGalleryPhoto = async (e) => {
    e.preventDefault();
    if (!galleryFormData.imageData) {
      alert('Please select a photo to upload');
      return;
    }
    if (!galleryFormData.title.trim()) {
      alert('Please enter a photo title');
      return;
    }

    setIsUploadingGallery(true);
    try {
      // 1. Upload to Cloudinary via server endpoint
      const uploadRes = await adminFetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: galleryFormData.imageData,
          folder: 'djpalace/gallery',
          title: galleryFormData.title,
        }),
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || 'Failed to upload photo to Cloudinary');
      }

      // 2. Save metadata to Database
      const saveRes = await adminFetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: galleryFormData.title.trim(),
          url: uploadData.url,
          publicId: uploadData.publicId,
          category: galleryFormData.category,
          altText:
            galleryFormData.altText.trim() ||
            `${galleryFormData.title.trim()} - Hotel DJ Palace Puri Odisha Light House Baliapanda Road Puri`,
          caption: galleryFormData.caption.trim(),
        }),
      });

      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(saveData.error || 'Failed to save photo metadata');
      }

      setGalleryPhotos((prev) => [saveData.photo, ...prev]);
      setShowGalleryModal(false);
      notify('✓ Photo uploaded to Cloudinary & indexed in Google Image Sitemap!');
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleDeleteGalleryPhoto = async (id, publicId, title) => {
    const ok = window.confirm(`Are you sure you want to delete "${title || 'this photo'}" from the gallery?`);
    if (!ok) return;

    try {
      const res = await adminFetch(`/api/gallery/${encodeURIComponent(id)}?publicId=${encodeURIComponent(publicId || '')}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setGalleryPhotos((prev) =>
          prev.filter((p) => String(p._id) !== String(id) && p.url !== id && (publicId ? p.publicId !== publicId : true))
        );
        notify('✓ Photo deleted from gallery and Cloudinary.');
        if (viewingGalleryPhoto && (String(viewingGalleryPhoto._id) === String(id) || viewingGalleryPhoto.url === id)) {
          closeGalleryPhotoViewer();
        }
      } else {
        alert(data.error || 'Failed to delete photo');
      }
    } catch (err) {
      alert('Error deleting photo: ' + err.message);
    }
  };

  const handleMakeCoverPhoto = (indexToCover) => {
    setRoomFormData((prev) => {
      const selected = prev.images[indexToCover];
      const rest = prev.images.filter((_, idx) => idx !== indexToCover);
      return {
        ...prev,
        images: [selected, ...rest],
      };
    });
    notify('✓ Set as primary cover photo');
  };

  const toggleAmenity = (amenity) => {
    setRoomFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleAddNewAmenity = async () => {
    const trimmed = newAmenityInput.trim();
    if (!trimmed) return;
    if (availableAmenities.includes(trimmed)) {
      alert('This amenity is already in the list.');
      return;
    }
    const updated = [...availableAmenities, trimmed];
    setAvailableAmenities(updated);
    // Auto-select for current room being edited/added
    setRoomFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(trimmed) ? prev.amenities : [...prev.amenities, trimmed],
    }));
    setNewAmenityInput('');
    notify(`✓ Added amenity: "${trimmed}"`);

    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableAmenities: updated }),
      });
    } catch (e) {
      console.warn('Could not persist amenity:', e);
    }
  };

  const handleSaveEditedAmenity = async (idx) => {
    const trimmed = editingAmenityText.trim();
    if (!trimmed) return;
    const oldName = availableAmenities[idx];
    const updated = [...availableAmenities];
    updated[idx] = trimmed;
    setAvailableAmenities(updated);

    // Update room's selected amenities if oldName was selected
    setRoomFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.map((a) => (a === oldName ? trimmed : a)),
    }));
    setEditingAmenityIndex(null);
    setEditingAmenityText('');
    notify(`✓ Updated amenity to: "${trimmed}"`);

    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableAmenities: updated }),
      });
    } catch (e) {
      console.warn('Could not persist amenity update:', e);
    }
  };

  const handleDeleteAmenity = async (amenityToDelete) => {
    const ok = window.confirm(`Remove "${amenityToDelete}" from amenities list?`);
    if (!ok) return;
    const updated = availableAmenities.filter((a) => a !== amenityToDelete);
    setAvailableAmenities(updated);

    // Unselect from current room
    setRoomFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.filter((a) => a !== amenityToDelete),
    }));
    notify(`✓ Removed amenity: "${amenityToDelete}"`);

    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableAmenities: updated }),
      });
    } catch (e) {
      console.warn('Could not persist amenity deletion:', e);
    }
  };

  // -------------------------------------------------------------
  // OPEN ADD / EDIT ROOM MODAL
  // -------------------------------------------------------------
  const openAddRoomModal = () => {
    setEditingRoomId(null);
    setRoomFormData({
      name: '',
      roomType: 'AC Deluxe Room',
      isAC: true,
      hasTV: true,
      description: '',
      fullPrice: '',
      advancePrice: '',
      baseGuests: 2,
      maxGuests: 4,
      extraGuestPrice: 500,
      bedType: 'King Size Bed',
      amenities: [],
      images: [],
      isAvailable: true,
      isFeatured: false,
      bookedDates: [],
      datePrices: {},
    });
    setShowRoomModal(true);
  };

  const openEditRoomModal = (room) => {
    setEditingRoomId(room._id);
    const ac = room.isAC !== undefined ? room.isAC : true;
    const tv = room.hasTV !== undefined ? room.hasTV : true;
    setRoomFormData({
      name: room.name || '',
      slug: room.slug || '',
      roomType: room.roomType || (ac ? 'AC Deluxe Room' : 'Non-AC Budget Room'),
      isAC: ac,
      hasTV: tv,
      description: room.description || '',
      fullPrice: room.fullPrice || '',
      advancePrice: room.advancePrice || '',
      baseGuests: room.baseGuests !== undefined ? room.baseGuests : 2,
      maxGuests: room.maxGuests !== undefined ? room.maxGuests : 0,
      extraGuestPrice: room.extraGuestPrice || 0,
      bedType: room.bedType || 'King Size Bed',
      amenities: Array.isArray(room.amenities) ? room.amenities : [],
      images: Array.isArray(room.images) ? room.images : [],
      isAvailable: room.isAvailable !== undefined ? room.isAvailable : true,
      isFeatured: !!room.isFeatured,
      bookedDates: Array.isArray(room.bookedDates) ? room.bookedDates : [],
      datePrices: sanitizeDatePrices(room.datePrices),
    });
    setShowRoomModal(true);
  };

  // Save (Create or Update) Room
  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!roomFormData.name.trim() || !roomFormData.fullPrice || !roomFormData.advancePrice) {
      alert('Please fill in the Room Name, Full Price, and Advance Token Price.');
      return;
    }

    setIsSubmittingRoom(true);

    try {
      const endpoint = editingRoomId ? `/api/rooms/${editingRoomId}` : '/api/rooms';
      const method = editingRoomId ? 'PUT' : 'POST';

      const acValue = roomFormData.isAC !== undefined ? !!roomFormData.isAC : true;
      const tvValue = roomFormData.hasTV !== undefined ? !!roomFormData.hasTV : true;

      const fixedAmenities = [
        'Free High-Speed Wi-Fi',
        '24/7 Hot Water Geyser',
        'Private Attached Bathroom',
        '24/7 Electricity Backup',
        'Near Light House & Puri Beach',
        'Dedicated 24/7 Room Service',
        ...(acValue ? ['Air Conditioned (AC)'] : ['Ceiling Fan Cooling (Non-AC)']),
        ...(tvValue ? ['Smart LED TV'] : []),
      ];

      const autoDescription =
        roomFormData.description?.trim() ||
        `${roomFormData.name.trim()} at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Features ${
          acValue ? 'cooling Air Conditioning' : 'cooling ceiling fan ventilation'
        }, private attached bathroom with 24/7 hot water geyser, free high-speed Wi-Fi, and live temple rooftop view.`;

      const baseGuestsNum = Number(roomFormData.baseGuests) || 2;
      const maxGuestsNum = Number(roomFormData.maxGuests) || 0;
      const extraPriceNum = maxGuestsNum > baseGuestsNum ? Number(roomFormData.extraGuestPrice) || 0 : 0;

      const baseSlug = roomFormData.slug || roomFormData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const payload = {
        ...roomFormData,
        slug: baseSlug,
        roomType: roomFormData.roomType || (acValue ? 'AC Deluxe Room' : 'Non-AC Budget Room'),
        isAC: acValue,
        hasTV: tvValue,
        description: autoDescription,
        fullPrice: Number(roomFormData.fullPrice),
        advancePrice: Number(roomFormData.advancePrice),
        baseGuests: baseGuestsNum,
        maxGuests: maxGuestsNum,
        extraGuestPrice: extraPriceNum,
        amenities: fixedAmenities,
        images:
          roomFormData.images.length > 0
            ? roomFormData.images
            : ['/hero-pc.png'],
      };

      const res = await adminFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        const savedRoom = data.room || { ...payload, _id: editingRoomId || ('room_' + Date.now()) };
        setRooms((prev) => {
          if (editingRoomId) {
            return prev.map((r) =>
              String(r._id) === String(editingRoomId) || r.slug === editingRoomId ? savedRoom : r
            );
          } else {
            return [savedRoom, ...prev];
          }
        });
        setShowRoomModal(false);
        notify(
          editingRoomId
            ? '✓ Room Updated & Published to Live Site!'
            : '✓ New Room Added & Published to Live Site!'
        );
        loadData();
      } else {
        alert(data.error || 'Failed to save room');
      }
    } catch (err) {
      alert('Error saving room: ' + err.message);
    } finally {
      setIsSubmittingRoom(false);
    }
  };

  // Delete Room
  const handleDeleteRoom = async (id, roomName) => {
    const ok = window.confirm(`Are you sure you want to permanently delete "${roomName}"?`);
    if (!ok) return;

    try {
      const res = await adminFetch(`/api/rooms/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setRooms((prev) => prev.filter((r) => String(r._id) !== String(id) && r.slug !== id));
        notify('✓ Room deleted successfully');
        loadData();
      } else {
        alert(data.error || 'Failed to delete room');
      }
    } catch (err) {
      alert('Error deleting room: ' + err.message);
    }
  };

  // -------------------------------------------------------------
  // ROOM CALENDAR: BOOKED DATES & DATE-WISE PRICING MANAGER
  // -------------------------------------------------------------
  const openRoomCalendarModal = (room, initialMode = 'price') => {
    const now = getISTNowParts();
    setSelectedRoomForCalendar(room);
    setCalendarMode(initialMode);
    setCalendarBookedDates(Array.isArray(room.bookedDates) ? [...room.bookedDates] : []);
    setCalendarDatePrices(sanitizeDatePrices(room.datePrices));
    setCalendarCurrentDate(new Date(now.year, now.monthIndex, 1));
    setRangeStart('');
    setRangeEnd('');
    setPriceStart(now.dateStr);
    setPriceEnd(now.dateStr);
    const todayPricing = getRoomPriceForDate(room, now.dateStr);
    setCustomFullInput(String(todayPricing.fullPrice || room.fullPrice || ''));
    setCustomAdvInput(String(todayPricing.advancePrice || room.advancePrice || ''));
    setPriceInputDirty(false);
    setShowCalendarModal(true);
  };

  const toggleDateBooking = (dateStr) => {
    setCalendarBookedDates((prev) => {
      if (prev.includes(dateStr)) {
        return prev.filter((d) => d !== dateStr);
      } else {
        return [...prev, dateStr].sort();
      }
    });
  };

  const handleSelectDateForPricing = (dateStr) => {
    setPriceStart(dateStr);
    setPriceEnd(dateStr);
    const previewRoom = { ...selectedRoomForCalendar, datePrices: calendarDatePrices };
    const effective = getRoomPriceForDate(previewRoom, dateStr);
    setCustomFullInput(String(effective.fullPrice));
    setCustomAdvInput(String(effective.advancePrice));
    setPriceInputDirty(false);
  };

  const handleApplyDatePrice = () => {
    if (!priceStart) {
      alert('Please select a date on the calendar or in From Date.');
      return;
    }
    const endD = priceEnd || priceStart;
    if (priceStart > endD) {
      alert('Start Date must be before or equal to End Date.');
      return;
    }
    const fp = Number(customFullInput);
    const ap =
      customAdvInput === ''
        ? Number(selectedRoomForCalendar?.advancePrice || Math.round(fp * 0.2))
        : Number(customAdvInput);

    if (isNaN(fp) || fp <= 0) {
      alert('Please enter a valid Full Price greater than 0.');
      return;
    }
    if (isNaN(ap) || ap < 0) {
      alert('Please enter a valid Advance Price.');
      return;
    }

    const datesToSet = [];
    let cur = priceStart;
    let guard = 0;
    while (cur && cur <= endD && guard < 365) {
      datesToSet.push(cur);
      cur = addDaysToDateStr(cur, 1);
      guard += 1;
    }

    setCalendarDatePrices((prev) => {
      const next = { ...prev };
      datesToSet.forEach((dStr) => {
        next[dStr] = { fullPrice: fp, advancePrice: ap };
      });
      return next;
    });
    setPriceInputDirty(false);
    notify(`✓ Custom price ₹${fp} (Adv ₹${ap}) set for ${datesToSet.length} date(s)!`);
  };

  const handleResetDatePrice = (dateList = null) => {
    const targets =
      Array.isArray(dateList) && dateList.length > 0
        ? dateList
        : (() => {
            if (!priceStart) return [];
            const endD = priceEnd || priceStart;
            const list = [];
            let cur = priceStart;
            let guard = 0;
            while (cur && cur <= endD && guard < 365) {
              list.push(cur);
              cur = addDaysToDateStr(cur, 1);
              guard += 1;
            }
            return list;
          })();

    if (targets.length === 0) return;

    setCalendarDatePrices((prev) => {
      const next = { ...prev };
      targets.forEach((d) => delete next[d]);
      return next;
    });
    if (selectedRoomForCalendar) {
      setCustomFullInput(String(selectedRoomForCalendar.fullPrice || ''));
      setCustomAdvInput(String(selectedRoomForCalendar.advancePrice || ''));
    }
    setPriceInputDirty(false);
    notify(`↺ Reset ${targets.length} date(s) back to Original Room Price!`);
  };

  const handleApplyRangeBooking = (block = true) => {
    if (!rangeStart || !rangeEnd) {
      alert('Please select both Start Date and End Date for range selection.');
      return;
    }
    if (rangeStart > rangeEnd) {
      alert('Start Date must be before or equal to End Date.');
      return;
    }

    const datesInRange = [];
    let cur = rangeStart;
    let guard = 0;
    while (cur && cur <= rangeEnd && guard < 365) {
      datesInRange.push(cur);
      cur = addDaysToDateStr(cur, 1);
      guard += 1;
    }

    setCalendarBookedDates((prev) => {
      let updated;
      if (block) {
        const set = new Set([...prev, ...datesInRange]);
        updated = Array.from(set).sort();
        notify(`✓ Marked ${datesInRange.length} date(s) as BOOKED`);
      } else {
        updated = prev.filter((d) => !datesInRange.includes(d));
        notify(`✓ Unblocked ${datesInRange.length} date(s)`);
      }
      return updated;
    });
  };

  const handleSaveRoomCalendar = async () => {
    if (!selectedRoomForCalendar) return;
    setIsSavingCalendar(true);
    try {
      let workingDatePrices = { ...calendarDatePrices };
      if (calendarMode === 'price' && priceInputDirty && priceStart) {
        const endD = priceEnd || priceStart;
        const fp = Number(customFullInput);
        const ap =
          customAdvInput === ''
            ? Number(selectedRoomForCalendar?.advancePrice || Math.round(fp * 0.2))
            : Number(customAdvInput);
        if (!isNaN(fp) && fp > 0 && !isNaN(ap) && ap >= 0 && priceStart <= endD) {
          let cur = priceStart;
          let guard = 0;
          while (cur && cur <= endD && guard < 365) {
            workingDatePrices[cur] = { fullPrice: fp, advancePrice: ap };
            cur = addDaysToDateStr(cur, 1);
            guard += 1;
          }
          setCalendarDatePrices(workingDatePrices);
          setPriceInputDirty(false);
        }
      }

      const cleanDatePrices = sanitizeDatePrices(workingDatePrices);
      const { _id, __v, createdAt, updatedAt, ...cleanRoomFields } = selectedRoomForCalendar;
      const res = await adminFetch(`/api/rooms/${selectedRoomForCalendar._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...cleanRoomFields,
          bookedDates: calendarBookedDates,
          datePrices: cleanDatePrices,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRooms((prev) =>
          prev.map((r) =>
            String(r._id) === String(selectedRoomForCalendar._id)
              ? { ...r, bookedDates: calendarBookedDates, datePrices: cleanDatePrices }
              : r
          )
        );
        notify(`✓ Calendar & Pricing saved! Auto-switches at 12:00 AM IST midnight.`);
        setShowCalendarModal(false);
      } else {
        alert(data.error || 'Failed to update calendar & prices');
      }
    } catch (err) {
      alert('Error updating room calendar: ' + err.message);
    } finally {
      setIsSavingCalendar(false);
    }
  };

  // -------------------------------------------------------------
  // SETTINGS SAVE
  // -------------------------------------------------------------
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsData),
      });
      const data = await res.json();
      if (data.success) {
        notify('✓ Property & UPI Settings Saved Successfully!');
      } else {
        alert(data.error || 'Failed to save settings');
      }
    } catch (e) {
      alert('Error saving settings: ' + e.message);
    }
  };

  // -------------------------------------------------------------
  // COMPUTED STATS & FILTERED DATA
  // -------------------------------------------------------------
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const totalRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);

  const filteredBookings = bookings.filter((b) => {
    const matchStatus = bookingFilter === 'all' || b.status === bookingFilter;
    if (!matchStatus) return false;

    if (!bookingSearch.trim()) return true;
    const q = bookingSearch.toLowerCase();
    return (
      (b.bookingId && b.bookingId.toLowerCase().includes(q)) ||
      (b.customerName && b.customerName.toLowerCase().includes(q)) ||
      (b.customerPhone && b.customerPhone.includes(q)) ||
      (b.upiTransactionId && b.upiTransactionId.toLowerCase().includes(q)) ||
      (b.roomName && b.roomName.toLowerCase().includes(q))
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="relative w-16 h-16 mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-red-500/30 animate-ping"></div>
          <div className="w-16 h-16 rounded-full border-4 border-red-500 border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm font-semibold tracking-wide text-red-300">
          Loading Hotel DJ Palace Admin Portal...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col lg:flex-row antialiased">
      {/* Toast Notification */}
      {successNotice && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          <span className="text-sm font-bold">{successNotice}</span>
        </div>
      )}

      {/* ============================================================ */}
      {/* PROFESSIONAL SIDEBAR (DESKTOP & MOBILE DRAWER) */}
      {/* ============================================================ */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white flex flex-col justify-between border-r border-slate-800 shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-xl bg-white p-1 border-2 border-red-400 overflow-hidden shadow-md">
                <Image src="/djp-logo.png" alt="Hotel DJ Palace" fill className="object-contain" />
              </div>
              <div>
                <h1 className="font-serif font-black text-lg tracking-wide text-white leading-tight">
                  HOTEL DJ PALACE
                </h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[11px] font-semibold text-red-400 uppercase tracking-wider">
                    Executive Portal
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <p className="px-3 py-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              Main Navigation
            </p>

            {/* 1. Overview */}
            <button
              onClick={() => {
                setActiveSection('overview');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === 'overview'
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/20 font-black'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard Overview</span>
              </div>
            </button>

            {/* 2. Bookings & UPI Approvals */}
            <button
              onClick={() => {
                setActiveSection('bookings');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === 'bookings'
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/20 font-black'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5" />
                <span>Bookings & UPI</span>
              </div>
              {pendingCount > 0 && (
                <span className="bg-red-500 text-white text-[11px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-sm">
                  {pendingCount} New
                </span>
              )}
            </button>

            {/* 3. Room Management */}
            <button
              onClick={() => {
                setActiveSection('rooms');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === 'rooms'
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/20 font-black'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <BedDouble className="w-5 h-5" />
                <span>Rooms & Photos</span>
              </div>
              <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-lg border border-slate-700">
                {rooms.length}
              </span>
            </button>

            {/* 4. Gallery & Media Management (Cloudinary & Google SEO) */}
            <button
              onClick={() => {
                setActiveSection('gallery');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === 'gallery'
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/20 font-black'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <ImageIcon className="w-5 h-5" />
                <span>Gallery & Media</span>
              </div>
              <span className="bg-slate-800 text-red-300 text-xs px-2 py-0.5 rounded-lg border border-slate-700 font-bold">
                {galleryPhotos.length}
              </span>
            </button>

            {/* 5. Settings */}
            <button
              onClick={() => {
                setActiveSection('settings');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeSection === 'settings'
                  ? 'bg-red-500 text-slate-950 shadow-lg shadow-red-500/20 font-black'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5" />
                <span>Property & UPI Setup</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          {!isStandalone && (
            <button
              onClick={handleInstallApp}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-red-500/20 hover:from-red-500/30 hover:to-red-500/30 text-red-300 text-xs font-bold transition-colors border border-red-500/40 cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-red-400" />
              <span>Install Mobile App</span>
            </button>
          )}

          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-300 hover:text-red-200 text-xs font-bold transition-colors border border-slate-700"
          >
            <Eye className="w-4 h-4" />
            <span>Open Live Website</span>
            <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-bold transition-colors border border-red-900/50"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Logout Admin Session</span>
          </button>

          <div className="text-center pt-2">
            <p className="text-[10px] text-slate-500">
              Hotel DJ Palace Puri • v2.6 Live Suite
            </p>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* ============================================================ */}
      {/* MAIN CONTENT AREA */}
      {/* ============================================================ */}
      <main className="flex-1 lg:pl-72 flex flex-col min-h-screen pb-24 lg:pb-8">
        {/* Top Header Bar - Optimized for Mobile App & Desktop PC */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between shadow-xs">
          {/* Mobile App Left Brand / Desktop Breadcrumb */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile App Icon + Title */}
            <div className="flex lg:hidden items-center gap-2">
              <div className="relative w-7 h-7 rounded-lg overflow-hidden border border-red-300 shadow-2xs shrink-0">
                <Image src="/djp-logo.png" alt="RS" fill className="object-contain" priority />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-black text-sm text-slate-900 tracking-tight">DJP Admin</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Online"></span>
              </div>
            </div>

            {/* Desktop Breadcrumbs */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Admin Panel
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-sm font-black text-slate-800 capitalize">
                {activeSection === 'overview' && 'Dashboard Overview'}
                {activeSection === 'bookings' && 'Guest Bookings & UPI Approvals'}
                {activeSection === 'rooms' && 'Rooms & Photos Management'}
                {activeSection === 'gallery' && 'Gallery & Media (Cloudinary & Google SEO)'}
                {activeSection === 'settings' && 'Property & UPI Settings'}
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {!isStandalone && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-gradient-to-r from-red-500 to-red-500 hover:from-red-400 hover:to-red-400 text-slate-950 text-[11px] sm:text-xs font-black flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Install DJP Admin App on Android"
              >
                <Smartphone className="w-3.5 h-3.5 text-slate-950" />
                <span className="hidden xs:inline">Install</span>
                <span>App</span>
              </button>
            )}

            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Refresh live data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-red-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {activeSection === 'rooms' && (
              <button
                onClick={openAddRoomModal}
                className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 text-xs font-black flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">+ Add Room</span>
                <span className="sm:hidden">Room</span>
              </button>
            )}

            {activeSection === 'gallery' && (
              <button
                onClick={openAddGalleryModal}
                className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 text-xs font-black flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">+ Add Photo</span>
                <span className="sm:hidden">Photo</span>
              </button>
            )}

            {/* Mobile Drawer Menu Toggle (For Website Link & Logout) */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
              title="Menu & Session"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="font-bold text-slate-700">{user?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="p-4 sm:p-8 flex-1 space-y-8 max-w-7xl w-full mx-auto">
          {/* PWA / Android Mobile App Install Banner */}
          {!isStandalone && (
            <div className="bg-gradient-to-r from-slate-900 via-red-950/70 to-slate-900 rounded-2xl p-4 sm:p-5 border border-red-500/40 shadow-lg text-white flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-red-500 flex items-center justify-center text-slate-950 font-black shrink-0 shadow-md">
                  <Smartphone className="w-6 h-6 text-slate-950" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-red-200 flex items-center gap-2">
                    <span>Install DJP Admin App on Android / PC</span>
                    <span className="bg-red-500/20 text-red-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-400/30 uppercase">
                      Official App
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Fast 1-tap access from your phone home screen with zero browser bars &amp; instant notifications.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-red-500 hover:from-red-400 hover:to-red-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  <Download className="w-4 h-4 text-slate-950" />
                  <span>Install App Now</span>
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 1. OVERVIEW SECTION */}
          {/* ======================================================== */}
          {activeSection === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Executive Metrics Grid - 2x2 on Mobile App, 4 cols on PC */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                {/* Pending UPI Approvals */}
                <div
                  onClick={() => {
                    setActiveSection('bookings');
                    setBookingFilter('pending');
                  }}
                  className={`cursor-pointer rounded-2xl p-3.5 sm:p-6 border transition-all shadow-xs hover:shadow-lg active:scale-98 ${
                    pendingCount > 0
                      ? 'bg-red-50/90 border-red-300 ring-2 ring-red-400/50'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1">
                      Pending UPI
                    </span>
                    <div
                      className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${
                        pendingCount > 0 ? 'bg-red-500 text-slate-950 animate-bounce' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-2 sm:mt-3 flex items-baseline gap-1.5 sm:gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{pendingCount}</span>
                    <span className="text-[10px] sm:text-xs text-slate-500 line-clamp-1">to verify</span>
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-semibold text-red-700 line-clamp-1">
                    {pendingCount > 0 ? '⚠️ Action needed' : 'All clear'}
                  </p>
                </div>

                {/* Confirmed Bookings */}
                <div
                  onClick={() => {
                    setActiveSection('bookings');
                    setBookingFilter('confirmed');
                  }}
                  className="cursor-pointer bg-white rounded-2xl p-3.5 sm:p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all active:scale-98"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1">
                      Confirmed
                    </span>
                    <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-2 sm:mt-3 flex items-baseline gap-1.5 sm:gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{confirmedCount}</span>
                    <span className="text-[10px] sm:text-xs text-slate-500 line-clamp-1">guest stays</span>
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-semibold text-emerald-600 line-clamp-1">
                    Locked &amp; Invoiced
                  </p>
                </div>

                {/* Total Revenue Collected */}
                <div className="bg-white rounded-2xl p-3.5 sm:p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1">
                      UPI Revenue
                    </span>
                    <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-2 sm:mt-3 flex items-baseline gap-1 sm:gap-2">
                    <span className="text-xl sm:text-3xl font-black text-slate-900">₹{totalRevenue.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-semibold text-slate-500 line-clamp-1">
                    Direct in bank
                  </p>
                </div>

                {/* Total Active Rooms */}
                <div
                  onClick={() => setActiveSection('rooms')}
                  className="cursor-pointer bg-white rounded-2xl p-3.5 sm:p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all active:scale-98"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider line-clamp-1">
                      Active Rooms
                    </span>
                    <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <BedDouble className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-2 sm:mt-3 flex items-baseline gap-1.5 sm:gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">{rooms.length}</span>
                    <span className="text-[10px] sm:text-xs text-slate-500 line-clamp-1">listed rooms</span>
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs font-semibold text-blue-600 line-clamp-1">
                    Edit / Add Photos
                  </p>
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
                <div>
                  <span className="text-[10px] sm:text-xs font-bold text-red-400 uppercase tracking-widest bg-red-400/10 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-red-400/20">
                    Quick Control Hub
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-black mt-2 text-white">
                    Manage Hotel DJ Palace Puri
                  </h2>
                  <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                    Add new rooms with photos directly from your phone/PC, verify customer UPI UTR payments in 1 click, or update bank UPI details.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <button
                    onClick={openAddRoomModal}
                    className="flex-1 sm:flex-none px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Room</span>
                  </button>

                  <button
                    onClick={() => setActiveSection('bookings')}
                    className="flex-1 sm:flex-none px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border border-slate-700 transition-all active:scale-95 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-red-400" />
                    <span>All Bookings</span>
                  </button>
                </div>
              </div>

              {/* Recent Bookings Feed */}
              <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm space-y-4 sm:space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-black text-lg sm:text-xl text-slate-900">
                      Recent Live Bookings
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500">
                      Showing latest customer reservations submitted on djpalace.vercel.app
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSection('bookings')}
                    className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {bookings.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
                    <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-2.5" />
                    <h4 className="font-serif font-bold text-slate-800 text-sm sm:text-base">
                      No Bookings Yet
                    </h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                      The website is live and ready for guests. As soon as a guest books a room and submits their UPI payment UTR, it will appear here in real-time!
                    </p>
                    <Link
                      href="/rooms"
                      target="_blank"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
                    >
                      <span>Explore Rooms on Site</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {bookings.slice(0, 3).map((b) => (
                      <div
                        key={b._id}
                        className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[11px] sm:text-xs font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                              #{b.bookingId}
                            </span>
                            <span
                              className={`text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                b.status === 'confirmed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : b.status === 'pending'
                                  ? 'bg-red-100 text-red-800 animate-pulse'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {b.status === 'confirmed' ? '✓ Confirmed' : b.status === 'pending' ? '⏳ Pending UPI' : '✕ Cancelled'}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900 text-sm sm:text-base">
                            {b.customerName} • <span className="text-red-800 font-medium">{b.roomName}</span>
                          </p>
                          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                            Check-in: {formatISTDate(b.checkInDate)} | Paid: ₹{b.amountPaid} | Phone: {b.customerPhone}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setActiveSection('bookings');
                              setBookingSearch(b.bookingId);
                            }}
                            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors active:scale-95 text-center cursor-pointer"
                          >
                            Manage Booking
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 2. BOOKINGS & UPI APPROVALS SECTION */}
          {/* ======================================================== */}
          {activeSection === 'bookings' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Header and Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900">
                    Bookings &amp; UPI Approvals
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    Customer reservations, UPI UTR transaction verification, and instant invoice management.
                  </p>
                </div>

                {/* Filter Tabs - Horizontal swipeable chips on Mobile App */}
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 px-1 bg-white rounded-2xl border border-slate-200 shadow-xs">
                  <button
                    onClick={() => setBookingFilter('all')}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                      bookingFilter === 'all'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({bookings.length})
                  </button>

                  <button
                    onClick={() => setBookingFilter('pending')}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer active:scale-95 ${
                      bookingFilter === 'pending'
                        ? 'bg-red-500 text-slate-950 font-black shadow-xs'
                        : 'text-red-800 hover:bg-red-50'
                    }`}
                  >
                    <span>Pending UPI</span>
                    {pendingCount > 0 && (
                      <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
                        {pendingCount}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setBookingFilter('confirmed')}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                      bookingFilter === 'confirmed'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Confirmed ({confirmedCount})
                  </button>

                  <button
                    onClick={() => setBookingFilter('cancelled')}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                      bookingFilter === 'cancelled'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Cancelled ({cancelledCount})
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Guest Name, Phone, Booking ID, or UPI UTR..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl sm:rounded-2xl pl-10 sm:pl-12 pr-12 py-2.5 sm:py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500 shadow-xs"
                />
                {bookingSearch && (
                  <button
                    onClick={() => setBookingSearch('')}
                    className="absolute right-3.5 sm:right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Bookings List */}
              {filteredBookings.length === 0 ? (
                <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center border border-slate-200 shadow-xs">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="font-serif font-bold text-base sm:text-lg text-slate-800">
                    No Bookings Found
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    {bookingSearch
                      ? `No reservations matching "${bookingSearch}".`
                      : 'There are currently no bookings in this category.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-6">
                  {filteredBookings.map((b) => (
                    <div
                      key={b._id}
                      className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition-all overflow-hidden"
                    >
                      {/* ============================================================ */}
                      {/* MOBILE SMART VIEW (SUPER COMPACT & LOW HEIGHT - AIRBNB STYLE) */}
                      {/* ============================================================ */}
                      <div className="sm:hidden">
                        {/* Compact Header Bar */}
                        <div className="bg-slate-900 text-white px-3 py-2 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-black text-red-400">
                              #{b.bookingId}
                            </span>
                            <button
                              onClick={() => handleCopy(b.bookingId)}
                              className="text-slate-400 hover:text-white p-0.5 active:scale-90"
                              title="Copy Booking ID"
                            >
                              {copiedText === b.bookingId ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>

                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-500 text-slate-950'
                                : b.status === 'pending'
                                ? 'bg-red-400 text-slate-950 animate-pulse'
                                : 'bg-red-500 text-white'
                            }`}
                          >
                            {b.status === 'confirmed' && <CheckCircle2 className="w-3 h-3" />}
                            {b.status === 'pending' && <Clock className="w-3 h-3" />}
                            {b.status === 'cancelled' && <XCircle className="w-3 h-3" />}
                            <span>{b.status === 'confirmed' ? 'Verified' : b.status === 'pending' ? 'Pending UPI' : 'Cancelled'}</span>
                          </span>
                        </div>

                        {/* Compact Body */}
                        <div className="p-3 space-y-2">
                          {/* Row 1: Guest Name + Room Pill */}
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-slate-900 text-sm truncate">{b.customerName}</h4>
                            <span className="text-[10px] font-bold text-red-800 bg-red-50 px-2 py-0.5 rounded-md border border-red-200 shrink-0 truncate max-w-[140px]">
                              {b.roomName}
                            </span>
                          </div>

                          {/* Row 2: Date + Quick Call & WhatsApp Buttons */}
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] text-slate-500 font-medium">
                              📅 {formatISTDate(b.checkInDate, { day: '2-digit', month: 'short' })} - {formatISTDate(b.checkOutDate, { day: '2-digit', month: 'short' })} • {b.nights || 1}N, {b.guests || 2}G
                            </p>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <a
                                href={`tel:${b.customerPhone}`}
                                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center gap-1 active:scale-95"
                              >
                                <Phone className="w-3 h-3 text-red-600" />
                                <span>Call</span>
                              </a>
                              <a
                                href={`https://wa.me/${(b.customerPhone || '').replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(
                                  b.customerName || 'Guest'
                                )}!%20RS%20Home%20Stay%20Puri%20se%20aapki%20booking%20#${b.bookingId}%20ke%20sambandh%20me.`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 active:scale-95"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>WA</span>
                              </a>
                            </div>
                          </div>

                          {/* Row 3: Compact Combined Financials & UTR Strip */}
                          <div className="bg-slate-950 text-white rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border border-red-400/50">
                            <div className="text-[11px] leading-tight">
                              <span className="text-slate-400 text-[10px]">Paid: </span>
                              <span className="text-red-300 font-black">₹{b.amountPaid}</span>
                              {b.balanceDue > 0 && (
                                <span className="ml-2 text-slate-400 text-[10px]">
                                  Due: <strong className="text-red-400 font-bold">₹{b.balanceDue}</strong>
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <div className="text-right">
                                <span className="font-mono text-[11px] font-black text-red-200">
                                  UTR: {b.upiTransactionId || 'N/A'}
                                </span>
                              </div>
                              <button
                                onClick={() => handleCopy(b.upiTransactionId || '')}
                                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-red-300 text-[10px] font-bold border border-slate-700 active:scale-90"
                              >
                                {copiedText === b.upiTransactionId ? '✓' : 'Copy'}
                              </button>
                            </div>
                          </div>

                          {/* Row 4: Action Buttons (Pending vs Confirmed) */}
                          {b.status === 'pending' && (
                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                onClick={() => handleVerifyBooking(b._id, 'confirmed')}
                                className="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                              >
                                <CheckCheck className="w-3.5 h-3.5" />
                                <span>Verify &amp; Confirm</span>
                              </button>
                              <button
                                onClick={() => handleVerifyBooking(b._id, 'cancelled')}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-red-600 text-xs font-bold active:scale-95"
                              >
                                Reject
                              </button>
                            </div>
                          )}

                          {b.status === 'confirmed' && (
                            <div className="flex items-center justify-between text-[11px] bg-emerald-50 text-emerald-800 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                              <span className="font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Payment Verified • Invoice Active</span>
                              </span>
                              <button
                                onClick={() => handleVerifyBooking(b._id, 'cancelled')}
                                className="text-slate-400 hover:text-red-600 text-[10px] font-semibold active:scale-95"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ============================================================ */}
                      {/* DESKTOP VIEW (SPACIOUS & EXPANDED)                            */}
                      {/* ============================================================ */}
                      <div className="hidden sm:block">
                        {/* Top Bar of Booking Card */}
                        <div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-black text-red-400 tracking-wider">
                              #{b.bookingId}
                            </span>
                            <button
                              onClick={() => handleCopy(b.bookingId)}
                              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer active:scale-95"
                              title="Copy Booking ID"
                            >
                              {copiedText === b.bookingId ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 ${
                                b.status === 'confirmed'
                                  ? 'bg-emerald-500 text-slate-950'
                                  : b.status === 'pending'
                                  ? 'bg-red-400 text-slate-950 animate-pulse'
                                  : 'bg-red-500 text-white'
                              }`}
                            >
                              {b.status === 'confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {b.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                              {b.status === 'cancelled' && <XCircle className="w-3.5 h-3.5" />}
                              <span>
                                {b.status === 'confirmed'
                                  ? 'Verified &amp; Confirmed'
                                  : b.status === 'pending'
                                  ? 'UPI Verification Pending'
                                  : 'Cancelled'}
                              </span>
                            </span>

                            <span className="text-xs text-slate-400">
                              Booked: {formatISTDateTime(b.createdAt)} IST
                            </span>
                          </div>
                        </div>

                        {/* Main Booking Details */}
                        <div className="p-6 sm:p-8 space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Guest Info */}
                            <div className="space-y-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                                Guest Details
                              </span>
                              <h4 className="text-lg font-bold text-slate-900">{b.customerName}</h4>
                              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-red-600" />
                                <a href={`tel:${b.customerPhone}`} className="hover:underline font-mono">
                                  {b.customerPhone}
                                </a>
                              </p>
                              {b.customerEmail && (
                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                  <Mail className="w-3.5 h-3.5 text-red-600" />
                                  <span>{b.customerEmail}</span>
                                </p>
                              )}

                              {/* Direct Guest WhatsApp and Call Buttons */}
                              <div className="pt-2 flex items-center gap-2">
                                <a
                                  href={`https://wa.me/${(b.customerPhone || '').replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(
                                    b.customerName || 'Guest'
                                  )}!%20RS%20Home%20Stay%20Puri%20se%20aapki%20booking%20#${b.bookingId}%20ke%20sambandh%20me.`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>WhatsApp Guest</span>
                                </a>
                                <a
                                  href={`tel:${b.customerPhone}`}
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>Call</span>
                                </a>
                              </div>
                            </div>

                            {/* Stay & Room Details */}
                            <div className="space-y-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                                Room &amp; Stay Duration
                              </span>
                              <h4 className="text-lg font-serif font-bold text-slate-900 text-red-800">
                                {b.roomName}
                              </h4>
                              <div className="text-xs text-slate-600 space-y-1">
                                <p>
                                  <span className="font-semibold text-slate-700">Check-In:</span>{' '}
                                  {formatISTDate(b.checkInDate, {
                                    weekday: 'short',
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-700">Check-Out:</span>{' '}
                                  {formatISTDate(b.checkOutDate, {
                                    weekday: 'short',
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </p>
                                <p className="font-medium text-slate-800">
                                  Total: {b.nights || 1} Night(s) • {b.guests || 2} Guest(s)
                                </p>
                              </div>
                            </div>

                            {/* Payment Breakdown */}
                            <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                              <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                                Payment Summary
                              </span>
                              <div className="space-y-1 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-slate-600">Total Booking Fare:</span>
                                  <span className="font-bold text-slate-900">₹{b.totalAmount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="font-bold text-red-800">
                                    {b.paymentType === 'advance' ? 'UPI Advance Token Paid:' : 'Full Payment Paid:'}
                                  </span>
                                  <span className="font-black text-red-800">₹{b.amountPaid}</span>
                                </div>
                                {b.balanceDue > 0 && (
                                  <div className="flex justify-between pt-1 border-t border-slate-200 text-slate-800 font-semibold">
                                    <span>Cash/UPI Due at Check-In:</span>
                                    <span className="font-black text-red-600">₹{b.balanceDue}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* HIGH CONTRAST UPI UTR BOX */}
                          <div className="bg-slate-950 rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-red-400/80 shadow-md">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-red-400" />
                                <span className="text-xs font-bold text-red-300 uppercase tracking-widest">
                                  Customer&apos;s UPI Transaction ID / UTR
                                </span>
                              </div>
                              <p className="font-mono text-lg sm:text-xl font-black text-white tracking-wider">
                                {b.upiTransactionId || 'NOT_PROVIDED'}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Verify against your bank or UPI app (Google Pay, PhonePe, Paytm) statement.
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleCopy(b.upiTransactionId || '')}
                                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-300 hover:text-white text-xs font-black flex items-center gap-2 border border-slate-700 transition-colors"
                              >
                                {copiedText === b.upiTransactionId ? (
                                  <>
                                    <Check className="w-4 h-4 text-emerald-400" />
                                    <span>Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" />
                                    <span>Copy UTR</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Action Buttons for Pending vs Confirmed */}
                          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200">
                            {b.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleVerifyBooking(b._id, 'cancelled')}
                                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-red-700 text-xs font-bold flex items-center gap-1.5 border border-slate-200 transition-colors"
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span>Cancel / Reject</span>
                                </button>

                                <button
                                  onClick={() => handleVerifyBooking(b._id, 'confirmed')}
                                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:scale-102"
                                >
                                  <CheckCheck className="w-4 h-4" />
                                  <span>✓ Verify Payment &amp; Confirm Booking</span>
                                </button>
                              </>
                            )}

                            {b.status === 'confirmed' && (
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Payment Verified • Official Invoice Active for Guest</span>
                                </span>
                                <button
                                  onClick={() => handleVerifyBooking(b._id, 'cancelled')}
                                  className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-red-600 text-xs font-semibold"
                                >
                                  Cancel Booking
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* 3. ROOMS & PHOTO GALLERY SECTION */}
          {/* ======================================================== */}
          {activeSection === 'rooms' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900">
                    Room Inventory &amp; Photos
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    Manage accommodations, upload photos from your phone/PC, and configure dual pricing (Full vs Advance Token).
                  </p>
                </div>

                <button
                  onClick={openAddRoomModal}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add New Room</span>
                </button>
              </div>

              {/* Rooms Grid */}
              {rooms.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-red-300 p-8 sm:p-14 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto text-3xl">
                    🏨
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <h3 className="font-serif font-black text-lg sm:text-xl text-slate-900">
                      No Rooms Listed Yet
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      All demo data has been cleaned up. Click below to add your real property rooms with photos, guest capacity, and prices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddRoomModal}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-500 hover:from-red-600 hover:to-red-600 text-slate-950 font-black text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Your First Real Room</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6">
                  {rooms.map((room) => (
                  <div
                    key={room._id}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Photo Thumbnail */}
                      <div className="relative h-44 sm:h-60 w-full bg-slate-100 overflow-hidden">
                        <Image
                          src={
                            room.images && room.images.length > 0
                              ? room.images[0]
                              : '/hero-pc.png'
                          }
                          alt={room.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                          <span
                            className={`text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 ${
                              room.isAC !== false ? 'bg-blue-600 text-white' : 'bg-red-600 text-white'
                            }`}
                          >
                            {room.isAC !== false ? '❄️ AC Room' : '🌀 Non-AC Room'}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-white/95 text-slate-900 text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-md flex items-center gap-1">
                          <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-600" />
                          <span>{room.images?.length || 1} Photo(s)</span>
                        </div>
                      </div>

                      {/* Room Info */}
                      <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-serif font-bold text-lg sm:text-xl text-slate-900">{room.name}</h3>
                            {room.isFeatured && (
                              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-800 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                                <Sparkles className="w-3 h-3 text-red-600" /> Featured
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 line-clamp-2 mt-1 sm:mt-2 leading-relaxed">
                            {room.description}
                          </p>
                        </div>

                        {/* Specs */}
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-slate-500">
                          <span
                            className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-bold text-[11px] sm:text-xs flex items-center gap-1 ${
                              room.isAC !== false
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-red-100 text-red-900 border border-red-200'
                            }`}
                          >
                            {room.isAC !== false ? '❄️ AC' : '🌀 Non-AC'}
                          </span>
                          <span
                            className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-bold text-[11px] sm:text-xs flex items-center gap-1 ${
                              room.hasTV !== false
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {room.hasTV !== false ? '📺 Smart TV' : '🚫 No TV'}
                          </span>
                          <span className="bg-slate-100 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-semibold text-[11px] sm:text-xs text-slate-700">
                            {(!room.maxGuests || room.maxGuests <= (room.baseGuests || 2) || !room.extraGuestPrice)
                              ? `${room.baseGuests || 2} Guests (Fixed)`
                              : `Max ${room.maxGuests} Guests (${room.baseGuests || 2} incl.)`}
                          </span>
                          <span className="bg-slate-100 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-semibold text-[11px] sm:text-xs text-slate-700">
                            {room.bedType}
                          </span>
                        </div>

                        {/* Dual Pricing Pill (With Live Today IST Rate Indicator) */}
                        {(() => {
                          const todayPrice = getRoomPriceForDate(room, istToday);
                          const customCount = Object.keys(room.datePrices || {}).length;
                          return (
                            <div className="space-y-2">
                              <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-red-50/70 border border-red-200/80 flex items-center justify-between">
                                <div>
                                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                                    <span>{todayPrice.isCustomPrice ? `Today IST Rate (${istToday})` : 'Base Full Price'}</span>
                                    {todayPrice.isCustomPrice && (
                                      <span className="bg-red-600 text-white px-1.5 py-0.2 rounded text-[8px] font-black">LIVE</span>
                                    )}
                                  </span>
                                  <div className="flex items-baseline gap-1.5">
                                    <p className="text-base sm:text-lg font-black text-slate-900">
                                      ₹{todayPrice.fullPrice} <span className="text-[11px] sm:text-xs font-normal text-slate-500">/ night</span>
                                    </p>
                                    {todayPrice.isCustomPrice && (
                                      <span className="text-[10px] line-through text-slate-400">Base ₹{room.fullPrice}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-[9px] sm:text-[10px] uppercase font-bold text-red-800">Advance Token</span>
                                  <p className="text-base sm:text-lg font-black text-red-800">
                                    ₹{todayPrice.advancePrice} <span className="text-[11px] sm:text-xs font-normal text-red-700">/ night</span>
                                  </p>
                                </div>
                              </div>

                              {customCount > 0 && (
                                <p className="text-[10px] font-bold text-red-800 bg-red-100/70 px-2.5 py-1 rounded-lg border border-red-200/80">
                                  📅 {customCount} date(s) have Calendar Custom Prices scheduled (auto-changes 12:00 AM IST)
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="p-3.5 sm:p-5 pt-0 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/rooms/${room.slug || room._id}`}
                        target="_blank"
                        className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1 py-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Live</span>
                      </Link>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => openRoomCalendarModal(room, 'price')}
                          className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 text-xs font-black flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
                          title="Manage Calendar Prices & Booked Dates"
                        >
                          <CalendarDays className="w-3.5 h-3.5" />
                          <span>Calendar &amp; Prices ({room.bookedDates?.length || 0}B / {Object.keys(room.datePrices || {}).length}P)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditRoomModal(room)}
                          className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 transition-colors active:scale-95 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span className="hidden xs:inline">Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(room._id, room.name)}
                          className="p-1.5 sm:p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors active:scale-95 cursor-pointer"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </div>
          )}

          {/* ======================================================== */}
          {/* 4. GALLERY & MEDIA MANAGEMENT (CLOUDINARY & GOOGLE SEO) */}
          {/* ======================================================== */}
          {activeSection === 'gallery' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900">
                    Gallery &amp; Cloudinary Media
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    Upload photos directly to Cloudinary CDN. Photos automatically register in your Google Image Sitemap for SEO under &ldquo;Hotel DJ Palace Puri Odisha&rdquo;.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/gallery"
                    target="_blank"
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Public</span>
                  </Link>

                  <button
                    onClick={openAddGalleryModal}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Upload Photo</span>
                  </button>
                </div>
              </div>

              {/* Cloudinary & SEO Status Bar */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-bold text-red-950 text-[11px] sm:text-xs">
                    Cloudinary CDN: <strong className="font-mono text-slate-900">k4g5pmje</strong> (Active)
                  </span>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 text-slate-600 text-[11px] sm:text-xs">
                  <span>Total: <strong className="text-slate-900 font-bold">{galleryPhotos.length}</strong></span>
                  <span>•</span>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    className="text-red-800 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Google Sitemap</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Category Filter Pills - Horizontally swipeable on mobile */}
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
                {['All', 'Rooms', 'Suites', 'Rooftop Temple View', 'Washrooms', 'Family', 'Dining', 'Exterior', 'Puri Surroundings'].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setGalleryFilter(cat)}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                        galleryFilter === cat
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              {/* Photos Grid - 2 columns on mobile app (Instagram / Photos style) */}
              {galleryPhotos.length === 0 ? (
                <div className="bg-white rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center border border-dashed border-slate-300 space-y-3 sm:space-y-4">
                  <ImageIcon className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">No Gallery Photos Yet</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Click &ldquo;+ Upload Photo&rdquo; to add high-resolution photos of Hotel DJ Palace.
                  </p>
                  <button
                    onClick={openAddGalleryModal}
                    className="px-5 py-2.5 rounded-xl bg-red-500 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload First Photo</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
                  {galleryPhotos
                    .filter((p) => galleryFilter === 'All' || p.category === galleryFilter)
                    .map((photo) => (
                      <div
                        key={photo._id}
                        className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
                      >
                        {/* Photo Thumbnail (Click to View Fullscreen In-App) */}
                        <div
                          onClick={() => openGalleryPhotoViewer(photo)}
                          className="relative h-32 sm:h-48 w-full bg-slate-900 overflow-hidden cursor-pointer"
                        >
                          <Image
                            src={photo.url}
                            alt={photo.altText || photo.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          />
                          <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2">
                            <span className="bg-slate-950/85 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur-xs">
                              {photo.category || 'Rooms'}
                            </span>
                          </div>
                          {photo.url.includes('cloudinary.com') && (
                            <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-red-500 text-slate-950 text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs">
                              Cloudinary
                            </div>
                          )}
                          <div className="absolute inset-0 bg-slate-950/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="bg-slate-900/90 text-white text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1 shadow-md">
                              <Eye className="w-3 h-3" /> View Photo
                            </span>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-1.5 sm:space-y-2">
                          <div>
                            <h4
                              onClick={() => openGalleryPhotoViewer(photo)}
                              className="text-[11px] sm:text-xs font-bold text-slate-900 line-clamp-1 cursor-pointer hover:text-red-700"
                            >
                              {photo.title}
                            </h4>
                            <p className="hidden sm:block text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                              {photo.caption || photo.altText}
                            </p>
                          </div>

                          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs">
                            <button
                              type="button"
                              onClick={() => openGalleryPhotoViewer(photo)}
                              className="text-[10px] sm:text-[11px] font-bold text-red-800 hover:text-red-900 flex items-center gap-1 cursor-pointer active:scale-95"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteGalleryPhoto(photo._id, photo.publicId, photo.title);
                              }}
                              className="p-1 sm:p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors active:scale-95 cursor-pointer"
                              title="Delete from Gallery &amp; Cloudinary"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* 5. PROPERTY & UPI SETTINGS SECTION */}
          {/* ======================================================== */}
          {activeSection === 'settings' && (
            <div className="max-w-3xl space-y-4 sm:space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900">
                  Property &amp; UPI Configuration
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Configure your payment UPI QR codes, official hotel contact numbers, and guest notifications.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-xs space-y-4 sm:space-y-6">
                {/* UPI SETTINGS (Crucial for live customer payments) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 space-y-3 sm:space-y-4">
                  <div className="flex items-center gap-2 text-red-900">
                    <ShieldCheck className="w-5 h-5 text-red-600 shrink-0" />
                    <h3 className="font-serif font-bold text-sm sm:text-base">
                      UPI QR Code &amp; Bank Configuration
                    </h3>
                  </div>
                  <p className="text-xs text-red-800 leading-relaxed">
                    Customer checkout QR codes route instant guest payments directly to this verified UPI ID.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        Hotel UPI ID (VPA) *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsData.upiId}
                        onChange={(e) => setSettingsData({ ...settingsData, upiId: e.target.value })}
                        placeholder="e.g. 7008048190@ybl or djpalace@upi"
                        className="w-full bg-white border border-red-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        UPI Payee Account Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsData.upiPayeeName}
                        onChange={(e) => setSettingsData({ ...settingsData, upiPayeeName: e.target.value })}
                        placeholder="e.g. Hotel DJ Palace"
                        className="w-full bg-white border border-red-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Hotel Contact Details */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900">
                    Official Contact &amp; Address
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        Hotel Brand Name
                      </label>
                      <input
                        type="text"
                        value={settingsData.hotelName}
                        onChange={(e) => setSettingsData({ ...settingsData, hotelName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        Phone / WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={settingsData.phone}
                        onChange={(e) => setSettingsData({ ...settingsData, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        Official Email
                      </label>
                      <input
                        type="email"
                        value={settingsData.email}
                        onChange={(e) => setSettingsData({ ...settingsData, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                        Google Business / Map Link
                      </label>
                      <input
                        type="url"
                        value={settingsData.googleBusinessLink}
                        onChange={(e) => setSettingsData({ ...settingsData, googleBusinessLink: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase mb-1">
                      Full Address
                    </label>
                    <textarea
                      rows={2}
                      value={settingsData.address}
                      onChange={(e) => setSettingsData({ ...settingsData, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 text-center cursor-pointer"
                  >
                    Save &amp; Update All Settings
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* ============================================================ */}
      {/* MOBILE BOTTOM NAVIGATION DOCK (NATIVE APP FOOTER MENU - 100% SOLID) */}
      {/* ============================================================ */}
      <nav
        aria-label="Mobile Bottom App Navigation"
        style={{ backgroundColor: '#020617', opacity: 1 }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-slate-950 border-t border-slate-800 shadow-[0_-4px_25px_rgba(0,0,0,0.7)] px-2 py-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom,0px))]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {/* 1. Overview */}
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              activeSection === 'overview'
                ? 'text-red-400 font-black'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            {activeSection === 'overview' && (
              <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-red-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            )}
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] mt-1 tracking-tight">Overview</span>
          </button>

          {/* 2. Bookings */}
          <button
            type="button"
            onClick={() => setActiveSection('bookings')}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              activeSection === 'bookings'
                ? 'text-red-400 font-black'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            {activeSection === 'bookings' && (
              <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-red-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            )}
            <div className="relative">
              <Calendar className="w-5 h-5" />
              {pendingCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-xs animate-pulse">
                  {pendingCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Bookings</span>
          </button>

          {/* 3. Rooms */}
          <button
            type="button"
            onClick={() => setActiveSection('rooms')}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              activeSection === 'rooms'
                ? 'text-red-400 font-black'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            {activeSection === 'rooms' && (
              <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-red-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            )}
            <div className="relative">
              <BedDouble className="w-5 h-5" />
              <span className="absolute -top-1 -right-2 bg-slate-800 text-slate-300 text-[8px] font-bold px-1 rounded border border-slate-700">
                {rooms.length}
              </span>
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Rooms</span>
          </button>

          {/* 4. Gallery */}
          <button
            type="button"
            onClick={() => setActiveSection('gallery')}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              activeSection === 'gallery'
                ? 'text-red-400 font-black'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            {activeSection === 'gallery' && (
              <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-red-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            )}
            <div className="relative">
              <ImageIcon className="w-5 h-5" />
              <span className="absolute -top-1 -right-2 bg-slate-800 text-red-300 text-[8px] font-bold px-1 rounded border border-slate-700">
                {galleryPhotos.length}
              </span>
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Gallery</span>
          </button>

          {/* 5. Settings */}
          <button
            type="button"
            onClick={() => setActiveSection('settings')}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              activeSection === 'settings'
                ? 'text-red-400 font-black'
                : 'text-slate-400 hover:text-slate-200 font-medium'
            }`}
          >
            {activeSection === 'settings' && (
              <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-red-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            )}
            <Settings className="w-5 h-5" />
            <span className="text-[10px] mt-1 tracking-tight">Settings</span>
          </button>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* ADD / EDIT ROOM MODAL WITH DIRECT IMAGE UPLOAD */}
      {/* ============================================================ */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col border-t sm:border border-slate-200 shadow-2xl overflow-hidden">
            {/* Mobile Drag Handle */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0"></div>

            <div className="flex items-center justify-between px-4 pt-1 pb-3 sm:px-8 sm:py-6 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="font-serif font-black text-xl sm:text-2xl text-slate-900">
                  {editingRoomId ? 'Edit Room & Manage Photos' : 'Add New Luxury Room'}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  These room specifications and photos will appear live on the public website.
                </p>
              </div>

              <button
                onClick={() => setShowRoomModal(false)}
                className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 sm:p-8 overflow-y-auto flex-1 space-y-4 sm:space-y-6">
              {/* Basic Info & Smart Toggles (AC vs Non-AC, TV) */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Room Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deluxe AC Room / Classic Non-AC Room"
                    value={roomFormData.name}
                    onChange={(e) => setRoomFormData({ ...roomFormData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* AC vs Non-AC Selection */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <label className="block text-xs font-black text-slate-800 uppercase mb-2">
                      Room Climate (AC / Non-AC) *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRoomFormData({
                            ...roomFormData,
                            isAC: true,
                            roomType: roomFormData.roomType?.includes('Non-AC') ? 'AC Deluxe Room' : roomFormData.roomType,
                          })
                        }
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          roomFormData.isAC
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>❄️ AC Room</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRoomFormData({
                            ...roomFormData,
                            isAC: false,
                            roomType: 'Non-AC Budget Room',
                          })
                        }
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !roomFormData.isAC
                            ? 'bg-red-600 text-white border-red-600 shadow-md ring-2 ring-red-300'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>🌀 Non-AC Room</span>
                      </button>
                    </div>
                  </div>

                  {/* Smart TV Selection */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <label className="block text-xs font-black text-slate-800 uppercase mb-2">
                      Smart LED TV in Room *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRoomFormData({ ...roomFormData, hasTV: true })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          roomFormData.hasTV
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-300'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>📺 Smart TV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRoomFormData({ ...roomFormData, hasTV: false })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !roomFormData.hasTV
                            ? 'bg-slate-700 text-white border-slate-700 shadow-md ring-2 ring-slate-400'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>🚫 No TV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dual Pricing */}
              <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase mb-1">
                    Full Price Per Night (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 2500"
                    value={roomFormData.fullPrice}
                    onChange={(e) => setRoomFormData({ ...roomFormData, fullPrice: e.target.value })}
                    className="w-full bg-white border border-red-300 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-slate-500">Standard rate when guest chooses full online payment.</span>
                </div>

                <div>
                  <label className="block text-xs font-black text-red-900 uppercase mb-1">
                    Advance Token Per Night (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 500"
                    value={roomFormData.advancePrice}
                    onChange={(e) => setRoomFormData({ ...roomFormData, advancePrice: e.target.value })}
                    className="w-full bg-white border border-red-300 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-red-800">Small advance token required to secure reservation.</span>
                </div>
              </div>

              {/* Room Specs & Guest Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-red-50/50 border border-red-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Base Guests Included *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={roomFormData.baseGuests}
                    onChange={(e) => setRoomFormData({ ...roomFormData, baseGuests: Number(e.target.value) || 1 })}
                    className="w-full bg-white border border-red-300 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-slate-500">Standard guests in base fare.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Max Guests Capacity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    required
                    value={roomFormData.maxGuests}
                    onChange={(e) => setRoomFormData({ ...roomFormData, maxGuests: Number(e.target.value) || 1 })}
                    className="w-full bg-white border border-red-300 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-slate-500">Maximum occupants allowed.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Extra Guest Price (₹ / night)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    placeholder="e.g. 500"
                    value={roomFormData.extraGuestPrice}
                    onChange={(e) => setRoomFormData({ ...roomFormData, extraGuestPrice: Number(e.target.value) || 0 })}
                    className="w-full bg-white border border-red-300 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-red-800">Per night if guests exceed base.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Bed Type & Size
                  </label>
                  <input
                    type="text"
                    value={roomFormData.bedType}
                    onChange={(e) => setRoomFormData({ ...roomFormData, bedType: e.target.value })}
                    placeholder="e.g. Super King Bed"
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <span className="text-[10px] text-slate-500">e.g. King Bed, Double Bed</span>
                </div>
              </div>

              {/* DIRECT IMAGE UPLOAD SECTION */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-black text-slate-800 uppercase">
                    Room Photos & Gallery ({roomFormData.images.length} uploaded)
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Upload photos directly from your computer or mobile gallery
                  </span>
                </div>

                {/* Recommended Image Size Guide Box */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-red-50 to-red-50 border border-red-200/90 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-red-950">
                    <span className="text-base">📐</span>
                    <span className="uppercase tracking-wider text-[11px] font-black">
                      Recommended Photo Size &amp; Quality (Mobile &amp; PC Best View):
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                    <div className="bg-white/90 p-2.5 rounded-xl border border-red-200 shadow-2xs">
                      <span className="text-slate-500 font-bold block text-[10px] uppercase">Best Pixel Size</span>
                      <strong className="text-red-900 text-xs sm:text-sm font-black block mt-0.5">
                        1920 × 1080 px
                      </strong>
                      <span className="text-[10px] text-slate-500">Full HD (ya min. 1200 × 800 px)</span>
                    </div>

                    <div className="bg-white/90 p-2.5 rounded-xl border border-red-200 shadow-2xs">
                      <span className="text-slate-500 font-bold block text-[10px] uppercase">Photo Orientation</span>
                      <strong className="text-red-900 text-xs sm:text-sm font-black block mt-0.5">
                        Landscape (16:9 / 4:3)
                      </strong>
                      <span className="text-[10px] text-slate-500">Horizontal (Phone aada karke)</span>
                    </div>

                    <div className="bg-white/90 p-2.5 rounded-xl border border-red-200 shadow-2xs">
                      <span className="text-slate-500 font-bold block text-[10px] uppercase">Format &amp; File Size</span>
                      <strong className="text-red-900 text-xs sm:text-sm font-black block mt-0.5">
                        JPG, PNG, WEBP
                      </strong>
                      <span className="text-[10px] text-slate-500">Max 10MB (Auto-compressed)</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-red-800 leading-snug">
                    💡 <strong>Pro Tip:</strong> Hotel websites par hamesha <strong>Horizontal (Landscape / Aada)</strong> photos sabse badhiya dikhti hain. Pehli photo room ke bed aur bedroom ki main photo rakhein.
                  </p>
                </div>

                {/* Upload Dropzone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-red-400 bg-red-50/40 hover:bg-red-50 hover:border-red-500 rounded-2xl p-6 text-center cursor-pointer transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageFileSelect}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Click Here to Choose Room Photos (Mobile / PC)
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Recommended: 1920 × 1080 px (16:9 Landscape) • Automatically optimized for high-speed loading
                      </p>
                    </div>
                    {isCompressingImages && (
                      <p className="text-xs font-bold text-red-700 animate-pulse">
                        Optimizing &amp; uploading images, please wait...
                      </p>
                    )}
                  </div>
                </div>

                {/* Photo Previews Gallery */}
                {roomFormData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {roomFormData.images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative h-28 rounded-xl overflow-hidden border-2 border-slate-200 bg-slate-100 shadow-sm"
                      >
                        <Image
                          src={imgUrl}
                          alt={`Room photo ${idx + 1}`}
                          fill
                          className="object-cover pointer-events-none select-none"
                        />
                        {/* Cover Badge on First Photo */}
                        {idx === 0 && (
                          <div className="absolute top-1.5 left-1.5 bg-red-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-md z-10 pointer-events-none">
                            ★ Cover
                          </div>
                        )}

                        {/* Top-Right Delete Button (Explicit, safe, no accidental touch deletion) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleRemoveImage(idx);
                          }}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 active:scale-90 text-white flex items-center justify-center shadow-lg transition-transform cursor-pointer z-10"
                          title="Delete photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Bottom-Left Make Cover Button */}
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleMakeCoverPhoto(idx);
                            }}
                            className="absolute bottom-1.5 left-1.5 text-[9px] font-bold bg-slate-950/85 hover:bg-red-500 hover:text-slate-950 text-white px-2 py-1 rounded shadow backdrop-blur-sm active:scale-95 transition-all z-10 cursor-pointer"
                          >
                            Set Cover
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Guaranteed Fixed Universal Amenities Card (Auto-Set For All Rooms) */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-50 to-red-50 border border-red-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wide text-red-950 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-red-600" />
                    Guaranteed Universal Amenities (Fixed for All Rooms)
                  </span>
                  <span className="text-[10px] font-bold text-red-800 bg-red-200/80 px-2 py-0.5 rounded-full">
                    Auto-Configured
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-800">
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>📶</span> <span className="font-semibold">Free High-Speed Wi-Fi</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>🚿</span> <span className="font-semibold">24/7 Hot Water Geyser</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>🚽</span> <span className="font-semibold">Personal Attached Washroom</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>🛕</span> <span className="font-semibold">Rooftop Live Mandir View</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>⚡</span> <span className="font-semibold">24/7 Electricity Backup</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs">
                    <span>🛎️</span> <span className="font-semibold">Dedicated 24/7 Room Service</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/90 p-2 rounded-xl border border-red-200/60 shadow-2xs font-bold text-red-900">
                    <span>{roomFormData.isAC ? '❄️' : '🌀'}</span>{' '}
                    <span>{roomFormData.isAC ? 'Air Conditioned (AC)' : 'Ceiling Fan (Non-AC)'}</span>
                  </div>
                  {roomFormData.hasTV && (
                    <div className="flex items-center gap-1.5 bg-emerald-50 p-2 rounded-xl border border-emerald-200 text-emerald-900 font-bold shadow-2xs">
                      <span>📺</span> <span>Smart LED TV</span>
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-red-900 font-medium pt-1">
                  ★ <strong>Prime Puri Location:</strong> Situated on Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001 with 24x7 Free WiFi.
                </p>
              </div>

              {/* Options */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roomFormData.isFeatured}
                    onChange={(e) => setRoomFormData({ ...roomFormData, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-red-600 rounded-md focus:ring-red-500"
                  />
                  <span>Featured Room (Show prominently on Homepage)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roomFormData.isAvailable}
                    onChange={(e) => setRoomFormData({ ...roomFormData, isAvailable: e.target.checked })}
                    className="w-4 h-4 text-red-600 rounded-md focus:ring-red-500"
                  />
                  <span>Active &amp; Available for Booking</span>
                </label>
              </div>
            </div>

            {/* Footer */}
              <div className="p-3.5 sm:p-5 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:pb-5">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold active:scale-95 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmittingRoom}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all disabled:opacity-50 active:scale-95 cursor-pointer text-center"
                >
                  {isSubmittingRoom
                    ? 'Saving...'
                    : editingRoomId
                    ? 'Save & Update Room'
                    : 'Publish Room to Website'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* ROOM CALENDAR: DYNAMIC PRICING & BOOKED DATES MANAGER        */}
      {/* ============================================================ */}
      {showCalendarModal && selectedRoomForCalendar && (() => {
        const calYear = calendarCurrentDate.getFullYear();
        const calMonth = calendarCurrentDate.getMonth();
        const monthName = calendarCurrentDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
        const firstDayIdx = new Date(calYear, calMonth, 1).getDay();
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
        const todayStr = istToday;
        const previewRoom = { ...selectedRoomForCalendar, datePrices: calendarDatePrices };
        const liveTodayRate = getRoomPriceForDate(previewRoom, todayStr);
        const customDateEntries = Object.entries(calendarDatePrices || {}).sort((a, b) =>
          a[0].localeCompare(b[0])
        );

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        return (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[94vh] sm:max-h-[90vh] flex flex-col border-t sm:border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="px-4 pt-4 pb-3 sm:px-6 sm:py-4 border-b border-slate-800 shrink-0 bg-slate-900 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 text-red-400 text-[11px] font-bold uppercase tracking-wider">
                      <CalendarDays className="w-4 h-4" />
                      <span>Room Calendar &amp; Midnight Auto-Pricing (IST)</span>
                    </div>
                    <h3 className="font-serif font-black text-base sm:text-xl text-white truncate mt-0.5">
                      {selectedRoomForCalendar.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowCalendarModal(false)}
                    className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Live Base vs Today IST Rate Bar */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-slate-800/90 px-3 py-2 rounded-xl border border-slate-700">
                    <span className="text-slate-400 block text-[10px]">Original Room Price (Default)</span>
                    <span className="font-black text-white">
                      ₹{selectedRoomForCalendar.fullPrice} <span className="text-slate-400 font-normal">/ Adv ₹{selectedRoomForCalendar.advancePrice}</span>
                    </span>
                  </div>
                  <div className="bg-red-500/15 px-3 py-2 rounded-xl border border-red-500/40">
                    <span className="text-red-300 block text-[10px]">Live Right Now (IST {todayStr})</span>
                    <span className="font-black text-red-400">
                      ₹{liveTodayRate.fullPrice} <span className="text-red-200/80 font-normal">/ Adv ₹{liveTodayRate.advancePrice}</span>
                    </span>
                  </div>
                </div>

                {/* Mode Switch Tabs */}
                <div className="grid grid-cols-2 gap-1.5 bg-slate-800 p-1 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setCalendarMode('price')}
                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      calendarMode === 'price'
                        ? 'bg-red-500 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>Set Date-Wise Price ({customDateEntries.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarMode('booked')}
                    className={`py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      calendarMode === 'booked'
                        ? 'bg-red-500 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Mark Booked Dates ({calendarBookedDates.length})</span>
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
                {calendarMode === 'price' ? (
                  <>
                    {/* Pricing Explanation Banner */}
                    <div className="p-3 rounded-2xl bg-red-50 border border-red-200/80 text-xs text-red-950 flex items-start gap-2 leading-relaxed">
                      <span className="text-base shrink-0 mt-0.5">🕛</span>
                      <div>
                        <strong>Automatic 12:00 AM Rat (India/Kolkata IST) Price Switch:</strong>
                        <p className="text-[11px] text-red-900 mt-0.5">
                          Niche calendar me kisi bhi date par click karke ya From-To date chunkar naya rate set karein. Thik rat 12 baje (IST) website par auto us din ka rate chalega, aur jis din koi custom rate nahi hoga us din apne aap room ka <strong>Original Price (₹{selectedRoomForCalendar.fullPrice})</strong> dikhega!
                        </p>
                      </div>
                    </div>

                    {/* Fast Date Price Editor */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <IndianRupee className="w-3.5 h-3.5 text-red-600" />
                          <span>Set Custom Rate for Selected Date(s)</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">India Time (IST)</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">From Date</label>
                          <input
                            type="date"
                            value={priceStart}
                            onChange={(e) => {
                              setPriceStart(e.target.value);
                              if (!priceEnd || priceEnd < e.target.value) setPriceEnd(e.target.value);
                            }}
                            className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-semibold focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">To Date</label>
                          <input
                            type="date"
                            value={priceEnd}
                            min={priceStart}
                            onChange={(e) => setPriceEnd(e.target.value)}
                            className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-semibold focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Full Rate (₹)</label>
                          <input
                            type="number"
                            min="1"
                            placeholder={String(selectedRoomForCalendar.fullPrice)}
                            value={customFullInput}
                            onChange={(e) => {
                              setCustomFullInput(e.target.value);
                              setPriceInputDirty(true);
                            }}
                            className="w-full text-xs p-2 rounded-xl border border-red-400 bg-white font-black text-slate-900 focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Advance (₹)</label>
                          <input
                            type="number"
                            min="0"
                            placeholder={String(selectedRoomForCalendar.advancePrice)}
                            value={customAdvInput}
                            onChange={(e) => {
                              setCustomAdvInput(e.target.value);
                              setPriceInputDirty(true);
                            }}
                            className="w-full text-xs p-2 rounded-xl border border-red-400 bg-white font-black text-red-800 focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleApplyDatePrice}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply Price to Date(s)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResetDatePrice()}
                          className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset to Original</span>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Booked Dates Guidance Banner */}
                    <div className="p-3 rounded-2xl bg-red-50 border border-red-200/80 text-xs text-red-950 flex items-start gap-2 leading-relaxed">
                      <span className="text-base shrink-0 mt-0.5">🔒</span>
                      <div>
                        <strong>Easy 1-Tap Booking Calendar:</strong>
                        <p className="text-[11px] text-red-800 mt-0.5">
                          Click any date below to toggle it as <strong className="text-red-700 bg-red-100 px-1 py-0.2 rounded font-bold">BOOKED (Red)</strong> or <strong className="text-emerald-800 bg-emerald-100 px-1 py-0.2 rounded font-bold">AVAILABLE (White)</strong>.
                        </p>
                      </div>
                    </div>

                    {/* Fast Date Range Blocker (For phone/offline guests) */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-red-600" />
                        <span>Fast Range Blocker (For Offline / Call Bookings)</span>
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">From Check-In Date</label>
                          <input
                            type="date"
                            value={rangeStart}
                            onChange={(e) => setRangeStart(e.target.value)}
                            className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">To Check-Out Date</label>
                          <input
                            type="date"
                            value={rangeEnd}
                            onChange={(e) => setRangeEnd(e.target.value)}
                            className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApplyRangeBooking(true)}
                          className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Mark Range as BOOKED</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleApplyRangeBooking(false)}
                          className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Unblock Range</span>
                        </button>

                        {calendarBookedDates.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Clear all booked dates for this room?')) {
                                setCalendarBookedDates([]);
                                notify('All dates cleared from booked list');
                              }
                            }}
                            className="text-[11px] text-red-600 hover:underline font-bold px-2 py-1 ml-auto cursor-pointer"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Calendar Month Navigation */}
                <div className="flex items-center justify-between bg-slate-900 text-white px-4 py-2.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setCalendarCurrentDate(new Date(calYear, calMonth - 1, 1))}
                    className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="text-center">
                    <span className="text-sm sm:text-base font-serif font-black text-red-400 block tracking-wide">
                      {monthName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {calendarMode === 'price'
                        ? 'Click any date cell to edit its ₹ price'
                        : 'Click any date cell to mark / unmark Booked'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCalendarCurrentDate(new Date(calYear, calMonth + 1, 1))}
                    className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] sm:text-xs text-slate-400 uppercase py-1 border-b border-slate-100">
                  {dayNames.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>

                {/* Month Grid Cells */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                  {Array.from({ length: firstDayIdx }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-14 sm:h-16 rounded-xl bg-slate-50/40" />
                  ))}

                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const dStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isBooked = calendarBookedDates.includes(dStr);
                    const isToday = dStr === todayStr;
                    const dayPrice = getRoomPriceForDate(previewRoom, dStr);
                    const isSelectedForPrice =
                      calendarMode === 'price' &&
                      priceStart &&
                      dStr >= priceStart &&
                      dStr <= (priceEnd || priceStart);

                    return (
                      <button
                        key={dStr}
                        type="button"
                        onClick={() =>
                          calendarMode === 'price'
                            ? handleSelectDateForPricing(dStr)
                            : toggleDateBooking(dStr)
                        }
                        className={`h-14 sm:h-16 rounded-xl p-1 flex flex-col items-center justify-between text-center transition-all cursor-pointer active:scale-90 select-none relative ${
                          isSelectedForPrice
                            ? 'bg-red-400 text-slate-950 font-black ring-2 ring-red-600 shadow-sm'
                            : isBooked && calendarMode === 'booked'
                            ? 'bg-red-500 hover:bg-red-600 text-white font-black shadow-xs ring-2 ring-red-400/50'
                            : dayPrice.isCustomPrice
                            ? 'bg-red-50 hover:bg-red-100 text-red-950 border-2 border-red-400'
                            : isBooked
                            ? 'bg-red-50 text-red-800 border border-red-300'
                            : 'bg-white hover:bg-red-50 text-slate-800 border border-slate-200/80 hover:border-red-300'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full px-1">
                          <span className="text-[11px] sm:text-xs font-black">{day}</span>
                          {isToday && (
                            <span
                              title="Today (IST)"
                              className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                            ></span>
                          )}
                          {isBooked && calendarMode === 'price' && (
                            <Lock className="w-2.5 h-2.5 text-red-600 shrink-0" />
                          )}
                        </div>

                        <div className="w-full text-center pb-0.5">
                          {calendarMode === 'booked' && isBooked ? (
                            <span className="text-[8px] sm:text-[9px] uppercase font-black bg-black/30 px-1 py-0.2 rounded text-white flex items-center justify-center gap-0.5 leading-none">
                              <Lock className="w-2.5 h-2.5 shrink-0" />
                              <span>Booked</span>
                            </span>
                          ) : (
                            <span
                              className={`text-[9px] sm:text-[10px] block leading-none ${
                                dayPrice.isCustomPrice || isSelectedForPrice
                                  ? 'font-black text-red-950'
                                  : 'font-semibold text-slate-500'
                              }`}
                            >
                              ₹{dayPrice.fullPrice}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Summary Chips based on Active Tab */}
                {calendarMode === 'price' ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        Custom Scheduled Dates:{' '}
                        <strong className="text-red-700 font-black">{customDateEntries.length} Days</strong>
                      </span>
                      {customDateEntries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Reset all custom date prices back to Original Room Price?')) {
                              setCalendarDatePrices({});
                              notify('All dates reset to Original Room Price');
                            }
                          }}
                          className="text-[10px] text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Reset All Prices
                        </button>
                      )}
                    </div>

                    {customDateEntries.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        No custom prices set yet. Every day uses Original Rate (₹{selectedRoomForCalendar.fullPrice} / Adv ₹{selectedRoomForCalendar.advancePrice}).
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1">
                        {customDateEntries.map(([d, p]) => (
                          <span
                            key={d}
                            className="text-[10px] font-bold bg-red-100 text-red-950 border border-red-300 px-2 py-0.5 rounded-lg flex items-center gap-1.5 shadow-2xs"
                          >
                            <span>
                              {d}: ₹{p.fullPrice} (Adv ₹{p.advancePrice})
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleResetDatePrice([d]);
                              }}
                              className="hover:text-red-700 font-black ml-0.5 cursor-pointer"
                              title="Reset to Original Price"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        Total Booked Dates: <strong className="text-red-600 font-black">{calendarBookedDates.length} Days</strong>
                      </span>
                      <span className="text-[10px] text-slate-400">Click ✕ to remove any date</span>
                    </div>

                    {calendarBookedDates.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No dates marked as booked yet. Room is available on all dates.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1">
                        {calendarBookedDates.map((d) => (
                          <span
                            key={d}
                            className="text-[10px] font-bold bg-red-100 text-red-900 border border-red-200 px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-2xs"
                          >
                            <span>{d}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleDateBooking(d);
                              }}
                              className="hover:text-red-950 font-black ml-0.5"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Controls */}
              <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveRoomCalendar}
                  disabled={isSavingCalendar}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-red-500 hover:from-red-400 hover:to-red-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isSavingCalendar ? 'Saving Changes...' : '✓ Save & Publish to Website'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================ */}
      {/* ADD GALLERY PHOTO MODAL (CLOUDINARY & GOOGLE SEO) */}
      {/* ============================================================ */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col border-t sm:border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Mobile Drag Handle */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0"></div>

            <div className="flex items-center justify-between px-4 pt-1 pb-3 sm:px-6 sm:py-5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-100 text-red-800 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5 text-red-700" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-serif font-black text-slate-900">
                    Upload Photo to Cloudinary
                  </h3>
                  <p className="text-[10px] sm:text-xs text-slate-500">
                    Uploaded photos automatically sync with Google Image Sitemap.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGalleryModal(false)}
                className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGalleryPhoto} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3.5 sm:space-y-4">
                {/* Image Picker / Drop Zone */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Select Photo *
                  </label>
                  <input
                    type="file"
                    ref={galleryFileInputRef}
                    accept="image/*"
                    onChange={handleGalleryFileSelect}
                    className="hidden"
                  />

                  {galleryFormData.imageData ? (
                    <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden border-2 border-red-300 shadow-xs group">
                      <img
                        src={galleryFormData.imageData}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => galleryFileInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-md hover:bg-red-50 cursor-pointer active:scale-95"
                        >
                          Change Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => galleryFileInputRef.current?.click()}
                      className="h-36 sm:h-44 border-2 border-dashed border-red-300 hover:border-red-500 rounded-2xl flex flex-col items-center justify-center cursor-pointer bg-red-50/40 hover:bg-red-50/70 transition-all p-3 sm:p-4 text-center group active:scale-98"
                    >
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform shrink-0">
                        <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        Click to choose photo or drag &amp; drop
                      </span>
                      <span className="text-[10px] text-slate-500 mt-0.5">
                        JPG, PNG, WEBP (Max 10MB) • Uploads to Cloudinary <strong className="font-mono">k4g5pmje</strong>
                      </span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Photo Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Suite Room - Hotel DJ Palace"
                    value={galleryFormData.title}
                    onChange={(e) => {
                      const t = e.target.value;
                      setGalleryFormData((prev) => ({
                        ...prev,
                        title: t,
                        altText: `${t} - Hotel DJ Palace Puri Odisha Light House Baliapanda Road Puri`,
                      }));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={galleryFormData.category}
                    onChange={(e) => setGalleryFormData({ ...galleryFormData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
                  >
                    <option value="Rooms">Rooms</option>
                    <option value="Suites">Suites</option>
                    <option value="Rooftop Temple View">Rooftop Temple View</option>
                    <option value="Washrooms">Washrooms</option>
                    <option value="Family">Family</option>
                    <option value="Dining">Dining</option>
                    <option value="Exterior">Exterior</option>
                    <option value="Puri Surroundings">Puri Surroundings</option>
                  </select>
                </div>

                {/* Alt Text for Google Search Indexing */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                    <span>Google Image SEO Alt Text</span>
                    <span className="text-[10px] text-red-700 font-bold">Auto-Optimized</span>
                  </label>
                  <input
                    type="text"
                    value={galleryFormData.altText}
                    onChange={(e) => setGalleryFormData({ ...galleryFormData, altText: e.target.value })}
                    placeholder="e.g. Hotel DJ Palace Puri Odisha - Presidential Suite Luxury View"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    This text helps Google Image Search index this image when travelers search for &ldquo;Hotel DJ Palace Puri&rdquo;.
                  </p>
                </div>

                {/* Caption */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Short Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={galleryFormData.caption}
                    onChange={(e) => setGalleryFormData({ ...galleryFormData, caption: e.target.value })}
                    placeholder="e.g. Luxury Suite Room with 24x7 Free WiFi"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="p-3 sm:p-4 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
                <button
                  type="button"
                  onClick={() => setShowGalleryModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer active:scale-95"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isUploadingGallery}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  {isUploadingGallery ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Upload &amp; Add</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Install Help Modal (If browser doesn't support automatic prompt) */}
      {showInstallHelp && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-8 shadow-2xl border-t sm:border border-slate-200 space-y-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-8">
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto -mt-2 mb-2 shrink-0"></div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-red-100 text-red-700">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Install DJP Admin App</h3>
                  <p className="text-xs text-slate-500">Android &amp; Mobile Setup</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallHelp(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600">
              <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 space-y-1.5">
                <p className="font-bold text-red-900">📲 Android Mobile (Chrome) me Install kaise karein:</p>
                <ol className="list-decimal list-inside space-y-1 text-red-800 text-xs">
                  <li>Chrome browser me upar right corner ke <strong>3 dots (⋮)</strong> par click karein.</li>
                  <li>Menu me <strong>&quot;Install app&quot;</strong> ya <strong>&quot;Add to Home screen&quot;</strong> par tap karein.</li>
                  <li><strong>&quot;Install&quot;</strong> par click karein. DJP Admin aapke mobile me app bankar save ho jayega!</li>
                </ol>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900">🍏 iPhone / iPad (Safari) me Setup:</p>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 text-xs">
                  <li>Safari browser me neeche <strong>Share button</strong> (Square + Arrow) par tap karein.</li>
                  <li>Thoda neeche scroll karke <strong>&quot;Add to Home Screen&quot;</strong> select karein.</li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallHelp(false)}
              className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-slate-950 font-bold text-xs cursor-pointer active:scale-95"
            >
              Samajh Gaya (Done)
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* FULLSCREEN ADMIN PHOTO VIEWER (WITH CLOSE BUTTON & BACK BUTTON SAFETY) */}
      {/* ============================================================ */}
      {viewingGalleryPhoto && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 animate-in fade-in duration-200 select-none"
          onClick={closeGalleryPhotoViewer}
        >
          {/* Top Bar with Big Prominent Close Button */}
          <div
            className="flex items-center justify-between text-white shrink-0 pb-3 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 pr-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-500/20 px-2 py-0.5 rounded">
                {viewingGalleryPhoto.category || 'Rooms'}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white truncate mt-1">
                {viewingGalleryPhoto.title}
              </h3>
            </div>

            {/* Prominent Close Button */}
            <button
              type="button"
              onClick={closeGalleryPhotoViewer}
              className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xl active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
              <span>Close Photo</span>
            </button>
          </div>

          {/* Middle: Photo Display */}
          <div
            className="flex-1 flex items-center justify-center p-2 sm:p-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={viewingGalleryPhoto.url}
              alt={viewingGalleryPhoto.title}
              className="max-h-full max-w-full object-contain rounded-xl shadow-2xl"
            />
          </div>

          {/* Bottom Info Bar */}
          <div
            className="bg-slate-900/90 border border-white/10 rounded-2xl p-3 sm:p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs text-slate-300">
              {viewingGalleryPhoto.caption && <p>{viewingGalleryPhoto.caption}</p>}
              <p className="text-[10px] text-slate-400 mt-0.5">
                {viewingGalleryPhoto.url.includes('cloudinary.com') ? 'Cloudinary High Speed CDN' : 'Local Static CDN'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(viewingGalleryPhoto.url);
                  notify('✓ Image link copied to clipboard!');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy URL</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleDeleteGalleryPhoto(viewingGalleryPhoto._id, viewingGalleryPhoto.publicId, viewingGalleryPhoto.title);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                title="Delete this photo"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={closeGalleryPhotoViewer}
                className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform"
              >
                ✕ Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
