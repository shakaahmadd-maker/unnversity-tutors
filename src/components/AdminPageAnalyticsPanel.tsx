import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  Monitor,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  TrendingUp,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/apiClient';

type RangeKey = 'today' | '7d' | '30d' | 'all';

interface TopPageRow {
  rank: number;
  url: string;
  path: string;
  section: string;
  language: string;
  views: number;
  mobileViews: number;
  desktopViews: number;
  lastVisitedAt: string;
}

interface PageAnalyticsPayload {
  range: RangeKey;
  generatedAt: string;
  storageMode: 'postgres' | 'file_fallback';
  summary: {
    totalViews: number;
    uniquePages: number;
    mobileViews: number;
    desktopViews: number;
    mobileSharePct: number;
    todayViews: number;
    last7DaysViews: number;
    topLanguage: string;
    topReferrer: string;
  };
  dailyTrend: Array<{ date: string; views: number }>;
  bySection: Array<{ section: string; views: number; pages: number }>;
  byLanguage: Array<{ language: string; views: number; pages: number }>;
  topReferrers: Array<{ source: string; views: number; sharePct: number }>;
  topPages: TopPageRow[];
  totalMatchingPages: number;
}

const RANGE_OPTIONS: Array<{ id: RangeKey; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'all', label: 'All Time' },
];

const SECTION_OPTIONS = [
  'ALL',
  'Blog',
  'Service',
  'SEO Guide',
  'Tool',
  'University',
  'Country',
  'Tutor',
  'Landing',
  'Legal',
];

const LANGUAGE_META: Record<string, { label: string; flag: string }> = {
  en: { label: 'English', flag: '🇬🇧' },
  de: { label: 'German', flag: '🇩🇪' },
  fr: { label: 'French', flag: '🇫🇷' },
  ar: { label: 'Arabic', flag: '🇸🇦' },
  es: { label: 'Spanish', flag: '🇪🇸' },
  it: { label: 'Italian', flag: '🇮🇹' },
  pt: { label: 'Portuguese', flag: '🇧🇷' },
  ga: { label: 'Irish', flag: '🇮🇪' },
};

const SECTION_BADGE_STYLES: Record<string, string> = {
  Blog: 'bg-orange-50 text-orange-700 border-orange-200',
  Service: 'bg-blue-50 text-blue-700 border-blue-200',
  'SEO Guide': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Tool: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  University: 'bg-purple-50 text-purple-700 border-purple-200',
  Country: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Tutor: 'bg-amber-50 text-amber-700 border-amber-200',
  Landing: 'bg-slate-100 text-slate-700 border-slate-200',
  Legal: 'bg-slate-50 text-slate-500 border-slate-200',
};

function formatCompactDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatTrendLabel(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  const d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function toSafePublicHref(routePath: string): string {
  const clean = String(routePath || '/').trim();
  if (!clean.startsWith('/') || clean.startsWith('//')) {
    return 'https://university-tutors.com/';
  }
  return clean === '/' ? 'https://university-tutors.com/' : `https://university-tutors.com${clean}`;
}

export const AdminPageAnalyticsPanel: React.FC = () => {
  const [range, setRange] = useState<RangeKey>('30d');
  const [sectionFilter, setSectionFilter] = useState<string>('ALL');
  const [languageFilter, setLanguageFilter] = useState<string>('ALL');
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  const [data, setData] = useState<PageAnalyticsPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 260);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      params.set('range', range);
      if (sectionFilter && sectionFilter !== 'ALL') params.set('section', sectionFilter);
      if (languageFilter && languageFilter !== 'ALL') params.set('language', languageFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);
      params.set('limit', '150');

      const res = await apiFetch(`/api/admin/analytics/pages?${params.toString()}`);
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || `Failed to load page traffic analytics (${res.status})`);
      }
      setData(json as PageAnalyticsPayload);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load page traffic analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [range, sectionFilter, languageFilter, debouncedSearch]);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      params.set('range', range);
      if (sectionFilter && sectionFilter !== 'ALL') params.set('section', sectionFilter);
      if (languageFilter && languageFilter !== 'ALL') params.set('language', languageFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const res = await apiFetch(`/api/admin/analytics/pages/export?${params.toString()}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.error || `CSV export failed (${res.status})`);
      }
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `university-tutors-page-traffic-${range}-${dateStr}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to export CSV.');
    } finally {
      setIsExporting(false);
    }
  };

  const maxTrendViews = useMemo(() => {
    if (!data?.dailyTrend?.length) return 1;
    return Math.max(1, ...data.dailyTrend.map((d) => d.views));
  }, [data]);

  const maxPageViews = useMemo(() => {
    if (!data?.topPages?.length) return 1;
    return Math.max(1, data.topPages[0]?.views || 1);
  }, [data]);

  const hasActiveFilters =
    sectionFilter !== 'ALL' || languageFilter !== 'ALL' || Boolean(searchInput.trim());

  const desktopSharePct = data ? Math.max(0, 100 - data.summary.mobileSharePct) : 0;
  const topLangMeta = LANGUAGE_META[data?.summary.topLanguage || 'en'] || {
    label: (data?.summary.topLanguage || 'en').toUpperCase(),
    flag: '🌐',
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1B2432] text-white rounded-2xl p-6 shadow-sm border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F97316]/20 border border-[#F97316]/40 flex items-center justify-center text-[#F97316]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">Page Traffic Analytics</h2>
                <p className="text-xs text-slate-300">
                  First-party, privacy-friendly visitor tracking across public pages — bots &amp; admin routes excluded.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeframe Switcher */}
            <div className="inline-flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    range === opt.id
                      ? 'bg-[#F97316] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void fetchAnalytics()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => void handleExportCsv()}
              disabled={isExporting || isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-500 hover:text-red-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Total Visits</span>
            <TrendingUp className="w-4 h-4 text-[#F97316]" />
          </div>
          <div className="mt-2 text-3xl font-bold text-[#1B2432] tabular-nums">
            {(data?.summary.totalViews ?? 0).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
            <span>
              Today:{' '}
              <strong className="text-slate-700 tabular-nums">
                {(data?.summary.todayViews ?? 0).toLocaleString()}
              </strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              7d:{' '}
              <strong className="text-slate-700 tabular-nums">
                {(data?.summary.last7DaysViews ?? 0).toLocaleString()}
              </strong>
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Unique Pages Visited</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-[#1B2432] tabular-nums">
            {(data?.summary.uniquePages ?? 0).toLocaleString()}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Distinct public routes ranked in selected timeframe
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Device Split</span>
            <div className="flex items-center gap-1 text-slate-400">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              <Monitor className="w-3.5 h-3.5 text-slate-600" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#1B2432] tabular-nums">
              {data?.summary.mobileSharePct ?? 0}%
            </span>
            <span className="text-xs font-semibold text-emerald-700">Mobile</span>
            <span className="text-xs text-slate-400">/ {desktopSharePct}% Desktop</span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${data?.summary.mobileSharePct ?? 0}%` }}
            />
            <div
              className="bg-[#1B2432] h-full transition-all duration-300"
              style={{ width: `${desktopSharePct}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Top Source &amp; Language</span>
            <Share2 className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1B2432] truncate">
            {data?.summary.topReferrer || 'Direct'}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
            <span>Top language:</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1B2432]">
              <span>{topLangMeta.flag}</span>
              <span>{topLangMeta.label}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Trend Chart + Referrers Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Daily Visits Bar Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#1B2432]">Daily Public Page Visits</h3>
              <p className="text-xs text-slate-500">
                Aggregated daily totals (UTC) for{' '}
                {RANGE_OPTIONS.find((r) => r.id === range)?.label.toLowerCase()}
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              Peak: {maxTrendViews.toLocaleString()} / day
            </span>
          </div>

          {!data?.dailyTrend?.length ? (
            <div className="h-44 flex items-center justify-center text-xs text-slate-400">
              No daily visit data recorded yet.
            </div>
          ) : (
            <div className="h-48 flex items-end gap-1.5 pt-4 pb-1 overflow-x-auto">
              {data.dailyTrend.map((point) => {
                const heightPct =
                  point.views > 0 ? Math.max(8, Math.round((point.views / maxTrendViews) * 100)) : 3;
                return (
                  <div
                    key={point.date}
                    className="group flex-1 min-w-[14px] h-full flex flex-col items-center justify-end gap-1.5"
                    title={`${point.date}: ${point.views.toLocaleString()} visits`}
                  >
                    <div className="text-[10px] font-semibold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                      {point.views}
                    </div>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          point.views > 0
                            ? 'bg-[#F97316] group-hover:bg-[#ea580c]'
                            : 'bg-slate-100'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    {(data.dailyTrend.length <= 10 ||
                      point === data.dailyTrend[0] ||
                      point === data.dailyTrend[data.dailyTrend.length - 1] ||
                      data.dailyTrend.indexOf(point) % 5 === 0) && (
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {formatTrendLabel(point.date)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Referrers Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#1B2432]">Top Traffic Sources</h3>
              <p className="text-xs text-slate-500">Search engines, syndication &amp; direct visits</p>
            </div>
            <Globe className="w-4 h-4 text-slate-400" />
          </div>

          {!data?.topReferrers?.length ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Referrer sources will appear as external visitors arrive.
            </div>
          ) : (
            <div className="space-y-3">
              {data.topReferrers.slice(0, 8).map((ref) => (
                <div key={ref.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate pr-2">{ref.source}</span>
                    <span className="text-slate-500 tabular-nums whitespace-nowrap">
                      <strong className="text-[#1B2432]">{ref.views.toLocaleString()}</strong> ({ref.sharePct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${Math.max(4, ref.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section & Language Breakdown Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#1B2432]">Traffic by Site Section</h3>
            <span className="text-[11px] text-slate-400">Click a section to filter table</span>
          </div>
          {!data?.bySection?.length ? (
            <p className="text-xs text-slate-400 py-4">No section traffic recorded yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.bySection.map((item) => {
                const active = sectionFilter === item.section;
                return (
                  <button
                    key={item.section}
                    type="button"
                    onClick={() => setSectionFilter(active ? 'ALL' : item.section)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                      active
                        ? 'bg-[#1B2432] text-white border-[#1B2432]'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{item.section}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] tabular-nums ${
                        active ? 'bg-[#F97316] text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {item.views.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* By Language Campaign */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#1B2432]">Traffic by Language Campaign</h3>
            <span className="text-[11px] text-slate-400">Click a language to filter table</span>
          </div>
          {!data?.byLanguage?.length ? (
            <p className="text-xs text-slate-400 py-4">No language traffic recorded yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.byLanguage.map((item) => {
                const active = languageFilter === item.language;
                const meta = LANGUAGE_META[item.language] || {
                  label: item.language.toUpperCase(),
                  flag: '🌐',
                };
                return (
                  <button
                    key={item.language}
                    type="button"
                    onClick={() => setLanguageFilter(active ? 'ALL' : item.language)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                      active
                        ? 'bg-[#1B2432] text-white border-[#1B2432]'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{meta.flag}</span>
                    <span>{meta.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] tabular-nums ${
                        active ? 'bg-[#F97316] text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {item.views.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Ranked Most Visited Pages Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#1B2432]">Most Visited Pages</h3>
            <p className="text-xs text-slate-500">
              Showing {data?.topPages.length ?? 0} of {data?.totalMatchingPages ?? 0} ranked public pages
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search page path (e.g. /blog/)"
                className="pl-8 pr-3 py-2 w-56 sm:w-64 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 focus:border-[#F97316]"
              />
            </div>

            {/* Section Select */}
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
            >
              {SECTION_OPTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'ALL' ? 'All Sections' : sec}
                </option>
              ))}
            </select>

            {/* Language Select */}
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
            >
              <option value="ALL">All Languages</option>
              {Object.entries(LANGUAGE_META).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.flag} {meta.label} ({code.toUpperCase()})
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSectionFilter('ALL');
                  setLanguageFilter('ALL');
                  setSearchInput('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {isLoading && !data ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
            <Loader2 className="w-6 h-6 animate-spin text-[#F97316]" />
            <span>Loading page traffic analytics…</span>
          </div>
        ) : !data?.topPages?.length ? (
          <div className="py-16 px-6 text-center space-y-2">
            <BarChart3 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              {hasActiveFilters
                ? 'No pages match your current filter.'
                : 'No public page visits recorded in this timeframe yet.'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Visits are tracked automatically whenever real visitors browse public pages on your site. Search engine bots and admin dashboard pages are excluded to keep counts accurate.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Page Path</th>
                  <th className="py-3 px-4 w-32">Section</th>
                  <th className="py-3 px-4 w-28">Language</th>
                  <th className="py-3 px-4 w-44">Visits</th>
                  <th className="py-3 px-4 w-36">Mobile / Desktop</th>
                  <th className="py-3 px-4 w-40">Last Visited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {data.topPages.map((row) => {
                  const langMeta = LANGUAGE_META[row.language] || {
                    label: row.language.toUpperCase(),
                    flag: '🌐',
                  };
                  const badgeStyle =
                    SECTION_BADGE_STYLES[row.section] || 'bg-slate-100 text-slate-700 border-slate-200';
                  const barPct = Math.max(4, Math.round((row.views / maxPageViews) * 100));
                  const safeHref = toSafePublicHref(row.path);

                  return (
                    <tr key={row.path} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-400 tabular-nums">{row.rank}</td>
                      <td className="py-3 px-4 max-w-md">
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#1B2432] hover:text-[#F97316] transition-colors break-all"
                        >
                          <span>{row.path}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#F97316] shrink-0" />
                        </a>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badgeStyle}`}
                        >
                          {row.section}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                          <span>{langMeta.flag}</span>
                          <span>{row.language.toUpperCase()}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="font-bold text-[#1B2432] tabular-nums">
                            {row.views.toLocaleString()}
                          </div>
                          <div className="h-1.5 w-28 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#F97316]"
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <Smartphone className="w-3 h-3" />
                          {row.mobileViews.toLocaleString()}
                        </span>
                        <span className="mx-1.5 text-slate-300">/</span>
                        <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                          <Monitor className="w-3 h-3" />
                          {row.desktopViews.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {formatCompactDate(row.lastVisitedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
