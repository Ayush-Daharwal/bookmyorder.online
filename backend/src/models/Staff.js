import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: [
        'Head Chef',
        'Chef',
        'Sous Chef',
        'Captain',
        'Waiter',
        'Waitress',
        'Manager',
        'Cashier',
        'Bartender',
        'Kitchen Staff',
        'Cleaner',
        'Security',
        'Other'
      ],
      default: 'Waiter',
    },
    monthlySalary: {
      type: Number,
      required: true,
      default: 15000,
    },
    dailyRate: {
      type: Number,
      default: 0,
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on_leave'],
      default: 'active',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    verificationSentAt: {
      type: Date,
      default: null,
    },
    bankDetails: {
      accountNumber: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      bankName: { type: String, default: '' },
      upiId: { type: String, default: '' },
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Pre-save to compute dailyRate from monthlySalary (assuming 30-day base)
staffSchema.pre('save', function (next) {
  if (this.monthlySalary) {
    this.dailyRate = Math.round(this.monthlySalary / 30);
  }
  next();
});

export const Staff = mongoose.model('Staff', staffSchema);
export default Staff;
