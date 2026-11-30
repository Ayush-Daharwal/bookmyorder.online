import React, { useState } from 'react';
import { X, ShieldCheck, FileText, AlertTriangle, Ban, Lock, CheckCircle2 } from 'lucide-react';

export default function PolicyModal({ isOpen, onClose, initialTab = 'terms' }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'terms' | 'privacy'

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      {/* Centered Modal Card */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-sand-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        
        {/* Header with Cut (Close) Option at Top Right */}
        <div className="p-5 border-b border-sand-200 flex items-center justify-between bg-sand-50/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`px-3.5 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'terms'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-sand-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`px-3.5 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'privacy'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-sand-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy Policy
            </button>
          </div>

          {/* Cut Option at Top Right */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-sand-200/60 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Policy Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
          
          {/* COMPULSORY CORE NOTICE 1: AGE ELIGIBILITY & PARENTAL CONSENT */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-900 font-black text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Mandatory Age Requirement & Parental Consent</span>
            </div>
            <p className="text-amber-950 font-medium">
              You must be <strong>either 15 years of age or older</strong> to access, register, or place orders on bookmyorder.online, or you are logging in with your <strong>parents&apos; or legal guardian&apos;s explicit consent and supervision</strong>. By logging in or continuing, you legally warrant that you satisfy this requirement.
            </p>
          </div>

          {/* COMPULSORY CORE NOTICE 2: 100% NON-REFUNDABLE POLICY */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-rose-900 font-black text-xs">
              <Ban className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Strict Non-Refundable Payment Policy</span>
            </div>
            <p className="text-rose-950 font-medium">
              <strong>Any payment done to this platform is completely non-refundable under any circumstances.</strong> This includes table booking fees, seat reservation charges, advance food pre-orders, platform fees, taxes, and convenience charges. Payments are final upon confirmation, with zero refunds for cancellations, schedule delays, or customer no-shows.
            </p>
          </div>

          {/* ZERO KEYSTROKE RECORDING & PASSWORD SECURITY ASSURANCE */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-900 font-black text-xs">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Zero Keystroke Recording & Password Security Guarantee</span>
            </div>
            <p className="text-emerald-950 font-medium">
              While typing passwords, authentication codes, or personal data on bookmyorder.online, <strong>no keystrokes are recorded, monitored, logged, or intercepted</strong>. Inputs use standard browser-masked security controls and industry-standard salted hashing.
            </p>
          </div>

          {activeTab === 'terms' ? (
            /* ================= TERMS & CONDITIONS CONTENT ================= */
            <div className="space-y-4 pt-1">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">1. Acceptance of Terms</h4>
                <p>
                  By accessing, browsing, registering an account, or logging into bookmyorder.online (&ldquo;the Platform&rdquo;), you acknowledge that you have read, understood, and agreed to be legally bound by these Terms and Conditions and our Privacy Policy. If you do not agree, you must discontinue using the platform immediately.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">2. Table Reservations & Seating Allocations</h4>
                <p>
                  Table bookings, corner seats, window spots, and capacity allocations are confirmed based on real-time availability provided by verified partner restaurants. Reserved tables are held for a maximum grace period of 15 minutes past the scheduled arrival time. Failure to arrive within the grace period may result in table reallocation without refund.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">3. Non-Refundable Transactions</h4>
                <p>
                  As stated in our core policies, all transactions processed through Cashfree or any integrated payment gateway are strictly non-refundable. The platform acts as a technology facilitator between diners and restaurants; once processed, funds are allocated directly for reservation and kitchen preparation.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">4. User Account & Conduct</h4>
                <p>
                  You agree to provide true, accurate, and current information (phone number, name, and email). You are solely responsible for maintaining the confidentiality of your login credentials and OTP codes. Sharing accounts or creating fraudulent bookings is strictly prohibited.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">5. Restaurant Food & Service Liability</h4>
                <p>
                  Restaurant partners maintain full responsibility for food preparation, hygiene, ingredients, allergen warnings, and compliance with FSSAI regulations. bookmyorder.online provides technological aggregation and booking services.
                </p>
              </div>
            </div>
          ) : (
            /* ================= PRIVACY POLICY CONTENT ================= */
            <div className="space-y-4 pt-1">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">1. Information We Collect</h4>
                <p>
                  We collect your verified mobile phone number, name, city, and optional email address solely to create your account, generate digital receipts, confirm table allocations, and deliver real-time order status updates via SMS and WhatsApp.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">2. Protection of Passwords & Credentials</h4>
                <p>
                  Your privacy is our priority. No keystrokes are recorded while you enter passwords. All authentication credentials are encrypted using industry-standard cryptographic algorithms. We will never ask you to reveal your password or private OTP code.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">3. Strict No-Sale Policy</h4>
                <p>
                  We strictly <strong>do not sell, rent, or lease your personal information</strong> to third-party marketing brokers or advertisers. Data is shared exclusively with the specific restaurant partner where you have confirmed a booking or order to facilitate your dining experience.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">4. Payment Security & Data Privacy</h4>
                <p>
                  All online payments are processed through PCI-DSS compliant secure payment gateway partners (Cashfree Payments). bookmyorder.online never stores credit/debit card numbers, CVVs, or UPI PINs on its servers.
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm mb-1">5. Contact & Support</h4>
                <p>
                  For any questions regarding these policies, privacy rights, or platform compliance, contact our 24/7 support desk at{' '}
                  <span className="font-bold text-forest-900">support.bookmyorder.online@gmail.com</span>.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer with Acknowledgment */}
        <div className="p-4 border-t border-sand-200 bg-sand-50/60 flex items-center justify-between">
          <span className="text-[10px] text-slate-500 font-semibold">
            Last updated: November 2026 &bull; bookmyorder.online
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white rounded-xl font-bold text-xs cursor-pointer shadow-sm transition-all"
          >
            I Understand &amp; Agree
          </button>
        </div>

      </div>
    </div>
  );
}
