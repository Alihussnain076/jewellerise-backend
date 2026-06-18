const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  googleId: {              // ✅ YEH LINE ADD KARO
    type: String,
    sparse: true           // Optional: unique nahi hona chahiye, lekin index allow karta hai
  },
  otp: {
    type: String
  },
  otpExpires: {
    type: Date
  },
  resetPasswordOTP: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  // ✅ Agar googleId hai aur password nahi badla to hash mat karo
  if (this.googleId && !this.isModified('password')) {
    return next();
  }
  
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(password) {
  try {
    return await bcrypt.compare(password, this.password);
  } catch (error) {
    throw error;
  }
};

// Method to check if OTP is expired
userSchema.methods.isOTPExpired = function() {
  return this.otpExpires < new Date();
};

// Method to check if reset OTP is expired
userSchema.methods.isResetOTPExpired = function() {
  return this.resetPasswordExpires < new Date();
};

module.exports = mongoose.model('User', userSchema);