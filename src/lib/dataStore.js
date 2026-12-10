import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import connectToDatabase from './mongodb.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import Setting from '../models/Setting.js';
import Gallery from '../models/Gallery.js';
import { hashPassword, comparePassword } from './auth.js';
import { getDatesBetween as getISTDatesBetween, sanitizeDatePrices } from './istDate.js';

// Local File Persistence Store
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const ROOMS_FILE = path.join(DATA_DIR, 'rooms.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Hotel DJ Palace Rooms Seed Data
const initialRooms = [
  {
    _id: 'room_1',
    name: 'Royal Suite Room',
    slug: 'royal-suite-room',
    roomType: 'Suite Room',
    isAC: true,
    hasTV: true,
    description: 'Our signature luxury Suite Room at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri. Features Super King bed, designer lounge, ambient lighting, attached modern bathroom with 24/7 hot geyser, and 24x7 Free WiFi.',
    fullPrice: 3500,
    advancePrice: 700,
    baseGuests: 2,
    maxGuests: 4,
    extraGuestPrice: 500,
    bedType: 'Super King Bed',
    amenities: [
      '24x7 Free Wi-Fi',
      '24/7 Hot Water Geyser',
      'Private Attached Bathroom',
      '24/7 Electricity Backup',
      'Near Light House & Puri Beach',
      'Dedicated 24/7 Room Service',
      'Air Conditioned (AC)',
      'Smart LED TV',
    ],
    images: [
      '/rooms/room-1.jpg',
      '/rooms/room-2.jpg',
      '/rooms/room-3.jpg',
      '/rooms/room-4.jpg',
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'room_2',
    name: 'Super Deluxe Room',
    slug: 'super-deluxe-room',
    roomType: 'Super Deluxe Room',
    isAC: true,
    hasTV: true,
    description: 'An ultra-comfortable Super Deluxe Room designed for couples and families at Hotel DJ Palace, Light House Baliapanda Road, Puri. Enjoy plush king bedding, private attached modern bathroom, 24/7 hot water geyser, and 24x7 Free WiFi.',
    fullPrice: 2400,
    advancePrice: 500,
    baseGuests: 2,
    maxGuests: 3,
    extraGuestPrice: 400,
    bedType: 'King Size Bed',
    amenities: [
      '24x7 Free Wi-Fi',
      '24/7 Hot Water Geyser',
      'Private Attached Bathroom',
      '24/7 Electricity Backup',
      'Near Light House & Puri Beach',
      'Dedicated 24/7 Room Service',
      'Air Conditioned (AC)',
      'Smart LED TV',
    ],
    images: [
      '/rooms/room-5.jpg',
      '/rooms/room-6.jpg',
      '/rooms/room-7.jpg',
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'room_3',
    name: 'Grand Family Suite',
    slug: 'grand-family-suite',
    roomType: 'Suite Room',
    isAC: true,
    hasTV: true,
    description: 'A spacious family Suite Room at Hotel DJ Palace, Light House Baliapanda Road, Puri. Features 2 King Size Beds, generous luggage space, dual attached bathrooms with 24/7 geysers, 24x7 Free WiFi, and peaceful coastal ambiance.',
    fullPrice: 4200,
    advancePrice: 900,
    baseGuests: 4,
    maxGuests: 6,
    extraGuestPrice: 500,
    bedType: '2 King Size Beds',
    amenities: [
      '24x7 Free Wi-Fi',
      '24/7 Hot Water Geyser',
      'Private Attached Bathroom',
      '24/7 Electricity Backup',
      'Near Light House & Puri Beach',
      'Dedicated 24/7 Room Service',
      'Air Conditioned (AC)',
      'Smart LED TV',
    ],
    images: [
      '/rooms/room-8.jpg',
      '/rooms/room-9.jpg',
      '/rooms/room-10.jpg',
      '/rooms/room-11.jpg',
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'room_4',
    name: 'Executive Deluxe Room',
    slug: 'executive-deluxe-room',
    roomType: 'Deluxe Room',
    isAC: true,
    hasTV: true,
    description: 'A well-appointed Deluxe Room ideal for solo travelers, couples, and business guests at Hotel DJ Palace, Puri. Equipped with Queen Size Bed, private attached bathroom with 24/7 hot geyser, crisp linens, and 24x7 Free WiFi.',
    fullPrice: 1800,
    advancePrice: 400,
    baseGuests: 2,
    maxGuests: 2,
    extraGuestPrice: 0,
    bedType: 'Queen Size Bed',
    amenities: [
      '24x7 Free Wi-Fi',
      '24/7 Hot Water Geyser',
      'Private Attached Bathroom',
      '24/7 Electricity Backup',
      'Near Light House & Puri Beach',
      'Dedicated 24/7 Room Service',
      'Air Conditioned (AC)',
    ],
    images: [
      '/rooms/room-12.jpg',
      '/rooms/room-13.jpg',
      '/rooms/room-14.jpg',
    ],
    isAvailable: true,
    isFeatured: false,
  },
];

// File Persistence Helpers
export function readRoomsFromFile() {
  try {
    ensureDataDir();
    if (fs.existsSync(ROOMS_FILE)) {
      const data = fs.readFileSync(ROOMS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading rooms from file:', err);
  }
  return [];
}

export function writeRoomsToFile(rooms) {
  try {
    ensureDataDir();
    fs.writeFileSync(ROOMS_FILE, JSON.stringify(rooms, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing rooms to file:', err);
  }
}

export function readBookingsFromFile() {
  try {
    ensureDataDir();
    if (fs.existsSync(BOOKINGS_FILE)) {
      const data = fs.readFileSync(BOOKINGS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error reading bookings from file:', err);
  }
  return [];
}

export function writeBookingsToFile(bookings) {
  try {
    ensureDataDir();
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing bookings to file:', err);
  }
}

export function readSettingsFromFile() {
  try {
    ensureDataDir();
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading settings from file:', err);
  }
  return null;
}

export function writeSettingsToFile(settings) {
  try {
    ensureDataDir();
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing settings to file:', err);
  }
}

export function readGalleryFromFile() {
  try {
    ensureDataDir();
    if (fs.existsSync(GALLERY_FILE)) {
      const data = fs.readFileSync(GALLERY_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error('Error reading gallery from file:', err);
  }
  return null;
}

export function writeGalleryToFile(gallery) {
  try {
    ensureDataDir();
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(gallery, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing gallery to file:', err);
  }
}

// In-Memory store for resilient operations
global._memStore = global._memStore || {
  users: [
    {
      _id: 'admin_1',
      name: 'Hotel DJ Palace Admin',
      email: process.env.ADMIN_EMAIL || 'djpalace01@gmail.com',
      phone: '+917008048190',
      password: hashPassword(process.env.ADMIN_PASSWORD || 'djpalace_admin_2026'),
      role: 'admin',
    }
  ],
  rooms: readRoomsFromFile(),
  bookings: readBookingsFromFile(),
  gallery: readGalleryFromFile() || [
    {
      _id: 'gal_1',
      title: 'Royal Suite Room - Hotel DJ Palace Puri',
      url: '/rooms/room-1.jpg',
      category: 'Suite Rooms',
      altText: 'Hotel DJ Palace Puri Odisha - Royal Suite Room Luxury Bedroom',
      caption: 'Super King bed with attached private modern washroom',
    },
    {
      _id: 'gal_2',
      title: 'Super Deluxe Room - Hotel DJ Palace Puri',
      url: '/rooms/room-5.jpg',
      category: 'Super Deluxe Rooms',
      altText: 'Hotel DJ Palace Puri Odisha - Super Deluxe Room',
      caption: 'AC Super Deluxe room with plush king bedding and geyser',
    },
    {
      _id: 'gal_3',
      title: 'Luxury Suite Lounge - Hotel DJ Palace Puri',
      url: '/rooms/room-3.jpg',
      category: 'Suite Rooms',
      altText: 'Hotel DJ Palace Puri Odisha - Luxury Suite Interior',
      caption: 'Refined comfort near Light House Baliapanda Road, Puri',
    },
    {
      _id: 'gal_4',
      title: 'Grand Family Suite - Hotel DJ Palace Puri',
      url: '/rooms/room-9.jpg',
      category: 'Family',
      altText: 'Hotel DJ Palace Puri Odisha - Grand Family Suite',
      caption: 'Spacious double beds ideal for family stays in Puri',
    },
    {
      _id: 'gal_5',
      title: 'Modern Attached Bathroom - Hotel DJ Palace Puri',
      url: '/rooms/room-6.jpg',
      category: 'Washrooms',
      altText: 'Hotel DJ Palace Puri Odisha - Sparkling Clean Modern Washroom with 24/7 Geyser',
      caption: 'Equipped with 24/7 hot water geyser and fresh toiletries',
    },
    {
      _id: 'gal_6',
      title: 'Executive Deluxe Room - Hotel DJ Palace Puri',
      url: '/rooms/room-12.jpg',
      category: 'Deluxe Rooms',
      altText: 'Hotel DJ Palace Puri Odisha - Executive Deluxe Room',
      caption: 'Comfortable Deluxe room with 24x7 Free WiFi',
    },
  ],
  settings: readSettingsFromFile() || {
    hotelName: 'Hotel DJ Palace',
    upiId: process.env.NEXT_PUBLIC_HOTEL_UPI_ID || 'djpalace@upi',
    upiPayeeName: 'Hotel DJ Palace',
    phone: process.env.NEXT_PUBLIC_HOTEL_PHONE || '+91 7008048190',
    email: process.env.NEXT_PUBLIC_HOTEL_EMAIL || 'djpalace01@gmail.com',
    address: process.env.NEXT_PUBLIC_HOTEL_ADDRESS || 'Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001',
    googleBusinessLink: 'https://www.google.com/maps/search/?api=1&query=Hotel+DJ+Palace+Light+House+Baliapanda+Road+Near+Kriyayogo+Asram+Puri+752001',
    oneSignalAppId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '',
    availableAmenities: [
      '24x7 Free Wi-Fi',
      'Air Conditioning (AC)',
      '24/7 Hot Water Geyser',
      'Smart LED TV',
      'Near Light House & Puri Beach',
      'Suite & Super Deluxe Comfort',
      'Dedicated Room Service',
      'Power Backup 24/7',
      'Attached Modern Bathroom',
      'Organic Bath Toiletries',
      'Daily Housekeeping',
    ],
  }
};

export async function getRooms() {
  try {
    await connectToDatabase();
    const rooms = await Room.find({}).sort({ createdAt: -1 });
    if (rooms) {
      // Find all confirmed bookings to ensure 100% live synchronization of booked dates
      let confirmedBookings = [];
      try {
        confirmedBookings = await Booking.find({ status: 'confirmed' }, 'room checkInDate checkOutDate');
      } catch (e) {}

      const parsedRooms = JSON.parse(JSON.stringify(rooms));
      return parsedRooms.map((r) => {
        const datesSet = new Set(Array.isArray(r.bookedDates) ? r.bookedDates : []);
        confirmedBookings.forEach((b) => {
          const bRoomId = (b.room?._id || b.room)?.toString();
          if (bRoomId === String(r._id) || bRoomId === r.slug) {
            const nights = getDatesBetween(b.checkInDate, b.checkOutDate);
            nights.forEach((d) => datesSet.add(d));
          }
        });
        return {
          ...r,
          bookedDates: Array.from(datesSet).sort(),
          datePrices: sanitizeDatePrices(r.datePrices),
        };
      });
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Using fallback resilient store for rooms:', err.message);
  }
  const fileRooms = readRoomsFromFile();
  const allB = readBookingsFromFile();
  const confirmedB = (allB || []).filter((b) => b.status === 'confirmed');

  return (fileRooms || []).map((r) => {
    const datesSet = new Set(Array.isArray(r.bookedDates) ? r.bookedDates : []);
    confirmedB.forEach((b) => {
      const bRoomId = (b.room?._id || b.room || b.roomId)?.toString();
      if (bRoomId === String(r._id) || bRoomId === r.slug) {
        const nights = getDatesBetween(b.checkInDate, b.checkOutDate);
        nights.forEach((d) => datesSet.add(d));
      }
    });
    return {
      ...r,
      bookedDates: Array.from(datesSet).sort(),
      datePrices: sanitizeDatePrices(r.datePrices),
    };
  });
}

export async function getRoomById(idOrSlug) {
  try {
    await connectToDatabase();
    let room = null;
    const isValidObjectId = typeof idOrSlug === 'string' && mongoose.Types.ObjectId.isValid(idOrSlug) && idOrSlug.length === 24;
    if (isValidObjectId) {
      room = await Room.findById(idOrSlug);
    }
    if (!room) {
      const orConditions = [{ slug: idOrSlug }, { name: idOrSlug }];
      if (isValidObjectId) {
        orConditions.push({ _id: idOrSlug });
      }
      room = await Room.findOne({ $or: orConditions });
    }
    if (!room && typeof idOrSlug === 'string') {
      const titleName = idOrSlug.replace(/-/g, ' ');
      room = await Room.findOne({
        name: new RegExp('^' + titleName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i')
      });
    }
    if (room) {
      const rObj = JSON.parse(JSON.stringify(room));
      const datesSet = new Set(Array.isArray(rObj.bookedDates) ? rObj.bookedDates : []);
      try {
        const targetId = String(rObj._id);
        const targetSlug = rObj.slug;
        const confirmed = await Booking.find(
          {
            $or: [{ room: rObj._id }, { room: targetId }, { room: targetSlug }],
            status: 'confirmed',
          },
          'checkInDate checkOutDate'
        );
        confirmed.forEach((b) => {
          const nights = getDatesBetween(b.checkInDate, b.checkOutDate);
          nights.forEach((d) => datesSet.add(d));
        });
      } catch (e) {}
      rObj.bookedDates = Array.from(datesSet).sort();
      rObj.datePrices = sanitizeDatePrices(rObj.datePrices);
      return rObj;
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: getRoomById fallback:', err.message);
  }
  const currentRooms = readRoomsFromFile();
  const found = currentRooms.find(
    (r) => String(r._id) === String(idOrSlug) || r.slug === idOrSlug || r.name?.toLowerCase() === String(idOrSlug).replace(/-/g, ' ').toLowerCase()
  );
  if (found) {
    const datesSet = new Set(Array.isArray(found.bookedDates) ? found.bookedDates : []);
    const allB = readBookingsFromFile();
    const confirmedB = (allB || []).filter((b) => b.status === 'confirmed');
    confirmedB.forEach((b) => {
      const bRoomId = (b.room?._id || b.room || b.roomId)?.toString();
      if (bRoomId === String(found._id) || bRoomId === found.slug) {
        const nights = getDatesBetween(b.checkInDate, b.checkOutDate);
        nights.forEach((d) => datesSet.add(d));
      }
    });
    return {
      ...found,
      bookedDates: Array.from(datesSet).sort(),
      datePrices: sanitizeDatePrices(found.datePrices),
    };
  }
  return null;
}

export async function createRoom(data) {
  const isAC = data.isAC !== undefined ? !!data.isAC : true;
  const hasTV = data.hasTV !== undefined ? !!data.hasTV : true;
  const canonicalAmenities = [
    'Free High-Speed Wi-Fi',
    '24/7 Hot Water Geyser',
    'Private Attached Bathroom',
    '24/7 Electricity Backup',
    'Rooftop Live Jagannath Temple View',
    'Dedicated 24/7 Room Service',
    ...(isAC ? ['Air Conditioned (AC)'] : ['Ceiling Fan Cooling (Non-AC)']),
    ...(hasTV ? ['Smart LED TV'] : []),
  ];

  const baseGuestsNum = Number(data.baseGuests) || 2;
  const maxGuestsNum = Number(data.maxGuests) || 0;
  const extraPriceNum = maxGuestsNum > baseGuestsNum ? Number(data.extraGuestPrice) || 0 : 0;

  const baseSlug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const safeSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const sanitizedData = {
    ...data,
    slug: safeSlug,
    isAC,
    hasTV,
    baseGuests: baseGuestsNum,
    maxGuests: maxGuestsNum,
    extraGuestPrice: extraPriceNum,
    amenities: canonicalAmenities,
    bookedDates: Array.isArray(data.bookedDates) ? data.bookedDates : [],
    datePrices: sanitizeDatePrices(data.datePrices),
  };

  // 1. If MongoDB is connected (Live on Vercel), save directly to MongoDB and return real document
  try {
    await connectToDatabase();
    const createdMongoRoom = await Room.create(sanitizedData);
    if (createdMongoRoom) {
      const mongoObj = JSON.parse(JSON.stringify(createdMongoRoom));
      try {
        const currentRooms = readRoomsFromFile();
        currentRooms.unshift(mongoObj);
        writeRoomsToFile(currentRooms);
        global._memStore.rooms = currentRooms;
      } catch (e) {}
      return mongoObj;
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Creating room in fallback store:', err.message);
  }

  // 2. Fallback for offline / development
  const newRoom = {
    ...sanitizedData,
    _id: 'room_' + Date.now(),
    createdAt: new Date().toISOString(),
  };

  try {
    const currentRooms = readRoomsFromFile();
    currentRooms.unshift(newRoom);
    writeRoomsToFile(currentRooms);
    global._memStore.rooms = currentRooms;
  } catch (e) {}

  return newRoom;
}

export async function updateRoom(id, data) {
  // Always compute canonical guaranteed facilities based on AC & TV
  const isAC = data.isAC !== undefined ? !!data.isAC : true;
  const hasTV = data.hasTV !== undefined ? !!data.hasTV : true;
  const canonicalAmenities = [
    'Free High-Speed Wi-Fi',
    '24/7 Hot Water Geyser',
    'Private Attached Bathroom',
    '24/7 Electricity Backup',
    'Rooftop Live Jagannath Temple View',
    'Dedicated 24/7 Room Service',
    ...(isAC ? ['Air Conditioned (AC)'] : ['Ceiling Fan Cooling (Non-AC)']),
    ...(hasTV ? ['Smart LED TV'] : []),
  ];

  const baseGuestsNum = Number(data.baseGuests) || 2;
  const maxGuestsNum = Number(data.maxGuests) || 0;
  const extraPriceNum = maxGuestsNum > baseGuestsNum ? Number(data.extraGuestPrice) || 0 : 0;

  const sanitizedData = {
    ...data,
    isAC,
    hasTV,
    baseGuests: baseGuestsNum,
    maxGuests: maxGuestsNum,
    extraGuestPrice: extraPriceNum,
    amenities: canonicalAmenities,
    ...(data.bookedDates !== undefined ? { bookedDates: Array.isArray(data.bookedDates) ? data.bookedDates : [] } : {}),
    ...(data.datePrices !== undefined ? { datePrices: sanitizeDatePrices(data.datePrices) } : {}),
  };

  // 1. Try MongoDB first (Live Vercel / Atlas primary source of truth)
  try {
    await connectToDatabase();
    let room = null;
    const isValidObjectId = typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    if (isValidObjectId) {
      room = await Room.findByIdAndUpdate(id, sanitizedData, { new: true });
    }
    if (!room) {
      const orConditions = [
        { slug: id },
        { name: data.name || id },
        ...(data.slug ? [{ slug: data.slug }] : []),
      ];
      if (isValidObjectId) {
        orConditions.push({ _id: id });
      }
      room = await Room.findOneAndUpdate(
        { $or: orConditions },
        sanitizedData,
        { new: true, upsert: false }
      );
    }
    if (!room && data.name) {
      room = await Room.findOneAndUpdate(
        { name: new RegExp('^' + data.name + '$', 'i') },
        sanitizedData,
        { new: true, upsert: false }
      );
    }
    if (room) {
      const roomObj = JSON.parse(JSON.stringify(room));
      try {
        const currentRooms = readRoomsFromFile();
        const idx = currentRooms.findIndex(
          (r) => String(r._id) === String(id) || r.slug === id || r.slug === roomObj.slug || r.name === roomObj.name
        );
        if (idx !== -1) {
          currentRooms[idx] = { ...currentRooms[idx], ...roomObj };
        } else {
          currentRooms.unshift(roomObj);
        }
        writeRoomsToFile(currentRooms);
        global._memStore.rooms = currentRooms;
      } catch (e) {}
      return roomObj;
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Update room fallback in file store:', err.message);
  }

  // 2. Fallback to file store & memory
  const currentRooms = readRoomsFromFile();
  const idx = currentRooms.findIndex(
    (r) => String(r._id) === String(id) || r.slug === id || (data.name && r.name === data.name)
  );
  let updatedRoom = null;
  if (idx !== -1) {
    currentRooms[idx] = { ...currentRooms[idx], ...sanitizedData };
    updatedRoom = currentRooms[idx];
  } else {
    const newRoom = { ...sanitizedData, _id: id || ('room_' + Date.now()) };
    currentRooms.unshift(newRoom);
    updatedRoom = newRoom;
  }
  try {
    writeRoomsToFile(currentRooms);
    global._memStore.rooms = currentRooms;
  } catch (e) {}

  return updatedRoom;
}

export async function deleteRoom(id) {
  // 1. Try MongoDB first
  try {
    await connectToDatabase();
    const isValidObjectId = typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    if (isValidObjectId) {
      await Room.findByIdAndDelete(id);
    } else {
      await Room.findOneAndDelete({ $or: [{ slug: id }, { name: id }] });
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Delete room fallback in file store:', err.message);
  }

  // 2. Update local fallback store
  try {
    let currentRooms = readRoomsFromFile();
    currentRooms = currentRooms.filter(
      (r) => String(r._id) !== String(id) && r.slug !== id && r.name !== id
    );
    writeRoomsToFile(currentRooms);
    global._memStore.rooms = currentRooms;
  } catch (e) {}

  return true;
}

export async function getBookings(userId = null, userEmail = null) {
  try {
    await connectToDatabase();
    let query = {};
    if (userId) {
      const conditions = [{ user: userId }];
      if (userEmail) {
        conditions.push({ customerEmail: (userEmail || '').toLowerCase().trim() });
      }
      query = { $or: conditions };
    }
    const bookings = await Booking.find(query).sort({ createdAt: -1 });
    if (bookings && bookings.length > 0) return JSON.parse(JSON.stringify(bookings));
  } catch (err) {
    // fallback
  }
  const allB = readBookingsFromFile();
  if (userId) {
    const cleanMail = (userEmail || '').toLowerCase().trim();
    return allB.filter(b =>
      b.user === userId ||
      b.user?._id === userId ||
      (cleanMail && b.customerEmail?.toLowerCase() === cleanMail)
    );
  }
  return allB;
}

export async function getBookingById(id) {
  try {
    await connectToDatabase();
    let booking = null;
    const isValidObjectId = typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    if (isValidObjectId) {
      booking = await Booking.findById(id);
    }
    if (!booking) {
      booking = await Booking.findOne({ bookingId: id });
    }
    if (booking) return JSON.parse(JSON.stringify(booking));
  } catch (err) {
    // fallback
  }
  const allB = readBookingsFromFile();
  return allB.find(b => b._id === id || b.bookingId === id) || null;
}

export async function createBooking(data) {
  const newBkg = {
    ...data,
    _id: 'bkg_' + Date.now(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const allB = readBookingsFromFile();
  allB.unshift(newBkg);
  writeBookingsToFile(allB);
  global._memStore.bookings = allB;

  try {
    await connectToDatabase();
    const booking = await Booking.create(data);
    return JSON.parse(JSON.stringify(booking));
  } catch (err) {}
  return newBkg;
}

export function getDatesBetween(checkInDate, checkOutDate) {
  return getISTDatesBetween(checkInDate, checkOutDate);
}

export async function syncBookingDatesToRoom(booking, status) {
  if (!booking) return null;
  const targetRoomId = (booking.room?._id || booking.room || booking.roomId)?.toString();
  if (!targetRoomId) return null;

  const nights = getDatesBetween(booking.checkInDate, booking.checkOutDate);
  if (nights.length === 0) return null;

  // 1. Update in MongoDB
  try {
    await connectToDatabase();
    const isValidObjectId = typeof targetRoomId === 'string' && mongoose.Types.ObjectId.isValid(targetRoomId) && targetRoomId.length === 24;

    if (status === 'confirmed') {
      if (isValidObjectId) {
        await Room.findByIdAndUpdate(targetRoomId, {
          $addToSet: { bookedDates: { $each: nights } },
        });
      } else {
        await Room.findOneAndUpdate(
          { $or: [{ _id: targetRoomId }, { slug: targetRoomId }] },
          { $addToSet: { bookedDates: { $each: nights } } }
        );
      }
    } else if (status === 'cancelled') {
      if (isValidObjectId) {
        await Room.findByIdAndUpdate(targetRoomId, {
          $pull: { bookedDates: { $in: nights } },
        });
      } else {
        await Room.findOneAndUpdate(
          { $or: [{ _id: targetRoomId }, { slug: targetRoomId }] },
          { $pull: { bookedDates: { $in: nights } } }
        );
      }
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: syncBookingDatesToRoom error:', err.message);
  }

  // 2. Also update in resilient file store
  try {
    const currentRooms = readRoomsFromFile();
    const rIdx = currentRooms.findIndex((r) => String(r._id) === targetRoomId || r.slug === targetRoomId);
    if (rIdx !== -1) {
      const existing = Array.isArray(currentRooms[rIdx].bookedDates) ? currentRooms[rIdx].bookedDates : [];
      let updatedDates;
      if (status === 'confirmed') {
        const set = new Set([...existing, ...nights]);
        updatedDates = Array.from(set).sort();
      } else if (status === 'cancelled') {
        updatedDates = existing.filter((d) => !nights.includes(d));
      } else {
        updatedDates = existing;
      }
      currentRooms[rIdx].bookedDates = updatedDates;
      writeRoomsToFile(currentRooms);
      global._memStore.rooms = currentRooms;
    }
  } catch (err) {
    console.warn('[File Store Notice]: syncBookingDatesToRoom file update:', err.message);
  }

  return true;
}

export async function updateBookingStatus(id, status, adminNotes = '') {
  const allB = readBookingsFromFile();
  const idx = allB.findIndex(b => b._id === id || b.bookingId === id);
  let updated = null;
  if (idx !== -1) {
    allB[idx].status = status;
    allB[idx].adminNotes = adminNotes;
    if (status === 'confirmed') allB[idx].confirmedAt = new Date().toISOString();
    updated = allB[idx];
    writeBookingsToFile(allB);
    global._memStore.bookings = allB;
  }
  let mongoBooking = null;
  try {
    await connectToDatabase();
    const updateObj = { status, adminNotes };
    if (status === 'confirmed') updateObj.confirmedAt = new Date();
    const isValidObjectId = typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    if (isValidObjectId) {
      mongoBooking = await Booking.findByIdAndUpdate(id, updateObj, { new: true });
    }
    if (!mongoBooking) {
      mongoBooking = await Booking.findOneAndUpdate({ bookingId: id }, updateObj, { new: true });
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: updateBookingStatus:', err.message);
  }

  const finalBooking = mongoBooking ? JSON.parse(JSON.stringify(mongoBooking)) : updated;

  // Synchronize room bookedDates automatically when booking is confirmed or cancelled
  if (finalBooking) {
    await syncBookingDatesToRoom(finalBooking, status);
  }

  return finalBooking;
}

export async function getSettings() {
  try {
    await connectToDatabase();
    const setting = await Setting.findOne();
    if (setting) return JSON.parse(JSON.stringify(setting));
  } catch (err) {
    // fallback
  }
  const fileSettings = readSettingsFromFile();
  if (fileSettings) return fileSettings;
  return global._memStore.settings;
}

export async function updateSettings(data) {
  const updated = { ...(global._memStore.settings || {}), ...data };
  writeSettingsToFile(updated);
  global._memStore.settings = updated;
  try {
    await connectToDatabase();
    const setting = await Setting.findOneAndUpdate({}, data, { upsert: true, new: true });
    return JSON.parse(JSON.stringify(setting));
  } catch (err) {
    return updated;
  }
}

export async function findUserByEmail(email) {
  const cleanEmail = (email || '').toLowerCase().trim();
  try {
    await connectToDatabase();
    const user = await User.findOne({
      $or: [
        { email: cleanEmail },
        ...(cleanEmail === 'admin' || cleanEmail.startsWith('admin@') ? [{ role: 'admin' }] : []),
      ],
    });
    if (user) return JSON.parse(JSON.stringify(user));
  } catch (err) {
    // fallback
  }
  return (
    global._memStore.users.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail ||
        ((cleanEmail === 'admin' || cleanEmail.startsWith('admin@')) && u.role === 'admin')
    ) || null
  );
}

export async function createUser(data) {
  const passwordHash = hashPassword(data.password);
  const userData = { ...data, password: passwordHash };
  try {
    await connectToDatabase();
    const user = await User.create(userData);
    return JSON.parse(JSON.stringify(user));
  } catch (err) {
    const newUser = {
      ...userData,
      _id: 'user_' + Date.now(),
      createdAt: new Date(),
    };
    global._memStore.users.push(newUser);
    return newUser;
  }
}

export async function getGalleryPhotos() {
  try {
    await connectToDatabase();
    const photos = await Gallery.find().sort({ createdAt: -1 });
    if (photos && photos.length > 0) {
      const parsed = JSON.parse(JSON.stringify(photos));
      global._memStore.gallery = parsed;
      return parsed;
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Get gallery photos fallback:', err.message);
  }
  const fileGallery = readGalleryFromFile();
  if (fileGallery) return fileGallery;
  return global._memStore.gallery || [];
}

export async function createGalleryPhoto(data) {
  let createdInDb = null;
  try {
    await connectToDatabase();
    const photo = await Gallery.create(data);
    createdInDb = JSON.parse(JSON.stringify(photo));
  } catch (err) {
    console.warn('[MongoDB Notice]: Create gallery photo fallback:', err.message);
  }

  const finalPhoto = createdInDb || {
    ...data,
    _id: 'gal_' + Date.now(),
    createdAt: new Date().toISOString(),
  };

  const currentGallery = readGalleryFromFile() || global._memStore.gallery || [];
  const updatedGallery = [finalPhoto, ...currentGallery];
  writeGalleryToFile(updatedGallery);
  global._memStore.gallery = updatedGallery;

  return finalPhoto;
}

export async function deleteGalleryPhoto(id, publicId = '') {
  let deletedDoc = null;

  // 1. Try MongoDB first
  try {
    await connectToDatabase();
    const cleanId = String(id || '').trim();
    const cleanPublicId = String(publicId || '').trim();
    const isValidObjectId = typeof cleanId === 'string' && mongoose.Types.ObjectId.isValid(cleanId) && cleanId.length === 24;

    if (isValidObjectId) {
      deletedDoc = await Gallery.findByIdAndDelete(cleanId);
    }

    if (!deletedDoc && cleanPublicId) {
      deletedDoc = await Gallery.findOneAndDelete({ publicId: cleanPublicId });
    }

    if (!deletedDoc && cleanId) {
      deletedDoc = await Gallery.findOneAndDelete({ $or: [{ url: cleanId }, { title: cleanId }] });
    }

    if (!deletedDoc) {
      const allDocs = await Gallery.find({});
      const target = allDocs.find((doc) =>
        String(doc._id) === cleanId ||
        (cleanPublicId && doc.publicId === cleanPublicId) ||
        doc.url === cleanId ||
        (doc.publicId && cleanId.includes(doc.publicId))
      );
      if (target) {
        await Gallery.findByIdAndDelete(target._id);
        deletedDoc = target;
      }
    }
  } catch (err) {
    console.warn('[MongoDB Notice]: Gallery photo delete fallback in file store:', err.message);
  }

  // 2. Update local fallback file & memory store
  try {
    const cleanId = String(id || '').trim();
    const cleanPublicId = String(publicId || '').trim();
    let currentGallery = readGalleryFromFile() || global._memStore.gallery || [];
    const updatedGallery = currentGallery.filter((g) => {
      const matchId = String(g._id) === cleanId;
      const matchPublicId = cleanPublicId && g.publicId === cleanPublicId;
      const matchUrl = cleanId && g.url === cleanId;
      return !matchId && !matchPublicId && !matchUrl;
    });
    writeGalleryToFile(updatedGallery);
    global._memStore.gallery = updatedGallery;
  } catch (e) {
    console.warn('[Local Notice]: Gallery photo file update warning:', e.message);
  }

  return { success: true, deletedDoc: deletedDoc ? JSON.parse(JSON.stringify(deletedDoc)) : null };
}
