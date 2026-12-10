import connectToDatabase from './mongodb.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Setting from '../models/Setting.js';
import { hashPassword } from './auth.js';

const initialRooms = [
  {
    name: 'Royal Suite Room',
    slug: 'royal-suite-room',
    roomType: 'Suite Room',
    isAC: true,
    hasTV: true,
    description: 'Our signature luxury Suite Room at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri. Features Super King bed, designer red & charcoal ambiance, 24x7 Free WiFi, attached modern bathroom with 24/7 hot geyser, and dedicated room service.',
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
    name: 'Super Deluxe Room',
    slug: 'super-deluxe-room',
    roomType: 'Super Deluxe Room',
    isAC: true,
    hasTV: true,
    description: 'An ultra-comfortable Super Deluxe Room designed for couples and families at Hotel DJ Palace, Puri. Enjoy plush king bedding, private attached modern bathroom, 24/7 hot water geyser, Smart LED TV, and 24x7 Free WiFi.',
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
    name: 'Grand Family Suite',
    slug: 'grand-family-suite',
    roomType: 'Suite Room',
    isAC: true,
    hasTV: true,
    description: 'A spacious family Suite Room at Hotel DJ Palace, Light House Baliapanda Road, Puri. Features 2 King Size Beds, generous luggage space, dual attached bathrooms with 24/7 hot geysers, 24x7 Free WiFi, and peaceful coastal ambiance.',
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

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await connectToDatabase();
    console.log('Connected successfully!');

    // 1. Seed or Verify Admin User
    const adminEmail = process.env.ADMIN_EMAIL || 'djpalace01@gmail.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const passwordHash = hashPassword(process.env.ADMIN_PASSWORD || 'djpalace_admin_2026');
      admin = await User.create({
        name: 'Hotel DJ Palace Admin',
        email: adminEmail,
        phone: '+917008048190',
        password: passwordHash,
        role: 'admin',
      });
      console.log('Admin user created successfully:', adminEmail);
    } else {
      console.log('Admin user already exists:', adminEmail);
    }

    // 2. Seed Default Settings
    let setting = await Setting.findOne();
    if (!setting) {
      setting = await Setting.create({
        hotelName: 'Hotel DJ Palace',
        upiId: process.env.NEXT_PUBLIC_HOTEL_UPI_ID || 'djpalace@upi',
        upiPayeeName: 'Hotel DJ Palace',
        phone: process.env.NEXT_PUBLIC_HOTEL_PHONE || '+91 7008048190',
        email: process.env.NEXT_PUBLIC_HOTEL_EMAIL || 'djpalace01@gmail.com',
        address: process.env.NEXT_PUBLIC_HOTEL_ADDRESS || 'Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001',
        googleBusinessLink: 'https://www.google.com/maps/search/?api=1&query=Hotel+DJ+Palace+Light+House+Baliapanda+Road+Near+Kriyayogo+Asram+Puri+752001',
        oneSignalAppId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '',
      });
      console.log('Default settings created!');
    }

    // 3. Seed Rooms if none exist
    const roomCount = await Room.countDocuments();
    if (roomCount === 0) {
      await Room.insertMany(initialRooms);
      console.log(`Seeded ${initialRooms.length} luxury rooms successfully with dual pricing!`);
    } else {
      console.log(`Database already has ${roomCount} rooms.`);
    }

    console.log('Database seeding finished successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
