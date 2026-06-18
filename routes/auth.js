const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendEmail } = require('../config/email');
const router = express.Router();

const JWT_SECRET = 'your_jwt_secret_key_change_this';
const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
const sendOTPEmail = async (email, otp, type = 'verification') => {
  const title = type === 'verification' ? 'Email Verification' : 'Password Reset';
  const message = type === 'verification' 
    ? 'Your OTP for email verification is:'
    : 'Your OTP for password reset is:';
    
  const html = `
    <div style="font-family: Arial; padding: 20px; background: #FFF8EC;">
      <h1 style="color: #546B41;">✨ Jewellerise</h1>
      <h2>${title}</h2>
      <p>${message}</p>
      <h2 style="color: #99AD7A; font-size: 32px;">${otp}</h2>
      <p>This OTP is valid for 10 minutes.</p>
    </div>
  `;
  return await sendEmail(email, `${title} - Jewellerise`, html);
};

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;
    
    console.log('📝 Register request:', { name, email, phone });
    
    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      return res.status(400).json({ message: 'Phone number already registered' });
    }
    
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60000);
    
    const user = new User({
      name,
      email,
      phone,
      password,
      otp,
      otpExpires,
      isVerified: false
    });
    
    await user.save();
    await sendOTPEmail(email, otp, 'verification');
    
    res.status(201).json({ 
      success: true,
      message: 'Registration successful! OTP sent to your email.',
      email: email 
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// VERIFY OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    console.log('🔐 Verify OTP request:', { email, otp });
    
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Email already verified' });
    if (user.otp !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });
    if (user.otpExpires < new Date()) return res.status(400).json({ success: false, message: 'OTP expired' });
    
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();
    
    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ 
      success: true,
      message: 'Email verified successfully!',
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// LOGIN - FIXED
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Login request received for:', email);
    console.log('Password length:', password?.length);
    
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    
    console.log('✅ User found, isVerified:', user.isVerified);
    
    if (!user.isVerified) {
      console.log('❌ Email not verified');
      return res.status(400).json({ success: false, message: 'Please verify your email first' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('🔍 Password match:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Password mismatch');
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    console.log('✅ Login successful for:', email);
    res.json({ 
      success: true,
      message: 'Login successful!',
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('📧 Forgot password request for:', email);
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Email not found' });
    }
    
    const otp = generateOTP();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60000);
    await user.save();
    
    await sendOTPEmail(email, otp, 'reset');
    
    console.log('✅ OTP sent to:', email);
    res.json({ success: true, message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// RESET PASSWORD - FIXED
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;
    
    console.log('🔐 Reset password request for:', email);
    
    if (!email || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'User not found' });
    }
    
    if (user.resetPasswordOTP !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    
    if (user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    user.password = hashedPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    console.log('✅ Password reset successful for:', email);
    res.json({ success: true, message: 'Password reset successful! Please login.' });
  } catch (error) {
    console.error('Reset error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// RESEND OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Email already verified' });
    
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60000);
    await user.save();
    
    await sendOTPEmail(email, otp, 'verification');
    
    res.json({ success: true, message: 'New OTP sent to your email' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// ==================== GOOGLE LOGIN ====================
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    
    console.log('🔐 Google login request received');
    
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const { name, email, sub: googleId } = payload;
    
    console.log('✅ Google user verified:', email);
    
    let user = await User.findOne({ email });
    
    if (!user) {
      user = new User({
        name: name,
        email: email,
        phone: 'N/A',
        password: googleId,
        isVerified: true,
        googleId: googleId
      });
      await user.save();
      console.log('✅ New user created:', email);
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.isVerified = true;
      await user.save();
      console.log('✅ Google account linked:', email);
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      message: 'Google login successful!',
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
    });
    
  } catch (error) {
    console.error('❌ Google login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});
module.exports = { router };