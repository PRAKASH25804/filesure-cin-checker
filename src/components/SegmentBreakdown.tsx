import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ParsedIdentifier } from '../lib/cinParser';

interface SegmentBreakdownProps {
  item: ParsedIdentifier;
}

export function SegmentBreakdown({ item }: SegmentBreakdownProps) {
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {item.entityKind === 'LLP' ? 'LLPIN Segment Anatomy' : 'CIN 21-Character Anatomy'}
          </span>
          {item.normalizations.length > 0 && (
            <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              Normalized: {item.normalizations.join(', ')} (raw: &ldquo;{item.rawInput}&rdquo;)
            </span>
          )}
        </div>
        {item.industryCode && item.industryDescription && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
            NIC {item.industryCode}: {item.industryDescription}
          </span>
        )}
      </div>

      {/* Color-coded segment blocks */}
      <div className="flex flex-wrap gap-2">
        {item.segments.map((seg, idx) => (
          <div
            key={`${seg.label}-${idx}`}
            className={`min-w-[84px] flex-1 rounded-md border px-2.5 py-2 transition-colors ${
              seg.valid
                ? 'border-emerald-200 bg-white'
                : 'border-rose-300 bg-rose-50/70'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500">
              <span>{seg.label}</span>
              <span className="text-[10px] text-slate-400">Pos {seg.positions}</span>
            </div>
            <div
              className={`mt-1 break-all font-mono text-sm font-semibold tracking-wide ${
                seg.valid ? 'text-slate-900' : 'text-rose-700'
              }`}
            >
              {seg.value}
            </div>
            <div className="mt-1 flex items-start gap-1 text-[11px] leading-snug">
              {seg.valid ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                  <span className="text-slate-600">{seg.description}</span>
                </>
              ) : (
                <>
                  <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-rose-600" />
                  <span className="font-medium text-rose-700">{seg.error ?? seg.description}</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Detailed error list */}
      {item.errors.length > 0 && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5">
          <p className="text-xs font-semibold text-rose-800">
            Validation {item.errors.length === 1 ? 'Error' : `Errors (${item.errors.length})`}:
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-rose-700">
            {item.errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Advisories */}
      {item.advisories.length > 0 && (
        <div className="rounded-md border border-amber-200 bg-amber-50/80 px-3 py-2">
          <div className="flex items-start gap-2 text-xs text-amber-900">
            {item.advisories.some((a) => a.includes('unusually') || a.includes('uncommon')) ? (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            ) : (
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            )}
            <ul className="space-y-0.5">
              {item.advisories.map((adv, i) => (
                <li key={i}>{adv}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
