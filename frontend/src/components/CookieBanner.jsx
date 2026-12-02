import React, { useState, useEffect } from 'react';
import { Cookie, SlidersHorizontal, X, ShieldCheck } from 'lucide-react';
import PolicyModal from './PolicyModal';

export const COOKIE_CONSENT_KEY = 'bmo_cookie_consent_v1';
const SIX_MONTHS_MS = 180 * 24 * 60 * 60 * 1000;

export const readStoredCookieConsent = (userId = null) => {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.timestamp || Date.now() - parsed.timestamp > SIX_MONTHS_MS) {
      return null; // Re-ask consent every 6 months
    }
    if (userId && parsed.userId && parsed.userId !== userId) {
      return null; // Ask once per signed-in user
    }
    return parsed;
  } catch {
    return null;
  }
};

export default function CookieBanner({
  user = null,
  shouldPrompt = false,
  onPromptHandled,
  forceOpen = false,
  onCloseForceOpen,
  onOpenFullPolicy,
}) {
  const [visible, setVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);

  // Zero pre-ticked non-essential boxes (strictly necessary always active)
  const [prefs, setPrefs] = useState({
    functional: false,
    analytics: false,
    marketing: false,
  });

  const userId = user?.id || user?._id || user?.email || user?.phone || null;

  // Hide banner when logged out; never ask or store cookies on anonymous Home page
  useEffect(() => {
    if (!user) {
      setVisible(false);
      setShowPreferences(false);
    }
  }, [user]);

  // Ask only at the moment of user login, and only if this user hasn't consented yet
  useEffect(() => {
    if (!shouldPrompt || !user) return;
    const stored = readStoredCookieConsent(userId);
    if (stored && stored.userId === userId) {
      setPrefs({
        functional: Boolean(stored.functional),
        analytics: Boolean(stored.analytics),
        marketing: Boolean(stored.marketing),
      });
      setVisible(false);
      if (onPromptHandled) onPromptHandled();
    } else {
      setShowPreferences(false);
      setVisible(true);
    }
  }, [shouldPrompt, user, userId]);

  useEffect(() => {
    if (forceOpen && user) {
      const stored = readStoredCookieConsent(userId);
      if (stored) {
        setPrefs({
          functional: Boolean(stored.functional),
          analytics: Boolean(stored.analytics),
          marketing: Boolean(stored.marketing),
        });
      }
      setShowPreferences(true);
      setVisible(true);
    }
  }, [forceOpen, user, userId]);

  const saveConsent = (nextPrefs, mode) => {
    if (!user) return;
    const gpcActive = Boolean(navigator.globalPrivacyControl || navigator.doNotTrack === '1');
    const record = {
      userId,
      necessary: true,
      functional: nextPrefs.functional,
      analytics: gpcActive && mode !== 'custom' ? false : nextPrefs.analytics,
      marketing: gpcActive && mode !== 'custom' ? false : nextPrefs.marketing,
      mode,
      gpcHonoured: gpcActive,
      timestamp: Date.now(),
    };
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota issues gracefully
    }
    setPrefs({
      functional: record.functional,
      analytics: record.analytics,
      marketing: record.marketing,
    });
    setVisible(false);
    setShowPreferences(false);
    if (onPromptHandled) onPromptHandled();
    if (onCloseForceOpen) onCloseForceOpen();
  };

  if (!visible && !policyModalOpen) return null;

  return (
    <>
      {visible && (
        <div
          role="dialog"
          aria-label="Cookie consent notice"
          className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-lg z-50 animate-in slide-in-from-bottom-4 duration-300"
        >
          <div className="bg-gradient-to-br from-[#14382B] via-[#184435] to-[#112E24] text-white rounded-3xl shadow-2xl border border-emerald-400/25 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#FF5722]/20 border border-[#FF5722]/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Cookie className="w-5 h-5 text-[#FF8A65]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-extrabold tracking-tight text-white flex items-center gap-1.5">
                    We Value Your Privacy &amp; Cookie Choices
                  </h4>
                  <p className="text-[11px] sm:text-xs text-sand-100/90 leading-relaxed">
                    We use strictly necessary storage for secure login, table holds &amp; payments. Optional cookies stay off unless you allow them. Learn more in our{' '}
                    <button
                      type="button"
                      onClick={() => setPolicyModalOpen(true)}
                      className="underline font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
                    >
                      Cookie Policy
                    </button>
                    .
                  </p>
                </div>
              </div>

              {forceOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setVisible(false);
                    if (onCloseForceOpen) onCloseForceOpen();
                  }}
                  className="p-1 rounded-full text-sand-200 hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label="Close cookie preferences"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Granular Category Toggles (Never Pre-Ticked) */}
            {showPreferences && (
              <div className="mt-3 pt-3 border-t border-white/15 space-y-2 text-[11px]">
                <div className="flex items-center justify-between bg-white/10 px-3 py-2 rounded-xl">
                  <div>
                    <p className="font-bold text-white flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Strictly Necessary
                    </p>
                    <p className="text-[10px] text-sand-200">Auth sessions, reservations &amp; checkout security</p>
                  </div>
                  <span className="text-[10px] font-black text-emerald-300 uppercase">Always On</span>
                </div>

                {[
                  {
                    key: 'functional',
                    title: 'Functional & Preferences',
                    desc: 'Remembers city filter and dining mode',
                  },
                  {
                    key: 'analytics',
                    title: 'Analytics & Performance',
                    desc: 'Helps improve page speed & reliability',
                  },
                  {
                    key: 'marketing',
                    title: 'Marketing & Attribution',
                    desc: 'Measures promotional campaigns (off by default)',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between bg-white/5 hover:bg-white/10 px-3 py-2 rounded-xl cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="font-bold text-white">{item.title}</p>
                      <p className="text-[10px] text-sand-200">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs[item.key]}
                      onChange={(e) => setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                      className="w-4 h-4 accent-[#FF5722] rounded cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            )}

            {/* Equal-Weight Action Buttons (Zero Dark Patterns) */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  saveConsent({ functional: false, analytics: false, marketing: false }, 'reject_non_essential')
                }
                className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/25 transition-all cursor-pointer"
              >
                Reject Non-Essential
              </button>

              {showPreferences ? (
                <button
                  type="button"
                  onClick={() => saveConsent(prefs, 'custom')}
                  className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow transition-all cursor-pointer"
                >
                  Save Choices
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPreferences(true)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sand-100 font-bold text-xs border border-white/15 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Preferences
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  saveConsent({ functional: true, analytics: true, marketing: true }, 'accept_all')
                }
                className="flex-1 min-w-[110px] px-3 py-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Policy Modal triggered straight from Banner */}
      <PolicyModal
        isOpen={policyModalOpen}
        initialTab="cookies"
        onClose={() => setPolicyModalOpen(false)}
        onOpenFullPage={onOpenFullPolicy}
      />
    </>
  );
}
