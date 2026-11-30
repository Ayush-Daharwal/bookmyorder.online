import React, { useState } from 'react';
import { X, Smartphone, ShieldCheck, Mail, Lock, Sparkles, ArrowRight, KeyRound, CheckCircle2 } from 'lucide-react';
import {
  requestOtpApi,
  verifyOtpApi,
  requestEmailLoginOtpApi,
  verifyEmailLoginOtpApi,
  googleLoginApi,
  forgotPasswordApi,
  resetPasswordApi,
} from '../services/api';
import PolicyModal from './PolicyModal';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  // Top-level mode: 'login' | 'google' | 'forgot_password'
  const [authMode, setAuthMode] = useState('login');
  // In 'login' mode, dual options: 'phone' or 'email'
  const [loginMethod, setLoginMethod] = useState('phone'); // 'phone' | 'email'

  // Phone OTP state
  const [phoneStep, setPhoneStep] = useState(1); // 1: Phone input, 2: OTP input
  const [phone, setPhone] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');

  // Email OTP state
  const [emailStep, setEmailStep] = useState(1); // 1: Email input, 2: OTP input
  const [emailInput, setEmailInput] = useState('');
  const [emailOtp, setEmailOtp] = useState('');

  // Common user fields
  const [name, setName] = useState('');
  const [city, setCity] = useState('Bhopal');
  const [role, setRole] = useState('customer');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [policyModal, setPolicyModal] = useState({ isOpen: false, tab: 'terms' });

  // Google Sign-in state
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [googlePhone, setGooglePhone] = useState('');

  // Forgot / Reset Password state
  const [forgotStep, setForgotStep] = useState(1); // 1: Input email/phone, 2: OTP + new password
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  if (!isOpen) return null;

  // Google OAuth flow
  const handleCustomGoogleSignIn = async (e, customPayload = null) => {
    if (e && e.preventDefault) e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const emailToUse = customPayload?.email || googleEmail.trim();
      if (!emailToUse || !emailToUse.includes('@')) {
        setError('Please enter a valid Google email address.');
        setLoading(false);
        return;
      }

      const payload = {
        email: emailToUse,
        name: customPayload?.name || googleName.trim() || emailToUse.split('@')[0],
        phone: customPayload?.phone || (googlePhone.trim().length === 10 ? googlePhone.trim() : undefined),
        role: role || 'customer',
        avatar: customPayload?.avatar || '',
        googleId: customPayload?.googleId || ('google_' + Math.floor(100000 + Math.random() * 900000)),
      };

      const res = await googleLoginApi(payload);
      localStorage.setItem('bmo_token', res.data.token);
      onAuthSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  // Phone OTP Flow
  const handleRequestPhoneOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await requestOtpApi(phone);
      setInfo(`OTP sent! Use verification code: ${res.data.simulatedOtp || '1234'}`);
      setPhoneStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await verifyOtpApi({ phone, otp: phoneOtp, name, city, role });
      localStorage.setItem('bmo_token', res.data.token);
      onAuthSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Phone OTP code');
    } finally {
      setLoading(false);
    }
  };

  // Email OTP Flow
  const handleRequestEmailOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await requestEmailLoginOtpApi({
        email: emailInput.trim(),
        name: name.trim(),
        role,
      });
      setInfo(res.data.message || `Verification code sent to ${emailInput}! Check your inbox.`);
      setEmailStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send email verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await verifyEmailLoginOtpApi({
        email: emailInput.trim(),
        otp: emailOtp.trim(),
        name: name.trim(),
        role,
      });
      localStorage.setItem('bmo_token', res.data.token);
      onAuthSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired email verification code');
    } finally {
      setLoading(false);
    }
  };

  // Password Reset Flow
  const handleRequestPasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await forgotPasswordApi({ identifier: forgotIdentifier });
      setInfo(res.data.message || `Password reset OTP dispatched! (Code: ${res.data.simulatedOtp || '123456'})`);
      setForgotStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to find registered account');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await resetPasswordApi({
        identifier: forgotIdentifier,
        otp: forgotOtp,
        newPassword,
      });
      setInfo(res.data.message || 'Password reset successful! You may now sign in.');
      setAuthMode('login');
      setForgotStep(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-sand-200 max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 bg-sand-100 rounded-full cursor-pointer transition-colors"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <img src="/logo.png" alt="bookmyorder" className="h-10 mx-auto mb-2 object-contain" />
          <h3 className="text-xl font-bold text-forest-900">
            {authMode === 'forgot_password' 
              ? 'Reset Account Password' 
              : authMode === 'google'
              ? 'Sign In with Google'
              : loginMethod === 'email'
              ? (emailStep === 1 ? 'Sign In with Email' : 'Verify Email Code')
              : (phoneStep === 1 ? 'Sign In with Phone' : 'Enter 4-Digit Security Code')}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {authMode === 'forgot_password'
              ? 'Receive an email OTP to securely reset your credentials'
              : authMode === 'google'
              ? 'Instant verification & secure login with your Google account'
              : loginMethod === 'email'
              ? 'Receive an official verification OTP directly to your email address'
              : 'Fast, secure dining & partner authentication via SMS OTP'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl font-medium border border-red-200">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl font-medium border border-emerald-200">
            {info}
          </div>
        )}

        {/* Dual Mode Switcher (Visible in standard login mode) */}
        {authMode === 'login' && (
          <div className="flex bg-sand-100 p-1 rounded-2xl mb-5 border border-sand-200">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('phone');
                setError('');
                setInfo('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMethod === 'phone'
                  ? 'bg-white text-forest-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-terracotta-500" />
              Login with Phone
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('email');
                setError('');
                setInfo('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMethod === 'email'
                  ? 'bg-white text-forest-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-terracotta-500" />
              Login with Email
            </button>
          </div>
        )}

        {authMode === 'google' ? (
          /* ================= GOOGLE OAUTH VIEW ================= */
          <form onSubmit={(e) => handleCustomGoogleSignIn(e)} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Google Account / Gmail Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="e.g. yourname@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-sand-200 bg-sand-50 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14382B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name (Optional)</label>
                <input
                  type="text"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="e.g. Rahul, Priya or Alex"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50 text-xs font-semibold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mobile (Optional 10 Digits)</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={googlePhone}
                  onChange={(e) => setGooglePhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sand-200 bg-sand-50 text-xs font-semibold text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sand-200 focus:outline-none text-xs font-medium bg-sand-50"
              >
                <option value="customer">Diner / Customer</option>
                <option value="provider">Restaurant Partner / Owner</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-orange-btn text-white py-3.5 rounded-2xl font-bold text-sm shadow cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              {loading ? 'Authenticating & Verifying...' : 'Sign In with Google Account'}
            </button>

            {/* Quick 1-click Demo Google Button */}
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                handleCustomGoogleSignIn(null, {
                  email: 'demo.diner@gmail.com',
                  name: 'Demo Diner',
                  phone: '9876543210',
                  googleId: 'google_demo_diner_123',
                  avatar: '',
                })
              }
              className="w-full py-2.5 px-3 rounded-xl border border-sand-300 bg-sand-50 hover:bg-sand-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              ⚡ Instant 1-Click Demo Login (Demo Diner - Google)
            </button>

            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 text-center cursor-pointer pt-1"
            >
              ← Back to Standard Login
            </button>
          </form>
        ) : authMode === 'forgot_password' ? (
          /* ================= FORGOT / RESET PASSWORD VIEW ================= */
          forgotStep === 1 ? (
            <form onSubmit={handleRequestPasswordReset} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Registered Email or Phone</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="e.g. user@gmail.com or 9876543210"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-sand-200 bg-sand-50 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#14382B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full gradient-orange-btn text-white py-3.5 rounded-2xl font-bold text-sm shadow cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Sending OTP Code...' : 'Request Password Reset OTP'}
              </button>

              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 text-center cursor-pointer"
              >
                ← Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Enter 6-Digit Email/SMS OTP</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full text-center tracking-widest text-lg font-black py-2.5 rounded-xl border border-sand-300 bg-sand-50"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">New Account Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new 6+ char password"
                    autoComplete="new-password"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    data-lpignore="true"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-sand-200 bg-sand-50 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full gradient-orange-btn text-white py-3.5 rounded-2xl font-bold text-sm shadow cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Updating Password...' : 'Save New Password & Continue'}
              </button>

              <button
                type="button"
                onClick={() => setForgotStep(1)}
                className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 text-center cursor-pointer"
              >
                ← Change Email / Mobile
              </button>
            </form>
          )
        ) : loginMethod === 'email' ? (
          /* ================= EMAIL OTP LOGIN VIEW ================= */
          emailStep === 1 ? (
            <div className="space-y-4">
              {/* Google OAuth Option */}
              <button
                type="button"
                onClick={() => setAuthMode('google')}
                disabled={loading}
                className="w-full py-3 px-4 rounded-2xl border border-sand-300 bg-white hover:bg-sand-50 text-slate-800 font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-2 text-slate-300">
                <hr className="flex-1 border-sand-200" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Or Via Verified Email</span>
                <hr className="flex-1 border-sand-200" />
              </div>

              <form onSubmit={handleRequestEmailOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm font-semibold text-slate-900 bg-sand-50"
                      placeholder="e.g. yourname@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name (Optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm bg-sand-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm font-medium bg-sand-50"
                  >
                    <option value="customer">Diner / Customer</option>
                    <option value="provider">Restaurant Partner / Owner</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-orange-btn text-white py-3.5 rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Dispatching Verification Email...' : 'Send Email Verification Code'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="bg-sand-100 px-2.5 py-0.5 rounded-full">
                    Test Code: <strong>123456</strong>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot_password');
                      setError('');
                      setInfo('');
                    }}
                    className="text-[#FF5722] hover:underline font-bold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
              <div className="text-center py-1">
                <p className="text-xs text-slate-600">
                  We sent a 6-digit verification code to <br />
                  <strong className="text-forest-900 font-bold">{emailInput}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 text-center">
                  Enter 6-Digit Email Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  className="w-full text-center tracking-widest text-2xl font-extrabold py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 bg-sand-50"
                  placeholder="123456"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-forest-800 hover:bg-forest-700 text-white py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify Email & Sign In'}
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setEmailStep(1)}
                  className="font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  ← Change Email Address
                </button>

                <button
                  type="button"
                  onClick={handleRequestEmailOtp}
                  disabled={loading}
                  className="font-bold text-[#FF5722] hover:underline cursor-pointer"
                >
                  Resend Code
                </button>
              </div>
            </form>
          )
        ) : (
          /* ================= PHONE OTP LOGIN VIEW ================= */
          phoneStep === 1 ? (
            <div className="space-y-4">
              {/* Google OAuth One-Click Button */}
              <button
                type="button"
                onClick={() => setAuthMode('google')}
                disabled={loading}
                className="w-full py-3 px-4 rounded-2xl border border-sand-300 bg-white hover:bg-sand-50 text-slate-800 font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-2 text-slate-300">
                <hr className="flex-1 border-sand-200" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Or Via Mobile Phone</span>
                <hr className="flex-1 border-sand-200" />
              </div>

              <form onSubmit={handleRequestPhoneOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Phone Number</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-500 font-bold text-sm">+91</span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-14 pr-4 py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm font-semibold text-slate-900 bg-sand-50"
                      placeholder="Enter 10-digit mobile number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm font-medium bg-sand-50"
                  >
                    <option value="customer">Diner / Customer</option>
                    <option value="provider">Restaurant Partner / Owner</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gradient-orange-btn text-white py-3.5 rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Sending Code...' : 'Request OTP Code'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="bg-sand-100 px-2.5 py-0.5 rounded-full">
                    Demo OTP: <strong>1234</strong>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot_password');
                      setError('');
                      setInfo('');
                    }}
                    className="text-[#FF5722] hover:underline font-bold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <form onSubmit={handleVerifyPhoneOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Enter 4-Digit OTP</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={phoneOtp}
                  onChange={(e) => setPhoneOtp(e.target.value)}
                  className="w-full text-center tracking-widest text-xl font-extrabold py-3 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 bg-sand-50"
                  placeholder="1 2 3 4"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (Optional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name (Optional)"
                  className="w-full px-4 py-2.5 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm bg-sand-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-sand-200 focus:outline-none focus:border-terracotta-500 text-sm bg-sand-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-forest-800 hover:bg-forest-700 text-white py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
                <ShieldCheck className="w-4 h-4 text-terracotta-500" />
              </button>

              <button
                type="button"
                onClick={() => setPhoneStep(1)}
                className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 text-center cursor-pointer"
              >
                Change Phone Number
              </button>
            </form>
          )
        )}

        {/* Small Legal & Privacy Policy Agreement Text */}
        <div className="mt-5 pt-4 border-t border-sand-200 text-center">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            By logging in, you agree to our{' '}
            <button
              type="button"
              onClick={() => setPolicyModal({ isOpen: true, tab: 'terms' })}
              className="underline text-forest-900 font-bold hover:text-[#D84315] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            {' '}and{' '}
            <button
              type="button"
              onClick={() => setPolicyModal({ isOpen: true, tab: 'privacy' })}
              className="underline text-forest-900 font-bold hover:text-[#D84315] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>.
          </p>
        </div>

      </div>

      {/* In-page Half-Middle Policy Modal */}
      <PolicyModal
        isOpen={policyModal.isOpen}
        initialTab={policyModal.tab}
        onClose={() => setPolicyModal({ isOpen: false, tab: 'terms' })}
      />
    </div>
  );
}
