import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Skip The Queue & Dine Fine',
    },
    description: {
      type: String,
      default: 'Authentic cuisine prepared fresh for your dining and pickup convenience.',
    },
    tier: {
      type: String,
      enum: ['premium', 'mid', 'canteen'],
      required: true,
      default: 'premium',
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    city: {
      type: String,
      required: true,
      default: 'Bhopal',
    },
    address: {
      type: String,
      required: true,
    },
    location: {
      lat: { type: Number, default: 23.2599 },
      lng: { type: Number, default: 77.4126 },
      area: { type: String, default: '' },
    },
    cuisine: {
      type: [String],
      default: ['North Indian', 'Continental'],
    },
    photos: {
      type: [String],
      default: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800'],
    },
    logo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=300',
    },
    seatingCapacity: {
      totalTables: { type: Number, default: 15 },
      totalSeats: { type: Number, default: 60 },
    },
    seatingBreakdown: {
      corner: { type: Number, default: 3 },
      window: { type: Number, default: 3 },
      booth: { type: Number, default: 2 },
      center: { type: Number, default: 4 },
      terrace: { type: Number, default: 3 },
    },
    avgCostForTwo: {
      type: Number,
      default: 800,
    },
    rating: {
      type: Number,
      default: 4.5,
    },
    ratingCount: {
      type: Number,
      default: 128,
    },
    discountPercent: {
      type: Number,
      default: 15,
    },
    managerDetails: {
      name: String,
      phone: String,
      aadharNumber: String,
    },
    licenses: {
      fssaiNumber: String,
      gstin: String,
      fdaNumber: String,
      tradeLicense: String,
      isVerified: { type: Boolean, default: true },
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    suspendedAt: {
      type: Date,
    },
    suspensionReason: {
      type: String,
      default: '',
    },
    isOnboarded: {
      type: Boolean,
      default: true,
    },
    tablePricing: {
      basePrice: { type: Number, default: 0 },
      pricePerHour: { type: Number, default: 0 },
      ratesByTime: {
        type: Map,
        of: Number,
        default: {},
      },
    },
    deOnboarding: {
      isScheduled: { type: Boolean, default: false },
      scheduledDate: { type: Date },
      noticeSentAt: { type: Date },
      customNoticeMessage: { type: String, default: '' },
      removalGraceDays: { type: Number, default: 7 },
    },
    isPureVeg: {
      type: Boolean,
      default: false,
    },
    isPromoted: {
      type: Boolean,
      default: false,
    },
    promotedAt: {
      type: Date,
    },
    modesSupported: {
      mode1TableAndFood: { type: Boolean, default: true },
      mode2TableOnly: { type: Boolean, default: true },
      mode3WalkInOrPickup: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

restaurantSchema.index({ city: 1, isActive: 1, isOnboarded: 1 });
restaurantSchema.index({ tier: 1 });
restaurantSchema.index({ isPromoted: -1, rating: -1 });

export const Restaurant = mongoose.model('Restaurant', restaurantSchema);
