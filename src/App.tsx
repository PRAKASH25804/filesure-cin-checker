import {
  AlertCircle,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  FileSpreadsheet,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { type ChangeEvent, useDeferredValue, useMemo, useRef, useState } from 'react';
import { FormatGuideModal } from './components/FormatGuideModal';
import { SegmentBreakdown } from './components/SegmentBreakdown';
import { SAMPLE_BATCH } from './data/mcaCodes';
import { type ParsedIdentifier, parseBatchIdentifiers } from './lib/cinParser';

type FilterTab = 'all' | 'valid' | 'invalid' | 'company' | 'llp';

const PAGE_SIZE = 50;

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function App() {
  const [rawInput, setRawInput] = useState('');
  const deferredInput = useDeferredValue(rawInput);

  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [page, setPage] = useState(1);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allResults = useMemo(() => parseBatchIdentifiers(deferredInput), [deferredInput]);

  const counts = useMemo(() => {
    let valid = 0;
    let invalid = 0;
    let company = 0;
    let llp = 0;
    for (const r of allResults) {
      if (r.isValid) valid++;
      else invalid++;
      if (r.entityKind === 'Company') company++;
      else if (r.entityKind === 'LLP') llp++;
    }
    return { total: allResults.length, valid, invalid, company, llp };
  }, [allResults]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allResults.filter((item) => {
      if (filterTab === 'valid' && !item.isValid) return false;
      if (filterTab === 'invalid' && item.isValid) return false;
      if (filterTab === 'company' && item.entityKind !== 'Company') return false;
      if (filterTab === 'llp' && item.entityKind !== 'LLP') return false;

      if (!q) return true;
      return (
        item.normalized.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        item.companyType.toLowerCase().includes(q) ||
        item.yearOfIncorporation.toLowerCase().includes(q) ||
        item.errors.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [allResults, filterTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredResults.slice(start, start + PAGE_SIZE);
  }, [filteredResults, safePage]);

  const handleInputChange = (val: string) => {
    setRawInput(val);
    setExpandedIds(new Set());
    setPage(1);
  };

  const handleFilterChange = (tab: FilterTab) => {
    setFilterTab(tab);
    setPage(1);
  };

  const handleLoadSample = () => {
    setRawInput(SAMPLE_BATCH);
    setFilterTab('all');
    setSearchQuery('');
    setPage(1);
  };

  const handleClear = () => {
    setRawInput('');
    setFilterTab('all');
    setSearchQuery('');
    setExpandedIds(new Set());
    setPage(1);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    // Support plain text or single-column CSV cleanly
    const cleaned = text
      .split(/\r?\n/)
      .map((line) => line.split(',')[0]?.replace(/^["']|["']$/g, '').trim() ?? '')
      .filter(Boolean)
      .join('\n');
    setRawInput(cleaned);
    setPage(1);
    e.target.value = '';
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyCode = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
  };

  const handleExportCsv = () => {
    if (filteredResults.length === 0) return;
    const headers = [
      'Line',
      'Input',
      'Status',
      'Entity',
      'Listing Status',
      'State / RoC',
      'Year of Incorporation',
      'Company Type',
      'NIC Code',
      'Validation Errors',
    ];
    const rows = filteredResults.map((r: ParsedIdentifier) => [
      String(r.lineNumber),
      r.normalized,
      r.isValid ? 'Format Valid (not MCA-verified)' : 'Invalid',
      r.entityKind,
      r.listingStatus,
      r.state,
      r.yearOfIncorporation,
      r.companyType,
      r.industryCode ?? '',
      r.errors.join(' | '),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `filesure-cin-check-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    if (filteredResults.length === 0) return;
    const lines = filteredResults.map((r) =>
      r.isValid
        ? `${r.normalized} | FORMAT VALID (not MCA-verified) | ${r.entityKind} | ${r.listingStatus} | ${r.state} | ${r.yearOfIncorporation} | ${r.companyType}`
        : `${r.normalized} | INVALID | ${r.errors.join('; ')}`
    );
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const isStale = rawInput !== deferredInput;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  FileSure
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                  CIN &amp; LLPIN Checker
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                MCA Corporate Identity &amp; LLP Identification Number validator for CAs, lawyers &amp; founders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Client-Side
            </span>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              <span>Format Guide</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Input Section */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                Paste CINs or LLPINs
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Enter one identifier per line. Validation and decoding happen instantly as you paste.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200 transition hover:bg-blue-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try Sample Batch
              </button>

              <input
                ref={fileInputRef}
                id="cin-file-upload"
                name="cin-file-upload"
                type="file"
                accept=".txt,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Upload className="h-3.5 w-3.5 text-slate-500" />
                Upload .txt / .csv
              </button>

              {rawInput.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="relative mt-4">
            <textarea
              id="cin-batch-input"
              name="cin-batch-input"
              value={rawInput}
              onChange={(e) => handleInputChange(e.target.value)}
              rows={6}
              spellCheck={false}
              aria-label="CIN and LLPIN input list, one per line"
              placeholder={'L17110MH1973PLC019786\nU72900KA2021PTC148291\nAAA-1234\n...'}
              className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50/50 p-3.5 font-mono text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Supports 21-character <strong className="font-medium text-slate-700">CIN</strong> &amp; 8-character{' '}
                <strong className="font-medium text-slate-700">LLPIN</strong> (e.g. AAA-1234)
              </span>
              <span className="font-mono">
                {counts.total.toLocaleString()}{' '}
                {counts.total === 1 ? 'entry' : 'entries'}
                {isStale ? ' (parsing…)' : ''}
              </span>
            </div>
          </div>
        </section>

        {/* Empty State vs Results */}
        {counts.total === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <h2 className="mt-3 font-display text-base font-bold text-slate-900 sm:text-lg">
              Ready to decode your CIN &amp; LLPIN list
            </h2>
            <p className="mx-auto mt-1 max-w-lg text-xs text-slate-500 sm:text-sm">
              Paste one or thousands of Corporate Identity Numbers or LLPINs above. We check every segment against MCA structural rules and pinpoint exact format errors.
            </p>

            {/* Visual Anatomy Preview */}
            <div className="mx-auto mt-6 max-w-2xl rounded-lg border border-slate-200 bg-white p-4 text-left shadow-2xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Example CIN Breakdown
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-xs sm:text-sm">
                <span className="rounded bg-blue-50 px-2 py-1 font-semibold text-blue-800 ring-1 ring-blue-200">
                  L <span className="font-sans text-[10px] font-normal text-blue-600">Listed</span>
                </span>
                <span className="rounded bg-slate-100 px-2 py-1 font-semibold text-slate-800">
                  17110 <span className="font-sans text-[10px] font-normal text-slate-500">NIC</span>
                </span>
                <span className="rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  MH <span className="font-sans text-[10px] font-normal text-emerald-600">Maharashtra</span>
                </span>
                <span className="rounded bg-amber-50 px-2 py-1 font-semibold text-amber-800 ring-1 ring-amber-200">
                  1973 <span className="font-sans text-[10px] font-normal text-amber-600">Year</span>
                </span>
                <span className="rounded bg-indigo-50 px-2 py-1 font-semibold text-indigo-800 ring-1 ring-indigo-200">
                  PLC <span className="font-sans text-[10px] font-normal text-indigo-600">Public Ltd</span>
                </span>
                <span className="rounded bg-slate-100 px-2 py-1 font-semibold text-slate-800">
                  019786 <span className="font-sans text-[10px] font-normal text-slate-500">Reg #</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLoadSample}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
            >
              <Sparkles className="h-4 w-4" />
              Load 12 Sample CINs &amp; LLPINs
            </button>
          </section>
        ) : (
          <section className="space-y-4">
            {/* Summary KPIs & Controls */}
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                  {(
                    [
                      { key: 'all', label: 'All', count: counts.total, tone: 'slate' },
                    {
                      key: 'valid',
                      label: 'Format Valid',
                      count: counts.valid,
                      tone: 'emerald',
                    },
                      { key: 'invalid', label: 'Invalid', count: counts.invalid, tone: 'rose' },
                      { key: 'company', label: 'Companies', count: counts.company, tone: 'blue' },
                      { key: 'llp', label: 'LLPs', count: counts.llp, tone: 'indigo' },
                    ] as const
                  ).map((tab) => {
                    const active = filterTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleFilterChange(tab.key)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
                          active
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[11px] font-mono ${
                            active
                              ? 'bg-white/20 text-white'
                              : tab.tone === 'emerald'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tab.tone === 'rose'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-white text-slate-700'
                          }`}
                        >
                          {tab.count.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Search & Export */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:w-56 sm:flex-initial">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="cin-search-filter"
                      name="cin-search-filter"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Filter code, state, year…"
                      aria-label="Filter results"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    disabled={filteredResults.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    {copiedAll ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        Copy
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredResults.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Format-only verification notice */}
            <div className="flex items-center gap-2 rounded-lg border border-blue-200/70 bg-blue-50/70 px-3.5 py-2 text-xs text-blue-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-blue-700" />
              <span>
                <strong>Format valid — not verified against MCA registry.</strong> Checks validate official MCA structure, state/RoC codes, year, and entity type locally.
              </span>
            </div>

            {filteredResults.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No entries match your current filter or search query.
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 pr-2 pl-4">#</th>
                        <th className="px-3 py-3">Identifier</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Entity</th>
                        <th className="px-3 py-3">Listing</th>
                        <th className="px-3 py-3">State / RoC</th>
                        <th className="px-3 py-3">Year</th>
                        <th className="px-3 py-3">Company Type</th>
                        <th className="py-3 pr-4 pl-2 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedResults.map((item) => {
                        const isExpanded = expandedIds.has(item.id);
                        return (
                          <FragmentRow
                            key={item.id}
                            item={item}
                            isExpanded={isExpanded}
                            copied={copiedId === item.id}
                            onToggle={() => toggleExpand(item.id)}
                            onCopy={() => handleCopyCode(item.id, item.normalized)}
                          />
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="space-y-3 md:hidden">
                  {paginatedResults.map((item) => {
                    const isExpanded = expandedIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border bg-white p-4 shadow-2xs ${
                          item.isValid ? 'border-slate-200' : 'border-rose-200 bg-rose-50/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-2">
                              <span className="mt-0.5 shrink-0 font-mono text-[11px] text-slate-400">
                                L{item.lineNumber}
                              </span>
                              <span className="break-all font-mono text-sm font-semibold text-slate-900">
                                {item.normalized}
                              </span>
                            </div>
                            {item.normalizations.length > 0 && (
                              <div className="mt-1 text-[11px] text-slate-500">
                                Normalized ({item.normalizations.join(', ')})
                              </div>
                            )}
                          </div>

                          <StatusBadge valid={item.isValid} />
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div>
                            <span className="text-slate-400">Entity</span>
                            <div className="font-medium text-slate-800">{item.entityKind}</div>
                          </div>
                          <div>
                            <span className="text-slate-400">Listing</span>
                            <div className="font-medium text-slate-800">{item.listingStatus}</div>
                          </div>
                          <div>
                            <span className="text-slate-400">State / RoC</span>
                            <div className="font-medium text-slate-800">{item.state}</div>
                          </div>
                          <div>
                            <span className="text-slate-400">Year</span>
                            <div className="font-medium text-slate-800">
                              {item.yearOfIncorporation}
                            </div>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-400">Company Type</span>
                            <div className="font-medium text-slate-800">{item.companyType}</div>
                          </div>
                        </div>

                        {!item.isValid && item.errors.length > 0 && (
                          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                            <ul className="list-disc space-y-0.5 pl-4">
                              {item.errors.map((err, i) => (
                                <li key={i}>{err}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item.advisories.length > 0 && (
                          <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-[11px] text-amber-900">
                            {item.advisories[0]}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.id, item.normalized)}
                            className="inline-flex min-h-[44px] items-center gap-1.5 px-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy code
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            className="inline-flex min-h-[44px] items-center gap-1 px-1 text-xs font-semibold text-blue-700"
                          >
                            {isExpanded
                              ? 'Hide segments'
                              : !item.isValid && item.errors.length > 0
                                ? `Segments · ${item.errors.length} ${item.errors.length === 1 ? 'error' : 'errors'}`
                                : 'Inspect segments'}
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-3">
                            <SegmentBreakdown item={item} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                    <span>
                      Showing{' '}
                      <strong className="font-semibold text-slate-900">
                        {((safePage - 1) * PAGE_SIZE + 1).toLocaleString()}–
                        {Math.min(safePage * PAGE_SIZE, filteredResults.length).toLocaleString()}
                      </strong>{' '}
                      of{' '}
                      <strong className="font-semibold text-slate-900">
                        {filteredResults.length.toLocaleString()}
                      </strong>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Prev
                      </button>
                      <span className="px-2 font-mono">
                        {safePage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs text-slate-400 sm:px-6">
        Built for FileSure · Validates MCA 21-character CINs &amp; 8-character LLPINs locally in your browser
      </footer>

      <FormatGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

function StatusBadge({ valid }: { valid: boolean }) {
  return valid ? (
    <span
      title="Format valid — not verified against MCA registry"
      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200"
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      Format Valid
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
      <XCircle className="h-3.5 w-3.5" />
      Invalid
    </span>
  );
}

interface FragmentRowProps {
  item: ParsedIdentifier;
  isExpanded: boolean;
  copied: boolean;
  onToggle: () => void;
  onCopy: () => void;
}

function FragmentRow({ item, isExpanded, copied, onToggle, onCopy }: FragmentRowProps) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer transition-colors ${
          item.isValid ? 'hover:bg-slate-50/80' : 'bg-rose-50/25 hover:bg-rose-50/50'
        }`}
      >
        <td className="py-3 pr-2 pl-4 font-mono text-xs text-slate-400">{item.lineNumber}</td>
        <td className="max-w-[240px] px-3 py-3 lg:max-w-[280px]">
          <div className="flex items-start gap-1.5">
            <span className="break-all font-mono text-xs font-semibold text-slate-900 lg:text-[13px]">
              {item.normalized}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCopy();
              }}
              aria-label={`Copy ${item.normalized}`}
              className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          {item.normalizations.length > 0 && (
            <div className="mt-0.5 text-[11px] text-slate-400">
              Normalized ({item.normalizations.join(', ')})
            </div>
          )}
          {!item.isValid && item.errors.length > 0 && (
            <div className="mt-1 flex items-start gap-1 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {item.errors[0]}
                {item.errors.length > 1 ? ` (+${item.errors.length - 1} more)` : ''}
              </span>
            </div>
          )}
          {item.isValid && item.advisories.length > 0 && (
            <div className="mt-1 text-[11px] text-amber-700">
              Note: {item.advisories[0]}
            </div>
          )}
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          <StatusBadge valid={item.isValid} />
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          <span
            className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${
              item.entityKind === 'LLP'
                ? 'bg-indigo-50 text-indigo-700'
                : item.entityKind === 'Company'
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {item.entityKind}
          </span>
        </td>
        <td className="px-3 py-3 text-xs whitespace-nowrap text-slate-700">
          {item.listingStatus}
        </td>
        <td className="px-3 py-3 text-xs text-slate-700">
          <div>{item.state}</div>
          {item.stateNote && <div className="text-[11px] text-slate-400">{item.stateNote}</div>}
        </td>
        <td className="px-3 py-3 font-mono text-xs whitespace-nowrap text-slate-700">
          {item.yearOfIncorporation}
        </td>
        <td className="px-3 py-3 text-xs text-slate-700">{item.companyType}</td>
        <td className="py-3 pr-4 pl-2 text-right">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            aria-label={isExpanded ? 'Collapse segment breakdown' : 'Expand segment breakdown'}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-blue-700 hover:bg-blue-50"
          >
            {isExpanded
              ? 'Hide'
              : !item.isValid && item.errors.length > 0
                ? `Segments · ${item.errors.length}`
                : 'Segments'}
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-white">
          <td colSpan={9} className="px-4 pt-1 pb-4">
            <SegmentBreakdown item={item} />
          </td>
        </tr>
      )}
    </>
  );
}
