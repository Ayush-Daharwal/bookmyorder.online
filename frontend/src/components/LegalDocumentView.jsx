import React from 'react';
import { LEGAL_DOCUMENTS } from '../data/legalContent';

export default function LegalDocumentView({ docKey = 'terms', onSwitchDoc, compact = false }) {
  const doc = LEGAL_DOCUMENTS[docKey] || LEGAL_DOCUMENTS.terms;

  return (
    <div className={compact ? 'space-y-4 text-xs text-slate-700 leading-relaxed' : 'space-y-6 text-sm text-slate-700 leading-relaxed'}>
      <div className="bg-sand-50 border border-sand-200 rounded-2xl p-4">
        <p className="font-bold text-forest-900">{doc.title}</p>
        <p className="text-slate-600 mt-0.5 text-xs">{doc.subtitle}</p>
      </div>

      {doc.sections.map((section, idx) => (
        <section key={idx} className="space-y-2">
          <h4 className={`font-extrabold text-slate-900 ${compact ? 'text-sm' : 'text-base'}`}>
            {section.heading}
          </h4>

          {section.paragraphs?.map((p, pIdx) => (
            <p key={pIdx} className="text-slate-700">
              {p}
            </p>
          ))}

          {section.list && (
            <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
              {section.list.map((item, lIdx) => (
                <li key={lIdx}>{item}</li>
              ))}
            </ul>
          )}

          {section.table && (
            <div className="overflow-x-auto rounded-2xl border border-sand-200 my-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-forest-900 text-white">
                  <tr>
                    {section.table.headers.map((head, hIdx) => (
                      <th key={hIdx} className="px-3 py-2.5 font-bold whitespace-nowrap">
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200 bg-white">
                  {section.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-sand-50/80">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2.5 align-top ${
                            cIdx === 0 ? 'font-mono font-bold text-forest-900' : 'text-slate-700'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section.linkTo && onSwitchDoc && (
            <button
              type="button"
              onClick={() => onSwitchDoc(section.linkTo.tab)}
              className="inline-flex items-center font-bold text-[#D84315] hover:underline cursor-pointer text-xs pt-0.5"
            >
              {section.linkTo.label}
            </button>
          )}
        </section>
      ))}
    </div>
  );
}
