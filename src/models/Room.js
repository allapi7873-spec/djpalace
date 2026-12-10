import mongoose from 'mongoose';

const RoomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    roomType: {
      type: String,
      default: 'Super Deluxe Room',
    },
    isAC: {
      type: Boolean,
      default: true,
    },
    hasTV: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      default: 'Comfortable luxury stay at Hotel DJ Palace, Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001. Features Suite, Deluxe & Super Deluxe rooms with 24x7 Free WiFi, attached private bathroom, and 24/7 hot water.',
    },
    fullPrice: {
      type: Number,
      required: [true, 'Full price per night is required'],
      min: 0,
    },
    advancePrice: {
      type: Number,
      required: [true, 'Advance booking amount per night is required'],
      min: 0,
    },
    baseGuests: {
      type: Number,
      default: 2,
    },
    maxGuests: {
      type: Number,
      default: 2,
    },
    extraGuestPrice: {
      type: Number,
      default: 0,
    },
    bedType: {
      type: String,
      default: 'King Size Bed',
    },
    amenities: {
      type: [String],
      default: [
        '24x7 Free Wi-Fi',
        '24/7 Hot Water Geyser',
        'Private Attached Bathroom',
        '24/7 Electricity Backup',
        'Near Light House & Puri Beach',
        'Dedicated 24/7 Room Service',
        'Air Conditioned (AC)',
        'Smart LED TV',
      ],
    },
    images: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    bookedDates: {
      type: [String], // Array of 'YYYY-MM-DD' date strings when room is already booked
      default: [],
    },
    datePrices: {
      type: mongoose.Schema.Types.Mixed, // Map of 'YYYY-MM-DD' -> { fullPrice: Number, advancePrice: Number }
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.models.Room || mongoose.model('Room', RoomSchema);
