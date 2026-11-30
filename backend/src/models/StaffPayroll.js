import mongoose from 'mongoose';

const staffPayrollSchema = new mongoose.Schema(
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
    monthYear: {
      type: String, // e.g. "2026-11"
      required: true,
      index: true,
    },
    monthName: {
      type: String, // e.g. "November 2026"
    },
    month: {
      type: Number, // 1 - 12
      required: true,
    },
    year: {
      type: Number, // e.g. 2026
      required: true,
    },
    baseMonthlySalary: {
      type: Number,
      required: true,
    },
    totalDaysInMonth: {
      type: Number,
      default: 30,
    },
    fullDays: {
      type: Number,
      default: 0,
    },
    halfDays: {
      type: Number,
      default: 0,
    },
    paidLeaves: {
      type: Number,
      default: 0,
    },
    unpaidAbsents: {
      type: Number,
      default: 0,
    },
    weeklyOffs: {
      type: Number,
      default: 0,
    },
    totalPayableDays: {
      type: Number,
      required: true,
    },
    calculatedDailyRate: {
      type: Number,
      default: 0,
    },
    grossSalary: {
      type: Number,
      required: true,
    },
    bonuses: {
      type: Number,
      default: 0,
    },
    deductions: {
      type: Number,
      default: 0,
    },
    netSalary: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['calculated', 'approved', 'paid'],
      default: 'calculated',
    },
    paidAt: {
      type: Date,
    },
    paymentMethod: {
      type: String,
      default: 'Bank Transfer / Direct Deposit',
    },
    emailDispatched: {
      type: Boolean,
      default: false,
    },
    emailDispatchedAt: {
      type: Date,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// One payroll record per staff per monthYear
staffPayrollSchema.index({ staffId: 1, monthYear: 1 }, { unique: true });

export const StaffPayroll = mongoose.model('StaffPayroll', staffPayrollSchema);
export default StaffPayroll;
