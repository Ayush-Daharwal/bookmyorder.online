import mongoose from 'mongoose';

const tableBookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    mode: {
      type: String,
      enum: ['table_and_food', 'table_only', 'walk_in', 'canteen_preorder'],
      required: true,
    },
    bookingDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    timeSlot: {
      type: String, // e.g. "07:30 PM"
      required: true,
    },
    guestCount: {
      type: Number,
      default: 2,
    },
    tableNumber: {
      type: String,
      default: 'T-04',
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    customerName: {
      type: String,
      trim: true,
    },
    seatingPreference: {
      type: String,
      default: 'Any Table',
    },
    initialTime: {
      type: String,
      default: '',
    },
    lastTime: {
      type: String,
      default: '',
    },
    durationMinutes: {
      type: Number,
      default: 60, // 15, 30, 45, 60, or custom minutes
    },
    tablePrice: {
      type: Number,
      default: 100, // Table booking charge in Rupees
    },
    specialRequests: {
      type: String,
      default: '',
    },
    foodOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodOrder',
    },
    addonFoodOrders: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodOrder',
    }],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'seated', 'completed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

tableBookingSchema.index({ restaurantId: 1, bookingDate: 1, status: 1 });
tableBookingSchema.index({ bookingDate: 1, timeSlot: 1, status: 1 });
tableBookingSchema.index({ userId: 1, createdAt: -1 });

export const TableBooking = mongoose.model('TableBooking', tableBookingSchema);
