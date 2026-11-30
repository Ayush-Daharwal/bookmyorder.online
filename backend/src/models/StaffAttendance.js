import mongoose from 'mongoose';

const staffAttendanceSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['full_day', 'half_day', 'paid_leave', 'unpaid_leave', 'weekly_off'],
      required: true,
      default: 'full_day',
    },
    payFactor: {
      type: Number,
      default: 1.0, // full_day: 1.0, half_day: 0.5, paid_leave: 1.0, unpaid_leave: 0.0, weekly_off: 1.0
    },
    checkInTime: {
      type: String, // e.g. "09:30 AM"
    },
    checkOutTime: {
      type: String, // e.g. "10:30 PM"
    },
    notes: {
      type: String,
      default: '',
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Ensure one attendance record per staff per day
staffAttendanceSchema.index({ staffId: 1, date: 1 }, { unique: true });

// Pre-save to auto-set payFactor based on status
staffAttendanceSchema.pre('save', function (next) {
  if (this.status === 'full_day') {
    this.payFactor = 1.0;
  } else if (this.status === 'half_day') {
    this.payFactor = 0.5;
  } else if (this.status === 'paid_leave') {
    this.payFactor = 1.0;
  } else if (this.status === 'weekly_off') {
    this.payFactor = 1.0;
  } else if (this.status === 'unpaid_leave') {
    this.payFactor = 0.0;
  }
  next();
});

export const StaffAttendance = mongoose.model('StaffAttendance', staffAttendanceSchema);
export default StaffAttendance;
