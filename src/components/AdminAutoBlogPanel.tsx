import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileUp,
  Globe,
  Image as ImageIcon,
  Link2,
  Loader2,
  Play,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../lib/apiClient';
import {
  BLOG_LANGUAGE_META,
  normalizeBlogLanguage,
  SUPPORTED_BLOG_LANGUAGES,
} from '../utils/blogSlug';
import type { BlogLanguage } from '../types';
import AdminBlogSyndicationPanel from './AdminBlogSyndicationPanel';

type QueueStatus = 'PENDING' | 'GENERATING' | 'PUBLISHED' | 'DRAFT_READY' | 'FAILED';
type StatusFilter = 'ALL' | QueueStatus;
type LanguageFilter = 'ALL' | BlogLanguage;
type AutoBlogMode = 'DRAFT' | 'PUBLISHED';

interface QueueItem {
  id: string;
  focusKeyword: string;
  shortTail: string | null;
  longTail: string | null;
  semanticLsi: string | null;
  clusterName: string | null;
  targetServiceUrl: string | null;
  language: BlogLanguage;
  targetCountry: string | null;
  priority: number;
  status: QueueStatus;
  blogPostId: string | null;
  imagePrompt: string | null;
  errorLog: string | null;
  createdAt: string;
  updatedAt: string;
  blogSlug?: string | null;
  blogTitle?: string | null;
  blogStatus?: AutoBlogMode | null;
}

const DEFAULT_PER_LANGUAGE_DAILY_LIMITS: Record<BlogLanguage, number> = {
  en: 2,
  de: 1,
  fr: 1,
  ar: 1,
  es: 1,
  it: 1,
  pt: 1,
  ga: 1,
};

const GROWTH_PER_LANGUAGE_DAILY_LIMITS: Record<BlogLanguage, number> = {
  en: 3,
  de: 2,
  fr: 2,
  ar: 2,
  es: 2,
  it: 2,
  pt: 2,
  ga: 2,
};

interface AutoBlogEditorialRules {
  minInternalLinks: number;
  maxInternalLinks: number;
  targetWordCount: number;
  useBlogStudioCallouts: boolean;
  includeStepChecklist: boolean;
  includeFaqSection: boolean;
  linkServicePages: boolean;
  linkToolPages: boolean;
  linkUniversityPages: boolean;
  linkCountryPages: boolean;
  linkRelatedBlogs: boolean;
  customInstructions: string;
  autoScheduleEnabled: boolean;
  scheduleIntervalMinutes: number;
  languageRotationEnabled: boolean;
  perLanguageDailyLimits: Record<BlogLanguage, number>;
}

const DEFAULT_EDITORIAL_RULES: AutoBlogEditorialRules = {
  minInternalLinks: 5,
  maxInternalLinks: 8,
  targetWordCount: 1300,
  useBlogStudioCallouts: true,
  includeStepChecklist: true,
  includeFaqSection: true,
  linkServicePages: true,
  linkToolPages: true,
  linkUniversityPages: true,
  linkCountryPages: true,
  linkRelatedBlogs: true,
  customInstructions: '',
  autoScheduleEnabled: true,
  scheduleIntervalMinutes: 60,
  languageRotationEnabled: true,
  perLanguageDailyLimits: { ...DEFAULT_PER_LANGUAGE_DAILY_LIMITS },
};

interface AutoBlogSchedulerStatus {
  started: boolean;
  enabled: boolean;
  intervalMinutes: number;
  runningNow: boolean;
  geminiKeyConfigured: boolean;
  lastRunAt: string | null;
  lastStatus: 'idle' | 'published' | 'drafted' | 'skipped' | 'error';
  lastMessage: string;
  nextRunAt: string | null;
}

interface AutoBlogSettings {
  autoBlogMode: AutoBlogMode;
  dailyPostLimit: number;
  editorialRules?: AutoBlogEditorialRules;
  updatedAt: string;
  generatedToday: number;
  generatedTodayByLanguage?: Record<BlogLanguage, number>;
  cronConfigured: boolean;
  aiImageModelConfigured: boolean;
  scheduler?: AutoBlogSchedulerStatus;
}

interface QueueCounts {
  ALL: number;
  PENDING: number;
  GENERATING: number;
  PUBLISHED: number;
  DRAFT_READY: number;
  FAILED: number;
}

interface GraphicalBlogCover {
  id: string;
  url: string;
  label: string;
  category: string;
  tags: string[];
  source: 'builtin' | 'custom';
  createdAt?: string;
}

interface AdminAutoBlogPanelProps {
  onBlogCreated?: () => void;
  onOpenBlogInStudio?: (blogId: string) => void;
}

const TARGET_COUNTRY_PRESETS = [
  'United States',
  'United Kingdom',
  'Ireland',
  'Canada',
  'Australia',
  'Germany',
  'Austria',
  'Switzerland',
  'France',
  'Belgium',
  'UAE',
  'Saudi Arabia',
  'Qatar',
  'Spain',
  'Mexico',
  'Italy',
  'Portugal',
  'Brazil',
  'Global',
];

const DEFAULT_COUNTRY_BY_LANG: Record<BlogLanguage, string> = {
  en: 'United States',
  de: 'Germany',
  fr: 'France',
  ar: 'UAE',
  es: 'Spain',
  it: 'Italy',
  pt: 'Portugal',
  ga: 'Ireland',
};

const SAMPLE_CSV = `focusKeyword,shortTail,longTail,semanticLsi,clusterName,targetServiceUrl,priority,language,targetCountry
how to write a literature review for irish universities,literature review ireland,"trinity college dublin dissertation guide, ucd literature review rubric","Harvard referencing, peer reviewed journals, QQI academic standards, thesis structure",Ireland Universities,/services/essay-reference-checks,10,en,Ireland
treoir staidéir don ardteistiméireacht agus ollscoil,staidéar gaeilge,"conas aiste ollscoile a scríobh as gaeilge, ullmhúchán scrúduithe ollscoile","Ardteistiméireacht, CAO, scríbhneoireacht acadúil, taighde ollscoile",Ireland Gaeilge,/services/1-on-1-live-tutoring,9,ga,Ireland
hausarbeit richtig strukturieren universität,hausarbeit hilfe,"wissenschaftliche hausarbeit schreiben leitfaden, literaturverzeichnis APA deutsch","Bachelorarbeit, ECTS Module, wissenschaftliches Arbeiten, Zitierregeln",Germany Academic,/de/services,8,de,Germany
cómo estructurar un trabajo de fin de grado tfg,guía tfg universidad,"como redactar un tfg paso a paso, normas apa 7 universidad españa","metodología académica, revisión bibliográfica, defensa TFG, grado universitario",Spain TFG,/es/services,8,es,Spain
كيف تكتب خطة بحث جامعي متميزة,خطة البحث الجامعي,"خطوات كتابة مشروع التخرج الجامعي, توثيق المراجع العلمية APA","البحث العلمي, الدراسات السابقة, منهجية البحث, جامعات الخليج",Gulf Arabic,/ar/services,7,ar,UAE`;

const STATUS_BADGE_STYLES: Record<QueueStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  GENERATING: 'bg-blue-50 text-blue-800 border-blue-200',
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DRAFT_READY: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  FAILED: 'bg-red-50 text-red-800 border-red-200',
};

export default function AdminAutoBlogPanel({
  onBlogCreated,
  onOpenBlogInStudio,
}: AdminAutoBlogPanelProps) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [counts, setCounts] = useState<QueueCounts>({
    ALL: 0,
    PENDING: 0,
    GENERATING: 0,
    PUBLISHED: 0,
    DRAFT_READY: 0,
    FAILED: 0,
  });
  const [settings, setSettings] = useState<AutoBlogSettings>({
    autoBlogMode: 'PUBLISHED',
    dailyPostLimit: 3,
    editorialRules: DEFAULT_EDITORIAL_RULES,
    updatedAt: '',
    generatedToday: 0,
    cronConfigured: false,
    aiImageModelConfigured: false,
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingRowId, setGeneratingRowId] = useState<string | null>(null);
  const [publishingRowId, setPublishingRowId] = useState<string | null>(null);
  const [isPublishingAllDrafts, setIsPublishingAllDrafts] = useState(false);
  const [copiedLiveUrl, setCopiedLiveUrl] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [dailyLimitDraft, setDailyLimitDraft] = useState('3');
  const [rulesDraft, setRulesDraft] = useState<AutoBlogEditorialRules>(DEFAULT_EDITORIAL_RULES);
  const [showRulesPanel, setShowRulesPanel] = useState(false);

  const [csvText, setCsvText] = useState('');
  const [importLanguage, setImportLanguage] = useState<BlogLanguage>('en');
  const [importCountry, setImportCountry] = useState('United States');
  const [importClusterName, setImportClusterName] = useState('');
  const [showImporter, setShowImporter] = useState(true);
  const [showCronHelper, setShowCronHelper] = useState(false);
  const [copiedCron, setCopiedCron] = useState(false);
  const [showUrlExportPanel, setShowUrlExportPanel] = useState(false);
  const [urlAuditSummary, setUrlAuditSummary] = useState<{
    totalLiveUrls: number;
    totalInSitemap: number;
    totalDraftBlogs: number;
    shardCount: number;
    bySection: Record<string, number>;
    byLanguage: Record<string, number>;
  } | null>(null);
  const [isLoadingUrlSummary, setIsLoadingUrlSummary] = useState(false);
  const [isExportingUrls, setIsExportingUrls] = useState(false);
  const [exportSection, setExportSection] = useState('ALL');
  const [exportLanguage, setExportLanguage] = useState('ALL');
  const [exportIncludeDrafts, setExportIncludeDrafts] = useState(true);
  const [copiedSitemapUrl, setCopiedSitemapUrl] = useState(false);

  const [covers, setCovers] = useState<GraphicalBlogCover[]>([]);
  const [showCoverLibrary, setShowCoverLibrary] = useState(false);
  const [showSyndicationPanel, setShowSyndicationPanel] = useState(true);
  const [syndicationConfiguredCount, setSyndicationConfiguredCount] = useState(0);
  const [isLoadingCovers, setIsLoadingCovers] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [deletingCoverId, setDeletingCoverId] = useState<string | null>(null);
  const [coverUploadLabel, setCoverUploadLabel] = useState('');
  const [coverUploadTags, setCoverUploadTags] = useState('');
  const [coverUploadFile, setCoverUploadFile] = useState<File | null>(null);
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);

  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    blogUrl?: string;
    blogId?: string;
    blogStatus?: AutoBlogMode;
    liveVerification?: {
      isLive: boolean;
      inSitemap: boolean;
      indexNowSubmitted: boolean;
      fullUrl: string;
      rssFeedUrl: string;
      sitemapUrl: string;
    };
  } | null>(null);

  const [editingRow, setEditingRow] = useState<QueueItem | null>(null);
  const [editForm, setEditForm] = useState({
    focusKeyword: '',
    shortTail: '',
    longTail: '',
    semanticLsi: '',
    clusterName: '',
    targetServiceUrl: '',
    language: 'en' as BlogLanguage,
    targetCountry: '',
    priority: '0',
    status: 'PENDING' as QueueStatus,
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadCovers = useCallback(async () => {
    setIsLoadingCovers(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/covers', {
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.covers)) {
        setCovers(data.covers);
      }
    } catch {
      // non-fatal cover library preview load
    } finally {
      setIsLoadingCovers(false);
    }
  }, []);

  const loadQueue = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/queue?status=ALL', {
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status} loading auto-blog queue`);
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      if (data.counts) setCounts(data.counts);
      if (data.settings) {
        setSettings(data.settings);
        if (!silent) {
          setDailyLimitDraft(String(data.settings.dailyPostLimit ?? 3));
          setRulesDraft({
            ...DEFAULT_EDITORIAL_RULES,
            ...(data.settings.editorialRules || {}),
            perLanguageDailyLimits: {
              ...DEFAULT_PER_LANGUAGE_DAILY_LIMITS,
              ...(data.settings.editorialRules?.perLanguageDailyLimits || {}),
            },
          });
        }
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
    void loadCovers();
    const poll = window.setInterval(() => {
      void loadQueue(true);
    }, 30_000);
    return () => window.clearInterval(poll);
  }, [loadQueue, loadCovers]);

  const handleUploadCover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverUploadFile) {
      setBanner({ type: 'error', text: 'Please choose a PNG, JPG, or WebP graphic first.' });
      return;
    }
    setIsUploadingCover(true);
    setBanner(null);
    try {
      const formData = new FormData();
      formData.append('cover', coverUploadFile);
      if (coverUploadLabel.trim()) formData.append('label', coverUploadLabel.trim());
      if (coverUploadTags.trim()) formData.append('tags', coverUploadTags.trim());

      const res = await apiFetch('/api/admin/auto-blog/covers', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data?.error || `HTTP ${res.status} uploading cover graphic`);
      }
      setCoverUploadFile(null);
      setCoverUploadLabel('');
      setCoverUploadTags('');
      if (coverFileInputRef.current) coverFileInputRef.current.value = '';
      setBanner({
        type: 'success',
        text: `Added "${data.cover?.label || 'Custom Graphic'}" to the $0 cover library. Auto-Blog will automatically match it to relevant articles.`,
      });
      await loadCovers();
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleDeleteCover = async (cover: GraphicalBlogCover) => {
    if (cover.source !== 'custom' || deletingCoverId) return;
    setDeletingCoverId(cover.id);
    try {
      const res = await apiFetch(`/api/admin/auto-blog/covers/${encodeURIComponent(cover.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to delete cover graphic');
      setBanner({ type: 'success', text: `Removed "${cover.label}" from the custom cover library.` });
      await loadCovers();
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setDeletingCoverId(null);
    }
  };

  const languageCounts = useMemo(() => {
    const map: Record<LanguageFilter, number> = {
      ALL: items.length,
      en: 0,
      de: 0,
      fr: 0,
      ar: 0,
      es: 0,
      it: 0,
      pt: 0,
      ga: 0,
    };
    for (const item of items) {
      const lang = normalizeBlogLanguage(item.language);
      map[lang] = (map[lang] || 0) + 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      const itemLang = normalizeBlogLanguage(item.language);
      if (languageFilter !== 'ALL' && itemLang !== languageFilter) return false;
      if (!q) return true;
      return (
        item.focusKeyword.toLowerCase().includes(q) ||
        (item.clusterName || '').toLowerCase().includes(q) ||
        (item.targetCountry || '').toLowerCase().includes(q) ||
        itemLang.includes(q) ||
        (item.shortTail || '').toLowerCase().includes(q) ||
        (item.targetServiceUrl || '').toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, languageFilter, searchQuery]);

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setCsvText(text);
      setBanner({
        type: 'info',
        text: `Loaded "${file.name}" into the importer. Click "Import Keywords" to add deduplicated rows.`,
      });
    } catch {
      setBanner({ type: 'error', text: 'Could not read the selected CSV file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleBulkImport = async () => {
    if (!csvText.trim()) {
      setBanner({ type: 'error', text: 'Paste CSV rows or upload a CSV file before importing.' });
      return;
    }
    setIsImporting(true);
    setBanner(null);
    try {
      const res = await apiFetch('/api/admin/auto-blog/queue/import', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csvText,
          defaultLanguage: importLanguage,
          defaultTargetCountry: importCountry.trim() || undefined,
          defaultClusterName: importClusterName.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status} importing keywords`);
      }
      setCsvText('');
      setBanner({
        type: 'success',
        text: `Imported ${data.insertedCount ?? 0} new keyword(s) • Skipped ${data.skippedCount ?? 0} duplicate(s)${
          data.invalidCount ? ` • Ignored ${data.invalidCount} invalid row(s)` : ''
        }.`,
      });
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsImporting(false);
    }
  };

  const handleToggleMode = async (nextMode: AutoBlogMode) => {
    if (isSavingSettings || settings.autoBlogMode === nextMode) return;
    setIsSavingSettings(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoBlogMode: nextMode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to update auto-blog mode');
      if (data.settings) setSettings(data.settings);
      setBanner({
        type: 'success',
        text: `Auto-Blog mode switched to ${nextMode}. Generated posts will save as ${
          nextMode === 'PUBLISHED' ? 'live PUBLISHED articles (with Sitemap + IndexNow ping)' : 'DRAFT posts for review'
        }.`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveDailyLimit = async () => {
    const parsed = parseInt(dailyLimitDraft, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50) {
      setBanner({ type: 'error', text: 'Daily post limit must be between 1 and 50.' });
      return;
    }
    setIsSavingSettings(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dailyPostLimit: parsed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to update daily limit');
      if (data.settings) {
        setSettings(data.settings);
        setDailyLimitDraft(String(data.settings.dailyPostLimit));
      }
      setBanner({ type: 'success', text: `Daily auto-blog limit updated to ${parsed} posts/day.` });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleUpdateAutoSchedule = async (patch: {
    autoScheduleEnabled?: boolean;
    scheduleIntervalMinutes?: number;
    languageRotationEnabled?: boolean;
  }) => {
    if (isSavingSettings) return;
    const baseRules: AutoBlogEditorialRules = {
      ...DEFAULT_EDITORIAL_RULES,
      ...(settings.editorialRules || rulesDraft),
      ...patch,
    };
    setRulesDraft(baseRules);
    setIsSavingSettings(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editorialRules: baseRules }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to update automatic schedule');
      if (data.settings) {
        setSettings(data.settings);
        setRulesDraft({
          ...DEFAULT_EDITORIAL_RULES,
          ...(data.settings.editorialRules || baseRules),
        });
      }
      setBanner({
        type: 'success',
        text:
          typeof patch.languageRotationEnabled === 'boolean'
            ? patch.languageRotationEnabled
              ? 'Balanced Multi-Language Rotation is ON — the scheduler will cycle fairly across all active language campaigns.'
              : 'Language rotation set to Strict Priority — the scheduler will pick the highest-priority pending keyword regardless of language.'
            : baseRules.autoScheduleEnabled
              ? `Automatic publishing is ON (runs every ${baseRules.scheduleIntervalMinutes} min up to ${settings.dailyPostLimit} posts/day).`
              : 'Automatic publishing paused. You can still generate posts manually anytime.',
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveRules = async (overrideRules?: AutoBlogEditorialRules) => {
    const candidate = overrideRules || rulesDraft;
    const minLinks = Math.max(2, Math.min(10, Math.round(Number(candidate.minInternalLinks) || 5)));
    const maxLinks = Math.max(minLinks, Math.min(12, Math.round(Number(candidate.maxInternalLinks) || 8)));
    const targetWordCount = Math.max(
      900,
      Math.min(2500, Math.round(Number(candidate.targetWordCount) || 1300))
    );

    const normalizedPerLang = {} as Record<BlogLanguage, number>;
    for (const lang of SUPPORTED_BLOG_LANGUAGES) {
      const val = Number(candidate.perLanguageDailyLimits?.[lang]);
      normalizedPerLang[lang] = Number.isFinite(val)
        ? Math.max(0, Math.min(15, Math.round(val)))
        : DEFAULT_PER_LANGUAGE_DAILY_LIMITS[lang];
    }

    const payload: AutoBlogEditorialRules = {
      ...candidate,
      minInternalLinks: minLinks,
      maxInternalLinks: maxLinks,
      targetWordCount,
      customInstructions: candidate.customInstructions.trim().slice(0, 1200),
      perLanguageDailyLimits: normalizedPerLang,
    };

    setIsSavingSettings(true);
    try {
      const res = await apiFetch('/api/admin/auto-blog/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editorialRules: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to save editorial rules');
      if (data.settings) {
        setSettings(data.settings);
        setRulesDraft({
          ...DEFAULT_EDITORIAL_RULES,
          ...(data.settings.editorialRules || payload),
          perLanguageDailyLimits: {
            ...DEFAULT_PER_LANGUAGE_DAILY_LIMITS,
            ...(data.settings.editorialRules?.perLanguageDailyLimits || normalizedPerLang),
          },
        });
      }
      setBanner({
        type: 'success',
        text: `Editorial, linking & per-language campaign daily limits saved (${minLinks}–${maxLinks} verified site links, ~${targetWordCount} words).`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleGenerateNow = async (queueId?: string) => {
    if (isGenerating) return;
    setIsGenerating(true);
    setGeneratingRowId(queueId || null);
    const willPublishLive = settings.autoBlogMode === 'PUBLISHED';
    setBanner({
      type: 'info',
      text: queueId
        ? willPublishLive
          ? 'Generating article, publishing live immediately, rebuilding sitemap & pinging IndexNow...'
          : 'Generating draft article with Gemini 3.5 Flash Lite and verified internal links...'
        : willPublishLive
          ? 'Running next highest-priority PENDING keyword and publishing live immediately...'
          : 'Running next highest-priority PENDING keyword with Gemini 3.5 Flash Lite...',
    });

    try {
      const res = await apiFetch('/api/admin/auto-blog/generate-now', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(queueId ? { queueId } : {}),
          publishImmediately: willPublishLive,
        }),
        timeoutMs: 120_000,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data?.error || `Generation failed (HTTP ${res.status})`);
      }

      if (data.skipped) {
        setBanner({ type: 'info', text: data.reason || 'No PENDING keywords in queue.' });
      } else if (data.blog) {
        setBanner({
          type: 'success',
          text: `${data.blog.status === 'PUBLISHED' ? 'Live Now' : 'Saved Draft'}: "${data.blog.title}"${
            data.syndicationQueuedCount > 0
              ? ` • Queued for ${data.syndicationQueuedCount} external platform(s)`
              : ''
          }`,
          blogUrl: data.blog.status === 'PUBLISHED' ? data.blog.canonicalPath : undefined,
          blogId: data.blog.id,
          blogStatus: data.blog.status,
          liveVerification: data.liveVerification,
        });
        onBlogCreated?.();
      }
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
      await loadQueue(true);
    } finally {
      setIsGenerating(false);
      setGeneratingRowId(null);
    }
  };

  const handlePublishDraftLive = async (item: QueueItem) => {
    if (publishingRowId || isPublishingAllDrafts) return;
    setPublishingRowId(item.id);
    setBanner({
      type: 'info',
      text: `Publishing "${item.blogTitle || item.focusKeyword}" live, updating sitemap & RSS feed, and pinging IndexNow...`,
    });
    try {
      const res = await apiFetch(`/api/admin/auto-blog/publish-live/${encodeURIComponent(item.id)}`, {
        method: 'POST',
        credentials: 'include',
        timeoutMs: 45_000,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data?.error || `Failed to publish draft live (HTTP ${res.status})`);
      }
      setBanner({
        type: 'success',
        text: `Live Now: "${data.blog?.title || item.focusKeyword}" is publicly accessible and indexed in sitemap & RSS.`,
        blogUrl: data.blog?.canonicalPath,
        blogId: data.blog?.id,
        blogStatus: 'PUBLISHED',
        liveVerification: data.liveVerification,
      });
      onBlogCreated?.();
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setPublishingRowId(null);
    }
  };

  const handlePublishAllDraftsLive = async () => {
    if (isPublishingAllDrafts || publishingRowId) return;
    setIsPublishingAllDrafts(true);
    setBanner({
      type: 'info',
      text: 'Publishing all DRAFT_READY auto-blogs live, rebuilding sitemap & RSS, and submitting to IndexNow...',
    });
    try {
      const res = await apiFetch('/api/admin/auto-blog/publish-all-drafts', {
        method: 'POST',
        credentials: 'include',
        timeoutMs: 90_000,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data?.error || `Bulk publish failed (HTTP ${res.status})`);
      }
      const count = Number(data.publishedCount || 0);
      setBanner({
        type: 'success',
        text:
          count > 0
            ? `Published ${count} draft auto-blog${count === 1 ? '' : 's'} LIVE immediately — sitemap, RSS feed & IndexNow updated.`
            : 'All auto-generated blogs are already published live.',
      });
      onBlogCreated?.();
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsPublishingAllDrafts(false);
    }
  };

  const handleCopyLiveUrl = async (urlToCopy: string) => {
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedLiveUrl(true);
      setTimeout(() => setCopiedLiveUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleBumpPriority = async (item: QueueItem, delta: number) => {
    try {
      const nextPriority = item.priority + delta;
      const res = await apiFetch(`/api/admin/auto-blog/queue/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: nextPriority }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not update priority');
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    }
  };

  const handleRetryRow = async (item: QueueItem) => {
    try {
      const res = await apiFetch(`/api/admin/auto-blog/queue/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PENDING' }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Could not reset row to PENDING');
      }
      setBanner({ type: 'info', text: `Reset "${item.focusKeyword}" back to PENDING.` });
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    }
  };

  const handleDeleteRow = async (item: QueueItem) => {
    try {
      const res = await apiFetch(`/api/admin/auto-blog/queue/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'Failed to delete row');
      }
      setBanner({ type: 'success', text: `Deleted "${item.focusKeyword}" from queue.` });
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    }
  };

  const openEditModal = (item: QueueItem) => {
    setEditingRow(item);
    setEditForm({
      focusKeyword: item.focusKeyword,
      shortTail: item.shortTail || '',
      longTail: item.longTail || '',
      semanticLsi: item.semanticLsi || '',
      clusterName: item.clusterName || '',
      targetServiceUrl: item.targetServiceUrl || '',
      language: normalizeBlogLanguage(item.language),
      targetCountry: item.targetCountry || '',
      priority: String(item.priority),
      status: item.status,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    setIsSavingEdit(true);
    try {
      const res = await apiFetch(`/api/admin/auto-blog/queue/${encodeURIComponent(editingRow.id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focusKeyword: editForm.focusKeyword,
          shortTail: editForm.shortTail,
          longTail: editForm.longTail,
          semanticLsi: editForm.semanticLsi,
          clusterName: editForm.clusterName,
          targetServiceUrl: editForm.targetServiceUrl,
          language: editForm.language,
          targetCountry: editForm.targetCountry.trim() || null,
          priority: parseInt(editForm.priority, 10) || 0,
          status: editForm.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to update keyword row');
      setEditingRow(null);
      setBanner({ type: 'success', text: `Saved changes for "${editForm.focusKeyword}".` });
      await loadQueue(true);
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const cronCurlCommand = `curl -sS -X POST "https://university-tutors.com/api/cron/auto-blog" \\\n  -H "Authorization: Bearer \${CRON_SECRET}" \\\n  -H "Content-Type: application/json"`;

  const handleCopyCron = async () => {
    try {
      await navigator.clipboard.writeText(cronCurlCommand);
      setCopiedCron(true);
      setTimeout(() => setCopiedCron(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const loadLiveUrlSummary = useCallback(async () => {
    setIsLoadingUrlSummary(true);
    try {
      const res = await apiFetch('/api/admin/seo/live-urls', {
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.summary) {
        setUrlAuditSummary(data.summary);
      }
    } catch {
      // non-fatal preview load
    } finally {
      setIsLoadingUrlSummary(false);
    }
  }, []);

  const handleToggleUrlExportPanel = () => {
    setShowUrlExportPanel((prev) => {
      const next = !prev;
      if (next && !urlAuditSummary) {
        void loadLiveUrlSummary();
      }
      return next;
    });
  };

  const handleDownloadLiveUrlsCsv = async () => {
    setIsExportingUrls(true);
    setBanner(null);
    try {
      const params = new URLSearchParams({
        section: exportSection,
        language: exportLanguage,
        includeDrafts: String(exportIncludeDrafts),
      });
      const res = await apiFetch(`/api/admin/seo/live-urls/export?${params.toString()}`, {
        credentials: 'include',
        timeoutMs: 30_000,
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error || `HTTP ${res.status} exporting live URLs`);
      }
      const csvTextOut = await res.text();
      const rowCount = res.headers.get('X-Export-Row-Count');
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `university-tutors-live-urls-${exportSection.toLowerCase()}-${exportLanguage.toLowerCase()}-${dateStr}.csv`;
      const blob = new Blob([csvTextOut], { type: 'text/csv;charset=utf-8;' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

      setBanner({
        type: 'success',
        text: `Downloaded ${filename}${rowCount ? ` (${Number(rowCount).toLocaleString()} URLs)` : ''}. Open in Google Sheets or Excel to compare with Google Search Console.`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setIsExportingUrls(false);
    }
  };

  const handleCopySitemapUrl = async () => {
    try {
      await navigator.clipboard.writeText('https://university-tutors.com/sitemap.xml');
      setCopiedSitemapUrl(true);
      setTimeout(() => setCopiedSitemapUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5 text-left" id="admin-auto-blog-workspace">
      {/* Top Navy Brand Header & Global Controls */}
      <div className="rounded-2xl bg-[#1B2432] text-white p-5 sm:p-6 shadow-sm border border-slate-800 overflow-hidden">
        <div className="space-y-4">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F97316]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Self-Hosted SEO Content Engine</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              Auto-Blog Keyword Queue &amp; Publisher
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Queue target keywords, generate structured articles with verified internal links via Free-Tier compatible Gemini 3.5 Flash Lite,
              auto-pick topic-matched <span className="text-orange-300 font-semibold">$0 cover graphics</span>, syndicate to external platforms, and ping IndexNow on publish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleGenerateNow()}
              disabled={isGenerating || counts.PENDING === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              {isGenerating && !generatingRowId ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {isGenerating && !generatingRowId
                  ? settings.autoBlogMode === 'PUBLISHED'
                    ? 'Generating & Publishing Live...'
                    : 'Generating Draft...'
                  : settings.autoBlogMode === 'PUBLISHED'
                    ? 'Generate & Publish Live'
                    : 'Generate Draft (Test 1)'}
              </span>
            </button>

            {counts.DRAFT_READY > 0 && (
              <button
                type="button"
                onClick={() => void handlePublishAllDraftsLive()}
                disabled={isPublishingAllDrafts || Boolean(publishingRowId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                title="Make every DRAFT_READY auto-blog publicly live immediately and submit to sitemap + IndexNow"
              >
                {isPublishingAllDrafts ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Rocket className="w-3.5 h-3.5" />
                )}
                <span>
                  {isPublishingAllDrafts
                    ? 'Publishing Drafts...'
                    : `Publish All Drafts Live (${counts.DRAFT_READY})`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSyndicationPanel((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showSyndicationPanel
                  ? 'bg-[#F97316]/20 border-[#F97316] text-orange-200'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-[#F97316]" />
              <span>External Platforms ({syndicationConfiguredCount}/7)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCoverLibrary((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showCoverLibrary
                  ? 'bg-[#F97316]/20 border-[#F97316] text-orange-200'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Cover Graphics ({covers.length || 30})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRulesPanel((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showRulesPanel
                  ? 'bg-[#F97316]/20 border-[#F97316] text-orange-200'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Writing &amp; Link Rules</span>
            </button>

            <button
              type="button"
              onClick={handleToggleUrlExportPanel}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showUrlExportPanel
                  ? 'bg-[#F97316]/20 border-[#F97316] text-orange-200'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Export Live URLs (CSV)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCronHelper((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Cron Schedule</span>
            </button>

            <button
              type="button"
              onClick={() => void loadQueue()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Refresh queue"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Global Settings Row: Auto-Run Toggle + Interval + Publish Mode + Daily Limit + Today Progress */}
        <div className="mt-5 pt-4 border-t border-slate-700/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Auto-Run:
                </span>
                <div className="inline-flex rounded-lg bg-slate-900/90 p-0.5 border border-slate-700">
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleUpdateAutoSchedule({ autoScheduleEnabled: true })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      (settings.editorialRules?.autoScheduleEnabled ?? true)
                        ? 'bg-emerald-500 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    ON
                  </button>
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleUpdateAutoSchedule({ autoScheduleEnabled: false })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      !(settings.editorialRules?.autoScheduleEnabled ?? true)
                        ? 'bg-slate-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    OFF
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="autoblog-interval" className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Every:
                </label>
                <select
                  id="autoblog-interval"
                  disabled={isSavingSettings}
                  value={settings.editorialRules?.scheduleIntervalMinutes ?? 60}
                  onChange={(e) =>
                    void handleUpdateAutoSchedule({
                      scheduleIntervalMinutes: parseInt(e.target.value, 10) || 60,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-[#F97316] cursor-pointer"
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                  <option value={240}>4 hours</option>
                  <option value={480}>8 hours</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Publish Mode:
                </span>
                <div className="inline-flex rounded-lg bg-slate-900/90 p-0.5 border border-slate-700">
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleToggleMode('DRAFT')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      settings.autoBlogMode === 'DRAFT'
                        ? 'bg-[#F97316] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    DRAFT
                  </button>
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleToggleMode('PUBLISHED')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      settings.autoBlogMode === 'PUBLISHED'
                        ? 'bg-emerald-500 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    PUBLISHED
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="autoblog-daily-limit" className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Daily Limit:
                </label>
                <input
                  id="autoblog-daily-limit"
                  type="number"
                  min={1}
                  max={50}
                  value={dailyLimitDraft}
                  onChange={(e) => setDailyLimitDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSaveDailyLimit();
                    }
                  }}
                  className="w-16 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-[#F97316]"
                />
                <button
                  type="button"
                  disabled={isSavingSettings}
                  onClick={() => void handleSaveDailyLimit()}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-600 text-xs font-semibold text-white cursor-pointer"
                >
                  {isSavingSettings ? 'Saving...' : 'Save'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Languages:
                </span>
                <div className="inline-flex rounded-lg bg-slate-900/90 p-0.5 border border-slate-700">
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleUpdateAutoSchedule({ languageRotationEnabled: true })}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      (settings.editorialRules?.languageRotationEnabled ?? true)
                        ? 'bg-[#F97316] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                    title="Cycle fairly across all active language campaigns"
                  >
                    Balanced
                  </button>
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleUpdateAutoSchedule({ languageRotationEnabled: false })}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      !(settings.editorialRules?.languageRotationEnabled ?? true)
                        ? 'bg-slate-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                    title="Always pick highest priority regardless of language"
                  >
                    Priority
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-200 font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#F97316]" />
                Today: {settings.generatedToday} / {settings.dailyPostLimit}
              </span>
            </div>
          </div>

          {/* Built-in Automatic Scheduler Live Summary */}
          {settings.scheduler && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900/70 border border-slate-700/80 px-3.5 py-2 text-[11px] text-slate-300">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    settings.scheduler.runningNow
                      ? 'bg-[#F97316] animate-pulse'
                      : settings.scheduler.enabled && settings.scheduler.geminiKeyConfigured
                        ? 'bg-emerald-400'
                        : 'bg-slate-500'
                  }`}
                />
                <span className="font-bold text-white">
                  {settings.scheduler.runningNow
                    ? 'Writing & publishing next post now...'
                    : settings.scheduler.enabled && settings.scheduler.geminiKeyConfigured
                      ? 'Built-in Auto-Scheduler Active'
                      : !settings.scheduler.geminiKeyConfigured
                        ? 'GEMINI_API_KEY needed for Auto-Run'
                        : 'Auto-Scheduler Paused'}
                </span>
                <span className="text-slate-400">•</span>
                <span>{settings.scheduler.lastMessage}</span>
              </div>
              {settings.scheduler.enabled &&
                settings.scheduler.geminiKeyConfigured &&
                settings.scheduler.nextRunAt &&
                counts.PENDING > 0 &&
                settings.generatedToday < settings.dailyPostLimit && (
                  <span className="text-orange-300 font-semibold">
                    Next auto-check: {new Date(settings.scheduler.nextRunAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 text-xs font-medium ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : banner.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-orange-50 border-orange-200 text-orange-900'
          }`}
        >
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span className="break-words">{banner.text}</span>
              {banner.blogUrl && (
                <a
                  href={banner.blogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 shrink-0 ml-1"
                >
                  Open Live Post <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {(banner.liveVerification?.fullUrl || banner.blogUrl) && (
                <button
                  type="button"
                  onClick={() =>
                    void handleCopyLiveUrl(
                      banner.liveVerification?.fullUrl ||
                        `https://university-tutors.com${banner.blogUrl}`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/90 border border-emerald-300 text-emerald-900 text-[11px] font-bold hover:bg-white cursor-pointer shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedLiveUrl ? 'Copied Live URL!' : 'Copy Live URL'}</span>
                </button>
              )}
              {banner.blogId && onOpenBlogInStudio && (
                <button
                  type="button"
                  onClick={() => onOpenBlogInStudio(banner.blogId!)}
                  className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 shrink-0 ml-1 cursor-pointer"
                >
                  {banner.blogStatus === 'DRAFT' ? 'Open Draft in Blog Studio' : 'Edit in Blog Studio'}
                  <Edit3 className="w-3 h-3" />
                </button>
              )}
            </div>

            {banner.liveVerification && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  Live HTTP 200
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold border ${
                    banner.liveVerification.inSitemap
                      ? 'bg-white border-emerald-300 text-emerald-800'
                      : 'bg-amber-50 border-amber-300 text-amber-800'
                  }`}
                >
                  {banner.liveVerification.inSitemap ? 'In Sitemap XML' : 'Sitemap Rebuilding'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-800 font-semibold">
                  RSS Feed Updated
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-800 font-semibold">
                  {banner.liveVerification.indexNowSubmitted
                    ? 'IndexNow Pinged'
                    : 'IndexNow Queued'}
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Collapsible Live URLs CSV Export Panel (Search Console Audit) */}
      {showUrlExportPanel && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/80">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <Download className="w-4 h-4 text-[#F97316]" />
                <h3 className="text-sm font-bold text-[#1B2432]">
                  Export Live URLs for Google Search Console Audit (CSV)
                </h3>
                {urlAuditSummary && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                    {urlAuditSummary.totalLiveUrls.toLocaleString()} Live URLs • {urlAuditSummary.shardCount} Sitemap Shards
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600">
                Download every live route directly from your sitemap engine + database (with section, language, status, sitemap shard, and last-modified date).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopySitemapUrl()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-xs font-semibold text-[#1B2432] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{copiedSitemapUrl ? 'Copied sitemap.xml!' : 'Copy sitemap.xml URL'}</span>
              </button>
              <button
                type="button"
                onClick={() => void loadLiveUrlSummary()}
                disabled={isLoadingUrlSummary}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-600 cursor-pointer"
                title="Refresh live URL counts"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUrlSummary ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4 text-xs">
            {isLoadingUrlSummary && !urlAuditSummary ? (
              <div className="py-4 text-center text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#F97316]" />
                <span>Counting live routes &amp; sitemap URLs...</span>
              </div>
            ) : (
              urlAuditSummary && (
                <div className="flex flex-wrap items-center gap-2">
                  {Object.entries(urlAuditSummary.bySection).map(([sec, count]) => (
                    <span
                      key={sec}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]"
                    >
                      <span>{sec}:</span>
                      <strong className="text-[#1B2432]">{count.toLocaleString()}</strong>
                    </span>
                  ))}
                  {urlAuditSummary.totalDraftBlogs > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold text-[11px]">
                      <span>Draft Blogs (Excluded from Sitemap):</span>
                      <strong>{urlAuditSummary.totalDraftBlogs}</strong>
                    </span>
                  )}
                </div>
              )
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div>
                <label htmlFor="seo-export-section" className="block font-bold text-[#1B2432] mb-1">
                  URL Section
                </label>
                <select
                  id="seo-export-section"
                  value={exportSection}
                  onChange={(e) => setExportSection(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                >
                  <option value="ALL">All Live URLs (Full Site)</option>
                  <option value="Blog">Blog Posts Only</option>
                  <option value="ServicesAndGuides">Services &amp; SEO Guides</option>
                  <option value="Tool">Free Student Tools</option>
                  <option value="University">Universities &amp; Courses</option>
                  <option value="Country">Country Tutoring Pages</option>
                  <option value="Tutor">Public Tutor Profiles</option>
                  <option value="Landing">Core Landing Pages</option>
                </select>
              </div>

              <div>
                <label htmlFor="seo-export-language" className="block font-bold text-[#1B2432] mb-1">
                  Language Filter
                </label>
                <select
                  id="seo-export-language"
                  value={exportLanguage}
                  onChange={(e) => setExportLanguage(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                >
                  <option value="ALL">All Languages</option>
                  {SUPPORTED_BLOG_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {BLOG_LANGUAGE_META[lang].flag} {BLOG_LANGUAGE_META[lang].nativeLabel} ({lang.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 py-2 cursor-pointer text-slate-700 font-semibold">
                <input
                  type="checkbox"
                  checked={exportIncludeDrafts}
                  onChange={(e) => setExportIncludeDrafts(e.target.checked)}
                  className="accent-[#F97316] rounded"
                />
                <span>Include Draft Blogs (flagged NO in sitemap)</span>
              </label>

              <div>
                <button
                  type="button"
                  disabled={isExportingUrls}
                  onClick={() => void handleDownloadLiveUrlsCsv()}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F97316] hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {isExportingUrls ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isExportingUrls ? 'Exporting CSV...' : 'Download Live URLs CSV'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Cron Helper Panel */}
      {showCronHelper && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1B2432]">
                Dokploy / Crontab / n8n Schedule (09:00, 14:00, 20:00 Daily)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Cron expression: <code className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[#F97316] font-bold">0 9,14,20 * * *</code>
                {' • '}Set <code className="font-mono">CRON_SECRET</code> in Dokploy environment variables.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyCron()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B2432] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedCron ? 'Copied!' : 'Copy curl'}</span>
            </button>
          </div>
          <pre className="p-3 rounded-xl bg-[#1B2432] text-orange-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
            {cronCurlCommand}
          </pre>
        </div>
      )}

      {/* Multi-Platform Auto-Syndication Hub */}
      <AdminBlogSyndicationPanel
        expanded={showSyndicationPanel}
        onToggleExpanded={() => setShowSyndicationPanel((prev) => !prev)}
        onCountsChange={(c) => setSyndicationConfiguredCount(c.configuredPlatforms)}
      />

      {/* Zero-Cost Graphical Cover Library Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#F97316] shrink-0" />
              <h3 className="text-sm font-bold text-[#1B2432]">
                Auto-Selected Cover Graphics Library
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                $0.00 Image Cost • Free Tier Ready
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-700">
                {covers.length} graphics active
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Paid AI image generation is disabled. Each auto-blog automatically chooses the best-matching editorial graphic by topic tags and rotates recent covers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCoverLibrary((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-xs font-semibold text-[#1B2432] cursor-pointer shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#F97316]" />
            <span>{showCoverLibrary ? 'Hide Graphics' : 'Manage Graphics'}</span>
          </button>
        </div>

        {showCoverLibrary && (
          <div className="p-4 sm:p-5 space-y-5">
            {/* Upload Custom Cover Graphic Form */}
            <form
              onSubmit={handleUploadCover}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs"
            >
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="autoblog-cover-file" className="block font-bold text-[#1B2432]">
                  Add Custom Graphic (PNG / JPG / WebP)
                </label>
                <input
                  id="autoblog-cover-file"
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={(e) => setCoverUploadFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1B2432] file:text-white hover:file:bg-slate-800 cursor-pointer"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label htmlFor="autoblog-cover-label" className="block font-semibold text-slate-700">
                  Label (optional)
                </label>
                <input
                  id="autoblog-cover-label"
                  type="text"
                  maxLength={80}
                  value={coverUploadLabel}
                  onChange={(e) => setCoverUploadLabel(e.target.value)}
                  placeholder="e.g., Nursing Clinical Guide"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label htmlFor="autoblog-cover-tags" className="block font-semibold text-slate-700">
                  Topic Tags (comma-separated)
                </label>
                <input
                  id="autoblog-cover-tags"
                  type="text"
                  maxLength={240}
                  value={coverUploadTags}
                  onChange={(e) => setCoverUploadTags(e.target.value)}
                  placeholder="nursing, clinical, care plan, soap"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={isUploadingCover || !coverUploadFile}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F97316] hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {isUploadingCover ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isUploadingCover ? 'Uploading...' : 'Upload'}</span>
                </button>
              </div>
            </form>

            {/* Active Graphics Grid */}
            {isLoadingCovers ? (
              <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#F97316]" />
                <span>Loading cover graphics...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {covers.map((cover) => (
                  <div
                    key={cover.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col"
                  >
                    <div className="aspect-video bg-slate-100 relative overflow-hidden">
                      <img
                        src={cover.url}
                        alt={cover.label}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                          cover.source === 'custom'
                            ? 'bg-[#F97316] text-white'
                            : 'bg-[#1B2432]/90 text-white'
                        }`}
                      >
                        {cover.source === 'custom' ? 'Custom' : 'Built-in'}
                      </span>
                      {cover.source === 'custom' && (
                        <button
                          type="button"
                          disabled={deletingCoverId === cover.id}
                          onClick={() => void handleDeleteCover(cover)}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 hover:bg-red-50 text-red-600 border border-slate-200 cursor-pointer"
                          title="Delete custom cover graphic"
                        >
                          {deletingCoverId === cover.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#1B2432] truncate" title={cover.label}>
                          {cover.label}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                          Auto-matches: {cover.tags.slice(0, 6).join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Blog Studio Format & Site-Wide Internal Linking Rules */}
      {(() => {
        const activeRules = settings.editorialRules || DEFAULT_EDITORIAL_RULES;
        const enabledSources = [
          activeRules.linkServicePages && 'Services & Guides',
          activeRules.linkToolPages && 'Free Tools',
          activeRules.linkUniversityPages && 'Universities & Courses',
          activeRules.linkCountryPages && 'Country Pages',
          activeRules.linkRelatedBlogs && 'Related Blogs',
        ].filter(Boolean) as string[];

        return (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#F97316] shrink-0" />
                  <h3 className="text-sm font-bold text-[#1B2432]">
                    Blog Studio Format &amp; Internal Linking Rules
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-800">
                    <Link2 className="w-3 h-3" />
                    {activeRules.minInternalLinks}–{activeRules.maxInternalLinks} verified site links
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-700">
                    ~{activeRules.targetWordCount.toLocaleString()} words
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                    <Globe className="w-3 h-3" />
                    Per-campaign daily caps
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Matches Blog Studio layout (lead hook, numbered H2/H3 sections, bold lead-in bullets
                  {activeRules.useBlogStudioCallouts ? ', [!IMPORTANT]/[!TIP]/[!NOTE] callouts' : ''}
                  {activeRules.includeStepChecklist ? ', checklist & worked example' : ''}
                  {activeRules.includeFaqSection ? ', 4-question FAQ' : ''})
                  {' • '}
                  <span className="font-semibold text-slate-700">Link pool:</span>{' '}
                  {enabledSources.length > 0 ? enabledSources.join(', ') : 'Target service URL only'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesPanel((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-xs font-semibold text-[#1B2432] cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{showRulesPanel ? 'Hide Rules' : 'Customize Rules'}</span>
              </button>
            </div>

            {showRulesPanel && (
              <div className="p-4 sm:p-5 space-y-5 text-xs">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Link Density & Length */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
                    <h4 className="font-bold text-[#1B2432] uppercase tracking-wider text-[11px]">
                      Length &amp; Internal Link Density
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="autoblog-min-links" className="block font-semibold text-slate-700 mb-1">
                          Min Links
                        </label>
                        <input
                          id="autoblog-min-links"
                          type="number"
                          min={2}
                          max={10}
                          value={rulesDraft.minInternalLinks}
                          onChange={(e) => {
                            const val = Math.max(2, Math.min(10, parseInt(e.target.value, 10) || 2));
                            setRulesDraft((prev) => ({
                              ...prev,
                              minInternalLinks: val,
                              maxInternalLinks: Math.max(prev.maxInternalLinks, val),
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                        />
                      </div>
                      <div>
                        <label htmlFor="autoblog-max-links" className="block font-semibold text-slate-700 mb-1">
                          Max Links
                        </label>
                        <input
                          id="autoblog-max-links"
                          type="number"
                          min={3}
                          max={12}
                          value={rulesDraft.maxInternalLinks}
                          onChange={(e) => {
                            const val = Math.max(3, Math.min(12, parseInt(e.target.value, 10) || 8));
                            setRulesDraft((prev) => ({
                              ...prev,
                              maxInternalLinks: Math.max(val, prev.minInternalLinks),
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="autoblog-word-count" className="block font-semibold text-slate-700 mb-1">
                        Target Article Length
                      </label>
                      <select
                        id="autoblog-word-count"
                        value={rulesDraft.targetWordCount}
                        onChange={(e) =>
                          setRulesDraft((prev) => ({
                            ...prev,
                            targetWordCount: parseInt(e.target.value, 10) || 1300,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                      >
                        <option value={1000}>Concise Guide (~1,000 words)</option>
                        <option value={1300}>Standard Blog Studio (~1,300 words)</option>
                        <option value={1600}>In-Depth Authority (~1,600 words)</option>
                        <option value={2000}>Pillar Study Guide (~2,000 words)</option>
                      </select>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Every link is validated against live site routes before saving. Hallucinated URLs are stripped and under-linked drafts automatically get verified site recommendations.
                    </p>
                  </div>

                  {/* Blog Studio Structure Rules */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5">
                    <h4 className="font-bold text-[#1B2432] uppercase tracking-wider text-[11px]">
                      Blog Studio Structure Rules
                    </h4>
                    <label className="flex items-start gap-2.5 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={rulesDraft.useBlogStudioCallouts}
                        onChange={(e) =>
                          setRulesDraft((prev) => ({ ...prev, useBlogStudioCallouts: e.target.checked }))
                        }
                        className="mt-0.5 accent-[#F97316] rounded"
                      />
                      <span>
                        <strong className="text-[#1B2432] block">Blog Studio Callout Boxes</strong>
                        Include <code className="text-[10px]">[!IMPORTANT]</code> Key Takeaway &amp; <code className="text-[10px]">[!TIP]</code> / <code className="text-[10px]">[!NOTE]</code> callout cards + blockquote.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={rulesDraft.includeStepChecklist}
                        onChange={(e) =>
                          setRulesDraft((prev) => ({ ...prev, includeStepChecklist: e.target.checked }))
                        }
                        className="mt-0.5 accent-[#F97316] rounded"
                      />
                      <span>
                        <strong className="text-[#1B2432] block">Step-by-Step Checklist &amp; Example</strong>
                        Include a numbered action framework and a concrete student worked example with bold lead-in bullets.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={rulesDraft.includeFaqSection}
                        onChange={(e) =>
                          setRulesDraft((prev) => ({ ...prev, includeFaqSection: e.target.checked }))
                        }
                        className="mt-0.5 accent-[#F97316] rounded"
                      />
                      <span>
                        <strong className="text-[#1B2432] block">4-Question FAQ Section</strong>
                        End every post with a structured <code className="text-[10px]">## Frequently Asked Questions</code> block using <code className="text-[10px]">###</code> Q&amp;As.
                      </span>
                    </label>
                  </div>

                  {/* Verified Site Page Pools for Internal Linking */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
                    <h4 className="font-bold text-[#1B2432] uppercase tracking-wider text-[11px]">
                      Auto-Link Site Page Sources
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Choose which live University Tutors pages Gemini can link naturally inside generated articles:
                    </p>
                    <div className="space-y-1.5 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={rulesDraft.linkServicePages}
                          onChange={(e) =>
                            setRulesDraft((prev) => ({ ...prev, linkServicePages: e.target.checked }))
                          }
                          className="accent-[#F97316] rounded"
                        />
                        <span>Service Pages &amp; 52 SEO Guides (<code className="text-[10px]">/services/*</code>)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={rulesDraft.linkToolPages}
                          onChange={(e) =>
                            setRulesDraft((prev) => ({ ...prev, linkToolPages: e.target.checked }))
                          }
                          className="accent-[#F97316] rounded"
                        />
                        <span>Free Student Tools (<code className="text-[10px]">/tools/*</code>)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={rulesDraft.linkUniversityPages}
                          onChange={(e) =>
                            setRulesDraft((prev) => ({ ...prev, linkUniversityPages: e.target.checked }))
                          }
                          className="accent-[#F97316] rounded"
                        />
                        <span>University Hubs &amp; Course Pages (<code className="text-[10px]">/myuniversity</code>)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={rulesDraft.linkCountryPages}
                          onChange={(e) =>
                            setRulesDraft((prev) => ({ ...prev, linkCountryPages: e.target.checked }))
                          }
                          className="accent-[#F97316] rounded"
                        />
                        <span>Country Tutoring Pages (<code className="text-[10px]">/usa-online-tutoring</code>, etc.)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={rulesDraft.linkRelatedBlogs}
                          onChange={(e) =>
                            setRulesDraft((prev) => ({ ...prev, linkRelatedBlogs: e.target.checked }))
                          }
                          className="accent-[#F97316] rounded"
                        />
                        <span>Related Published Blog Posts (<code className="text-[10px]">/blog/*</code>)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Per-Language Campaign Daily Limits (Warm-Up / Growth Control) */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-[#1B2432] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#F97316]" />
                        <span>Per-Language Campaign Daily Limits (Articles / Day)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Control how many articles each language campaign can publish per day (set <strong className="text-slate-700">0</strong> to pause a language). Combined total is also capped by your global Daily Limit ({settings.dailyPostLimit}/day).
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRulesDraft((prev) => ({
                            ...prev,
                            perLanguageDailyLimits: { ...DEFAULT_PER_LANGUAGE_DAILY_LIMITS },
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold cursor-pointer"
                        title="Recommended Weeks 1–3 SEO warm-up: EN 2/day, other languages 1/day"
                      >
                        Warm-Up Safe (1/lang)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRulesDraft((prev) => ({
                            ...prev,
                            perLanguageDailyLimits: { ...GROWTH_PER_LANGUAGE_DAILY_LIMITS },
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 text-[11px] font-bold cursor-pointer"
                        title="Steady growth after indexing: EN 3/day, other languages 2/day"
                      >
                        Growth Pace (2/lang)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {SUPPORTED_BLOG_LANGUAGES.map((lang) => {
                      const meta = BLOG_LANGUAGE_META[lang];
                      const cap =
                        rulesDraft.perLanguageDailyLimits?.[lang] ??
                        DEFAULT_PER_LANGUAGE_DAILY_LIMITS[lang];
                      const todayCount = settings.generatedTodayByLanguage?.[lang] || 0;
                      const isPaused = cap === 0;
                      return (
                        <div
                          key={lang}
                          className={`rounded-lg border p-2.5 space-y-1.5 ${
                            isPaused
                              ? 'bg-slate-100/80 border-slate-200 opacity-75'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-[#1B2432] text-[11px] truncate">
                              {meta.flag} {lang.toUpperCase()} · {meta.nativeLabel}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                isPaused
                                  ? 'bg-slate-200 text-slate-600'
                                  : todayCount >= cap
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {isPaused ? 'Paused' : `${todayCount}/${cap}`}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[10px] font-mono text-slate-400 truncate">
                              {meta.urlPrefix}/
                            </span>
                            <select
                              aria-label={`${meta.label} daily limit`}
                              value={cap}
                              onChange={(e) => {
                                const nextVal = Math.max(
                                  0,
                                  Math.min(15, parseInt(e.target.value, 10) || 0)
                                );
                                setRulesDraft((prev) => ({
                                  ...prev,
                                  perLanguageDailyLimits: {
                                    ...DEFAULT_PER_LANGUAGE_DAILY_LIMITS,
                                    ...(prev.perLanguageDailyLimits || {}),
                                    [lang]: nextVal,
                                  },
                                }));
                              }}
                              className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 font-bold text-[#1B2432] text-[11px] focus:outline-none focus:border-[#F97316]"
                            >
                              <option value={0}>0 (Paused)</option>
                              <option value={1}>1 / day</option>
                              <option value={2}>2 / day</option>
                              <option value={3}>3 / day</option>
                              <option value={4}>4 / day</option>
                              <option value={5}>5 / day</option>
                              <option value={8}>8 / day</option>
                              <option value={10}>10 / day</option>
                              <option value={15}>15 / day</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Custom Writing & Linking Directives */}
                <div className="space-y-1.5">
                  <label htmlFor="autoblog-custom-rules" className="block font-bold text-[#1B2432]">
                    Custom Editorial / Brand Rules (Optional)
                  </label>
                  <textarea
                    id="autoblog-custom-rules"
                    rows={2}
                    maxLength={1200}
                    value={rulesDraft.customInstructions}
                    onChange={(e) =>
                      setRulesDraft((prev) => ({ ...prev, customInstructions: e.target.value }))
                    }
                    placeholder="e.g., Always mention APA 7th edition formatting standards for nursing and business papers, keep paragraphs under 3 sentences, and include a clear call-to-action linking to 1-on-1 tutoring before the FAQ."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-800 focus:outline-none focus:border-[#F97316] focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => {
                      setRulesDraft(DEFAULT_EDITORIAL_RULES);
                      void handleSaveRules(DEFAULT_EDITORIAL_RULES);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSavingSettings}
                    onClick={() => void handleSaveRules()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F97316] hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    {isSavingSettings ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Writing &amp; Link Rules</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Bulk Keyword Importer Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <div>
            <h3 className="text-sm font-bold text-[#1B2432]">
              Multi-Language Campaign Keyword Importer (CSV Upload or Paste)
            </h3>
            <p className="text-[11px] text-slate-500">
              Columns: <code className="text-slate-700">focusKeyword, shortTail, longTail, semanticLsi, clusterName, targetServiceUrl, priority, language, targetCountry</code> (or pick defaults below)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.txt"
              onChange={handleCsvFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#F97316] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Upload CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowImporter(true);
                setCsvText(SAMPLE_CSV);
              }}
              className="px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-xs font-semibold text-orange-700 cursor-pointer"
            >
              Load Multi-Lang Sample
            </button>
            <button
              type="button"
              onClick={() => setShowImporter((prev) => !prev)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              {showImporter ? 'Hide' : 'Expand'}
            </button>
          </div>
        </div>

        {showImporter && (
          <div className="p-4 sm:p-5 space-y-3">
            {/* Campaign Language & Target Country Defaults */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div>
                <label htmlFor="autoblog-import-lang" className="block font-bold text-[#1B2432] mb-1">
                  Campaign Language (Default)
                </label>
                <select
                  id="autoblog-import-lang"
                  value={importLanguage}
                  onChange={(e) => {
                    const nextLang = normalizeBlogLanguage(e.target.value);
                    setImportLanguage(nextLang);
                    setImportCountry(DEFAULT_COUNTRY_BY_LANG[nextLang] || '');
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                >
                  {SUPPORTED_BLOG_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {BLOG_LANGUAGE_META[lang].flag} {BLOG_LANGUAGE_META[lang].label} — {BLOG_LANGUAGE_META[lang].urlPrefix}/
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="autoblog-import-country" className="block font-bold text-[#1B2432] mb-1">
                  Target Country / Market
                </label>
                <input
                  id="autoblog-import-country"
                  type="text"
                  list="autoblog-country-presets"
                  value={importCountry}
                  onChange={(e) => setImportCountry(e.target.value)}
                  placeholder="e.g., Ireland, Germany, Spain, UAE"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] font-medium focus:outline-none focus:border-[#F97316]"
                />
                <datalist id="autoblog-country-presets">
                  {TARGET_COUNTRY_PRESETS.map((country) => (
                    <option key={country} value={country} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="autoblog-import-cluster" className="block font-bold text-[#1B2432] mb-1">
                  Campaign / Cluster Label (Optional)
                </label>
                <input
                  id="autoblog-import-cluster"
                  type="text"
                  value={importClusterName}
                  onChange={(e) => setImportClusterName(e.target.value)}
                  placeholder="e.g., Ireland CAO, Germany BWL, Spain TFG"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[#1B2432] focus:outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`Paste 1 keyword per line OR full CSV with optional language & targetCountry columns.\nExample (uses Campaign Language above unless CSV has a language column):\nhow to write a literature review for irish universities`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#F97316] focus:bg-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500">
                Each campaign writes 100% natively into{' '}
                <code className="px-1 py-0.5 rounded bg-slate-100 text-[#1B2432] font-mono">
                  {BLOG_LANGUAGE_META[importLanguage].urlPrefix}/:slug
                </code>
                {importCountry ? ` tailored for ${importCountry}` : ''}. CSV <code className="font-mono">language</code> / <code className="font-mono">targetCountry</code> columns override defaults per row.
              </span>
              <button
                type="button"
                onClick={() => void handleBulkImport()}
                disabled={isImporting || !csvText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B2432] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {isImporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5 text-[#F97316]" />}
                <span>{isImporting ? 'Importing...' : 'Import Keywords'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Queue Filters & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'PENDING', 'GENERATING', 'PUBLISHED', 'DRAFT_READY', 'FAILED'] as StatusFilter[]).map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#1B2432] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{st.replace('_', ' ')}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] ${
                        active ? 'bg-[#F97316] text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      {counts[st]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter keyword, country, cluster..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#F97316]"
              />
            </div>
          </div>

          {/* Language Campaign Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
              <Globe className="w-3.5 h-3.5 text-[#F97316]" />
              Campaigns:
            </span>
            <button
              type="button"
              onClick={() => setLanguageFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                languageFilter === 'ALL'
                  ? 'bg-[#F97316] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All ({languageCounts.ALL})
            </button>
            {SUPPORTED_BLOG_LANGUAGES.map((lang) => {
              const active = languageFilter === lang;
              const meta = BLOG_LANGUAGE_META[lang];
              const count = languageCounts[lang] || 0;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguageFilter(lang)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    active
                      ? 'bg-[#1B2432] text-white'
                      : count > 0
                        ? 'bg-orange-50/70 text-[#1B2432] border border-orange-200/70 hover:bg-orange-100/70'
                        : 'bg-slate-50 text-slate-500 border border-slate-200/70 hover:bg-slate-100'
                  }`}
                  title={`${meta.label} (${meta.urlPrefix}/)`}
                >
                  <span>{meta.flag}</span>
                  <span>{lang.toUpperCase()}</span>
                  <span className={`text-[10px] ${active ? 'text-orange-300' : 'text-slate-500'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Queue Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#F97316]" />
              <span>Loading keyword queue...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700">No keywords in this view</p>
              <p className="text-xs text-slate-500">
                Upload a CSV or paste target keywords above to populate the auto-blogging queue.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4 w-24">Priority</th>
                  <th className="py-2.5 px-4">Focus Keyword &amp; SEO Signals</th>
                  <th className="py-2.5 px-4">Cluster &amp; Target URL</th>
                  <th className="py-2.5 px-4 w-36">Status</th>
                  <th className="py-2.5 px-4 text-right w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredItems.map((item) => {
                  const isRowGenerating = generatingRowId === item.id || item.status === 'GENERATING';
                  const itemLang = normalizeBlogLanguage(item.language);
                  const langMeta = BLOG_LANGUAGE_META[itemLang];
                  const blogHref = item.blogSlug
                    ? `${langMeta.urlPrefix}/${encodeURIComponent(item.blogSlug)}`
                    : null;

                  return (
                    <tr key={item.id} className="hover:bg-orange-50/25 transition-colors align-top">
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => void handleBumpPriority(item, 1)}
                            className="p-0.5 hover:text-[#F97316] cursor-pointer"
                            title="Increase priority"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-slate-800 min-w-[20px] text-center">
                            {item.priority}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleBumpPriority(item, -1)}
                            className="p-0.5 hover:text-[#F97316] cursor-pointer"
                            title="Decrease priority"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-md">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1B2432] text-white text-[10px] font-bold">
                            <span>{langMeta.flag}</span>
                            <span>{itemLang.toUpperCase()}</span>
                          </span>
                          {item.targetCountry && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-800 text-[10px] font-semibold">
                              {item.targetCountry}
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-slate-400">
                            {langMeta.urlPrefix}/
                          </span>
                        </div>
                        <div
                          dir={langMeta.dir}
                          className="font-bold text-[#1B2432] break-words"
                        >
                          {item.focusKeyword}
                        </div>
                        {(item.shortTail || item.longTail) && (
                          <div dir={langMeta.dir} className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {item.shortTail && <span className="font-semibold text-slate-600">{item.shortTail}</span>}
                            {item.shortTail && item.longTail ? ' • ' : ''}
                            {item.longTail}
                          </div>
                        )}
                        {item.semanticLsi && (
                          <div dir={langMeta.dir} className="text-[10px] text-slate-400 mt-0.5 truncate" title={item.semanticLsi}>
                            LSI: {item.semanticLsi}
                          </div>
                        )}
                        {item.errorLog && (
                          <div className="mt-1.5 p-2 rounded-lg bg-red-50 border border-red-200 text-[11px] text-red-700 break-words">
                            <strong>Error:</strong> {item.errorLog}
                          </div>
                        )}
                        {item.imagePrompt && (
                          <div className="mt-1 text-[10px] text-slate-500 line-clamp-1" title={item.imagePrompt}>
                            <strong className="text-slate-600">Cover Prompt:</strong> {item.imagePrompt}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {item.clusterName ? (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                            {item.clusterName}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">General</span>
                        )}
                        {item.targetServiceUrl && (
                          <div className="mt-1 font-mono text-[11px] text-[#F97316] truncate max-w-[180px]" title={item.targetServiceUrl}>
                            {item.targetServiceUrl}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                            STATUS_BADGE_STYLES[item.status]
                          }`}
                        >
                          {isRowGenerating && <Loader2 className="w-3 h-3 animate-spin" />}
                          {item.status.replace('_', ' ')}
                        </span>
                        {(() => {
                          const isPubliclyLive =
                            Boolean(blogHref) &&
                            (item.blogStatus === 'PUBLISHED' ||
                              (item.status === 'PUBLISHED' && item.blogStatus !== 'DRAFT'));
                          return (
                            <div className="mt-1.5 flex flex-col items-start gap-1">
                              {isPubliclyLive && blogHref && (
                                <a
                                  href={blogHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F97316] hover:underline"
                                >
                                  View Live Post <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {item.blogPostId && onOpenBlogInStudio && (
                                <button
                                  type="button"
                                  onClick={() => onOpenBlogInStudio(item.blogPostId!)}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:underline cursor-pointer"
                                >
                                  {isPubliclyLive ? 'Edit in Studio' : 'Edit Draft in Studio'}
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(item.status === 'DRAFT_READY' ||
                            (item.blogPostId && item.blogStatus === 'DRAFT')) && (
                            <button
                              type="button"
                              disabled={publishingRowId === item.id || isPublishingAllDrafts}
                              onClick={() => void handlePublishDraftLive(item)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                              title="Publish this draft live right now (sitemap + RSS + IndexNow)"
                            >
                              {publishingRowId === item.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Rocket className="w-3 h-3" />
                              )}
                              <span>Publish Live</span>
                            </button>
                          )}
                          {(item.status === 'PENDING' || item.status === 'FAILED') && (
                            <button
                              type="button"
                              disabled={isGenerating}
                              onClick={() => void handleGenerateNow(item.id)}
                              className="p-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-[#F97316] border border-orange-200 disabled:opacity-40 cursor-pointer"
                              title={
                                settings.autoBlogMode === 'PUBLISHED'
                                  ? 'Generate & publish this keyword live now'
                                  : 'Generate this keyword now'
                              }
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </button>
                          )}
                          {item.status === 'FAILED' && (
                            <button
                              type="button"
                              onClick={() => void handleRetryRow(item)}
                              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 cursor-pointer"
                              title="Reset to PENDING"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            title="Edit keyword row"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteRow(item)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                            title="Delete keyword row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Inline Edit Modal */}
      {editingRow && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingRow(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#1B2432]">Edit Keyword Queue Row</h3>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Focus Keyword *</label>
                <input
                  type="text"
                  required
                  value={editForm.focusKeyword}
                  onChange={(e) => setEditForm((f) => ({ ...f, focusKeyword: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Campaign Language</label>
                <select
                  value={editForm.language}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, language: normalizeBlogLanguage(e.target.value) }))
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#F97316]"
                >
                  {SUPPORTED_BLOG_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {BLOG_LANGUAGE_META[lang].flag} {BLOG_LANGUAGE_META[lang].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Country / Market</label>
                <input
                  type="text"
                  list="autoblog-country-presets"
                  placeholder="e.g., Ireland, Germany, Spain"
                  value={editForm.targetCountry}
                  onChange={(e) => setEditForm((f) => ({ ...f, targetCountry: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Short-Tail Keyword</label>
                <input
                  type="text"
                  value={editForm.shortTail}
                  onChange={(e) => setEditForm((f) => ({ ...f, shortTail: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cluster Name</label>
                <input
                  type="text"
                  value={editForm.clusterName}
                  onChange={(e) => setEditForm((f) => ({ ...f, clusterName: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Long-Tail Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={editForm.longTail}
                  onChange={(e) => setEditForm((f) => ({ ...f, longTail: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Semantic / LSI Terms</label>
                <input
                  type="text"
                  value={editForm.semanticLsi}
                  onChange={(e) => setEditForm((f) => ({ ...f, semanticLsi: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Service URL</label>
                <input
                  type="text"
                  placeholder="/myuniversity"
                  value={editForm.targetServiceUrl}
                  onChange={(e) => setEditForm((f) => ({ ...f, targetServiceUrl: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <input
                    type="number"
                    value={editForm.priority}
                    onChange={(e) => setEditForm((f) => ({ ...f, priority: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as QueueStatus }))}
                    className="w-full px-2 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F97316]"
                  >
                    <option value="PENDING">PENDING</option>
                    {editForm.status === 'GENERATING' && (
                      <option value="GENERATING" disabled>
                        GENERATING
                      </option>
                    )}
                    <option value="DRAFT_READY">DRAFT READY</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="FAILED">FAILED</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F97316] hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
              >
                {isSavingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
