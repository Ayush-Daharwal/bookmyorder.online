import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, Cookie, ExternalLink } from 'lucide-react';
import LegalDocumentView from './LegalDocumentView';
import { LEGAL_META } from '../data/legalContent';

export default function PolicyModal({ isOpen, onClose, initialTab = 'terms', onOpenFullPage = null }) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'terms' | 'privacy' | 'cookies'

  // Sync active tab cleanly whenever the modal opens with a specific policy link
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const tabs = [
    { key: 'terms', label: 'Terms & Conditions', icon: FileText },
    { key: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
    { key: 'cookies', label: 'Cookie Policy', icon: Cookie },
  ];

  const handleOpenStandalone = () => {
    const targetPath = activeTab === 'privacy' ? '/privacy' : activeTab === 'cookies' ? '/cookies' : '/terms';
    if (onOpenFullPage) {
      onOpenFullPage(activeTab);
      onClose();
    } else {
      window.location.href = targetPath;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      {/* Centered Half-Page Modal Card */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-sand-200 overflow-hidden flex flex-col max-h-[82vh] animate-in zoom-in-95 duration-200">
        
        {/* Header with Cut (Close) Option at Top Right */}
        <div className="p-4 sm:p-5 border-b border-sand-200 flex flex-wrap items-center justify-between gap-2 bg-sand-50/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === key
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-sand-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenStandalone}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-forest-900 hover:bg-sand-200/70 transition-colors cursor-pointer"
              title="Open dedicated full page"
            >
              <span>Full Page</span>
              <ExternalLink className="w-3 h-3" />
            </button>

            {/* Cut Option at Top Right */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-500 hover:text-slate-800 hover:bg-sand-200/70 transition-colors cursor-pointer"
              title="Close"
              aria-label="Close legal card"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Distinct Scrollable Content (Zero Duplication Across Tabs) */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          <LegalDocumentView docKey={activeTab} onSwitchDoc={setActiveTab} compact />
        </div>

        {/* Footer with Acknowledgment */}
        <div className="p-4 border-t border-sand-200 bg-sand-50/60 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 font-semibold">
            Updated: {LEGAL_META.lastUpdated} &bull; bookmyorder.online
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white rounded-xl font-bold text-xs cursor-pointer shadow-sm transition-all"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
