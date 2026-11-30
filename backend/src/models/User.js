import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      default: 'Diner',
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    city: {
      type: String,
      default: 'Bhopal',
    },
    age: {
      type: Number,
      min: 10,
      max: 120,
    },
    role: {
      type: String,
      enum: ['customer', 'provider', 'admin'],
      default: 'customer',
    },
    avatar: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
    },
    activeOtp: {
      code: String,
      expiresAt: Date,
    },
    emailOtp: {
      code: String,
      expiresAt: Date,
    },
    adminResetOtp: {
      code: String,
      expiresAt: Date,
    },
    passwordResetOtp: {
      code: String,
      expiresAt: Date,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
