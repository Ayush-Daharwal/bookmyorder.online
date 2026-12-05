import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import emailService from '../services/emailService.js';

const getGoogleOAuthClient = () => {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  return clientId ? new OAuth2Client(clientId) : null;
};

// @desc    Public Auth Configuration (non-secret client identifiers)
// @route   GET /api/auth/config
export const getAuthConfig = (req, res) => {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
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
    const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();

    const isEnvEmail = Boolean(envAdminEmail && cleanEmail === envAdminEmail);

    let adminUser = await User.findOne({
      $or: [
        { email: cleanEmail, role: 'admin' },
        { email: cleanEmail },
      ],
    });

    if (!adminUser && isEnvEmail && envAdminPassword && cleanPassword === envAdminPassword) {
      adminUser = await User.create({
        phone: '9999999999',
        name: 'Platform Super Admin',
        email: cleanEmail,
        role: 'admin',
        city: 'Bhopal',
        password: envAdminPassword,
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

    const validPasswords = [];
    if (envAdminPassword && isEnvEmail) validPasswords.push(envAdminPassword);
    if (adminUser.password) validPasswords.push(adminUser.password);

    if (validPasswords.length === 0 || !validPasswords.includes(cleanPassword)) {
      return res.status(401).json({ message: 'Invalid Super Admin credentials' });
    }

    if (!adminUser.password) {
      adminUser.password = cleanPassword;
      await adminUser.save();
    }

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
    const mailResult = await emailService.sendUserEmailVerificationEmail({
      to: targetEmail,
      userName: user.name || 'Valued Diner',
      otpCode,
      purpose: 'Identity & Email Verification',
    });

    if (!mailResult?.success) {
      return res.status(503).json({
        message: 'Unable to deliver verification email right now. Please try again shortly or contact support.',
      });
    }

    res.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${targetEmail}. Please check your inbox (and spam folder).`,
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

    const allowMasterOtp = process.env.ALLOW_DEV_MASTER_OTP === 'true';
    const isValid = (allowMasterOtp && otp === '123456') || (user.emailOtp && user.emailOtp.code === otp);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid 6-digit Email OTP code. Please check your email and try again.' });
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
    let { phone, role, credential, accessToken } = req.body;
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    const oauthClient = getGoogleOAuthClient();

    if (!googleClientId || !oauthClient) {
      return res.status(500).json({
        message: 'Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID).',
      });
    }

    let email = '';
    let name = '';
    let avatar = '';

    // 1. Verify Google ID Token (from GoogleLogin / One-Tap credential JWT)
    if (credential) {
      try {
        const ticket = await oauthClient.verifyIdToken({
          idToken: credential,
          audience: googleClientId,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email || payload.email_verified === false) {
          return res.status(401).json({ message: 'Google account email is not verified.' });
        }
        email = payload.email;
        name = payload.name || '';
        avatar = payload.picture || '';
      } catch (verifyErr) {
        console.warn('Google ID token verification error:', verifyErr.message);
        return res.status(401).json({ message: 'Invalid or expired Google credential token.' });
      }
    }
    // 2. Or verify Google OAuth Access Token (from useGoogleLogin popup flow)
    else if (accessToken) {
      try {
        const tokenInfoRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
        );
        if (!tokenInfoRes.ok) {
          return res.status(401).json({ message: 'Invalid or expired Google access token.' });
        }
        const tokenInfo = await tokenInfoRes.json();
        const tokenAudience = tokenInfo.aud || tokenInfo.azp;
        if (tokenAudience !== googleClientId) {
          return res.status(401).json({ message: 'Google token audience mismatch.' });
        }

        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!userInfoRes.ok) {
          return res.status(401).json({ message: 'Failed to fetch verified Google profile.' });
        }
        const profile = await userInfoRes.json();
        if (!profile.email || profile.email_verified === false) {
          return res.status(401).json({ message: 'Google account email is not verified.' });
        }
        email = profile.email;
        name = profile.name || '';
        avatar = profile.picture || '';
      } catch (accessErr) {
        console.warn('Google access token verification error:', accessErr.message);
        return res.status(401).json({ message: 'Unable to verify Google login session.' });
      }
    } else {
      return res.status(400).json({ message: 'Google authentication token is required.' });
    }

    if (!email) {
      return res.status(400).json({ message: 'Google account email is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const safeRole = ['customer', 'provider'].includes(role) ? role : 'customer';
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
        role: safeRole,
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
      if (role && ['customer', 'provider'].includes(role) && user.role !== 'admin' && user.role !== role && !user.isRegisteredRestaurantOwner) {
        user.role = safeRole;
      }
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
      const mailResult = await emailService.sendOtpEmail(user.email, otpCode, 'Password Reset');
      if (!mailResult?.success) {
        return res.status(503).json({
          message: 'Unable to send password reset email right now. Please try again shortly.',
        });
      }
    } else {
      return res.status(400).json({
        message: 'No email address is linked to this account for OTP recovery.',
      });
    }

    const maskedEmail = user.email ? user.email.replace(/(.{2})(.*)(?=@)/, (gp1, gp2, gp3) => gp2 + '*'.repeat(gp3.length)) : '';

    res.json({
      success: true,
      message: `Password reset OTP sent to ${maskedEmail}. Please check your inbox (and spam folder).`,
      target: user.email,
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

    const isMasterOtp = process.env.ALLOW_DEV_MASTER_OTP === 'true' && otp === '123456';
    const isMatchingOtp = user.passwordResetOtp && user.passwordResetOtp.code === otp;
    const isNotExpired = user.passwordResetOtp && new Date() < new Date(user.passwordResetOtp.expiresAt);

    if (!isMasterOtp && (!isMatchingOtp || !isNotExpired)) {
      return res.status(400).json({ message: 'Invalid or expired OTP code. Please check your email or request a new code.' });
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
      // Create user record with a guaranteed-unique synthetic 10-digit phone
      let cleanPhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
      while (await User.exists({ phone: cleanPhone })) {
        cleanPhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
      }
      user = new User({
        email: cleanEmail,
        phone: cleanPhone,
        name: (name && name.trim()) || cleanEmail.split('@')[0],
        role: role && ['customer', 'provider'].includes(role) ? role : 'customer',
        city: 'Bhopal',
        isVerified: true,
        isEmailVerified: false,
      });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    user.emailOtp = { code: otpCode, expiresAt };
    await user.save();

    // Dispatch HTML verification email via configured email transport
    const mailResult = await emailService.sendUserEmailVerificationEmail({
      to: cleanEmail,
      userName: user.name || 'Valued Guest',
      otpCode,
      purpose: 'Fast & Secure Account Login',
    });

    if (!mailResult?.success) {
      return res.status(503).json({
        message: 'Unable to send verification email right now. Please try again in a moment or use Google Sign-In.',
      });
    }

    res.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${cleanEmail}. Please check your inbox (and spam folder).`,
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
    const cleanOtp = String(otp).trim();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email. Please request a code first.' });
    }

    const allowMasterOtp = process.env.ALLOW_DEV_MASTER_OTP === 'true';
    const isValid = (allowMasterOtp && cleanOtp === '123456') || (user.emailOtp && user.emailOtp.code === cleanOtp);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid verification code. Please check your email or request a new code.' });
    }

    // Check expiration
    if (user.emailOtp && user.emailOtp.expiresAt && new Date() > new Date(user.emailOtp.expiresAt) && !(allowMasterOtp && cleanOtp === '123456')) {
      return res.status(400).json({ message: 'Verification code has expired. Please request a new code.' });
    }

    user.isEmailVerified = true;
    user.emailOtp = undefined;

    if (name && name.trim()) {
      user.name = name.trim();
    }
    if (role && ['customer', 'provider'].includes(role) && user.role !== 'admin' && !user.isRegisteredRestaurantOwner) {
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
