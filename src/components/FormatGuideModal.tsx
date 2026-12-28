import { X } from 'lucide-react';
import { COMPANY_TYPES } from '../data/mcaCodes';

interface FormatGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function FormatGuideModal({ open, onClose }: FormatGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="format-guide-title"
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 id="format-guide-title" className="text-lg font-bold text-slate-900">
              MCA CIN &amp; LLPIN Format Reference
            </h2>
            <p className="text-xs text-slate-500">
              Official Ministry of Corporate Affairs (MCA) identifier structure
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close format guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-5 text-sm text-slate-700">
          <div>
            <h3 className="font-semibold text-slate-900">
              1. Corporate Identity Number (CIN) — 21 Characters
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Example: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">L17110MH1973PLC019786</code>
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { pos: 'Pos 1', label: 'Listing Status', ex: 'L (Listed) / U (Unlisted)' },
                { pos: 'Pos 2–6', label: 'NIC Industry Code', ex: '5 numeric digits' },
                { pos: 'Pos 7–8', label: 'State / RoC Code', ex: 'MH, DL, KA, MR, DC…' },
                { pos: 'Pos 9–12', label: 'Incorporation Year', ex: '4 digits (1857–present)' },
                { pos: 'Pos 13–15', label: 'Company Type', ex: 'PTC, PLC, OPC, NPL…' },
                { pos: 'Pos 16–21', label: 'RoC Serial Number', ex: '6 numeric digits' },
              ].map((seg) => (
                <div key={seg.pos} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[11px] font-semibold text-blue-700">{seg.pos}</div>
                  <div className="font-medium text-slate-900">{seg.label}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{seg.ex}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              2. LLP Identification Number (LLPIN) — 8 Characters
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Example: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">AAA-1234</code> — 3 uppercase letters, a hyphen, and 4 digits. Unlike a CIN, LLPINs are sequential and do not encode state or incorporation year.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">3. Supported Company Type Codes</h3>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {Object.entries(COMPANY_TYPES).map(([code, info]) => (
                <div
                  key={code}
                  className="flex items-start gap-2 rounded-md border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-xs"
                >
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-slate-800 ring-1 ring-slate-200">
                    {code}
                  </code>
                  <span className="text-slate-600">{info.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
