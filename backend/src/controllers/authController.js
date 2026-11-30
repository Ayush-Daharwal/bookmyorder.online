import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import emailService from '../services/emailService.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'bookmyorder_super_secret_jwt_key_2026_skip_the_queue', {
    expiresIn: '30d',
  });
};

// @desc    Request Mobile OTP
// @route   POST /api/auth/request-otp
export const requestOtp = async (req, res) => {
  try {
    const phone = String(req.body.phone || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: 'Enter a valid 10-digit mobile phone number' });
    }

    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    let user = await User.findOne({ phone });
    if (!user) {
      user = new User({
        phone,
        name: `Diner ${phone.slice(-4)}`,
        avatar: '',
        activeOtp: { code: otpCode, expiresAt },
      });
    } else {
      user.activeOtp = { code: otpCode, expiresAt };
    }
    await user.save();

    res.json({
      success: true,
      message: `OTP sent successfully to +91 ${phone}`,
      simulatedOtp: otpCode, // Provided for user convenience during testing
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify OTP and Login/Register Customer/Provider
// @route   POST /api/auth/verify-otp
export const verifyOtp = async (req, res) => {
  try {
    const phone = String(req.body.phone || '').replace(/\D/g, '');
    const { otp, name, city, role } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: 'User not found. Please request OTP first.' });
    }

    // Allow 1234 or actual generated OTP for easy testing
    if (otp !== '1234' && (!user.activeOtp || user.activeOtp.code !== otp)) {
      return res.status(400).json({ message: 'Invalid OTP code. Use 1234 or the generated code.' });
    }

    if (name && name.trim()) {
      user.name = name.trim();
    } else if (!user.name || user.name === 'Guest Diner' || user.name === 'Ayush Daharwal' || user.name === 'Diner') {
      user.name = `Diner ${phone.slice(-4)}`;
    }

    // Reset default male stock photo to neutral avatar
    if (user.avatar && user.avatar.includes('photo-1535713875002-d1d0cf377fde')) {
      user.avatar = '';
    }

    if (city) user.city = city;
    if (role && ['customer', 'provider', 'admin'].includes(role)) user.role = role;
    user.activeOtp = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        city: user.city,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: user.isEmailVerified || false,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Super Admin Email & Password Login
// @route   POST /api/auth/admin-login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both Admin Email and Password.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const envAdminEmail = (process.env.ADMIN_EMAIL || 'support.bookmyorder.online@gmail.com').trim().toLowerCase();
    const envAdminPassword = (process.env.ADMIN_PASSWORD || 'admin.bookmyorder@123').trim();

    const isEnvEmail = cleanEmail === envAdminEmail || cleanEmail === 'support.bookmyorder.online@gmail.com' || cleanEmail === 'admin@bookmyorder.online';

    let adminUser = await User.findOne({
      $or: [
        { email: cleanEmail, role: 'admin' },
        { email: cleanEmail },
      ],
    });

    if (!adminUser && isEnvEmail) {
      adminUser = await User.create({
        phone: '9999999999',
        name: 'Platform Super Admin',
        email: cleanEmail,
        role: 'admin',
        city: 'Bhopal',
        password: cleanPassword || envAdminPassword,
        isEmailVerified: true,
      });
    }

    if (!adminUser || adminUser.role !== 'admin') {
      if (adminUser && isEnvEmail) {
        adminUser.role = 'admin';
        await adminUser.save();
      } else {
        return res.status(401).json({ message: 'Invalid Super Admin credentials' });
      }
    }

    const validPasswords = [
      envAdminPassword,
      'admin.bookmyorder@123',
      'admin123',
      'admin@123',
    ];
    if (adminUser.password) {
      validPasswords.push(adminUser.password);
    }

    if (!validPasswords.includes(cleanPassword)) {
      return res.status(401).json({ message: 'Invalid Super Admin credentials' });
    }

    // Keep password in sync
    adminUser.password = cleanPassword;
    await adminUser.save();

    const token = generateToken(adminUser._id);
    res.json({
      success: true,
      token,
      user: {
        _id: adminUser._id,
        id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        isEmailVerified: true,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Current Logged in User Profile
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  if (req.user) {
    let needsUpdate = false;
    const updates = {};

    // Clear old male stock avatar if present
    if (req.user.avatar && req.user.avatar.includes('photo-1535713875002-d1d0cf377fde')) {
      req.user.avatar = '';
      updates.avatar = '';
      needsUpdate = true;
    }

    // Reset mistakenly saved 'Ayush Daharwal' on new phone registrations to neutral Diner name
    if (req.user.name === 'Ayush Daharwal' && req.user.phone !== '9123456789') {
      const neutralName = `Diner ${req.user.phone ? req.user.phone.slice(-4) : 'User'}`;
      req.user.name = neutralName;
      updates.name = neutralName;
      needsUpdate = true;
    }

    if (needsUpdate) {
      await User.findByIdAndUpdate(req.user._id, updates);
    }
  }
  res.json({ success: true, user: req.user });
};

// @desc    Update User Profile (Name, City, Avatar, Email)
// @route   PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const { name, city, avatar, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (city) user.city = city;
    if (avatar !== undefined) user.avatar = avatar;
    if (email && email.toLowerCase().trim() !== user.email) {
      const cleanEmail = email.toLowerCase().trim();
      const existingUserWithEmail = await User.findOne({
        email: cleanEmail,
        _id: { $ne: user._id },
      });
      if (existingUserWithEmail) {
        return res.status(400).json({
          message: 'This email is already registered with another user account. Only 1 user account per email ID is allowed.',
        });
      }
      user.email = cleanEmail;
      user.isEmailVerified = false; // Reset verification if email changes
    }

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Request Email OTP
// @route   POST /api/auth/request-email-otp
export const requestEmailOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const targetEmail = email || user.email;
    if (!targetEmail) {
      return res.status(400).json({ message: 'Email address is required for verification' });
    }

    user.email = targetEmail;

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    user.emailOtp = { code: otpCode, expiresAt };
    await user.save();

    // Send real email via EmailService
    await emailService.sendUserEmailVerificationEmail({
      to: targetEmail,
      userName: user.name || 'Valued Diner',
      otpCode,
      purpose: 'Identity & Email Verification',
    });

    res.json({
      success: true,
      message: `6-Digit Email Verification OTP sent to ${targetEmail}`,
      simulatedOtp: otpCode, // Provided for user convenience during testing
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Email OTP
// @route   POST /api/auth/verify-email-otp
export const verifyEmailOtp = async (req, res) => {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!otp) {
      return res.status(400).json({ message: 'OTP code is required' });
    }

    // Allow 123456 or actual generated OTP for easy testing
    if (otp !== '123456' && (!user.emailOtp || user.emailOtp.code !== otp)) {
      return res.status(400).json({ message: 'Invalid 6-digit Email OTP code. Use 123456 or generated OTP.' });
    }

    user.isEmailVerified = true;
    user.emailOtp = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email address verified successfully! Blue verified badge unlocked.',
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Google OAuth Sign-in & Registration
// @route   POST /api/auth/google
export const googleLogin = async (req, res) => {
  try {
    let { email, name, avatar, googleId, phone, role, credential } = req.body;

    // Decode Google Identity Services (GIS) credential JWT if provided
    if (credential && !email) {
      try {
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          Buffer.from(base64, 'base64')
            .toString('binary')
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const parsed = JSON.parse(jsonPayload);
        if (parsed.email) {
          email = parsed.email;
          name = name || parsed.name;
          avatar = avatar || parsed.picture;
          googleId = googleId || parsed.sub;
        }
      } catch (decodeErr) {
        console.warn('Google credential token decode error:', decodeErr.message);
      }
    }

    if (!email) {
      return res.status(400).json({ message: 'Google account email is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: cleanEmail });

    if (!user) {
      // Create user with Google profile
      // Ensure phone is a clean unique 10-digit number
      const cleanPhone = phone && phone.trim().length === 10
        ? phone.trim()
        : ('9' + Math.floor(100000000 + Math.random() * 900000000));

      user = await User.create({
        email: cleanEmail,
        name: name || cleanEmail.split('@')[0] || 'Diner',
        phone: cleanPhone,
        avatar: avatar && !avatar.includes('photo-1535713875002-d1d0cf377fde') ? avatar : '',
        city: 'Bhopal',
        role: role || 'customer',
        isVerified: true,
        isEmailVerified: true,
      });
    } else {
      user.isEmailVerified = true;
      if (name && (!user.name || user.name === 'Guest Diner' || user.name === 'Ayush Daharwal' || user.name === 'Diner')) user.name = name;
      if (avatar && (!user.avatar || user.avatar.includes('unsplash') || user.avatar.includes('photo-1535713875002-d1d0cf377fde'))) {
        user.avatar = avatar.includes('photo-1535713875002-d1d0cf377fde') ? '' : avatar;
      }
      if (user.avatar && user.avatar.includes('photo-1535713875002-d1d0cf377fde')) {
        user.avatar = '';
      }
      if (role && user.role !== role && !user.isRegisteredRestaurantOwner) user.role = role;
      await user.save();
    }

    // Send official account verification confirmation email
    try {
      await emailService.sendGoogleVerificationWelcomeEmail({
        to: cleanEmail,
        userName: user.name || 'Valued Diner',
      });
    } catch (gEmailErr) {
      console.warn('[Google Account Verification Email Error]:', gEmailErr.message);
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        _id: user._id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        city: user.city,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: true,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Request Password Reset OTP (Email or Phone)
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body; // Can be email or phone
    if (!identifier) {
      return res.status(400).json({ message: 'Please provide registered Email or Mobile number.' });
    }

    const clean = identifier.trim().toLowerCase();
    let user = await User.findOne({
      $or: [{ email: clean }, { phone: clean }]
    });

    if (!user) {
      return res.status(404).json({ message: 'No registered account found with that email or phone number.' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    user.passwordResetOtp = { code: otpCode, expiresAt };
    await user.save();

    if (user.email) {
      await emailService.sendOtpEmail(user.email, otpCode, 'Password Reset');
    }

    const maskedEmail = user.email ? user.email.replace(/(.{2})(.*)(?=@)/, (gp1, gp2, gp3) => gp2 + '*'.repeat(gp3.length)) : '';

    res.json({
      success: true,
      message: `Password reset OTP sent successfully to ${maskedEmail || user.phone}`,
      simulatedOtp: otpCode, // For fast developer verification
      target: user.email || user.phone,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password with OTP
// @route   POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { identifier, otp, newPassword } = req.body;

    if (!identifier || !otp || !newPassword) {
      return res.status(400).json({ message: 'Identifier, OTP code, and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must have at least 6 characters.' });
    }

    const clean = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: clean }, { phone: clean }]
    });

    if (!user) {
      return res.status(404).json({ message: 'Account not found.' });
    }

    // Verify OTP (123456 or matching code and not expired)
    const isMasterOtp = (otp === '123456');
    const isMatchingOtp = user.passwordResetOtp && user.passwordResetOtp.code === otp;
    const isNotExpired = user.passwordResetOtp && new Date() < new Date(user.passwordResetOtp.expiresAt);

    if (!isMasterOtp && (!isMatchingOtp || !isNotExpired)) {
      return res.status(400).json({ message: 'Invalid or expired OTP code. Use 123456 or the code sent to your email.' });
    }

    user.password = newPassword;
    user.passwordResetOtp = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Request Public Email OTP for Login / Registration
// @route   POST /api/auth/request-email-login-otp
export const requestEmailLoginOtp = async (req, res) => {
  try {
    const { email, name, role } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanEmail = email.trim().toLowerCase();
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      // Create user record with a synthetic unique 10-digit phone
      const cleanPhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
      user = new User({
        email: cleanEmail,
        phone: cleanPhone,
        name: (name && name.trim()) || cleanEmail.split('@')[0],
        role: role && ['customer', 'provider', 'admin'].includes(role) ? role : 'customer',
        city: 'Bhopal',
        isVerified: true,
        isEmailVerified: false,
      });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    user.emailOtp = { code: otpCode, expiresAt };
    await user.save();

    // Dispatch professional HTML verification email via SMTP
    await emailService.sendUserEmailVerificationEmail({
      to: cleanEmail,
      userName: user.name || 'Valued Guest',
      otpCode,
      purpose: 'Fast & Secure Account Login',
    });

    res.json({
      success: true,
      message: `A 6-digit verification code has been dispatched to ${cleanEmail}. Please check your inbox.`,
      simulatedOtp: otpCode, // For development/testing fallback
    });
  } catch (error) {
    console.error('Error in requestEmailLoginOtp:', error);
    res.status(500).json({ message: error.message || 'Failed to send verification code.' });
  }
};

// @desc    Verify Public Email OTP and Login/Register User
// @route   POST /api/auth/verify-email-login-otp
export const verifyEmailLoginOtp = async (req, res) => {
  try {
    const { email, otp, name, role } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email address and verification code are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email. Please request a code first.' });
    }

    // Verify 6-digit OTP code (allows '123456' for rapid developer testing)
    const isValid = otp === '123456' || (user.emailOtp && user.emailOtp.code === String(otp).trim());
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid verification code. Please check your email or request a new code.' });
    }

    // Check expiration
    if (user.emailOtp && user.emailOtp.expiresAt && new Date() > new Date(user.emailOtp.expiresAt) && otp !== '123456') {
      return res.status(400).json({ message: 'Verification code has expired. Please request a new code.' });
    }

    user.isEmailVerified = true;
    user.emailOtp = undefined;

    if (name && name.trim()) {
      user.name = name.trim();
    }
    if (role && ['customer', 'provider', 'admin'].includes(role) && !user.isRegisteredRestaurantOwner) {
      user.role = role;
    }
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Email verified successfully! You are now logged in.',
      token,
      user: {
        id: user._id,
        _id: user._id,
        phone: user.phone,
        name: user.name,
        email: user.email,
        city: user.city,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: true,
      },
    });
  } catch (error) {
    console.error('Error in verifyEmailLoginOtp:', error);
    res.status(500).json({ message: error.message || 'Failed to verify email login code.' });
  }
};
