import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema(
  {
    hotelName: {
      type: String,
      default: 'Hotel DJ Palace',
    },
    upiId: {
      type: String,
      default: 'djpalace@upi',
    },
    upiPayeeName: {
      type: String,
      default: 'Hotel DJ Palace',
    },
    phone: {
      type: String,
      default: '+91 7008048190',
    },
    email: {
      type: String,
      default: 'djpalace01@gmail.com',
    },
    address: {
      type: String,
      default: 'Light House Baliapanda Road, Near Kriyayogo Asram, Puri - 752001',
    },
    googleBusinessLink: {
      type: String,
      default: 'https://www.google.com/maps/search/?api=1&query=Hotel+DJ+Palace+Light+House+Baliapanda+Road+Near+Kriyayogo+Asram+Puri+752001',
    },
    oneSignalAppId: {
      type: String,
      default: '',
    },
    availableAmenities: {
      type: [String],
      default: [
        '24x7 Free Wi-Fi',
        'Air Conditioning (AC)',
        '24/7 Hot Water Geyser',
        'Smart LED TV',
        'Near Puri Beach & Light House',
        'Suite & Super Deluxe Comfort',
        'Dedicated Room Service',
        'Power Backup 24/7',
        'Attached Modern Bathroom',
        'Organic Bath Toiletries',
        'Daily Housekeeping',
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
