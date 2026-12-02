import React from 'react';
import { ArrowLeft, FileText, ShieldCheck, Cookie } from 'lucide-react';
import { LEGAL_DOCUMENTS, LEGAL_META } from '../data/legalContent';
import LegalDocumentView from '../components/LegalDocumentView';

export default function LegalDocumentPage({ docKey = 'privacy', onNavigateDoc, onBackHome }) {
  const doc = LEGAL_DOCUMENTS[docKey] || LEGAL_DOCUMENTS.privacy;

  const tabs = [
    { key: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
    { key: 'terms', label: 'Terms & Conditions', icon: FileText },
    { key: 'cookies', label: 'Cookie Policy', icon: Cookie },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-extrabold text-forest-900 bg-white border border-sand-200 px-4 py-2 rounded-xl hover:bg-sand-100 transition-colors cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => onNavigateDoc(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                docKey === key
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-sand-200 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-sand-200 shadow-lg p-6 sm:p-10 space-y-6">
        <div className="border-b border-sand-200 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
              {LEGAL_META.brandName}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-forest-900">{doc.title}</h1>
          </div>
          <div className="text-xs text-slate-500 font-medium">
            <p>Effective: {LEGAL_META.effectiveDate}</p>
            <p>Updated: {LEGAL_META.lastUpdated}</p>
          </div>
        </div>

        <LegalDocumentView docKey={docKey} onSwitchDoc={onNavigateDoc} />

        <div className="pt-6 border-t border-sand-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Grievance &amp; Legal Contact:{' '}
            <strong className="text-forest-900">{LEGAL_META.supportEmail}</strong>
          </span>
          <span>{LEGAL_META.location}</span>
        </div>
      </div>
    </div>
  );
}
