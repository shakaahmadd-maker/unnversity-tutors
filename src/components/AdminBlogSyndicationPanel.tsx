import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Plug,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../lib/apiClient';
import { BLOG_LANGUAGE_META, SUPPORTED_BLOG_LANGUAGES } from '../utils/blogSlug';
import type { BlogLanguage } from '../types';

export type SyndicationPlatformId =
  | 'wordpress'
  | 'blogger'
  | 'hashnode'
  | 'devto'
  | 'ghost'
  | 'telegraph'
  | 'webhook';

type SyndicationContentMode = 'FULL_CANONICAL' | 'SUMMARY_BACKLINK';
type SyndicationPublishMode = 'DRAFT' | 'PUBLISHED';
type SyndicationTopicFilter = 'ALL' | 'STEM_TECH' | 'HOMEWORK_EXAMS' | 'CUSTOM';
type SyndicationLanguageFilter = 'ALL' | BlogLanguage;
type SyndicationJobStatus =
  | 'SCHEDULED'
  | 'PROCESSING'
  | 'PUBLISHED'
  | 'DRAFTED'
  | 'SKIPPED'
  | 'FAILED';

interface PlatformStatus {
  id: SyndicationPlatformId;
  name: string;
  tagline: string;
  supportsCanonical: boolean;
  supportsDraft: boolean;
  configured: boolean;
  envHints: string[];
  sentToday: number;
  destinationLabel: string | null;
  enabled: boolean;
  publishMode: SyndicationPublishMode;
  contentMode: SyndicationContentMode;
  delayMinutes: number;
  dailyLimit: number;
  topicFilter: SyndicationTopicFilter;
  languageFilter: SyndicationLanguageFilter;
  customFilterKeywords: string;
}

interface SyndicationJob {
  id: string;
  blogPostId: string;
  blogTitle: string;
  blogSlug: string;
  canonicalUrl: string;
  platform: SyndicationPlatformId;
  status: SyndicationJobStatus;
  contentMode: SyndicationContentMode;
  publishMode: SyndicationPublishMode;
  scheduledFor: string;
  publishedAt: string | null;
  externalUrl: string | null;
  externalId: string | null;
  error: string | null;
  createdAt: string;
}

interface RecentBlogOption {
  id: string;
  title: string;
  slug: string;
  canonicalPath: string;
  category: string;
  publishedAt: string;
}

interface SyndicationCounts {
  configuredPlatforms: number;
  enabledPlatforms: number;
  scheduledJobs: number;
  publishedJobs: number;
  failedJobs: number;
}

interface AdminBlogSyndicationPanelProps {
  expanded: boolean;
  onToggleExpanded: () => void;
  onCountsChange?: (counts: SyndicationCounts) => void;
}

const JOB_STATUS_STYLES: Record<SyndicationJobStatus, string> = {
  SCHEDULED: 'bg-amber-50 text-amber-800 border-amber-200',
  PROCESSING: 'bg-blue-50 text-blue-800 border-blue-200',
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DRAFTED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  SKIPPED: 'bg-slate-100 text-slate-700 border-slate-200',
  FAILED: 'bg-red-50 text-red-800 border-red-200',
};

export default function AdminBlogSyndicationPanel({
  expanded,
  onToggleExpanded,
  onCountsChange,
}: AdminBlogSyndicationPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [autoSyndicateOnPublish, setAutoSyndicateOnPublish] = useState(true);
  const [platforms, setPlatforms] = useState<PlatformStatus[]>([]);
  const [jobs, setJobs] = useState<SyndicationJob[]>([]);
  const [recentBlogs, setRecentBlogs] = useState<RecentBlogOption[]>([]);
  const [counts, setCounts] = useState<SyndicationCounts>({
    configuredPlatforms: 0,
    enabledPlatforms: 0,
    scheduledJobs: 0,
    publishedJobs: 0,
    failedJobs: 0,
  });

  const [savingPlatformId, setSavingPlatformId] = useState<string | null>(null);
  const [testingPlatformId, setTestingPlatformId] = useState<SyndicationPlatformId | null>(null);
  const [retryingJobId, setRetryingJobId] = useState<string | null>(null);
  const [showEnvGuideId, setShowEnvGuideId] = useState<SyndicationPlatformId | null>(null);
  const [customKeywordsDrafts, setCustomKeywordsDrafts] = useState<Record<string, string>>({});

  // Manual syndication controls
  const [selectedBlogId, setSelectedBlogId] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SyndicationPlatformId[]>([]);
  const [isPublishingManual, setIsPublishingManual] = useState(false);
  const [copiedMediumUrl, setCopiedMediumUrl] = useState(false);

  const [notice, setNotice] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const applyOverview = useCallback(
    (data: any, silent = false) => {
      if (typeof data.autoSyndicateOnPublish === 'boolean') {
        setAutoSyndicateOnPublish(data.autoSyndicateOnPublish);
      }
      if (Array.isArray(data.platforms)) {
        setPlatforms(data.platforms);
        if (!silent) {
          const drafts: Record<string, string> = {};
          for (const p of data.platforms) {
            drafts[p.id] = p.customFilterKeywords || '';
          }
          setCustomKeywordsDrafts(drafts);
        }
        setSelectedPlatforms((prev) => {
          if (prev.length > 0) return prev;
          return data.platforms
            .filter((p: PlatformStatus) => p.configured && p.enabled)
            .map((p: PlatformStatus) => p.id);
        });
      }
      if (Array.isArray(data.jobs)) {
        setJobs(data.jobs);
      }
      if (Array.isArray(data.recentBlogs)) {
        setRecentBlogs(data.recentBlogs);
        setSelectedBlogId((prev) => prev || data.recentBlogs[0]?.id || '');
      }
      if (data.counts) {
        setCounts(data.counts);
        onCountsChange?.(data.counts);
      }
    },
    [onCountsChange]
  );

  const loadSyndication = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      try {
        const res = await apiFetch('/api/admin/auto-blog/syndication', {
          credentials: 'include',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || `HTTP ${res.status} loading syndication settings`);
        applyOverview(data, silent);
      } catch (err: any) {
        if (!silent) {
          setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
        }
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [applyOverview]
  );

  useEffect(() => {
    void loadSyndication();
    const timer = window.setInterval(() => {
      void loadSyndication(true);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [loadSyndication]);

  const handleToggleGlobal = async (next: boolean) => {
    setSavingPlatformId('global');
    setNotice(null);
    try {
      const res = await apiFetch('/api/admin/auto-blog/syndication/config', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoSyndicateOnPublish: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not update auto-syndication toggle');
      applyOverview(data, true);
      setNotice({
        type: 'success',
        text: next
          ? 'Automatic third-party syndication is ON. Newly published blogs will distribute after each platform delay.'
          : 'Automatic third-party syndication is paused. You can still push articles manually anytime.',
      });
    } catch (err: any) {
      setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setSavingPlatformId(null);
    }
  };

  const handleUpdatePlatform = async (
    id: SyndicationPlatformId,
    patch: Partial<PlatformStatus>
  ) => {
    setSavingPlatformId(id);
    setNotice(null);
    try {
      const res = await apiFetch('/api/admin/auto-blog/syndication/config', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: { id, ...patch } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not update platform settings');
      applyOverview(data, true);
    } catch (err: any) {
      setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setSavingPlatformId(null);
    }
  };

  const handleTestPlatform = async (id: SyndicationPlatformId) => {
    setTestingPlatformId(id);
    setNotice(null);
    try {
      const res = await apiFetch('/api/admin/auto-blog/syndication/test', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: id }),
      });
      const data = await res.json().catch(() => ({}));
      setNotice({
        type: res.ok && data.success ? 'success' : 'error',
        text: data?.message || data?.error || 'Connection check finished.',
      });
    } catch (err: any) {
      setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setTestingPlatformId(null);
    }
  };

  const handleManualSyndicate = async () => {
    if (!selectedBlogId) {
      setNotice({ type: 'error', text: 'Select a published blog post first.' });
      return;
    }
    if (selectedPlatforms.length === 0) {
      setNotice({ type: 'error', text: 'Select at least one configured external platform.' });
      return;
    }
    setIsPublishingManual(true);
    setNotice({ type: 'info', text: 'Publishing to selected external platform(s)...' });
    try {
      const res = await apiFetch('/api/admin/auto-blog/syndication/publish', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blogId: selectedBlogId,
          platformIds: selectedPlatforms,
          immediate: true,
        }),
        timeoutMs: 90_000,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data?.error || `HTTP ${res.status} during syndication`);
      }
      if (data.overview) {
        applyOverview(data.overview, true);
      } else {
        await loadSyndication(true);
      }
      const results: SyndicationJob[] = Array.isArray(data.results) ? data.results : [];
      const okCount = results.filter((r) => r.status === 'PUBLISHED' || r.status === 'DRAFTED').length;
      const failCount = results.filter((r) => r.status === 'FAILED').length;
      setNotice({
        type: failCount > 0 && okCount === 0 ? 'error' : 'success',
        text:
          failCount > 0
            ? `Syndicated to ${okCount} platform(s); ${failCount} failed (see activity log below for details).`
            : `Successfully syndicated to ${okCount} external platform(s).`,
      });
    } catch (err: any) {
      setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsPublishingManual(false);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setRetryingJobId(jobId);
    setNotice(null);
    try {
      const res = await apiFetch(`/api/admin/auto-blog/syndication/jobs/${encodeURIComponent(jobId)}/retry`, {
        method: 'POST',
        credentials: 'include',
        timeoutMs: 60_000,
      });
      const data = await res.json().catch(() => ({}));
      if (data.overview) {
        applyOverview(data.overview, true);
      } else {
        await loadSyndication(true);
      }
      if (data.success) {
        setNotice({ type: 'success', text: `Syndication job completed (${data.job?.status || 'done'}).` });
      } else {
        setNotice({ type: 'error', text: data.job?.error || data.error || 'Syndication attempt failed.' });
      }
    } catch (err: any) {
      setNotice({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setRetryingJobId(null);
    }
  };

  const handleCopyMediumImportUrl = async () => {
    const selected = recentBlogs.find((b) => b.id === selectedBlogId);
    if (!selected) return;
    const fullUrl = `https://university-tutors.com${selected.canonicalPath.startsWith('/') ? selected.canonicalPath : `/${selected.canonicalPath}`}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedMediumUrl(true);
      setNotice({
        type: 'info',
        text: `Copied "${fullUrl}". Open Medium -> Stories -> Import a story and paste to publish with an automatic canonical tag back to University-Tutors.`,
      });
      setTimeout(() => setCopiedMediumUrl(false), 2500);
    } catch {
      setNotice({ type: 'error', text: 'Could not copy URL to clipboard.' });
    }
  };

  const toggleManualPlatformSelection = (id: SyndicationPlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const configuredPlatforms = platforms.filter((p) => p.configured);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* Summary Header Bar */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Share2 className="w-4 h-4 text-[#F97316] shrink-0" />
            <h3 className="text-sm font-bold text-[#1B2432]">
              External Platforms &amp; Auto-Syndication Hub
            </h3>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                autoSyndicateOnPublish
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              {autoSyndicateOnPublish ? 'Auto-Syndicate ON' : 'Auto-Syndicate Paused'}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-700">
              {counts.configuredPlatforms}/{platforms.length || 7} connected
            </span>
            {counts.publishedJobs > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[11px] font-semibold text-orange-800">
                {counts.publishedJobs} syndicated
              </span>
            )}
            {counts.scheduledJobs > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                {counts.scheduledJobs} scheduled
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-600">
            Automatically distribute newly published articles to WordPress, Blogger, Hashnode, Dev.to, Ghost, Telegraph, or n8n (Pinterest / LinkedIn / Tumblr) with canonical URLs or unique AI summaries.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadSyndication()}
            disabled={isLoading}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
            title="Refresh syndication status"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onToggleExpanded}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-xs font-semibold text-[#1B2432] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#F97316]" />
            <span>{expanded ? 'Hide Platforms' : 'Manage Platforms'}</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Global Auto-Syndication Toggle & Security Note */}
          <div className="rounded-xl bg-[#1B2432] text-white p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold">Hub-and-Spoke SEO Protection Active</span>
              </div>
              <p className="text-[11px] text-slate-300 max-w-2xl">
                Articles publish on <strong className="text-white">university-tutors.com</strong> first, then auto-syndicate after each platform's delay using native canonical tags or a unique 250-word Gemini Flash Lite summary + backlink. API credentials stay securely in your server environment variables (Dokploy / VPS).
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Auto-Push:
              </span>
              <div className="inline-flex rounded-lg bg-slate-900/90 p-0.5 border border-slate-700">
                <button
                  type="button"
                  disabled={savingPlatformId === 'global'}
                  onClick={() => void handleToggleGlobal(true)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    autoSyndicateOnPublish ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  ON
                </button>
                <button
                  type="button"
                  disabled={savingPlatformId === 'global'}
                  onClick={() => void handleToggleGlobal(false)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    !autoSyndicateOnPublish ? 'bg-slate-600 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  OFF
                </button>
              </div>
            </div>
          </div>

          {/* Inline Feedback Notice */}
          {notice && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-medium ${
                notice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : notice.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-orange-50 border-orange-200 text-orange-900'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span className="break-words">{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
                aria-label="Dismiss syndication notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Per-Platform Configuration Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {platforms.map((p) => {
              const isSaving = savingPlatformId === p.id;
              const isTesting = testingPlatformId === p.id;
              const showGuide = showEnvGuideId === p.id;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    p.enabled && p.configured
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xs font-extrabold text-[#1B2432]">{p.name}</h4>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                            p.configured
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          {p.configured
                            ? p.destinationLabel
                              ? `Connected (${p.destinationLabel})`
                              : 'Connected (Server Env)'
                            : 'Env Setup Needed'}
                        </span>
                        {p.supportsCanonical && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                            Canonical SEO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">{p.tagline}</p>
                    </div>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleUpdatePlatform(p.id, { enabled: !p.enabled })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors shrink-0 cursor-pointer ${
                        p.enabled
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      }`}
                    >
                      {p.enabled ? 'Auto ON' : 'Auto OFF'}
                    </button>
                  </div>

                  {/* Platform Rule Controls */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <label className="space-y-1">
                      <span className="block font-semibold text-slate-600">Mode</span>
                      <select
                        value={p.publishMode}
                        disabled={isSaving || !p.supportsDraft}
                        onChange={(e) =>
                          void handleUpdatePlatform(p.id, {
                            publishMode: e.target.value as SyndicationPublishMode,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                      >
                        {p.supportsDraft && <option value="DRAFT">Draft</option>}
                        <option value="PUBLISHED">Published</option>
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="block font-semibold text-slate-600">Format</span>
                      <select
                        value={p.contentMode}
                        disabled={isSaving}
                        onChange={(e) =>
                          void handleUpdatePlatform(p.id, {
                            contentMode: e.target.value as SyndicationContentMode,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                      >
                        <option value="SUMMARY_BACKLINK">Unique Summary</option>
                        <option value="FULL_CANONICAL">Full + Canonical</option>
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="block font-semibold text-slate-600">Delay</span>
                      <select
                        value={p.delayMinutes}
                        disabled={isSaving}
                        onChange={(e) =>
                          void handleUpdatePlatform(p.id, {
                            delayMinutes: parseInt(e.target.value, 10) || 0,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                      >
                        <option value={0}>Immediate</option>
                        <option value={5}>5 min</option>
                        <option value={15}>15 min</option>
                        <option value={30}>30 min</option>
                        <option value={60}>1 hour</option>
                        <option value={120}>2 hours</option>
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="block font-semibold text-slate-600">
                        Daily Cap ({p.sentToday}/{p.dailyLimit})
                      </span>
                      <select
                        value={p.dailyLimit}
                        disabled={isSaving}
                        onChange={(e) =>
                          void handleUpdatePlatform(p.id, {
                            dailyLimit: parseInt(e.target.value, 10) || 3,
                          })
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                      >
                        {[1, 2, 3, 5, 8, 10, 15, 25].map((n) => (
                          <option key={n} value={n}>
                            {n}/day
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Topic & Language Routing + Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-slate-500">Topics:</span>
                        <select
                          value={p.topicFilter}
                          disabled={isSaving}
                          onChange={(e) =>
                            void handleUpdatePlatform(p.id, {
                              topicFilter: e.target.value as SyndicationTopicFilter,
                            })
                          }
                          className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                        >
                          <option value="ALL">All Articles</option>
                          <option value="STEM_TECH">STEM / Math / Coding</option>
                          <option value="HOMEWORK_EXAMS">Homework / Exams / Writing</option>
                          <option value="CUSTOM">Custom Keywords</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-slate-500">Lang:</span>
                        <select
                          value={p.languageFilter || 'ALL'}
                          disabled={isSaving}
                          onChange={(e) =>
                            void handleUpdatePlatform(p.id, {
                              languageFilter: e.target.value as SyndicationLanguageFilter,
                            })
                          }
                          className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[#1B2432] font-semibold focus:outline-none focus:border-[#F97316]"
                        >
                          <option value="ALL">All Languages</option>
                          {SUPPORTED_BLOG_LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>
                              {BLOG_LANGUAGE_META[lang].flag} {BLOG_LANGUAGE_META[lang].nativeLabel} ({lang.toUpperCase()})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowEnvGuideId(showGuide ? null : p.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                      >
                        <span>{showGuide ? 'Hide Env Vars' : 'Env Vars'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isTesting || !p.configured}
                        onClick={() => void handleTestPlatform(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1B2432] hover:bg-slate-800 disabled:opacity-45 text-white font-semibold cursor-pointer"
                      >
                        {isTesting ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Plug className="w-3 h-3 text-[#F97316]" />
                        )}
                        <span>Test</span>
                      </button>
                    </div>
                  </div>

                  {p.topicFilter === 'CUSTOM' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={customKeywordsDrafts[p.id] ?? p.customFilterKeywords}
                        onChange={(e) =>
                          setCustomKeywordsDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        placeholder="e.g., python, statistics, calculus, spss"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] focus:outline-none focus:border-[#F97316]"
                      />
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          void handleUpdatePlatform(p.id, {
                            customFilterKeywords: customKeywordsDrafts[p.id] ?? '',
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-orange-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Save Filter
                      </button>
                    </div>
                  )}

                  {showGuide && (
                    <div className="rounded-lg bg-slate-900 text-slate-200 p-2.5 text-[11px] space-y-1">
                      <p className="font-semibold text-orange-300">
                        Add in Dokploy / VPS Environment Variables &amp; Redeploy:
                      </p>
                      <ul className="space-y-0.5 font-mono text-[10.5px] text-slate-300">
                        {p.envHints.map((hint) => (
                          <li key={hint}>• {hint}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Manual Push Existing Published Blog + 1-Click Medium Import Helper */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-[#1B2432]">
                  Syndicate Any Published Article Now
                </h4>
                <p className="text-[11px] text-slate-600">
                  Push an existing University-Tutors article to your connected platforms immediately, or copy its canonical URL for Medium's 1-click Story Importer.
                </p>
              </div>
              <button
                type="button"
                disabled={!selectedBlogId}
                onClick={() => void handleCopyMediumImportUrl()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-[11px] font-semibold text-[#1B2432] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{copiedMediumUrl ? 'Copied for Medium!' : 'Copy URL for Medium Import'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              <div className="lg:col-span-5">
                <select
                  value={selectedBlogId}
                  onChange={(e) => setSelectedBlogId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                >
                  {recentBlogs.length === 0 ? (
                    <option value="">No published blogs found yet</option>
                  ) : (
                    recentBlogs.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.category})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5">
                {configuredPlatforms.length === 0 ? (
                  <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 font-medium">
                    Add at least one platform's env vars in Dokploy/VPS to enable live pushing.
                  </span>
                ) : (
                  configuredPlatforms.map((p) => {
                    const checked = selectedPlatforms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleManualPlatformSelection(p.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#1B2432] border-[#1B2432] text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="button"
                  disabled={
                    isPublishingManual ||
                    !selectedBlogId ||
                    configuredPlatforms.length === 0 ||
                    selectedPlatforms.length === 0
                  }
                  onClick={() => void handleManualSyndicate()}
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#F97316] hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {isPublishingManual ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isPublishingManual ? 'Sending...' : 'Syndicate Now'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Syndication Activity Log */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-[#1B2432] uppercase tracking-wider">
                Syndication Activity Log ({jobs.length})
              </h4>
              <span className="text-[11px] text-slate-500">
                Scheduled delayed jobs run automatically every 60 seconds.
              </span>
            </div>

            {jobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                No external syndications yet. Connect a platform in your server environment variables, toggle it ON, and newly published Auto-Blog posts will syndicate automatically.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                      <th className="py-2.5 px-3">Platform</th>
                      <th className="py-2.5 px-3">Article</th>
                      <th className="py-2.5 px-3">Format / Mode</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {jobs.slice(0, 25).map((job) => (
                      <tr key={job.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-bold text-[#1B2432] capitalize whitespace-nowrap">
                          {job.platform}
                        </td>
                        <td className="py-2.5 px-3 max-w-xs">
                          <div className="font-semibold text-slate-800 truncate">{job.blogTitle}</div>
                          {job.error && (
                            <div className="text-[10.5px] text-red-600 mt-0.5 break-words">
                              {job.error}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-600">
                          {job.contentMode === 'FULL_CANONICAL' ? 'Full + Canonical' : 'Unique Summary'} •{' '}
                          <span className="font-semibold">{job.publishMode}</span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-bold ${
                              JOB_STATUS_STYLES[job.status]
                            }`}
                          >
                            {job.status === 'SCHEDULED' && <Clock className="w-3 h-3" />}
                            {job.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {job.externalUrl && (
                              <a
                                href={job.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-[11px]"
                              >
                                View <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {(job.status === 'FAILED' || job.status === 'SCHEDULED') && (
                              <button
                                type="button"
                                disabled={retryingJobId === job.id}
                                onClick={() => void handleRetryJob(job.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                              >
                                {retryingJobId === job.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <RotateCcw className="w-3 h-3" />
                                )}
                                <span>{job.status === 'SCHEDULED' ? 'Run Now' : 'Retry'}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
