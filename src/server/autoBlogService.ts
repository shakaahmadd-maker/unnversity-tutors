import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { GoogleGenAI } from '@google/genai';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { db, isDbConnected, withDbTimeout } from '../db';
import { autoBlogSettings, blogKeywordQueue, blogs } from '../db/schema';
import { memoryStore } from '../db/memoryStore';
import { CSV_KEYWORD_PAGES } from '../data/csvKeywordPagesData';
import { DEDICATED_SERVICE_ROUTES } from '../data/dedicatedServiceRoutes';
import { SPECIALIZED_SERVICE_PAGES_MAP } from '../data/specializedTutoringServicesData';
import { TOOLS_SEO_META_LIST } from '../data/toolsSeoMeta';
import { UNIVERSITIES_DATA } from '../data/universities54';
import { COUNTRY_ONLINE_TUTORING_PAGES } from '../data/countryOnlineTutoringData';
import {
  BLOG_LANGUAGE_META,
  getBlogCanonicalPath,
  normalizeBlogLanguage,
  SUPPORTED_BLOG_LANGUAGES,
} from '../utils/blogSlug';
import type { BlogLanguage } from '../types';
import { queueIndexNowSubmission, submitToIndexNow } from './indexNow';
import {
  enqueueSyndicationForBlog,
  processDueSyndicationJobs,
  SyndicationBlogInput,
} from './blogSyndicationService';

export type QueueStatus = 'PENDING' | 'GENERATING' | 'PUBLISHED' | 'DRAFT_READY' | 'FAILED';
export type AutoBlogMode = 'DRAFT' | 'PUBLISHED';

export const VALID_QUEUE_STATUSES: QueueStatus[] = [
  'PENDING',
  'GENERATING',
  'PUBLISHED',
  'DRAFT_READY',
  'FAILED',
];

export interface BlogKeywordQueueItem {
  id: string;
  focusKeyword: string;
  shortTail: string | null;
  longTail: string | null;
  semanticLsi: string | null;
  clusterName: string | null;
  language: BlogLanguage;
  targetCountry: string | null;
  targetServiceUrl: string | null;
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

export const DEFAULT_PER_LANGUAGE_DAILY_LIMITS: Record<BlogLanguage, number> = {
  en: 2,
  de: 1,
  fr: 1,
  ar: 1,
  es: 1,
  it: 1,
  pt: 1,
  ga: 1,
};

export interface AutoBlogEditorialRules {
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

export const DEFAULT_EDITORIAL_RULES: AutoBlogEditorialRules = {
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

export interface AutoBlogSchedulerStatus {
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

export interface AutoBlogSettingsRecord {
  autoBlogMode: AutoBlogMode;
  dailyPostLimit: number;
  editorialRules: AutoBlogEditorialRules;
  updatedAt: string;
  generatedToday: number;
  generatedTodayByLanguage: Record<BlogLanguage, number>;
  cronConfigured: boolean;
  aiImageModelConfigured: boolean;
  scheduler: AutoBlogSchedulerStatus;
}

export interface KeywordImportInputRow {
  focusKeyword: string;
  shortTail?: string;
  longTail?: string;
  semanticLsi?: string;
  clusterName?: string;
  language?: string;
  targetCountry?: string;
  targetServiceUrl?: string;
  priority?: number | string;
}

export interface AutoBlogLiveVerification {
  isLive: boolean;
  inSitemap: boolean;
  indexNowSubmitted: boolean;
  fullUrl: string;
  rssFeedUrl: string;
  sitemapUrl: string;
}

export interface AutoBlogJobHooks {
  uploadsDir: string;
  invalidateSitemapCache: () => void;
  onBlogPublishedLive?: (
    blog: Record<string, any>
  ) => Promise<{ inSitemap: boolean; liveVerified: boolean; totalSitemapUrls?: number }>;
  logAudit?: (action: string, details: string) => Promise<void>;
}

export interface AutoBlogGenerationResult {
  success: boolean;
  skipped?: boolean;
  reason?: string;
  queueItem?: BlogKeywordQueueItem;
  blog?: {
    id: string;
    title: string;
    seoTitle: string;
    slug: string;
    canonicalPath: string;
    language: BlogLanguage;
    status: AutoBlogMode;
    image: string;
  };
  indexNowQueued?: boolean;
  syndicationQueuedCount?: number;
  liveVerification?: AutoBlogLiveVerification;
  error?: string;
}

export interface GraphicalBlogCover {
  id: string;
  url: string;
  label: string;
  category: string;
  tags: string[];
  source: 'builtin' | 'custom';
  createdAt?: string;
}

interface GeneratedArticlePayload {
  title: string;
  seoTitle: string;
  metaDescription: string;
  slug: string;
  excerpt: string;
  category: string;
  readTime: string;
  tags: string[];
  shortTailKeywords: string[];
  longTailKeywords: string[];
  lsiKeywords: string[];
  nlpEntities: string[];
  content: string;
  imagePrompt?: string;
}

interface VerifiedInternalLink {
  url: string;
  label: string;
  type: 'target' | 'service' | 'tool' | 'university' | 'guide' | 'country' | 'blog';
}

const SETTINGS_ROW_ID = 'default';
const STALE_GENERATING_MS = 15 * 60 * 1000;
const AUTO_BLOG_MODEL = 'gemini-3.5-flash-lite';

let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiApiKey = '';
function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets (or your server environment).');
  }
  if (!cachedGeminiClient || cachedGeminiApiKey !== apiKey) {
    cachedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedGeminiApiKey = apiKey;
  }
  return cachedGeminiClient;
}

function formatGeminiErrorMessage(err: any): string {
  const raw = String(err?.message || err || 'Unknown Gemini API error');
  const status = err?.status || err?.statusCode;
  if (/API_KEY_INVALID|API key not valid/i.test(raw) || status === 401) {
    return 'Gemini API key is invalid. Please select or update a valid GEMINI_API_KEY in Settings > Secrets (or your server environment variables).';
  }
  if (/PERMISSION_DENIED/i.test(raw) || status === 403) {
    return 'Gemini API permission denied (403). Please verify your GEMINI_API_KEY in Settings > Secrets.';
  }
  if (/RESOURCE_EXHAUSTED|quota|rate limit/i.test(raw) || status === 429) {
    return 'Gemini API quota or rate limit reached (429). Please retry shortly or connect a billing-enabled API key in Settings > Secrets.';
  }
  if (/NOT_FOUND/i.test(raw) || status === 404) {
    return `Gemini model "${AUTO_BLOG_MODEL}" returned 404 NOT_FOUND. Verify model availability for your API key.`;
  }
  return raw.slice(0, 600);
}

export function normalizeEditorialRules(raw?: unknown): AutoBlogEditorialRules {
  let obj: Record<string, any> = {};
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') obj = parsed;
    } catch {
      obj = {};
    }
  } else if (raw && typeof raw === 'object') {
    obj = raw as Record<string, any>;
  }

  const parseIntClamped = (val: unknown, fallback: number, min: number, max: number) => {
    const n = typeof val === 'number' ? val : parseInt(String(val ?? ''), 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };
  const parseBool = (val: unknown, fallback: boolean) =>
    typeof val === 'boolean' ? val : fallback;

  const minLinks = parseIntClamped(obj.minInternalLinks, DEFAULT_EDITORIAL_RULES.minInternalLinks, 2, 10);
  const maxLinks = Math.max(
    minLinks,
    parseIntClamped(obj.maxInternalLinks, DEFAULT_EDITORIAL_RULES.maxInternalLinks, 3, 12)
  );
  const targetWordCount = parseIntClamped(
    obj.targetWordCount,
    DEFAULT_EDITORIAL_RULES.targetWordCount,
    800,
    2500
  );
  const customInstructions =
    typeof obj.customInstructions === 'string'
      ? obj.customInstructions.trim().slice(0, 1200)
      : DEFAULT_EDITORIAL_RULES.customInstructions;

  const scheduleIntervalMinutes = parseIntClamped(
    obj.scheduleIntervalMinutes,
    DEFAULT_EDITORIAL_RULES.scheduleIntervalMinutes,
    10,
    1440
  );

  const rawPerLang =
    obj.perLanguageDailyLimits && typeof obj.perLanguageDailyLimits === 'object'
      ? (obj.perLanguageDailyLimits as Record<string, unknown>)
      : {};
  const perLanguageDailyLimits = {} as Record<BlogLanguage, number>;
  for (const lang of SUPPORTED_BLOG_LANGUAGES) {
    perLanguageDailyLimits[lang] = parseIntClamped(
      rawPerLang[lang],
      DEFAULT_PER_LANGUAGE_DAILY_LIMITS[lang],
      0,
      15
    );
  }

  return {
    minInternalLinks: minLinks,
    maxInternalLinks: maxLinks,
    targetWordCount,
    useBlogStudioCallouts: parseBool(obj.useBlogStudioCallouts, DEFAULT_EDITORIAL_RULES.useBlogStudioCallouts),
    includeStepChecklist: parseBool(obj.includeStepChecklist, DEFAULT_EDITORIAL_RULES.includeStepChecklist),
    includeFaqSection: parseBool(obj.includeFaqSection, DEFAULT_EDITORIAL_RULES.includeFaqSection),
    linkServicePages: parseBool(obj.linkServicePages, DEFAULT_EDITORIAL_RULES.linkServicePages),
    linkToolPages: parseBool(obj.linkToolPages, DEFAULT_EDITORIAL_RULES.linkToolPages),
    linkUniversityPages: parseBool(obj.linkUniversityPages, DEFAULT_EDITORIAL_RULES.linkUniversityPages),
    linkCountryPages: parseBool(obj.linkCountryPages, DEFAULT_EDITORIAL_RULES.linkCountryPages),
    linkRelatedBlogs: parseBool(obj.linkRelatedBlogs, DEFAULT_EDITORIAL_RULES.linkRelatedBlogs),
    customInstructions,
    autoScheduleEnabled: parseBool(obj.autoScheduleEnabled, DEFAULT_EDITORIAL_RULES.autoScheduleEnabled),
    scheduleIntervalMinutes,
    languageRotationEnabled: parseBool(
      obj.languageRotationEnabled,
      DEFAULT_EDITORIAL_RULES.languageRotationEnabled
    ),
    perLanguageDailyLimits,
  };
}

// Resilient file-backed fallback store (used only when PostgreSQL is unreachable in local preview)
interface FallbackStoreData {
  queue: BlogKeywordQueueItem[];
  settings: {
    autoBlogMode: AutoBlogMode;
    dailyPostLimit: number;
    editorialRules: AutoBlogEditorialRules;
    updatedAt: string;
  };
}

function getFallbackFilePath(uploadsDir: string): string {
  const baseDir = path.resolve(uploadsDir);
  const resolved = path.resolve(baseDir, 'persisted_auto_blog_queue.json');
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid uploads directory path.');
  }
  return resolved;
}

function getEnvDefaultMode(): AutoBlogMode {
  return String(process.env.AUTO_BLOG_MODE || 'PUBLISHED').trim().toUpperCase() === 'DRAFT'
    ? 'DRAFT'
    : 'PUBLISHED';
}

function getEnvDefaultDailyLimit(): number {
  const parsed = parseInt(String(process.env.DAILY_POST_LIMIT || '3'), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 3;
  return Math.min(50, parsed);
}

function readFallbackStore(uploadsDir: string): FallbackStoreData {
  const filePath = getFallbackFilePath(uploadsDir);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.queue)) {
        return {
          queue: parsed.queue,
          settings: {
            autoBlogMode:
              parsed.settings?.autoBlogMode === 'PUBLISHED'
                ? 'PUBLISHED'
                : parsed.settings?.autoBlogMode === 'DRAFT'
                  ? 'DRAFT'
                  : getEnvDefaultMode(),
            dailyPostLimit:
              typeof parsed.settings?.dailyPostLimit === 'number' && parsed.settings.dailyPostLimit >= 1
                ? Math.min(50, parsed.settings.dailyPostLimit)
                : getEnvDefaultDailyLimit(),
            editorialRules: normalizeEditorialRules(parsed.settings?.editorialRules),
            updatedAt: parsed.settings?.updatedAt || new Date().toISOString(),
          },
        };
      }
    }
  } catch (err: any) {
    console.warn('[AutoBlog] Could not read fallback queue store:', err?.message || err);
  }
  return {
    queue: [],
    settings: {
      autoBlogMode: getEnvDefaultMode(),
      dailyPostLimit: getEnvDefaultDailyLimit(),
      editorialRules: { ...DEFAULT_EDITORIAL_RULES },
      updatedAt: new Date().toISOString(),
    },
  };
}

function writeFallbackStore(uploadsDir: string, data: FallbackStoreData): void {
  const filePath = getFallbackFilePath(uploadsDir);
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[AutoBlog] Could not write fallback queue store:', err?.message || err);
  }
}

function getPersistedBlogsFilePath(uploadsDir: string): string {
  const baseDir = path.resolve(uploadsDir);
  const resolved = path.resolve(baseDir, 'persisted_auto_blogs.json');
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid uploads directory path.');
  }
  return resolved;
}

/**
 * Loads disk-backed auto-generated / admin-published blogs so posts remain immediately live (HTTP 200)
 * even across restarts or transient database disconnects.
 */
export function loadPersistedAutoBlogs(uploadsDir: string): Array<Record<string, any>> {
  try {
    const filePath = getPersistedBlogsFilePath(uploadsDir);
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((b) => b && typeof b === 'object' && b.id && b.title);
    }
  } catch (err: any) {
    console.warn('[AutoBlog] Could not read persisted_auto_blogs.json:', err?.message || err);
  }
  return [];
}

export function savePersistedAutoBlog(uploadsDir: string, blog: Record<string, any>): void {
  if (!blog || !blog.id || !blog.title) return;
  try {
    const filePath = getPersistedBlogsFilePath(uploadsDir);
    const existing = loadPersistedAutoBlogs(uploadsDir);
    const idx = existing.findIndex((b) => String(b.id) === String(blog.id));
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...blog };
    } else {
      existing.unshift(blog);
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[AutoBlog] Could not write persisted_auto_blogs.json:', err?.message || err);
  }
}

export function deletePersistedAutoBlog(uploadsDir: string, blogId: string): void {
  if (!blogId) return;
  try {
    const filePath = getPersistedBlogsFilePath(uploadsDir);
    if (!fs.existsSync(filePath)) return;
    const existing = loadPersistedAutoBlogs(uploadsDir);
    const next = existing.filter((b) => String(b.id) !== String(blogId));
    if (next.length !== existing.length) {
      fs.writeFileSync(filePath, JSON.stringify(next, null, 2), 'utf8');
    }
  } catch (err: any) {
    console.warn('[AutoBlog] Could not delete from persisted_auto_blogs.json:', err?.message || err);
  }
}

export function sanitizeSlug(input: string): string {
  const cleaned = String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned || `guide-${Date.now()}`;
}

export function sanitizeInternalPath(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Strip own domain if pasted as full URL
  trimmed = trimmed.replace(/^https?:\/\/(www\.)?university-tutors\.com/i, '');
  if (!trimmed) return '/';

  // Strictly require a relative internal path starting with single '/'
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return null;
  }
  if (/javascript:|data:|vbscript:/i.test(trimmed)) {
    return null;
  }
  // Normalize trailing slash (keep root '/' intact) so verified internal link checks match cleanly
  if (trimmed.length > 1) {
    trimmed = trimmed.replace(/\/+$/, '');
  }
  return trimmed.slice(0, 220);
}

function normalizeQueueStatus(raw?: string | null): QueueStatus {
  const upper = String(raw || '').trim().toUpperCase() as QueueStatus;
  return VALID_QUEUE_STATUSES.includes(upper) ? upper : 'PENDING';
}

function normalizePriority(raw?: number | string | null): number {
  const num = typeof raw === 'number' ? raw : parseInt(String(raw ?? '0').trim(), 10);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-100, Math.min(1000, Math.round(num)));
}

function cleanOptionalText(raw?: unknown, maxLen = 400): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function generateCuidLikeId(prefix = 'abq'): string {
  const ts = Date.now().toString(36);
  const rand = crypto.randomBytes(6).toString('hex');
  return `${prefix}_${ts}_${rand}`;
}

/**
 * RFC-4180 compliant CSV / TSV line parser supporting quoted fields containing commas.
 */
function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseBulkKeywordText(
  rawText: string,
  defaults?: {
    language?: string;
    targetCountry?: string;
    clusterName?: string;
  }
): KeywordImportInputRow[] {
  const normalized = String(rawText || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];

  // Detect tab vs comma delimiter from first line
  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  let startIndex = 0;
  const headerCells = parseCsvLine(firstLine, delimiter).map((c) =>
    c.toLowerCase().replace(/[^a-z0-9]/g, '')
  );
  const looksLikeHeader =
    headerCells[0] === 'focuskeyword' ||
    headerCells[0] === 'keyword' ||
    headerCells.includes('shorttail') ||
    headerCells.includes('longtail') ||
    headerCells.includes('semanticlsi') ||
    headerCells.includes('clustername') ||
    headerCells.includes('targetserviceurl') ||
    headerCells.includes('language') ||
    headerCells.includes('targetcountry');

  // Map column indexes dynamically if header exists, otherwise use positional order
  const colIndex = {
    focusKeyword: 0,
    shortTail: 1,
    longTail: 2,
    semanticLsi: 3,
    clusterName: 4,
    targetServiceUrl: 5,
    priority: 6,
    language: 7,
    targetCountry: 8,
  };

  if (looksLikeHeader) {
    startIndex = 1;
    const findIdx = (names: string[], fallback: number) => {
      const found = headerCells.findIndex((h) => names.includes(h));
      return found >= 0 ? found : fallback;
    };
    colIndex.focusKeyword = findIdx(['focuskeyword', 'keyword', 'primarykeyword', 'topic'], 0);
    colIndex.shortTail = findIdx(['shorttail', 'shorttailkeyword', 'shorttailkeywords'], -1);
    colIndex.longTail = findIdx(['longtail', 'longtailkeyword', 'longtailkeywords'], -1);
    colIndex.semanticLsi = findIdx(['semanticlsi', 'lsi', 'lsikeywords', 'nlp', 'semantic'], -1);
    colIndex.clusterName = findIdx(['clustername', 'cluster', 'category', 'pillar', 'campaign'], -1);
    colIndex.targetServiceUrl = findIdx(['targetserviceurl', 'serviceurl', 'targeturl', 'url'], -1);
    colIndex.priority = findIdx(['priority', 'rank', 'weight'], -1);
    colIndex.language = findIdx(['language', 'lang', 'locale'], -1);
    colIndex.targetCountry = findIdx(['targetcountry', 'country', 'region', 'market', 'geo'], -1);
  }

  const fallbackLanguage = defaults?.language ? normalizeBlogLanguage(defaults.language) : undefined;
  const fallbackCountry = defaults?.targetCountry ? defaults.targetCountry.trim() : undefined;
  const fallbackCluster = defaults?.clusterName ? defaults.clusterName.trim() : undefined;

  const readCell = (cells: string[], idx: number): string | undefined => {
    if (idx < 0 || idx >= cells.length) return undefined;
    const val = (cells[idx] || '').trim();
    return val || undefined;
  };

  const parsedRows: KeywordImportInputRow[] = [];
  for (let i = startIndex; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delimiter);
    const focusKeyword = readCell(cells, colIndex.focusKeyword);
    if (!focusKeyword) continue;

    const rawLang = readCell(cells, colIndex.language);
    parsedRows.push({
      focusKeyword,
      shortTail: readCell(cells, colIndex.shortTail),
      longTail: readCell(cells, colIndex.longTail),
      semanticLsi: readCell(cells, colIndex.semanticLsi),
      clusterName: readCell(cells, colIndex.clusterName) || fallbackCluster,
      targetServiceUrl: readCell(cells, colIndex.targetServiceUrl),
      priority: readCell(cells, colIndex.priority),
      language: rawLang ? normalizeBlogLanguage(rawLang) : fallbackLanguage,
      targetCountry: readCell(cells, colIndex.targetCountry) || fallbackCountry,
    });
  }

  return parsedRows;
}

export function verifyCronSecretHeader(authHeader?: string | string[] | null): {
  ok: boolean;
  statusCode: number;
  error?: string;
} {
  const configuredSecret = (process.env.CRON_SECRET || '').trim();
  if (!configuredSecret) {
    return {
      ok: false,
      statusCode: 503,
      error: 'CRON_SECRET is not configured on the server environment.',
    };
  }
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader || '';
  const match = raw.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    return { ok: false, statusCode: 401, error: 'Missing Authorization: Bearer token.' };
  }

  const provided = Buffer.from(match[1].trim(), 'utf8');
  const expected = Buffer.from(configuredSecret, 'utf8');
  if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) {
    return { ok: false, statusCode: 403, error: 'Invalid CRON_SECRET token.' };
  }
  return { ok: true, statusCode: 200 };
}

function getTodayUtcPrefix(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function createEmptyLanguageCounts(): Record<BlogLanguage, number> {
  return {
    en: 0,
    de: 0,
    fr: 0,
    ar: 0,
    es: 0,
    it: 0,
    pt: 0,
    ga: 0,
  };
}

async function countGeneratedTodayStats(uploadsDir: string): Promise<{
  total: number;
  byLanguage: Record<BlogLanguage, number>;
}> {
  const todayPrefix = getTodayUtcPrefix();
  const byLanguage = createEmptyLanguageCounts();
  let total = 0;

  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db
          .select({
            status: blogKeywordQueue.status,
            blogPostId: blogKeywordQueue.blogPostId,
            language: blogKeywordQueue.language,
            updatedAt: blogKeywordQueue.updatedAt,
          })
          .from(blogKeywordQueue),
        8000,
        'Count auto-blog generated today'
      );
      for (const r of rows) {
        if (
          Boolean(r.blogPostId) &&
          (r.status === 'PUBLISHED' || r.status === 'DRAFT_READY') &&
          String(r.updatedAt || '').startsWith(todayPrefix)
        ) {
          total += 1;
          const lang = normalizeBlogLanguage(r.language);
          byLanguage[lang] = (byLanguage[lang] || 0) + 1;
        }
      }
      return { total, byLanguage };
    } catch (err: any) {
      console.warn('[AutoBlog] Notice counting today rows in DB:', err?.message || err);
    }
  }
  const fallback = readFallbackStore(uploadsDir);
  for (const r of fallback.queue) {
    if (
      Boolean(r.blogPostId) &&
      (r.status === 'PUBLISHED' || r.status === 'DRAFT_READY') &&
      String(r.updatedAt || '').startsWith(todayPrefix)
    ) {
      total += 1;
      const lang = normalizeBlogLanguage((r as any).language);
      byLanguage[lang] = (byLanguage[lang] || 0) + 1;
    }
  }
  return { total, byLanguage };
}

export async function getAutoBlogSettings(uploadsDir: string): Promise<AutoBlogSettingsRecord> {
  const todayStats = await countGeneratedTodayStats(uploadsDir);
  const generatedToday = todayStats.total;
  const generatedTodayByLanguage = todayStats.byLanguage;
  const cronConfigured = Boolean((process.env.CRON_SECRET || '').trim());
  // Paid AI cover image generation is disabled; auto-blog uses the $0 graphical cover library.
  const aiImageModelConfigured = false;

  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db.select().from(autoBlogSettings).where(eq(autoBlogSettings.id, SETTINGS_ROW_ID)).limit(1),
        8000,
        'Read auto-blog settings'
      );
      if (rows.length > 0) {
        const rules = normalizeEditorialRules(rows[0].editorialRules);
        return {
          autoBlogMode: rows[0].autoBlogMode === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
          dailyPostLimit: Math.max(1, Math.min(50, rows[0].dailyPostLimit || 3)),
          editorialRules: rules,
          updatedAt: rows[0].updatedAt,
          generatedToday,
          generatedTodayByLanguage,
          cronConfigured,
          aiImageModelConfigured,
          scheduler: buildSchedulerStatusSnapshot(rules),
        };
      }
      const now = new Date().toISOString();
      const defaults = {
        id: SETTINGS_ROW_ID,
        autoBlogMode: getEnvDefaultMode(),
        dailyPostLimit: getEnvDefaultDailyLimit(),
        editorialRules: JSON.stringify(DEFAULT_EDITORIAL_RULES),
        updatedAt: now,
      };
      await db.insert(autoBlogSettings).values(defaults).onConflictDoNothing();
      const defaultRules = normalizeEditorialRules(DEFAULT_EDITORIAL_RULES);
      return {
        autoBlogMode: defaults.autoBlogMode,
        dailyPostLimit: defaults.dailyPostLimit,
        editorialRules: defaultRules,
        updatedAt: defaults.updatedAt,
        generatedToday,
        generatedTodayByLanguage,
        cronConfigured,
        aiImageModelConfigured,
        scheduler: buildSchedulerStatusSnapshot(defaultRules),
      };
    } catch (err: any) {
      console.warn('[AutoBlog] Notice reading settings from DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  const fallbackRules = normalizeEditorialRules(fallback.settings.editorialRules);
  return {
    autoBlogMode: fallback.settings.autoBlogMode,
    dailyPostLimit: fallback.settings.dailyPostLimit,
    editorialRules: fallbackRules,
    updatedAt: fallback.settings.updatedAt,
    generatedToday,
    generatedTodayByLanguage,
    cronConfigured,
    aiImageModelConfigured,
    scheduler: buildSchedulerStatusSnapshot(fallbackRules),
  };
}

export async function updateAutoBlogSettings(
  uploadsDir: string,
  updates: {
    autoBlogMode?: string;
    dailyPostLimit?: number | string;
    editorialRules?: Partial<AutoBlogEditorialRules>;
  }
): Promise<AutoBlogSettingsRecord> {
  const current = await getAutoBlogSettings(uploadsDir);
  const nextMode: AutoBlogMode =
    updates.autoBlogMode !== undefined
      ? String(updates.autoBlogMode).trim().toUpperCase() === 'PUBLISHED'
        ? 'PUBLISHED'
        : 'DRAFT'
      : current.autoBlogMode;
  const parsedLimit =
    updates.dailyPostLimit !== undefined
      ? parseInt(String(updates.dailyPostLimit), 10)
      : current.dailyPostLimit;
  const nextLimit = Number.isFinite(parsedLimit)
    ? Math.max(1, Math.min(50, parsedLimit))
    : current.dailyPostLimit;
  const nextRules: AutoBlogEditorialRules =
    updates.editorialRules !== undefined
      ? normalizeEditorialRules({ ...current.editorialRules, ...updates.editorialRules })
      : current.editorialRules;
  const now = new Date().toISOString();

  if (isDbConnected() && db) {
    try {
      await withDbTimeout(
        db
          .insert(autoBlogSettings)
          .values({
            id: SETTINGS_ROW_ID,
            autoBlogMode: nextMode,
            dailyPostLimit: nextLimit,
            editorialRules: JSON.stringify(nextRules),
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: autoBlogSettings.id,
            set: {
              autoBlogMode: nextMode,
              dailyPostLimit: nextLimit,
              editorialRules: JSON.stringify(nextRules),
              updatedAt: now,
            },
          }),
        8000,
        'Update auto-blog settings'
      );
    } catch (err: any) {
      console.warn('[AutoBlog] Notice updating settings in DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  fallback.settings = {
    autoBlogMode: nextMode,
    dailyPostLimit: nextLimit,
    editorialRules: nextRules,
    updatedAt: now,
  };
  writeFallbackStore(uploadsDir, fallback);

  // If the admin raised the daily limit or campaign caps above today's count (or re-enabled auto-schedule),
  // clear any stale "limit reached" status immediately so the UI & scheduler resume cleanly.
  if (
    nextRules.autoScheduleEnabled &&
    !schedulerState.runningNow &&
    current.generatedToday < nextLimit &&
    (schedulerState.lastStatus === 'skipped' || /limit reached/i.test(schedulerState.lastMessage))
  ) {
    schedulerState.lastStatus = 'idle';
    schedulerState.lastMessage = `Campaign limits updated (${current.generatedToday}/${nextLimit} today) — ready for next scheduled run.`;
    schedulerState.nextPlannedAtMs = Date.now() + 60_000;
  }

  return getAutoBlogSettings(uploadsDir);
}

async function attachBlogMetadata(items: BlogKeywordQueueItem[]): Promise<BlogKeywordQueueItem[]> {
  const linkedIds = items
    .map((item) => item.blogPostId)
    .filter((id): id is string => Boolean(id));
  if (linkedIds.length === 0) return items;

  const blogLookup = new Map<string, { slug: string; title: string; status: AutoBlogMode }>();

  for (const b of memoryStore.getBlogs()) {
    if (b?.id) {
      blogLookup.set(String(b.id), {
        slug: b.slug || getBlogCanonicalPath(b).replace(/^\/blog\//, ''),
        title: b.title || '',
        status: String(b.status || '').toUpperCase() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
      });
    }
  }

  if (isDbConnected() && db) {
    try {
      const dbBlogs = await withDbTimeout(
        db
          .select({ id: blogs.id, slug: blogs.slug, title: blogs.title, status: blogs.status })
          .from(blogs),
        8000,
        'Load blog slugs for queue metadata'
      );
      for (const b of dbBlogs) {
        blogLookup.set(String(b.id), {
          slug: b.slug || getBlogCanonicalPath(b).replace(/^\/blog\//, ''),
          title: b.title || '',
          status: String(b.status || '').toUpperCase() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
        });
      }
    } catch {
      // ignore non-fatal metadata hydration error
    }
  }

  return items.map((item) => {
    const linked = item.blogPostId ? blogLookup.get(item.blogPostId) : undefined;
    return {
      ...item,
      blogSlug: linked?.slug || null,
      blogTitle: linked?.title || null,
      blogStatus: linked?.status || null,
    };
  });
}

export async function listKeywordQueue(
  uploadsDir: string,
  statusFilter?: string
): Promise<BlogKeywordQueueItem[]> {
  const normalizedFilter =
    statusFilter && statusFilter.toUpperCase() !== 'ALL'
      ? normalizeQueueStatus(statusFilter)
      : null;

  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        normalizedFilter
          ? db
              .select()
              .from(blogKeywordQueue)
              .where(eq(blogKeywordQueue.status, normalizedFilter))
              .orderBy(desc(blogKeywordQueue.priority), asc(blogKeywordQueue.createdAt))
          : db
              .select()
              .from(blogKeywordQueue)
              .orderBy(desc(blogKeywordQueue.priority), asc(blogKeywordQueue.createdAt)),
        10000,
        'List keyword queue'
      );
      const mapped: BlogKeywordQueueItem[] = rows.map((r) => ({
        id: r.id,
        focusKeyword: r.focusKeyword,
        shortTail: r.shortTail,
        longTail: r.longTail,
        semanticLsi: r.semanticLsi,
        clusterName: r.clusterName,
        language: normalizeBlogLanguage((r as any).language),
        targetCountry: (r as any).targetCountry || null,
        targetServiceUrl: r.targetServiceUrl,
        priority: r.priority,
        status: normalizeQueueStatus(r.status),
        blogPostId: r.blogPostId,
        imagePrompt: r.imagePrompt,
        errorLog: r.errorLog,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
      return attachBlogMetadata(mapped);
    } catch (err: any) {
      console.warn('[AutoBlog] Notice listing queue from DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  const normalizedQueue = fallback.queue.map((r) => ({
    ...r,
    language: normalizeBlogLanguage((r as any).language),
    targetCountry: (r as any).targetCountry || null,
  }));
  const filtered = normalizedFilter
    ? normalizedQueue.filter((r) => r.status === normalizedFilter)
    : normalizedQueue;
  const sorted = [...filtered].sort(
    (a, b) => b.priority - a.priority || a.createdAt.localeCompare(b.createdAt)
  );
  return attachBlogMetadata(sorted);
}

export async function importKeywordQueueRows(
  uploadsDir: string,
  inputRows: KeywordImportInputRow[]
): Promise<{
  insertedCount: number;
  skippedCount: number;
  invalidCount: number;
  insertedRows: BlogKeywordQueueItem[];
}> {
  const limited = inputRows.slice(0, 500);
  const seenNormalized = new Set<string>();
  const now = new Date().toISOString();

  const prepared: BlogKeywordQueueItem[] = [];
  let invalidCount = 0;
  let batchDuplicateCount = 0;

  for (const raw of limited) {
    const focusKeyword = cleanOptionalText(raw?.focusKeyword, 180);
    if (!focusKeyword || focusKeyword.length < 2) {
      invalidCount++;
      continue;
    }
    const key = focusKeyword.toLowerCase();
    if (seenNormalized.has(key)) {
      batchDuplicateCount++;
      continue;
    }
    seenNormalized.add(key);

    prepared.push({
      id: generateCuidLikeId('abq'),
      focusKeyword,
      shortTail: cleanOptionalText(raw.shortTail, 240),
      longTail: cleanOptionalText(raw.longTail, 600),
      semanticLsi: cleanOptionalText(raw.semanticLsi, 600),
      clusterName: cleanOptionalText(raw.clusterName, 140),
      language: normalizeBlogLanguage(raw.language),
      targetCountry: cleanOptionalText(raw.targetCountry, 80),
      targetServiceUrl: sanitizeInternalPath(raw.targetServiceUrl),
      priority: normalizePriority(raw.priority),
      status: 'PENDING',
      blogPostId: null,
      imagePrompt: null,
      errorLog: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (prepared.length === 0) {
    return {
      insertedCount: 0,
      skippedCount: batchDuplicateCount,
      invalidCount,
      insertedRows: [],
    };
  }

  if (isDbConnected() && db) {
    try {
      const existingRows = await withDbTimeout(
        db.select({ focusKeyword: blogKeywordQueue.focusKeyword }).from(blogKeywordQueue),
        10000,
        'Load existing focus keywords for deduplication'
      );
      const existingLower = new Set(
        existingRows.map((r) => String(r.focusKeyword || '').trim().toLowerCase())
      );

      const toInsert = prepared.filter((row) => !existingLower.has(row.focusKeyword.toLowerCase()));
      const dbDuplicates = prepared.length - toInsert.length;

      if (toInsert.length > 0) {
        await withDbTimeout(
          db
            .insert(blogKeywordQueue)
            .values(
              toInsert.map((item) => ({
                id: item.id,
                focusKeyword: item.focusKeyword,
                shortTail: item.shortTail,
                longTail: item.longTail,
                semanticLsi: item.semanticLsi,
                clusterName: item.clusterName,
                language: item.language,
                targetCountry: item.targetCountry,
                targetServiceUrl: item.targetServiceUrl,
                priority: item.priority,
                status: item.status,
                blogPostId: null,
                imagePrompt: null,
                errorLog: null,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
              }))
            )
            .onConflictDoNothing({ target: blogKeywordQueue.focusKeyword }),
          12000,
          'Bulk insert blog_keyword_queue rows'
        );
      }

      return {
        insertedCount: toInsert.length,
        skippedCount: batchDuplicateCount + dbDuplicates,
        invalidCount,
        insertedRows: toInsert,
      };
    } catch (err: any) {
      console.warn('[AutoBlog] Notice importing rows into DB:', err?.message || err);
    }
  }

  // Fallback file persistence
  const fallback = readFallbackStore(uploadsDir);
  const existingLower = new Set(
    fallback.queue.map((r) => r.focusKeyword.trim().toLowerCase())
  );
  const toInsert = prepared.filter((row) => !existingLower.has(row.focusKeyword.toLowerCase()));
  const existingDuplicates = prepared.length - toInsert.length;
  fallback.queue.push(...toInsert);
  writeFallbackStore(uploadsDir, fallback);

  return {
    insertedCount: toInsert.length,
    skippedCount: batchDuplicateCount + existingDuplicates,
    invalidCount,
    insertedRows: toInsert,
  };
}

export async function updateKeywordQueueRow(
  uploadsDir: string,
  id: string,
  patch: Partial<{
    focusKeyword: string;
    shortTail: string | null;
    longTail: string | null;
    semanticLsi: string | null;
    clusterName: string | null;
    language: string;
    targetCountry: string | null;
    targetServiceUrl: string | null;
    priority: number | string;
    status: QueueStatus;
  }>
): Promise<BlogKeywordQueueItem | null> {
  const now = new Date().toISOString();
  const updates: Record<string, any> = { updatedAt: now };

  if (patch.focusKeyword !== undefined) {
    const clean = cleanOptionalText(patch.focusKeyword, 180);
    if (!clean) throw new Error('focusKeyword cannot be empty.');
    updates.focusKeyword = clean;
  }
  if (patch.shortTail !== undefined) updates.shortTail = cleanOptionalText(patch.shortTail, 240);
  if (patch.longTail !== undefined) updates.longTail = cleanOptionalText(patch.longTail, 600);
  if (patch.semanticLsi !== undefined) updates.semanticLsi = cleanOptionalText(patch.semanticLsi, 600);
  if (patch.clusterName !== undefined) updates.clusterName = cleanOptionalText(patch.clusterName, 140);
  if (patch.language !== undefined) updates.language = normalizeBlogLanguage(patch.language);
  if (patch.targetCountry !== undefined) updates.targetCountry = cleanOptionalText(patch.targetCountry, 80);
  if (patch.targetServiceUrl !== undefined) {
    updates.targetServiceUrl = sanitizeInternalPath(patch.targetServiceUrl);
  }
  if (patch.priority !== undefined) updates.priority = normalizePriority(patch.priority);
  if (patch.status !== undefined) {
    updates.status = normalizeQueueStatus(patch.status);
    if (updates.status === 'PENDING') {
      updates.errorLog = null;
    }
  }

  if (isDbConnected() && db) {
    try {
      const updated = await withDbTimeout(
        db
          .update(blogKeywordQueue)
          .set(updates)
          .where(eq(blogKeywordQueue.id, id))
          .returning(),
        8000,
        'Update keyword queue row'
      );
      if (updated.length === 0) return null;
      const r = updated[0];
      return {
        id: r.id,
        focusKeyword: r.focusKeyword,
        shortTail: r.shortTail,
        longTail: r.longTail,
        semanticLsi: r.semanticLsi,
        clusterName: r.clusterName,
        language: normalizeBlogLanguage((r as any).language),
        targetCountry: (r as any).targetCountry || null,
        targetServiceUrl: r.targetServiceUrl,
        priority: r.priority,
        status: normalizeQueueStatus(r.status),
        blogPostId: r.blogPostId,
        imagePrompt: r.imagePrompt,
        errorLog: r.errorLog,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new Error('Another queue row already uses this focus keyword.');
      }
      console.warn('[AutoBlog] Notice updating queue row in DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  const idx = fallback.queue.findIndex((row) => row.id === id);
  if (idx === -1) return null;
  if (
    updates.focusKeyword &&
    fallback.queue.some(
      (row, i) => i !== idx && row.focusKeyword.toLowerCase() === updates.focusKeyword.toLowerCase()
    )
  ) {
    throw new Error('Another queue row already uses this focus keyword.');
  }
  fallback.queue[idx] = { ...fallback.queue[idx], ...updates };
  writeFallbackStore(uploadsDir, fallback);
  return fallback.queue[idx];
}

export async function deleteKeywordQueueRow(uploadsDir: string, id: string): Promise<boolean> {
  if (isDbConnected() && db) {
    try {
      const deleted = await withDbTimeout(
        db.delete(blogKeywordQueue).where(eq(blogKeywordQueue.id, id)).returning({ id: blogKeywordQueue.id }),
        8000,
        'Delete keyword queue row'
      );
      return deleted.length > 0;
    } catch (err: any) {
      console.warn('[AutoBlog] Notice deleting queue row from DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  const before = fallback.queue.length;
  fallback.queue = fallback.queue.filter((row) => row.id !== id);
  if (fallback.queue.length !== before) {
    writeFallbackStore(uploadsDir, fallback);
    return true;
  }
  return false;
}

const CORE_VERIFIED_SITE_LINKS: VerifiedInternalLink[] = [
  ...DEDICATED_SERVICE_ROUTES.map((svc) => ({
    url: svc.path,
    label: `${svc.label} — ${svc.shortDesc}`,
    type: 'service' as const,
  })),
  { url: '/myuniversity', label: 'MyUniversity Online Campus & Course Support Hub', type: 'university' },
  { url: '/tutors', label: 'Browse Verified 1-on-1 Subject-Matter Tutors', type: 'service' },
  { url: '/services', label: 'All University Tutoring & Academic Support Services', type: 'service' },
  { url: '/tools', label: 'Free Student Academic Tools & Study Calculators Hub', type: 'tool' },
  { url: '/tools/academic-paraphraser', label: 'Free Academic Paraphraser & Grammar Clarity Checker', type: 'tool' },
  { url: '/get-a-quote', label: 'Request a Personalized 1-on-1 Tutor Match', type: 'service' },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'how', 'what', 'why', 'your', 'from', 'that', 'this',
  'into', 'about', 'guide', 'tips', 'best', 'help', 'online', 'student', 'students',
]);

function buildTopicTokens(item: BlogKeywordQueueItem): string[] {
  const raw = `${item.focusKeyword} ${item.clusterName || ''} ${item.targetCountry || ''} ${item.shortTail || ''} ${item.longTail || ''} ${item.semanticLsi || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return Array.from(new Set(raw)).slice(0, 24);
}

function scoreTextRelevance(haystack: string, tokens: string[], phraseBoost?: string): number {
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    if (lower.includes(tok)) score += tok.length >= 6 ? 2 : 1;
  }
  if (phraseBoost && phraseBoost.length >= 4 && lower.includes(phraseBoost.toLowerCase())) {
    score += 5;
  }
  return score;
}

async function getVerifiedInternalLinks(
  item: BlogKeywordQueueItem,
  rules: AutoBlogEditorialRules
): Promise<VerifiedInternalLink[]> {
  const selected: VerifiedInternalLink[] = [];
  const seen = new Set<string>();

  const pushLink = (
    url: string | null | undefined,
    label: string,
    type: VerifiedInternalLink['type']
  ) => {
    const clean = sanitizeInternalPath(url);
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    selected.push({ url: clean, label: label.trim() || clean, type });
  };

  const tokens = buildTopicTokens(item);
  const clusterPhrase = (item.clusterName || '').trim();

  // 1. Always prioritize row's explicit targetServiceUrl first
  if (item.targetServiceUrl) {
    const cleanTarget = sanitizeInternalPath(item.targetServiceUrl);
    const matchedCore = CORE_VERIFIED_SITE_LINKS.find((l) => l.url === cleanTarget);
    pushLink(
      cleanTarget,
      matchedCore?.label || `${item.clusterName || item.focusKeyword} — Dedicated Academic Support`,
      'target'
    );
  }

  // 2. Match University Hubs & Courses (/myuniversity/:uniSlug and popular courses)
  if (rules.linkUniversityPages) {
    const rankedUnis = UNIVERSITIES_DATA.map((uni) => {
      const courseText = (uni.popularCourses || []).map((c) => `${c.code} ${c.title}`).join(' ');
      const hay = `${uni.name} ${uni.shortName} ${uni.country} ${uni.schoolDivision} ${courseText}`;
      const score = scoreTextRelevance(hay, tokens, clusterPhrase);
      return { uni, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedUnis.slice(0, 2)) {
      pushLink(
        `/myuniversity/${entry.uni.slug}`,
        `${entry.uni.name} Online Tutoring & Course Guidance`,
        'university'
      );
    }
    if (rankedUnis.length === 0 && /university|campus|degree|course|working|online/i.test(`${item.focusKeyword} ${item.clusterName || ''}`)) {
      pushLink('/myuniversity', 'MyUniversity Online Campus & Course Support Hub', 'university');
    }
  }

  // 3. Match Free Student Tools (/tools/* — Paraphraser, Math, Biology, Chemistry, CS, GPA, CV)
  if (rules.linkToolPages) {
    const rankedTools = TOOLS_SEO_META_LIST.map((tool) => {
      const hay = `${tool.title} ${tool.h1 || ''} ${tool.category} ${tool.summary} ${(tool.keywords || []).join(' ')}`;
      const score = scoreTextRelevance(hay, tokens, item.shortTail || undefined);
      return { tool, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedTools.slice(0, 2)) {
      pushLink(entry.tool.path, entry.tool.title, 'tool');
    }
    if (rankedTools.length === 0) {
      pushLink('/tools/academic-paraphraser', 'Free Academic Paraphraser & Grammar Clarity Tool', 'tool');
    }
  }

  // 4. Match Dedicated Service Pages, Specialized Services & 52 CSV Keyword Guides
  if (rules.linkServicePages) {
    const rankedKeywordPages = CSV_KEYWORD_PAGES.map((kp) => {
      const hay = `${kp.primaryKeyword} ${kp.h1} ${kp.categoryLabel} ${kp.secondaryKeywords.join(' ')}`;
      const score = scoreTextRelevance(hay, tokens, item.focusKeyword);
      return { kp, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedKeywordPages.slice(0, 2)) {
      pushLink(entry.kp.path || `/${entry.kp.slug}`, entry.kp.h1, 'guide');
    }

    const rankedSpecServices = Object.values(SPECIALIZED_SERVICE_PAGES_MAP)
      .map((sp) => {
        const hay = `${sp.h1} ${sp.countryName} ${sp.summary} ${(sp.targetKeywords || []).join(' ')} ${(sp.curriculumDisciplines || []).join(' ')}`;
        const score = scoreTextRelevance(hay, tokens, clusterPhrase);
        return { sp, score };
      })
      .filter((entry) => entry.score >= 2)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedSpecServices.slice(0, 1)) {
      pushLink(entry.sp.path, entry.sp.h1, 'service');
    }

    // Score core dedicated service routes so the most relevant service page is always included
    const rankedCoreServices = DEDICATED_SERVICE_ROUTES.map((svc) => ({
      svc,
      score: scoreTextRelevance(`${svc.label} ${svc.shortDesc} ${svc.seoTitle} ${svc.seoDescription}`, tokens),
    })).sort((a, b) => b.score - a.score);

    for (const entry of rankedCoreServices.slice(0, 2)) {
      pushLink(entry.svc.path, `${entry.svc.label} — ${entry.svc.shortDesc}`, 'service');
    }
  }

  // 5. Match Country Online Tutoring Page when geo-relevant (uses targetCountry & language hints too)
  if (rules.linkCountryPages) {
    const langDefaultCountry: Record<BlogLanguage, string> = {
      en: '',
      de: 'germany',
      fr: 'france',
      ar: 'saudi arabia uae',
      es: 'spain',
      it: 'italy',
      pt: 'portugal brazil',
      ga: 'ireland',
    };
    const geoTokens = Array.from(
      new Set([
        ...tokens,
        ...`${item.targetCountry || ''} ${langDefaultCountry[normalizeBlogLanguage(item.language)] || ''}`
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 2),
      ])
    );
    const rankedCountries = Object.values(COUNTRY_ONLINE_TUTORING_PAGES)
      .map((country) => {
        const hay = `${country.countryName} ${country.slug} ${(country.citiesList || []).join(' ')}`;
        const score = scoreTextRelevance(hay, geoTokens, item.targetCountry || undefined);
        return { country, score };
      })
      .filter((entry) => entry.score >= 1)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedCountries.slice(0, 2)) {
      pushLink(
        entry.country.path || `/online-tutoring-${entry.country.slug}`,
        `Online University Tutoring in ${entry.country.countryName}`,
        'country'
      );
    }
  }

  // 6. Query real published blogs from PostgreSQL (or memoryStore fallback) — prefer same-language posts
  if (rules.linkRelatedBlogs) {
    const targetLang = normalizeBlogLanguage(item.language);
    let liveBlogs: Array<{
      id: string;
      title: string;
      slug?: string | null;
      category?: string | null;
      status?: string | null;
      language?: string | null;
    }> = [];
    if (isDbConnected() && db) {
      try {
        const dbRows = await withDbTimeout(
          db
            .select({
              id: blogs.id,
              title: blogs.title,
              slug: blogs.slug,
              category: blogs.category,
              status: blogs.status,
              language: blogs.language,
            })
            .from(blogs)
            .where(eq(blogs.status, 'PUBLISHED'))
            .orderBy(desc(blogs.publishedAt))
            .limit(80),
          8000,
          'Query verified published blog URLs'
        );
        liveBlogs = dbRows;
      } catch {
        liveBlogs = [];
      }
    }
    if (liveBlogs.length === 0) {
      liveBlogs = memoryStore
        .getBlogs()
        .filter((b: any) => !b.status || String(b.status).toUpperCase() === 'PUBLISHED');
    }

    const rankedBlogs = [...liveBlogs].sort((a, b) => {
      const sameLangA = normalizeBlogLanguage(a.language) === targetLang ? 8 : 0;
      const sameLangB = normalizeBlogLanguage(b.language) === targetLang ? 8 : 0;
      const scoreA = sameLangA + scoreTextRelevance(`${a.title} ${a.category || ''}`, tokens, clusterPhrase);
      const scoreB = sameLangB + scoreTextRelevance(`${b.title} ${b.category || ''}`, tokens, clusterPhrase);
      return scoreB - scoreA;
    });

    for (const post of rankedBlogs.slice(0, 3)) {
      const canonical = getBlogCanonicalPath(post as any);
      pushLink(canonical, post.title, 'blog');
    }
  }

  // 7. Fill remaining slots up to 12 diverse verified site pages
  for (const core of CORE_VERIFIED_SITE_LINKS) {
    if (selected.length >= 12) break;
    if (core.type === 'tool' && !rules.linkToolPages) continue;
    if (core.type === 'university' && !rules.linkUniversityPages) continue;
    if (core.type === 'service' && !rules.linkServicePages) continue;
    pushLink(core.url, core.label, core.type);
  }

  return selected.slice(0, 12);
}

/**
 * 1. Removes any duplicate top-level `# H1` heading (since BlogDetail renders `title` as the sole <h1>).
 * 2. Verifies every Markdown and HTML link strictly against the verified live site URL allowlist.
 * 3. Guarantees the article links to the row's targetServiceUrl and meets `rules.minInternalLinks`
 *    by inserting a clean Blog Studio callout box before the FAQ section if Gemini under-linked.
 */
function enforceVerifiedInternalLinks(
  markdown: string,
  allowedLinks: VerifiedInternalLink[],
  rules: AutoBlogEditorialRules,
  targetServiceUrl?: string | null
): string {
  const allowedSet = new Set(allowedLinks.map((l) => l.url));

  // Strip accidental leading single-# H1 duplicate
  let sanitized = markdown.replace(/^\s*#\s+[^\n]+\n+/, '').trim();

  // 1. Verify Markdown links while leaving Markdown image syntax ![alt](url) untouched
  sanitized = sanitized.replace(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g, (_full, text, rawHref) => {
    const clean = sanitizeInternalPath(rawHref);
    if (clean && allowedSet.has(clean)) {
      return `[${text}](${clean})`;
    }
    return text;
  });

  // 2. Normalize/strip any raw HTML anchor tags pointing outside verified internal URLs
  sanitized = sanitized.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_full, rawHref, innerText) => {
    const clean = sanitizeInternalPath(rawHref);
    const plain = String(innerText).replace(/<[^>]+>/g, '').trim();
    if (clean && allowedSet.has(clean)) {
      return `[${plain}](${clean})`;
    }
    return plain;
  });

  // 3. Count unique verified internal URLs already woven into the body
  const usedUrls = new Set<string>();
  const linkScanRegex = /(?<!!)\[[^\]]+\]\((\/[^)\s]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = linkScanRegex.exec(sanitized)) !== null) {
    const normalized = sanitizeInternalPath(m[1]);
    if (normalized && allowedSet.has(normalized)) {
      usedUrls.add(normalized);
    }
  }

  const cleanTargetUrl = sanitizeInternalPath(targetServiceUrl);
  const missingTarget = Boolean(cleanTargetUrl && allowedSet.has(cleanTargetUrl) && !usedUrls.has(cleanTargetUrl));
  const neededExtra = Math.max(missingTarget ? 1 : 0, rules.minInternalLinks - usedUrls.size);

  if (neededExtra > 0 && allowedLinks.length > 0) {
    const supplemental: VerifiedInternalLink[] = [];
    if (missingTarget && cleanTargetUrl) {
      const targetEntry = allowedLinks.find((l) => l.url === cleanTargetUrl);
      if (targetEntry) supplemental.push(targetEntry);
    }
    for (const candidate of allowedLinks) {
      if (supplemental.length >= Math.min(4, neededExtra)) break;
      if (usedUrls.has(candidate.url) || supplemental.some((s) => s.url === candidate.url)) continue;
      supplemental.push(candidate);
    }

    if (supplemental.length > 0) {
      const linksSentence = supplemental
        .map((l) => `[${l.label}](${l.url})`)
        .join(' • ');
      const resourceBlock = rules.useBlogStudioCallouts
        ? `> [!TIP] Recommended University Tutors Resources\n> Explore verified guides, tools, and 1-on-1 academic support tailored to this topic: ${linksSentence}.`
        : `### Recommended University Tutors Resources\n\n${supplemental.map((l) => `- [${l.label}](${l.url})`).join('\n')}`;

      const faqMatch = sanitized.match(/\n##\s+Frequently Asked Questions\b/i);
      if (faqMatch && typeof faqMatch.index === 'number') {
        sanitized =
          `${sanitized.slice(0, faqMatch.index).trimEnd()}\n\n---\n\n${resourceBlock}\n\n${sanitized
            .slice(faqMatch.index)
            .trimStart()}`;
      } else {
        sanitized = `${sanitized.trimEnd()}\n\n---\n\n${resourceBlock}`;
      }
    }
  }

  return sanitized;
}

export const BUILTIN_GRAPHICAL_COVERS: GraphicalBlogCover[] = [
  // Core Homework, Coursework, Assignments & Exam Deliverables
  {
    id: 'builtin-homework-help',
    url: '/images/blog-covers/homework-help.webp',
    label: 'Homework Help & Problem Solving',
    category: 'Homework Help',
    tags: ['homework', 'homework help', 'daily homework', 'problem set', 'worksheet', 'exercises', 'practice problems', 'study desk', 'math homework', 'weekly homework', 'solutions'],
    source: 'builtin',
  },
  {
    id: 'builtin-coursework-help',
    url: '/images/blog-covers/coursework-help.webp',
    label: 'Coursework Help & Weekly Modules',
    category: 'Coursework Help',
    tags: ['coursework', 'coursework help', 'module', 'weekly modules', 'curriculum', 'semester', 'term work', 'syllabus', 'roadmap', 'credit', 'coursework track'],
    source: 'builtin',
  },
  {
    id: 'builtin-assignments-help',
    url: '/images/blog-covers/assignments-help.webp',
    label: 'Assignments & Rubric Breakdown',
    category: 'Assignments',
    tags: ['assignment', 'assignments', 'assignment help', 'rubric', 'grading rubric', 'submission', 'deliverable', 'checklist', 'brief', 'prompt', 'deadline'],
    source: 'builtin',
  },
  {
    id: 'builtin-midterm-exams',
    url: '/images/blog-covers/midterm-exams.webp',
    label: 'Midterms & Mid-Semester Exams',
    category: 'Midterm Exams',
    tags: ['midterm', 'midterms', 'mid-term', 'mid term', 'mids', 'midterm exam', 'midterm exams', 'midterm exam preparation', 'midterm prep', 'midterm preparation', 'midterm review', 'midterm study', 'midterm tips', 'study guide', 'cramming', 'practice test'],
    source: 'builtin',
  },
  {
    id: 'builtin-final-exams',
    url: '/images/blog-covers/final-exams.webp',
    label: 'Final Exams & Comprehensive Review',
    category: 'Final Exams',
    tags: ['final', 'finals', 'final exam', 'final exams', 'final exam preparation', 'final exam prep', 'comprehensive exam', 'end of term', 'semester exam', 'finals week', 'revision', 'past papers'],
    source: 'builtin',
  },
  {
    id: 'builtin-quizzes-assessments',
    url: '/images/blog-covers/quizzes-assessments.webp',
    label: 'Quizzes & Online Assessments',
    category: 'Quizzes & Tests',
    tags: ['quiz', 'quizzes', 'quiziz', 'mcq', 'multiple choice', 'online quiz', 'timed quiz', 'weekly quiz', 'assessment', 'short test', 'blackboard quiz', 'canvas quiz'],
    source: 'builtin',
  },
  {
    id: 'builtin-proctored-exams',
    url: '/images/blog-covers/proctored-exams.webp',
    label: 'Proctored Exams & Secure Testing',
    category: 'Proctored Exams',
    tags: ['proctored', 'proctored exam', 'proctored exams', 'proctored exam preparation', 'proctorio', 'proctoru', 'honorlock', 'examity', 'respondus', 'lockdown browser', 'webcam exam', 'online exam', 'remote proctoring'],
    source: 'builtin',
  },
  {
    id: 'builtin-exam-prep-tutoring',
    url: '/images/blog-covers/exam-prep-tutoring.webp',
    label: 'Exam Prep & 1-on-1 Tutoring',
    category: 'Exam Preparation',
    tags: ['exam', 'exams', 'exam prep', 'tutor', 'tutoring', 'test prep', 'recall', 'flashcards', 'study', 'coaching', 'mentor', 'live', '1-on-1'],
    source: 'builtin',
  },
  // Writing, Editing, Research & Academic Formats
  {
    id: 'builtin-essay-writing',
    url: '/images/blog-covers/essay-writing.webp',
    label: 'Essay Writing & Thesis Structure',
    category: 'Essay Writing',
    tags: ['essay', 'essays', 'essay writing', 'writing', 'argumentative essay', 'persuasive essay', 'analytical essay', 'thesis statement', 'outline', 'drafting', 'paragraph'],
    source: 'builtin',
  },
  {
    id: 'builtin-academic-writing',
    url: '/images/blog-covers/academic-writing.webp',
    label: 'Academic Writing & Citations (APA/MLA)',
    category: 'Academic Writing',
    tags: ['apa', 'mla', 'harvard', 'chicago', 'citation', 'citations', 'reference', 'references', 'bibliography', 'academic writing', 'paper', 'term paper', 'formatting'],
    source: 'builtin',
  },
  {
    id: 'builtin-proofreading-editing',
    url: '/images/blog-covers/proofreading-editing.webp',
    label: 'Proofreading, Editing & Plagiarism Checks',
    category: 'Editing & Integrity',
    tags: ['proofreading', 'editing', 'grammar', 'plagiarism', 'turnitin', 'originality', 'paraphrasing', 'revising', 'clarity', 'academic integrity', 'reference check'],
    source: 'builtin',
  },
  {
    id: 'builtin-research-dissertation',
    url: '/images/blog-covers/research-dissertation.webp',
    label: 'Research Papers, Thesis & Dissertations',
    category: 'Research & Methodology',
    tags: ['dissertation', 'thesis', 'literature review', 'literature', 'methodology', 'research', 'research paper', 'qualitative', 'quantitative', 'hypothesis', 'journal', 'peer-reviewed', 'proposal'],
    source: 'builtin',
  },
  {
    id: 'builtin-case-study-analysis',
    url: '/images/blog-covers/case-study-analysis.webp',
    label: 'Case Studies & Analytical Reports',
    category: 'Case Studies',
    tags: ['case study', 'case studies', 'swot', 'pestle', 'business report', 'analytical report', 'executive summary', 'recommendation', 'analysis', 'evaluation'],
    source: 'builtin',
  },
  {
    id: 'builtin-lab-reports',
    url: '/images/blog-covers/lab-reports.webp',
    label: 'Lab Reports & Scientific Experiments',
    category: 'Lab Reports',
    tags: ['lab report', 'lab reports', 'laboratory', 'experiment', 'titration', 'microscopy', 'results section', 'discussion section', 'scientific method', 'abstract', 'chemistry lab', 'biology lab'],
    source: 'builtin',
  },
  {
    id: 'builtin-presentations-slides',
    url: '/images/blog-covers/presentations-slides.webp',
    label: 'Presentations, Pitch Decks & Speeches',
    category: 'Presentations',
    tags: ['presentation', 'presentations', 'powerpoint', 'slides', 'pitch deck', 'speech', 'speaker notes', 'oral defense', 'poster presentation', 'visuals'],
    source: 'builtin',
  },
  {
    id: 'builtin-discussion-boards',
    url: '/images/blog-covers/discussion-boards.webp',
    label: 'Discussion Boards & Weekly Forum Posts',
    category: 'Discussion Boards',
    tags: ['discussion', 'discussion board', 'discussion post', 'peer response', 'forum', 'weekly post', 'blackboard discussion', 'canvas discussion', 'participation'],
    source: 'builtin',
  },
  {
    id: 'builtin-capstone-projects',
    url: '/images/blog-covers/capstone-projects.webp',
    label: 'Capstone Projects & Senior Portfolios',
    category: 'Capstone Projects',
    tags: ['capstone', 'capstone project', 'final project', 'senior project', 'portfolio', 'milestone', 'culminating', 'practicum', 'applied project'],
    source: 'builtin',
  },
  // Online Classes, Universities & Working Students
  {
    id: 'builtin-online-class-support',
    url: '/images/blog-covers/online-class-support.webp',
    label: 'Online Class Support & Study Coaching',
    category: 'Online Classes',
    tags: ['online class', 'online classes', 'online course', 'virtual class', 'canvas', 'blackboard', 'brightspace', 'd2l', 'moodle', 'lms', 'class help', 'weekly class'],
    source: 'builtin',
  },
  {
    id: 'builtin-working-students',
    url: '/images/blog-covers/working-students.webp',
    label: 'Working Students & Time Management',
    category: 'Study Productivity',
    tags: ['working', 'working student', 'schedule', 'time management', 'balance', 'full-time', 'planner', 'productivity', 'adult learner', 'burnout', 'asynchronous'],
    source: 'builtin',
  },
  {
    id: 'builtin-university-campus',
    url: '/images/blog-covers/university-campus.webp',
    label: 'University Hubs & Campus Guides',
    category: 'University Guides',
    tags: ['university', 'phoenix', 'uopx', 'capella', 'wgu', 'snhu', 'massey', 'college', 'campus', 'degree', 'admission', 'portal', 'undergraduate', 'graduate'],
    source: 'builtin',
  },
  // High-Demand Academic Subjects
  {
    id: 'builtin-stem-math-science',
    url: '/images/blog-covers/stem-math-science.webp',
    label: 'Math, Calculus, Physics & Sciences',
    category: 'STEM & Science',
    tags: ['math', 'mathematics', 'calculus', 'algebra', 'trigonometry', 'physics', 'chemistry', 'biology', 'genetics', 'stem', 'equation', 'science', 'biotechnology'],
    source: 'builtin',
  },
  {
    id: 'builtin-statistics-data',
    url: '/images/blog-covers/statistics-data.webp',
    label: 'Statistics, SPSS & Data Analysis',
    category: 'Statistics & Data',
    tags: ['statistics', 'spss', 'r studio', 'stata', 'regression', 'anova', 't-test', 'probability', 'hypothesis testing', 'p-value', 'data analysis', 'excel', 'chi-square'],
    source: 'builtin',
  },
  {
    id: 'builtin-coding-cs',
    url: '/images/blog-covers/coding-cs.webp',
    label: 'Coding, Python & Computer Science',
    category: 'Computer Science',
    tags: ['python', 'java', 'javascript', 'typescript', 'c++', 'coding', 'programming', 'computer science', 'algorithm', 'sql', 'database', 'software', 'machine learning', 'cybersecurity', 'debugging'],
    source: 'builtin',
  },
  {
    id: 'builtin-nursing-healthcare',
    url: '/images/blog-covers/nursing-healthcare.webp',
    label: 'Nursing, Care Plans & Healthcare',
    category: 'Nursing & Health',
    tags: ['nursing', 'bsn', 'msn', 'dnp', 'nclex', 'soap note', 'care plan', 'clinical', 'pharmacology', 'anatomy', 'physiology', 'healthcare', 'public health', 'picot', 'shadow health'],
    source: 'builtin',
  },
  {
    id: 'builtin-business-leadership',
    url: '/images/blog-covers/business-leadership.webp',
    label: 'Business, MBA & Leadership',
    category: 'Business & Leadership',
    tags: ['business', 'mba', 'leadership', 'ldr', 'marketing', 'management', 'strategy', 'corporate', 'organizational', 'executive', 'human resources', 'supply chain', 'entrepreneurship'],
    source: 'builtin',
  },
  {
    id: 'builtin-accounting-finance',
    url: '/images/blog-covers/accounting-finance.webp',
    label: 'Accounting, Finance & Corporate Valuation',
    category: 'Accounting & Finance',
    tags: ['accounting', 'finance', 'financial', 'balance sheet', 'income statement', 'cash flow', 'gaap', 'ifrs', 'audit', 'taxation', 'cost accounting', 'corporate finance', 'npv', 'irr'],
    source: 'builtin',
  },
  {
    id: 'builtin-economics-markets',
    url: '/images/blog-covers/economics-markets.webp',
    label: 'Economics, Micro & Macroeconomics',
    category: 'Economics',
    tags: ['economics', 'microeconomics', 'macroeconomics', 'supply and demand', 'gdp', 'inflation', 'monetary policy', 'fiscal policy', 'econometrics', 'elasticity', 'market'],
    source: 'builtin',
  },
  {
    id: 'builtin-engineering-mechanics',
    url: '/images/blog-covers/engineering-mechanics.webp',
    label: 'Engineering, Mechanics & CAD',
    category: 'Engineering',
    tags: ['engineering', 'mechanical', 'civil', 'electrical', 'thermodynamics', 'statics', 'dynamics', 'fluid mechanics', 'matlab', 'cad', 'circuit', 'materials'],
    source: 'builtin',
  },
  {
    id: 'builtin-law-legal-studies',
    url: '/images/blog-covers/law-legal-studies.webp',
    label: 'Law, IRAC Briefs & Legal Studies',
    category: 'Law & Legal',
    tags: ['law', 'legal', 'irac', 'case brief', 'contract law', 'tort', 'criminal justice', 'constitutional', 'oscola', 'jurisprudence', 'statute', 'compliance'],
    source: 'builtin',
  },
  {
    id: 'builtin-psychology-sociology',
    url: '/images/blog-covers/psychology-sociology.webp',
    label: 'Psychology, Sociology & Humanities',
    category: 'Psychology & Social Sciences',
    tags: ['psychology', 'sociology', 'behavioral', 'cognitive', 'counseling', 'mental health', 'social work', 'anthropology', 'history', 'philosophy', 'humanities', 'education'],
    source: 'builtin',
  },
];

interface CustomCoverManifestEntry {
  id: string;
  fileName: string;
  label: string;
  category: string;
  tags: string[];
  createdAt: string;
}

function getCoverLibraryDir(uploadsDir: string): string {
  const dir = path.resolve(uploadsDir, 'blogs', 'library');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getCoverManifestPath(uploadsDir: string): string {
  return path.resolve(getCoverLibraryDir(uploadsDir), 'manifest.json');
}

function readCustomCoverManifest(uploadsDir: string): CustomCoverManifestEntry[] {
  const manifestPath = getCoverManifestPath(uploadsDir);
  if (!fs.existsSync(manifestPath)) return [];
  try {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.fileName === 'string' && entry.fileName.trim())
      .map((entry) => ({
        id: String(entry.id || entry.fileName).trim(),
        fileName: path.basename(String(entry.fileName).trim()),
        label: String(entry.label || 'Custom Blog Cover').trim().slice(0, 80),
        category: String(entry.category || 'Custom Graphic').trim().slice(0, 60),
        tags: Array.isArray(entry.tags)
          ? entry.tags.map((t: unknown) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 20)
          : [],
        createdAt: String(entry.createdAt || new Date().toISOString()),
      }));
  } catch {
    return [];
  }
}

function writeCustomCoverManifest(uploadsDir: string, entries: CustomCoverManifestEntry[]): void {
  const manifestPath = getCoverManifestPath(uploadsDir);
  fs.writeFileSync(manifestPath, JSON.stringify(entries, null, 2), 'utf8');
}

export function listGraphicalBlogCovers(uploadsDir: string): GraphicalBlogCover[] {
  const libraryDir = getCoverLibraryDir(uploadsDir);
  const manifestEntries = readCustomCoverManifest(uploadsDir);
  const manifestByFile = new Map(manifestEntries.map((entry) => [entry.fileName, entry]));

  const customCovers: GraphicalBlogCover[] = [];
  const allowedExts = new Set(['.webp', '.png', '.jpg', '.jpeg', '.avif']);

  try {
    const files = fs.readdirSync(libraryDir);
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fullPath = path.resolve(libraryDir, file);
      if (!fullPath.startsWith(libraryDir + path.sep)) continue;
      if (!fs.existsSync(fullPath)) continue;

      const meta = manifestByFile.get(file);
      const fallbackLabel = file
        .replace(/\.[^.]+$/, '')
        .replace(/^cover-/, '')
        .replace(/-\d+$/, '')
        .replace(/[-_]+/g, ' ')
        .trim();

      customCovers.push({
        id: meta?.id || `custom-${file}`,
        url: `/uploads/blogs/library/${encodeURIComponent(file)}`,
        label: meta?.label || (fallbackLabel ? fallbackLabel.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Custom Graphic'),
        category: meta?.category || 'Custom Graphic',
        tags: meta?.tags || fallbackLabel.toLowerCase().split(/\s+/).filter((t) => t.length >= 2),
        source: 'custom',
        createdAt: meta?.createdAt,
      });
    }
  } catch (err: any) {
    console.warn('[AutoBlog] Notice reading custom cover library:', err?.message || err);
  }

  customCovers.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return [...customCovers, ...BUILTIN_GRAPHICAL_COVERS];
}

export async function saveCustomGraphicalCover(
  uploadsDir: string,
  params: {
    buffer: Buffer;
    originalName: string;
    label?: string;
    category?: string;
    tags?: string;
  }
): Promise<GraphicalBlogCover> {
  const libraryDir = getCoverLibraryDir(uploadsDir);
  const baseName = path
    .basename(params.originalName || 'cover', path.extname(params.originalName || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'graphic';

  const id = `custom-${baseName}-${Date.now()}`;
  const fileName = `cover-${baseName}-${Date.now()}.webp`;
  const targetPath = path.resolve(libraryDir, fileName);
  if (!targetPath.startsWith(libraryDir + path.sep)) {
    throw new Error('Resolved cover path escaped library directory.');
  }

  // Normalize uploaded graphic to fast, crisp 16:9 WebP (1200x675)
  const webpBuffer = await sharp(params.buffer)
    .resize(1200, 675, { fit: 'cover', position: 'centre' })
    .webp({ quality: 82 })
    .toBuffer();

  fs.writeFileSync(targetPath, webpBuffer);

  const label = (params.label || '').trim().slice(0, 80) ||
    baseName.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const category = (params.category || '').trim().slice(0, 60) || 'Custom Graphic';
  const parsedTags = String(params.tags || '')
    .split(/[,;\n]+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2)
    .slice(0, 20);
  const finalTags = parsedTags.length > 0
    ? parsedTags
    : label.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3).slice(0, 8);

  const createdAt = new Date().toISOString();
  const manifest = readCustomCoverManifest(uploadsDir);
  manifest.unshift({
    id,
    fileName,
    label,
    category,
    tags: finalTags,
    createdAt,
  });
  writeCustomCoverManifest(uploadsDir, manifest);

  return {
    id,
    url: `/uploads/blogs/library/${encodeURIComponent(fileName)}`,
    label,
    category,
    tags: finalTags,
    source: 'custom',
    createdAt,
  };
}

export function deleteCustomGraphicalCover(uploadsDir: string, idOrFileName: string): boolean {
  const cleaned = String(idOrFileName || '').trim();
  if (!cleaned || cleaned.startsWith('builtin-')) return false;

  const libraryDir = getCoverLibraryDir(uploadsDir);
  const manifest = readCustomCoverManifest(uploadsDir);
  const matchedEntry = manifest.find(
    (entry) => entry.id === cleaned || entry.fileName === cleaned || `custom-${entry.fileName}` === cleaned
  );
  const targetFileName = matchedEntry ? matchedEntry.fileName : path.basename(cleaned.replace(/^custom-/, ''));
  if (!targetFileName) return false;

  const targetPath = path.resolve(libraryDir, targetFileName);
  if (!targetPath.startsWith(libraryDir + path.sep)) return false;

  let removed = false;
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
    removed = true;
  }

  const nextManifest = manifest.filter((entry) => entry.fileName !== targetFileName && entry.id !== cleaned);
  if (nextManifest.length !== manifest.length) {
    writeCustomCoverManifest(uploadsDir, nextManifest);
    removed = true;
  }

  return removed;
}

/**
 * Zero-cost smart graphical cover picker.
 * Scores all available library covers (admin-uploaded custom graphics + 8 built-in editorial WebP covers)
 * against the article's keyword profile, category, and title, while penalizing the most recently used
 * cover URLs so consecutive auto-blog posts rotate cleanly without calling any paid image API.
 */
export function selectCoverImageForBlog(
  uploadsDir: string,
  item: Pick<BlogKeywordQueueItem, 'focusKeyword' | 'shortTail' | 'longTail' | 'semanticLsi' | 'clusterName' | 'targetServiceUrl'>,
  articleCategory: string,
  articleTitle: string
): GraphicalBlogCover {
  const covers = listGraphicalBlogCovers(uploadsDir);
  if (covers.length === 0) {
    return BUILTIN_GRAPHICAL_COVERS[0];
  }

  const corpus = [
    item.focusKeyword,
    item.clusterName || '',
    item.shortTail || '',
    item.longTail || '',
    item.semanticLsi || '',
    item.targetServiceUrl || '',
    articleCategory || '',
    articleTitle || '',
  ]
    .join(' ')
    .toLowerCase();

  const corpusTokens = new Set(
    corpus.split(/[^a-z0-9-]+/).filter((token) => token.length >= 2)
  );

  // Check the 8 most recent blog posts so consecutive posts rotate cleanly across all 30+ covers
  const recentBlogs = [...memoryStore.getBlogs()]
    .sort((a, b) => String(b.createdAt || b.publishedAt || '').localeCompare(String(a.createdAt || a.publishedAt || '')))
    .slice(0, 8);
  const recentUrlPenalty = new Map<string, number>();
  recentBlogs.forEach((b, idx) => {
    const imgUrl = String(b.image || b.imageUrl || '').trim();
    if (imgUrl && !recentUrlPenalty.has(imgUrl)) {
      // Most recent gets strongest penalty (-14), tapering gently across the last 8 posts
      recentUrlPenalty.set(imgUrl, Math.max(2, 14 - idx * 1.5));
    }
  });

  const hashSeed = crypto
    .createHash('sha256')
    .update(`${item.focusKeyword}|${articleTitle}`)
    .digest();

  let bestCover = covers[0];
  let bestScore = -Infinity;

  covers.forEach((cover, index) => {
    let score = 0;

    // Slight preference for custom admin-uploaded graphics when tags match;
    // multi-word exact phrase matches get a stronger boost (e.g. "proctored exam", "homework help").
    for (const rawTag of cover.tags) {
      const tag = rawTag.toLowerCase().trim();
      if (!tag) continue;
      const isPhrase = tag.includes(' ');
      if (isPhrase && corpus.includes(tag)) {
        score += cover.source === 'custom' ? 11 : 9;
      } else if (corpusTokens.has(tag)) {
        score += cover.source === 'custom' ? 7 : 5;
      } else if (!isPhrase && tag.length >= 4 && corpus.includes(tag)) {
        score += cover.source === 'custom' ? 4 : 3;
      }
    }

    const catWords = cover.category.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    for (const w of catWords) {
      if (corpusTokens.has(w)) score += 3;
    }

    const labelWords = cover.label.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    for (const w of labelWords) {
      if (corpusTokens.has(w)) score += 2;
    }

    // Apply recency rotation penalty
    const penalty = recentUrlPenalty.get(cover.url) || 0;
    score -= penalty;

    // Deterministic micro tie-breaker so unrelated topics distribute evenly across all 8 covers
    const tieBreaker = ((hashSeed[index % hashSeed.length] ?? 0) / 255) * 0.9;
    score += tieBreaker;

    if (score > bestScore) {
      bestScore = score;
      bestCover = cover;
    }
  });

  return bestCover;
}

async function generateArticleWithGemini(
  item: BlogKeywordQueueItem,
  verifiedLinks: VerifiedInternalLink[],
  rules: AutoBlogEditorialRules
): Promise<GeneratedArticlePayload> {
  const ai = getGeminiClient();

  const typeLabelMap: Record<VerifiedInternalLink['type'], string> = {
    target: 'PRIMARY TARGET PAGE',
    service: 'SERVICE PAGE',
    tool: 'FREE STUDENT TOOL',
    university: 'UNIVERSITY HUB',
    guide: 'ACADEMIC GUIDE PAGE',
    country: 'REGIONAL TUTORING PAGE',
    blog: 'RELATED BLOG ARTICLE',
  };

  const linksListText = verifiedLinks
    .map((l, idx) => `${idx + 1}. [${typeLabelMap[l.type]}] "${l.label}" -> ${l.url}`)
    .join('\n');

  const calloutInstructions = rules.useBlogStudioCallouts
    ? [
        '- Use our native Blog Studio editorial callout syntax (do NOT use raw HTML):',
        '  * Place one `> [!IMPORTANT] Key Takeaway` callout right after the opening introduction summarizing 2–3 core student takeaways.',
        '  * Include at least one `> [!TIP] Study Tip` or `> [!NOTE] Academic Note` callout inside the middle sections with actionable advice and a contextual internal link.',
        '  * Include one concise academic blockquote (`> "..."`) highlighting a core scholarly principle.',
      ]
    : ['- Keep the article cleanly formatted with clear headings, short paragraphs, and bullet lists.'];

  const checklistInstructions = rules.includeStepChecklist
    ? [
        '- Include at least one numbered step-by-step workflow (`1. **Step Name:** ...`, `2. ...`, `3. ...`) and a concrete Practical Example / Rubric Checklist subsection (`### Example: ...`).',
        '- Separate major article phases with clean horizontal dividers (`---`) just like our Blog Studio templates.',
      ]
    : [];

  const faqInstructions = rules.includeFaqSection
    ? [
        '- End the article with a dedicated `## Frequently Asked Questions` section containing exactly 4 high-intent student questions formatted as `### Question?` followed by a crisp 2–4 sentence answer.',
      ]
    : [];

  const wordMin = Math.max(700, rules.targetWordCount - 200);
  const wordMax = rules.targetWordCount + 250;

  const targetLang = normalizeBlogLanguage(item.language);
  const langMeta = BLOG_LANGUAGE_META[targetLang];
  const LANGUAGE_ACADEMIC_GUIDES: Record<BlogLanguage, string> = {
    en: 'Write in clear, natural international academic English suitable for university students (adapt spelling/examples to the Target Country if specified, e.g., US/UK/Ireland/Canada/Australia).',
    de: 'Write 100% natively in natural academic German (Deutsch) tailored to DACH universities (Hausarbeit, Bachelorarbeit, Masterarbeit, Klausur, ECTS, Zitierregeln). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural German (never English). Keep `slug` as clean ASCII lowercase German words (ae/oe/ue/ss).',
    fr: 'Write 100% natively in natural academic French (Français) tailored to French/Francophone universities (Licence, Master, Mémoire, Dissertation, Examen partiel/final, normes bibliographiques). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural French. Keep `slug` as clean ASCII lowercase hyphenated French words.',
    ar: 'Write 100% natively in modern standard academic Arabic (العربية الفصحى المبسطة) tailored to Gulf/MENA university students (الواجبات الجامعية، الأبحاث الأكاديمية، الاختبارات النصفية والنهائية، التوثيق الأكاديمي APA). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural Arabic. ONLY `slug` MUST be clean lowercase hyphenated English/Latin transliteration (e.g. "arabic-university-assignment-guide") for clean `/ar/blog/:slug` URLs.',
    es: 'Write 100% natively in natural academic Spanish (Español) tailored to university students in Spain and Latin America (TFG, TFM, ensayo universitario, exámenes parciales y finales, normas APA). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural Spanish. Keep `slug` as clean ASCII lowercase hyphenated Spanish words.',
    it: 'Write 100% natively in natural academic Italian (Italiano) tailored to Italian universities (Laurea Triennale/Magistrale, Tesi di Laurea, Esami universitari, CFU, bibliografia accademica). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural Italian. Keep `slug` as clean ASCII lowercase hyphenated Italian words.',
    pt: 'Write 100% natively in natural academic Portuguese (Português) tailored to university students in Portugal and Brazil (TCC, Monografia, Dissertação, Normas ABNT / APA, Provas e Exames). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural Portuguese. Keep `slug` as clean ASCII lowercase hyphenated Portuguese words.',
    ga: 'Write 100% natively in natural, idiomatic academic Irish (Gaeilge) tailored to university students in Ireland (Ollscoil, Aistí Acadúla, Scrúduithe, Obair Chúrsa, Tagairtí APA/Harvard, NQAI/QQI). Every field — title, seoTitle, metaDescription, excerpt, category, headings, callout titles, body, FAQ, and 4-box keywords — MUST be in natural Irish (Gaeilge). Keep `slug` as clean ASCII lowercase hyphenated words (strip fada accents in slug) for clean `/ga/blog/:slug` URLs.',
  };

  const systemInstruction = [
    'You are a senior multilingual academic SEO content strategist and university writing editor for University-Tutors.com.',
    'Write authoritative, original, practical, student-focused educational guides that strictly uphold academic integrity (1-on-1 tutoring, rubric analysis, study strategy, writing mentorship — NEVER ghostwriting or cheating).',
    'Output MUST strictly match the requested JSON schema.',
    '',
    `NATIVE LANGUAGE & REGIONAL CAMPAIGN REQUIREMENT (${langMeta.label}):`,
    `- ${LANGUAGE_ACADEMIC_GUIDES[targetLang]}`,
    item.targetCountry
      ? `- Target Country / Market: ${item.targetCountry} — weave locally relevant university expectations, terminology, and study examples for students in ${item.targetCountry}.`
      : '',
    '- Keep the Markdown callout markers `[!IMPORTANT]`, `[!TIP]`, `[!NOTE]` in exact uppercase ASCII syntax so our Blog Studio renderer styles them cleanly, while writing the callout title and body natively in the target language.',
    '',
    'EXACT BLOG STUDIO STRUCTURE & FORMATTING RULES (must match University-Tutors.com blog posts):',
    '- Do NOT start `content` with a `#` H1 heading (the article `title` is already rendered as the sole page H1).',
    '- Opening Hook (2 crisp paragraphs): Introduce the focus keyword naturally in the first 100 words, state the concrete student pain point, and weave in 1 natural early internal link.',
    '- Do NOT include a raw Markdown "## Academic Topic & Search Reference" block inside `content` — instead populate the 4 dedicated JSON fields (`shortTailKeywords`, `longTailKeywords`, `lsiKeywords`, `nlpEntities`), which our site automatically renders in the styled 4-box Academic Topic & Search Reference card at the end of every blog post.',
    '- Organize the body into 4 to 6 well-structured numbered H2 sections (`## 1. ...`, `## 2. ...`, `## 3. ...`) with clear `###` subheadings and short, scannable paragraphs (2–4 sentences max per paragraph).',
    '- Use bold lead-in bullet points (`- **Concept Name:** clear practical explanation`) for rules, criteria, and checklists.',
    ...calloutInstructions,
    ...checklistInstructions,
    ...faqInstructions,
    '',
    'SITE-WIDE INTERNAL LINKING RULES (CRITICAL):',
    `- Weave ${rules.minInternalLinks} to ${rules.maxInternalLinks} natural Markdown internal links \`[Descriptive Anchor Text](/exact-path)\` distributed evenly across different sections (intro, middle how-to sections, tool/university recommendation, and closing CTA).`,
    '- Use EXCLUSIVELY exact URLs from the VERIFIED SITE PAGES list below. NEVER invent, shorten, modify, or guess any other URL.',
    '- Write the anchor text natively in the target language matching the sentence flow (NEVER generic "click here" or bare URLs).',
    '- Link a balanced mix of site page types when provided (primary target service page, relevant free student tool, country/university hub, and related published blog article).',
    '- Never stack multiple links in one sentence or dump all links in a single list unless adding a brief resource callout.',
    '',
    'SEO METADATA & 4-BOX ACADEMIC KEYWORD REFERENCE RULES (REQUIRED AT END OF EVERY POST):',
    '- seoTitle MUST be strictly 60 characters or fewer and include the focus keyword naturally.',
    '- metaDescription MUST be between 140 and 160 characters with a clear student benefit and soft CTA.',
    '- slug MUST be clean lowercase hyphenated ASCII characters (a-z, 0-9, hyphens only — no slashes, accents, or non-Latin characters).',
    '- shortTailKeywords: 5 to 6 concise, high-relevance primary & short-tail keywords in the article language.',
    '- longTailKeywords: 3 to 5 realistic long-tail student search queries in the article language.',
    '- lsiKeywords: 6 to 8 semantic / LSI academic concepts in the article language.',
    '- nlpEntities: 6 to 8 proper academic NLP entities relevant to the article language and target country.',
    rules.customInstructions
      ? `\nADDITIONAL EDITORIAL RULES FROM SITE ADMIN:\n${rules.customInstructions}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = [
    `Generate a complete, well-organized University-Tutors.com blog article in ${langMeta.label} (${langMeta.code}) following our Blog Studio format for this campaign keyword profile:`,
    `- Target Language: ${langMeta.label} (${langMeta.code}) — publish path prefix: ${langMeta.urlPrefix}/`,
    item.targetCountry ? `- Target Country / Regional Campaign: ${item.targetCountry}` : null,
    `- Focus Keyword: ${item.focusKeyword}`,
    item.shortTail ? `- Short-Tail Keywords: ${item.shortTail}` : null,
    item.longTail ? `- Long-Tail Keywords (weave naturally into H2/H3 subheadings & body): ${item.longTail}` : null,
    item.semanticLsi ? `- Semantic / NLP LSI Terms: ${item.semanticLsi}` : null,
    item.clusterName ? `- Content Cluster / Campaign: ${item.clusterName}` : null,
    item.targetServiceUrl
      ? `- Primary Conversion URL (MUST be linked naturally in the body or conclusion CTA): ${item.targetServiceUrl}`
      : null,
    '',
    'VERIFIED SITE PAGES FOR INTERNAL LINKING (ONLY use exact URLs from this list):',
    linksListText,
    '',
    `Target length: ${wordMin.toLocaleString()} to ${wordMax.toLocaleString()} words of well-organized, practical university guidance written natively in ${langMeta.label}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'H1-ready editorial article title.' },
      seoTitle: { type: 'string', description: 'SEO meta title strictly under 60 characters.' },
      metaDescription: { type: 'string', description: 'Compelling SEO meta description between 140 and 160 characters.' },
      slug: { type: 'string', description: 'Clean lowercase hyphenated URL slug.' },
      excerpt: { type: 'string', description: '2-sentence summary excerpt for blog cards.' },
      category: { type: 'string', description: 'Concise academic blog category (e.g. University Survival, Academic Writing, APA Guidelines, Methodology, Exam Preparation, STEM Tutoring).' },
      readTime: { type: 'string', description: 'Estimated read time e.g. "7 min read".' },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: '4 to 6 concise keyword tags.',
      },
      shortTailKeywords: {
        type: 'array',
        items: { type: 'string' },
        description: '5 to 6 concise primary and short-tail keywords directly matching this blog topic.',
      },
      longTailKeywords: {
        type: 'array',
        items: { type: 'string' },
        description: '3 to 5 specific long-tail student search queries for this topic.',
      },
      lsiKeywords: {
        type: 'array',
        items: { type: 'string' },
        description: '6 to 8 semantic / LSI academic concepts related to the article.',
      },
      nlpEntities: {
        type: 'array',
        items: { type: 'string' },
        description: '6 to 8 structured NLP academic entities (universities, course codes, disciplines, Higher Education, Grading Rubric, GPA, etc.).',
      },
      content: {
        type: 'string',
        description: 'Full Blog Studio formatted Markdown article (no duplicate # H1 and no duplicate Academic Topic & Search Reference section) with numbered H2/H3 sections, bold lead-in lists, [!IMPORTANT]/[!TIP] callout boxes, horizontal dividers, distributed verified internal links, and a 4-question FAQ section.',
      },
    },
    required: [
      'title',
      'seoTitle',
      'metaDescription',
      'slug',
      'excerpt',
      'category',
      'readTime',
      'tags',
      'shortTailKeywords',
      'longTailKeywords',
      'lsiKeywords',
      'nlpEntities',
      'content',
    ],
  };

  const mergeUniqueKeywords = (
    seedCsv: string | null | undefined,
    generated: unknown,
    fallbacks: string[],
    maxItems: number
  ): string[] => {
    const seen = new Set<string>();
    const out: string[] = [];
    const pushItem = (raw: string) => {
      const cleaned = raw.replace(/^[-*•\d.)\s]+/, '').trim().slice(0, 90);
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(cleaned);
    };
    if (seedCsv) {
      seedCsv.split(/[,;\n]+/).forEach(pushItem);
    }
    if (Array.isArray(generated)) {
      generated.forEach((v) => pushItem(String(v || '')));
    } else if (typeof generated === 'string') {
      generated.split(/[,;\n]+/).forEach(pushItem);
    }
    if (out.length < 3) {
      fallbacks.forEach(pushItem);
    }
    return out.slice(0, maxItems);
  };

  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: AUTO_BLOG_MODEL,
        input: userPrompt,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const rawText = (interaction.output_text || '').trim();
      if (!rawText) {
        throw new Error(`Gemini returned an empty response (status: ${interaction.status || 'unknown'}).`);
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson) as Partial<GeneratedArticlePayload>;
      if (!parsed.title || !parsed.content) {
        throw new Error('Gemini JSON response missing required title or content.');
      }

      const title = String(parsed.title).trim();
      const seoTitle = String(parsed.seoTitle || title).trim().slice(0, 60);
      const rawMeta = String(parsed.metaDescription || parsed.excerpt || title).trim();
      const metaDescription = rawMeta.length > 160 ? `${rawMeta.slice(0, 157).trimEnd()}...` : rawMeta;
      const slug = sanitizeSlug(parsed.slug || title);
      const excerpt = String(parsed.excerpt || metaDescription).trim();
      const category = String(parsed.category || item.clusterName || 'Academic Guides').trim().slice(0, 80);
      const readTime = String(parsed.readTime || '6 min read').trim().slice(0, 30);
      const tags = Array.isArray(parsed.tags)
        ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
        : [category, item.focusKeyword];

      const shortTailKeywords = mergeUniqueKeywords(
        item.shortTail,
        parsed.shortTailKeywords,
        [item.focusKeyword, category, `${category} help`, 'online tutoring', 'university study guide'],
        6
      );
      const longTailKeywords = mergeUniqueKeywords(
        item.longTail,
        parsed.longTailKeywords,
        [
          `how to succeed in ${item.focusKeyword}`,
          `${item.focusKeyword} step-by-step study guide`,
          `${item.focusKeyword} rubric and exam preparation tips`,
        ],
        5
      );
      const lsiKeywords = mergeUniqueKeywords(
        item.semanticLsi,
        parsed.lsiKeywords,
        [
          'grading rubric alignment',
          'academic integrity standards',
          'APA 7th citations',
          'weekly coursework milestones',
          'structured study workflow',
          '1-on-1 academic tutoring',
        ],
        8
      );
      const nlpEntities = mergeUniqueKeywords(
        item.clusterName,
        parsed.nlpEntities,
        [
          category,
          'Higher Education',
          'Grading Rubric',
          'Academic Integrity',
          'Grade Point Average (GPA)',
          'Distance Education',
        ],
        8
      );

      // Strip any accidental duplicate Markdown "Academic Topic & Search Reference" section from body
      // since the dedicated 4-box card renders at the bottom of the blog post.
      const strippedBody = String(parsed.content)
        .trim()
        .replace(
          /\n*##\s+Academic Topic\s*(?:&|and)\s*Search Reference[\s\S]*?(?=\n##\s+|$)/i,
          '\n'
        )
        .trim();

      const sanitizedContent = enforceVerifiedInternalLinks(
        strippedBody,
        verifiedLinks,
        rules,
        item.targetServiceUrl
      );
      const imagePrompt = String(parsed.imagePrompt || '').trim();

      return {
        title,
        seoTitle,
        metaDescription,
        slug,
        excerpt,
        category,
        readTime,
        tags,
        shortTailKeywords,
        longTailKeywords,
        lsiKeywords,
        nlpEntities,
        content: sanitizedContent,
        imagePrompt,
      };
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || '');
      const status = err?.status || err?.statusCode;
      const retryable = status === 429 || (status >= 500 && status < 600) || /timeout|network|ECONNRESET/i.test(msg);
      if (!retryable || attempt === 2) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
}

async function ensureUniqueBlogSlug(baseSlug: string): Promise<string> {
  const existingSlugs = new Set<string>();
  for (const b of memoryStore.getBlogs()) {
    if (b.slug) existingSlugs.add(String(b.slug).toLowerCase());
  }
  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db.select({ slug: blogs.slug }).from(blogs),
        8000,
        'Check existing blog slugs'
      );
      for (const r of rows) {
        if (r.slug) existingSlugs.add(String(r.slug).toLowerCase());
      }
    } catch {
      // ignore non-fatal slug check fallback
    }
  }

  let candidate = sanitizeSlug(baseSlug);
  if (!existingSlugs.has(candidate)) return candidate;
  let counter = 2;
  while (existingSlugs.has(`${candidate}-${counter}`)) {
    counter++;
  }
  return `${candidate}-${counter}`;
}

function pickBalancedNextPending<T extends { language?: string | null; priority: number; createdAt: string }>(
  pendingSorted: T[],
  lastGeneratedLanguage: BlogLanguage | null,
  languageRotationEnabled: boolean
): T | null {
  if (pendingSorted.length === 0) return null;
  if (!languageRotationEnabled || !lastGeneratedLanguage) {
    return pendingSorted[0];
  }
  const activeLangs = SUPPORTED_BLOG_LANGUAGES.filter((lang) =>
    pendingSorted.some((row) => normalizeBlogLanguage(row.language) === lang)
  );
  if (activeLangs.length <= 1) {
    return pendingSorted[0];
  }
  const lastIdx = activeLangs.indexOf(lastGeneratedLanguage);
  const nextLang = activeLangs[(lastIdx + 1) % activeLangs.length];
  return pendingSorted.find((row) => normalizeBlogLanguage(row.language) === nextLang) || pendingSorted[0];
}

async function lockNextPendingQueueItem(
  uploadsDir: string,
  specificQueueId?: string,
  languageRotationEnabled = true,
  eligibleLanguages?: Set<BlogLanguage> | null
): Promise<{ item: BlogKeywordQueueItem | null; skippedByLanguageCap: boolean }> {
  const now = new Date().toISOString();
  const staleCutoffIso = new Date(Date.now() - STALE_GENERATING_MS).toISOString();

  if (isDbConnected() && db) {
    try {
      // Recover any rows stuck in GENERATING for >15 min
      await withDbTimeout(
        db
          .update(blogKeywordQueue)
          .set({ status: 'PENDING', updatedAt: now })
          .where(
            and(
              eq(blogKeywordQueue.status, 'GENERATING'),
              sql`${blogKeywordQueue.updatedAt} < ${staleCutoffIso}`
            )
          ),
        8000,
        'Recover stale GENERATING rows'
      );

      let target: any | null = null;
      let skippedByLanguageCap = false;
      if (specificQueueId) {
        const candidates = await withDbTimeout(
          db
            .select()
            .from(blogKeywordQueue)
            .where(eq(blogKeywordQueue.id, specificQueueId))
            .limit(1),
          8000,
          'Select specific keyword row'
        );
        target = candidates[0] || null;
      } else {
        const pendingRows = await withDbTimeout(
          db
            .select()
            .from(blogKeywordQueue)
            .where(eq(blogKeywordQueue.status, 'PENDING'))
            .orderBy(desc(blogKeywordQueue.priority), asc(blogKeywordQueue.createdAt))
            .limit(150),
          8000,
          'Select PENDING keyword rows'
        );
        const filteredPending = eligibleLanguages
          ? pendingRows.filter((row) => eligibleLanguages.has(normalizeBlogLanguage(row.language)))
          : pendingRows;
        if (pendingRows.length > 0 && filteredPending.length === 0) {
          skippedByLanguageCap = true;
        }
        let lastLang: BlogLanguage | null = null;
        if (languageRotationEnabled && filteredPending.length > 1) {
          const recentDone = await withDbTimeout(
            db
              .select({ language: blogKeywordQueue.language, status: blogKeywordQueue.status })
              .from(blogKeywordQueue)
              .orderBy(desc(blogKeywordQueue.updatedAt))
              .limit(10),
            6000,
            'Read last generated language for rotation'
          );
          const lastGenerated = recentDone.find(
            (r) => r.status === 'PUBLISHED' || r.status === 'DRAFT_READY'
          );
          if (lastGenerated) {
            lastLang = normalizeBlogLanguage(lastGenerated.language);
          }
        }
        target = pickBalancedNextPending(filteredPending, lastLang, languageRotationEnabled);
      }

      if (!target) return { item: null, skippedByLanguageCap };
      if (target.status === 'GENERATING') {
        throw new Error('Selected keyword row is already generating.');
      }

      // Atomic lock: only lock if status still matches target.status
      const locked = await withDbTimeout(
        db
          .update(blogKeywordQueue)
          .set({ status: 'GENERATING', errorLog: null, updatedAt: now })
          .where(and(eq(blogKeywordQueue.id, target.id), eq(blogKeywordQueue.status, target.status)))
          .returning(),
        8000,
        'Lock keyword row to GENERATING'
      );
      if (locked.length === 0) return { item: null, skippedByLanguageCap: false };
      const r = locked[0];
      return {
        skippedByLanguageCap: false,
        item: {
          id: r.id,
          focusKeyword: r.focusKeyword,
          shortTail: r.shortTail,
          longTail: r.longTail,
          semanticLsi: r.semanticLsi,
          clusterName: r.clusterName,
          language: normalizeBlogLanguage((r as any).language),
          targetCountry: (r as any).targetCountry || null,
          targetServiceUrl: r.targetServiceUrl,
          priority: r.priority,
          status: 'GENERATING',
          blogPostId: r.blogPostId,
          imagePrompt: r.imagePrompt,
          errorLog: null,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        },
      };
    } catch (err: any) {
      if (err?.message?.includes('already generating')) throw err;
      console.warn('[AutoBlog] Notice locking row in DB:', err?.message || err);
    }
  }

  // Fallback lock
  const fallback = readFallbackStore(uploadsDir);
  for (const row of fallback.queue) {
    if (row.status === 'GENERATING' && row.updatedAt < staleCutoffIso) {
      row.status = 'PENDING';
      row.updatedAt = now;
    }
  }
  let chosen: BlogKeywordQueueItem | null = null;
  let skippedByLanguageCap = false;
  if (specificQueueId) {
    chosen = fallback.queue.find((r) => r.id === specificQueueId) || null;
  } else {
    const pendingSorted = fallback.queue
      .filter((r) => r.status === 'PENDING')
      .sort((a, b) => b.priority - a.priority || a.createdAt.localeCompare(b.createdAt));
    const filteredPending = eligibleLanguages
      ? pendingSorted.filter((row) => eligibleLanguages.has(normalizeBlogLanguage((row as any).language)))
      : pendingSorted;
    if (pendingSorted.length > 0 && filteredPending.length === 0) {
      skippedByLanguageCap = true;
    }
    const lastGenerated = [...fallback.queue]
      .filter((r) => r.status === 'PUBLISHED' || r.status === 'DRAFT_READY')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    const lastLang = lastGenerated ? normalizeBlogLanguage((lastGenerated as any).language) : null;
    chosen = pickBalancedNextPending(filteredPending, lastLang, languageRotationEnabled);
  }

  if (!chosen) return { item: null, skippedByLanguageCap };
  if (chosen.status === 'GENERATING') {
    throw new Error('Selected keyword row is already generating.');
  }
  chosen.status = 'GENERATING';
  chosen.errorLog = null;
  chosen.updatedAt = now;
  writeFallbackStore(uploadsDir, fallback);
  return {
    skippedByLanguageCap: false,
    item: {
      ...chosen,
      language: normalizeBlogLanguage((chosen as any).language),
      targetCountry: (chosen as any).targetCountry || null,
    },
  };
}

async function finalizeQueueItem(
  uploadsDir: string,
  id: string,
  patch: {
    status: QueueStatus;
    blogPostId?: string | null;
    imagePrompt?: string | null;
    errorLog?: string | null;
    shortTail?: string | null;
    longTail?: string | null;
    semanticLsi?: string | null;
  }
): Promise<BlogKeywordQueueItem | null> {
  const now = new Date().toISOString();
  if (isDbConnected() && db) {
    try {
      const updatePayload: Record<string, any> = {
        status: patch.status,
        blogPostId: patch.blogPostId ?? null,
        imagePrompt: patch.imagePrompt ?? null,
        errorLog: patch.errorLog ?? null,
        updatedAt: now,
      };
      if (patch.shortTail) updatePayload.shortTail = patch.shortTail;
      if (patch.longTail) updatePayload.longTail = patch.longTail;
      if (patch.semanticLsi) updatePayload.semanticLsi = patch.semanticLsi;

      const rows = await withDbTimeout(
        db
          .update(blogKeywordQueue)
          .set(updatePayload)
          .where(eq(blogKeywordQueue.id, id))
          .returning(),
        8000,
        'Finalize keyword queue row'
      );
      if (rows.length > 0) {
        const r = rows[0];
        return {
          id: r.id,
          focusKeyword: r.focusKeyword,
          shortTail: r.shortTail,
          longTail: r.longTail,
          semanticLsi: r.semanticLsi,
          clusterName: r.clusterName,
          language: normalizeBlogLanguage((r as any).language),
          targetCountry: (r as any).targetCountry || null,
          targetServiceUrl: r.targetServiceUrl,
          priority: r.priority,
          status: normalizeQueueStatus(r.status),
          blogPostId: r.blogPostId,
          imagePrompt: r.imagePrompt,
          errorLog: r.errorLog,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        };
      }
    } catch (err: any) {
      console.warn('[AutoBlog] Notice finalizing queue row in DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  const idx = fallback.queue.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  fallback.queue[idx] = {
    ...fallback.queue[idx],
    status: patch.status,
    blogPostId: patch.blogPostId !== undefined ? patch.blogPostId : fallback.queue[idx].blogPostId,
    imagePrompt: patch.imagePrompt !== undefined ? patch.imagePrompt : fallback.queue[idx].imagePrompt,
    errorLog: patch.errorLog !== undefined ? patch.errorLog : null,
    shortTail: patch.shortTail || fallback.queue[idx].shortTail,
    longTail: patch.longTail || fallback.queue[idx].longTail,
    semanticLsi: patch.semanticLsi || fallback.queue[idx].semanticLsi,
    updatedAt: now,
  };
  writeFallbackStore(uploadsDir, fallback);
  return fallback.queue[idx];
}

export async function runAutoBlogJob(
  hooks: AutoBlogJobHooks,
  options?: {
    queueId?: string;
    bypassDailyLimit?: boolean;
    publishImmediately?: boolean;
    triggeredBy?: string;
  }
): Promise<AutoBlogGenerationResult> {
  const settings = await getAutoBlogSettings(hooks.uploadsDir);

  if (!options?.bypassDailyLimit && settings.generatedToday >= settings.dailyPostLimit) {
    return {
      success: true,
      skipped: true,
      reason: `Daily post limit reached (${settings.generatedToday}/${settings.dailyPostLimit}).`,
    };
  }

  // Enforce per-language daily campaign caps on automated/non-bypass runs
  let eligibleLanguages: Set<BlogLanguage> | null = null;
  if (!options?.bypassDailyLimit && !options?.queueId) {
    eligibleLanguages = new Set<BlogLanguage>();
    const limits = settings.editorialRules.perLanguageDailyLimits || DEFAULT_PER_LANGUAGE_DAILY_LIMITS;
    for (const lang of SUPPORTED_BLOG_LANGUAGES) {
      const cap = limits[lang] ?? DEFAULT_PER_LANGUAGE_DAILY_LIMITS[lang];
      const used = settings.generatedTodayByLanguage?.[lang] || 0;
      if (cap > 0 && used < cap) {
        eligibleLanguages.add(lang);
      }
    }
  }

  const lockResult = await lockNextPendingQueueItem(
    hooks.uploadsDir,
    options?.queueId,
    settings.editorialRules.languageRotationEnabled,
    eligibleLanguages
  );
  const lockedItem = lockResult.item;
  if (!lockedItem) {
    return {
      success: true,
      skipped: true,
      reason: options?.queueId
        ? 'Queue item not found.'
        : lockResult.skippedByLanguageCap
          ? 'Per-language daily campaign limit reached (or paused at 0) for all pending language campaigns. Resumes tomorrow.'
          : 'No PENDING keywords in queue.',
    };
  }

  try {
    const rules = settings.editorialRules;
    const articleLanguage: BlogLanguage = normalizeBlogLanguage(lockedItem.language);
    const verifiedLinks = await getVerifiedInternalLinks(lockedItem, rules);
    const article = await generateArticleWithGemini(lockedItem, verifiedLinks, rules);
    const uniqueSlug = await ensureUniqueBlogSlug(article.slug);

    // Pick the best topic-matched $0 graphical cover from the curated/uploaded cover library (zero paid AI image calls)
    const selectedCover = selectCoverImageForBlog(
      hooks.uploadsDir,
      lockedItem,
      article.category,
      article.title
    );
    const coverImageUrl = selectedCover.url;

    const now = new Date().toISOString();
    const blogStatus: AutoBlogMode =
      options?.publishImmediately === true
        ? 'PUBLISHED'
        : options?.publishImmediately === false
          ? 'DRAFT'
          : settings.autoBlogMode;
    const queueFinalStatus: QueueStatus = blogStatus === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT_READY';
    const blogId = generateCuidLikeId('blog');

    const newBlog = {
      id: blogId,
      adminId: options?.triggeredBy || 'system_autoblog',
      title: article.title,
      seoTitle: article.seoTitle,
      slug: uniqueSlug,
      excerpt: article.excerpt,
      content: article.content,
      author: 'University Tutors Editorial Team',
      image: coverImageUrl,
      imageUrl: coverImageUrl,
      altText: `${article.title} — editorial academic illustration`,
      category: article.category,
      tags: article.tags,
      readTime: article.readTime,
      featured: false,
      status: blogStatus,
      language: articleLanguage,
      translationGroupId: null,
      metaDescription: article.metaDescription,
      focusKeyword: lockedItem.focusKeyword,
      shortTailKeywords: article.shortTailKeywords.join(', '),
      longTailKeywords: article.longTailKeywords.join(', '),
      lsiKeywords: article.lsiKeywords.join(', '),
      nlpEntities: article.nlpEntities.join(', '),
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    // Save into PostgreSQL first (when connected), then hydrate memoryStore + disk backup so posts stay live immediately
    if (isDbConnected() && db) {
      await withDbTimeout(
        db.insert(blogs).values({
          id: newBlog.id,
          adminId: newBlog.adminId,
          title: newBlog.title,
          seoTitle: newBlog.seoTitle,
          slug: newBlog.slug,
          excerpt: newBlog.excerpt,
          content: newBlog.content,
          author: newBlog.author,
          image: newBlog.image,
          altText: newBlog.altText,
          category: newBlog.category,
          tags: JSON.stringify(newBlog.tags),
          readTime: newBlog.readTime,
          featured: newBlog.featured,
          status: newBlog.status,
          language: newBlog.language,
          translationGroupId: newBlog.translationGroupId,
          metaDescription: newBlog.metaDescription,
          focusKeyword: newBlog.focusKeyword,
          shortTailKeywords: newBlog.shortTailKeywords,
          longTailKeywords: newBlog.longTailKeywords,
          lsiKeywords: newBlog.lsiKeywords,
          nlpEntities: newBlog.nlpEntities,
          publishedAt: newBlog.publishedAt,
          createdAt: newBlog.createdAt,
          updatedAt: newBlog.updatedAt,
        }),
        12000,
        'Insert auto-generated blog post'
      );
    }
    memoryStore.setBlog(newBlog);
    savePersistedAutoBlog(hooks.uploadsDir, newBlog);

    const updatedQueueItem = await finalizeQueueItem(hooks.uploadsDir, lockedItem.id, {
      status: queueFinalStatus,
      blogPostId: newBlog.id,
      imagePrompt: `Library cover: ${selectedCover.label} (${selectedCover.url})`,
      errorLog: null,
      shortTail: lockedItem.shortTail || newBlog.shortTailKeywords,
      longTail: lockedItem.longTail || newBlog.longTailKeywords,
      semanticLsi: lockedItem.semanticLsi || newBlog.lsiKeywords,
    });

    const canonicalPath = getBlogCanonicalPath(newBlog);
    const fullUrl = `https://university-tutors.com${canonicalPath}`;

    // Revalidate & eagerly rebuild sitemap cache immediately, verify live route, and ping IndexNow if PUBLISHED
    hooks.invalidateSitemapCache();
    let indexNowQueued = false;
    let syndicationQueuedCount = 0;
    let liveVerification: AutoBlogLiveVerification | undefined;

    if (blogStatus === 'PUBLISHED') {
      let inSitemap = false;
      let liveVerified = true;
      if (hooks.onBlogPublishedLive) {
        try {
          const verified = await hooks.onBlogPublishedLive(newBlog);
          inSitemap = verified.inSitemap;
          liveVerified = verified.liveVerified;
        } catch (verifyErr: any) {
          console.warn('[AutoBlog] Non-fatal live sitemap warmup notice:', verifyErr?.message || verifyErr);
        }
      }
      try {
        const indexRes = await Promise.race([
          submitToIndexNow([canonicalPath, '/blog', '/blog/rss.xml', '/sitemap.xml', '/sitemap-1.xml'], {
            force: true,
            reason: 'auto_blog_published',
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3500)),
        ]);
        if (indexRes) {
          indexNowQueued = Boolean(indexRes.submitted);
        } else {
          queueIndexNowSubmission([canonicalPath, '/blog', '/blog/rss.xml'], 'auto_blog_published');
          indexNowQueued = true;
        }
      } catch (indexErr: any) {
        console.warn('[AutoBlog] Non-fatal IndexNow ping notice:', indexErr?.message || indexErr);
      }
      try {
        const queuedJobs = enqueueSyndicationForBlog(hooks.uploadsDir, newBlog);
        syndicationQueuedCount = queuedJobs.length;
      } catch (synErr: any) {
        console.warn('[AutoBlog] Non-fatal syndication enqueue notice:', synErr?.message || synErr);
      }
      liveVerification = {
        isLive: liveVerified,
        inSitemap,
        indexNowSubmitted: indexNowQueued,
        fullUrl,
        rssFeedUrl: 'https://university-tutors.com/blog/rss.xml',
        sitemapUrl: 'https://university-tutors.com/sitemap.xml',
      };
    }

    if (hooks.logAudit) {
      try {
        await hooks.logAudit(
          'AUTO_BLOG_GENERATE',
          `${blogStatus === 'PUBLISHED' ? 'Published LIVE' : 'Drafted'} [${articleLanguage.toUpperCase()}] auto-blog "${newBlog.title}" (${canonicalPath}) for keyword "${lockedItem.focusKeyword}"${
            liveVerification?.inSitemap ? ' • Sitemap rebuilt' : ''
          }${indexNowQueued ? ' • IndexNow pinged' : ''}${
            syndicationQueuedCount > 0 ? ` • queued for ${syndicationQueuedCount} external platform(s)` : ''
          }`
        );
      } catch {
        // non-fatal audit log error
      }
    }

    return {
      success: true,
      queueItem: updatedQueueItem
        ? { ...updatedQueueItem, blogSlug: uniqueSlug, blogTitle: newBlog.title, blogStatus }
        : undefined,
      blog: {
        id: newBlog.id,
        title: newBlog.title,
        seoTitle: newBlog.seoTitle,
        slug: uniqueSlug,
        canonicalPath,
        language: articleLanguage,
        status: blogStatus,
        image: coverImageUrl,
      },
      indexNowQueued,
      syndicationQueuedCount,
      liveVerification,
    };
  } catch (err: any) {
    const errMsg = formatGeminiErrorMessage(err);
    console.error(`[AutoBlog] Generation failed for "${lockedItem.focusKeyword}":`, errMsg);
    const failedItem = await finalizeQueueItem(hooks.uploadsDir, lockedItem.id, {
      status: 'FAILED',
      errorLog: errMsg,
    });
    return {
      success: false,
      queueItem: failedItem || undefined,
      error: errMsg,
    };
  }
}

/**
 * Promotes a single DRAFT_READY queue item (or draft blog ID) to PUBLISHED immediately,
 * updates DB + memoryStore + disk backup, eagerly rebuilds the sitemap, and pings IndexNow.
 */
export async function publishAutoBlogDraftNow(
  hooks: AutoBlogJobHooks,
  queueOrBlogId: string
): Promise<{
  success: boolean;
  blog?: { id: string; title: string; slug: string; canonicalPath: string; status: 'PUBLISHED' };
  liveVerification?: AutoBlogLiveVerification;
  error?: string;
}> {
  const targetId = String(queueOrBlogId || '').trim();
  if (!targetId) {
    return { success: false, error: 'Missing blog or queue ID.' };
  }

  const queueItems = await listKeywordQueue(hooks.uploadsDir);
  const queueRow = queueItems.find(
    (q) => q.id === targetId || q.blogPostId === targetId
  );
  const blogId = queueRow?.blogPostId || targetId;

  let blogRecord: Record<string, any> | null = null;
  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db.select().from(blogs).where(eq(blogs.id, blogId)).limit(1),
        8000,
        'Find draft blog to publish live'
      );
      if (rows.length > 0) blogRecord = rows[0];
    } catch (err: any) {
      console.warn('[AutoBlog] Notice looking up draft blog in DB:', err?.message || err);
    }
  }
  if (!blogRecord) {
    blogRecord =
      memoryStore.getBlogById(blogId) ||
      loadPersistedAutoBlogs(hooks.uploadsDir).find((b) => String(b.id) === String(blogId)) ||
      null;
  }

  if (!blogRecord) {
    return { success: false, error: 'Draft blog post not found.' };
  }

  const now = new Date().toISOString();
  const publishedBlog: Record<string, any> = {
    ...blogRecord,
    status: 'PUBLISHED',
    isPublished: true,
    publishedAt: blogRecord.publishedAt || now,
    updatedAt: now,
  };

  if (isDbConnected() && db) {
    try {
      await withDbTimeout(
        db
          .update(blogs)
          .set({
            status: 'PUBLISHED',
            publishedAt: publishedBlog.publishedAt,
            updatedAt: now,
          })
          .where(eq(blogs.id, blogId)),
        8000,
        'Publish draft blog live'
      );
    } catch (err: any) {
      console.warn('[AutoBlog] Notice updating blog status to PUBLISHED in DB:', err?.message || err);
    }
  }

  memoryStore.setBlog(publishedBlog as any);
  savePersistedAutoBlog(hooks.uploadsDir, publishedBlog);

  if (queueRow) {
    await finalizeQueueItem(hooks.uploadsDir, queueRow.id, {
      status: 'PUBLISHED',
      blogPostId: blogId,
      errorLog: null,
    });
  }

  const canonicalPath = getBlogCanonicalPath(publishedBlog as any);
  const fullUrl = `https://university-tutors.com${canonicalPath}`;

  hooks.invalidateSitemapCache();
  let inSitemap = false;
  let liveVerified = true;
  if (hooks.onBlogPublishedLive) {
    try {
      const verified = await hooks.onBlogPublishedLive(publishedBlog);
      inSitemap = verified.inSitemap;
      liveVerified = verified.liveVerified;
    } catch {
      // non-fatal
    }
  }

  let indexNowSubmitted = false;
  try {
    const res = await Promise.race([
      submitToIndexNow([canonicalPath, '/blog', '/blog/rss.xml', '/sitemap.xml', '/sitemap-1.xml'], {
        force: true,
        reason: 'auto_blog_draft_published_live',
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 3500)),
    ]);
    indexNowSubmitted = res ? Boolean(res.submitted) : true;
  } catch {
    indexNowSubmitted = false;
  }

  if (hooks.logAudit) {
    try {
      await hooks.logAudit(
        'AUTO_BLOG_PUBLISH_LIVE',
        `Published draft blog LIVE: "${publishedBlog.title}" (${canonicalPath})`
      );
    } catch {
      // non-fatal
    }
  }

  return {
    success: true,
    blog: {
      id: String(publishedBlog.id),
      title: String(publishedBlog.title),
      slug: String(publishedBlog.slug || ''),
      canonicalPath,
      status: 'PUBLISHED',
    },
    liveVerification: {
      isLive: liveVerified,
      inSitemap,
      indexNowSubmitted,
      fullUrl,
      rssFeedUrl: 'https://university-tutors.com/blog/rss.xml',
      sitemapUrl: 'https://university-tutors.com/sitemap.xml',
    },
  };
}

/**
 * Publishes all DRAFT_READY auto-blogs (and any DRAFT posts in DB/memoryStore) live in one batch.
 */
export async function publishAllAutoBlogDraftsNow(
  hooks: AutoBlogJobHooks
): Promise<{
  success: boolean;
  publishedCount: number;
  urls: string[];
}> {
  const queueItems = await listKeywordQueue(hooks.uploadsDir, 'DRAFT_READY');
  const seenBlogIds = new Set<string>();
  const candidateTargets: string[] = [];
  for (const item of queueItems) {
    if (item.blogPostId && !seenBlogIds.has(item.blogPostId)) {
      seenBlogIds.add(item.blogPostId);
      candidateTargets.push(item.id);
    }
  }

  if (isDbConnected() && db) {
    try {
      const draftRows = await withDbTimeout(
        db.select({ id: blogs.id }).from(blogs).where(eq(blogs.status, 'DRAFT')),
        8000,
        'List all draft blogs for bulk live publish'
      );
      for (const r of draftRows) {
        if (r.id && !seenBlogIds.has(r.id)) {
          seenBlogIds.add(r.id);
          candidateTargets.push(r.id);
        }
      }
    } catch {
      // ignore
    }
  }

  for (const memBlog of memoryStore.getBlogs()) {
    if (
      memBlog.id &&
      String((memBlog as any).status || '').toUpperCase() === 'DRAFT' &&
      !seenBlogIds.has(memBlog.id)
    ) {
      seenBlogIds.add(memBlog.id);
      candidateTargets.push(memBlog.id);
    }
  }

  const publishedUrls: string[] = [];
  for (const cid of candidateTargets) {
    const res = await publishAutoBlogDraftNow(hooks, cid);
    if (res.success && res.blog) {
      publishedUrls.push(`https://university-tutors.com${res.blog.canonicalPath}`);
    }
  }

  const uniqueUrls = Array.from(new Set(publishedUrls));
  return {
    success: true,
    publishedCount: uniqueUrls.length,
    urls: uniqueUrls,
  };
}

// ==========================================
// BUILT-IN AUTOMATIC AUTO-BLOG SCHEDULER
// Runs directly inside the server process so queued PENDING keywords
// automatically publish on schedule without needing an external crontab.
// ==========================================
interface InternalSchedulerState {
  started: boolean;
  runningNow: boolean;
  lastRunAtMs: number | null;
  nextPlannedAtMs: number | null;
  lastStatus: AutoBlogSchedulerStatus['lastStatus'];
  lastMessage: string;
}

const schedulerState: InternalSchedulerState = {
  started: false,
  runningNow: false,
  lastRunAtMs: null,
  nextPlannedAtMs: null,
  lastStatus: 'idle',
  lastMessage: 'Waiting for scheduled run.',
};

let schedulerIntervalHandle: ReturnType<typeof setInterval> | null = null;
let schedulerBootTimeoutHandle: ReturnType<typeof setTimeout> | null = null;

function buildSchedulerStatusSnapshot(rules: AutoBlogEditorialRules): AutoBlogSchedulerStatus {
  const geminiKeyConfigured = Boolean((process.env.GEMINI_API_KEY || '').trim());
  const intervalMs = Math.max(10, Math.min(1440, rules.scheduleIntervalMinutes || 60)) * 60 * 1000;
  let nextRunAt: string | null = null;
  if (rules.autoScheduleEnabled && schedulerState.started && geminiKeyConfigured) {
    const targetMs = schedulerState.lastRunAtMs
      ? schedulerState.lastRunAtMs + intervalMs
      : schedulerState.nextPlannedAtMs || Date.now() + 60_000;
    nextRunAt = new Date(Math.max(Date.now(), targetMs)).toISOString();
  }
  return {
    started: schedulerState.started,
    enabled: rules.autoScheduleEnabled,
    intervalMinutes: rules.scheduleIntervalMinutes,
    runningNow: schedulerState.runningNow,
    geminiKeyConfigured,
    lastRunAt: schedulerState.lastRunAtMs ? new Date(schedulerState.lastRunAtMs).toISOString() : null,
    lastStatus: schedulerState.lastStatus,
    lastMessage: !geminiKeyConfigured
      ? 'Set GEMINI_API_KEY in server environment to activate automatic publishing.'
      : !rules.autoScheduleEnabled
        ? 'Automatic publishing is paused.'
        : schedulerState.lastMessage,
    nextRunAt,
  };
}

export async function loadBlogRecordForSyndication(blogId: string): Promise<SyndicationBlogInput | null> {
  const mem = memoryStore.getBlogs().find((b) => String(b.id) === String(blogId));
  if (mem) {
    return {
      id: String(mem.id),
      title: mem.title || '',
      seoTitle: mem.seoTitle || mem.title || '',
      slug: mem.slug || null,
      excerpt: mem.excerpt || null,
      content: mem.content || '',
      category: mem.category || null,
      tags: Array.isArray(mem.tags) ? mem.tags : [],
      image: mem.image || null,
      focusKeyword: mem.focusKeyword || null,
      shortTailKeywords: mem.shortTailKeywords || null,
      longTailKeywords: mem.longTailKeywords || null,
      lsiKeywords: mem.lsiKeywords || null,
      nlpEntities: mem.nlpEntities || null,
      language: normalizeBlogLanguage(mem.language),
      status: mem.status || null,
    };
  }
  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db.select().from(blogs).where(eq(blogs.id, blogId)).limit(1),
        8000,
        'Load blog record for syndication'
      );
      if (rows.length > 0) {
        const b = rows[0];
        let parsedTags: string[] = [];
        try {
          if (typeof b.tags === 'string') parsedTags = JSON.parse(b.tags);
          else if (Array.isArray(b.tags)) parsedTags = b.tags as unknown as string[];
        } catch {
          parsedTags = [];
        }
        return {
          id: String(b.id),
          title: b.title || '',
          seoTitle: b.seoTitle || b.title || '',
          slug: b.slug || null,
          excerpt: b.excerpt || null,
          content: b.content || '',
          category: b.category || null,
          tags: parsedTags,
          image: b.image || null,
          focusKeyword: b.focusKeyword || null,
          shortTailKeywords: b.shortTailKeywords || null,
          longTailKeywords: b.longTailKeywords || null,
          lsiKeywords: b.lsiKeywords || null,
          nlpEntities: b.nlpEntities || null,
          language: normalizeBlogLanguage(b.language),
          status: b.status || null,
        };
      }
    } catch {
      return null;
    }
  }
  return null;
}

async function runSchedulerTick(hooks: AutoBlogJobHooks, isStartupTick = false): Promise<void> {
  // Always drain any due delayed external syndication jobs (even if Auto-Blog generation is paused/at daily cap)
  try {
    await processDueSyndicationJobs(hooks.uploadsDir, loadBlogRecordForSyndication, 3);
  } catch (synTickErr: any) {
    console.warn('[AutoBlog Scheduler] Syndication tick notice:', synTickErr?.message || synTickErr);
  }

  if (schedulerState.runningNow) return;

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!geminiKey) {
    schedulerState.lastStatus = 'skipped';
    schedulerState.lastMessage = 'GEMINI_API_KEY is not configured on the server.';
    return;
  }

  let settings: AutoBlogSettingsRecord;
  try {
    settings = await getAutoBlogSettings(hooks.uploadsDir);
  } catch (err: any) {
    console.warn('[AutoBlog Scheduler] Could not load settings:', err?.message || err);
    return;
  }

  if (!settings.editorialRules.autoScheduleEnabled) {
    return;
  }

  const intervalMs = Math.max(10, Math.min(1440, settings.editorialRules.scheduleIntervalMinutes || 60)) * 60 * 1000;
  const nowMs = Date.now();
  if (!isStartupTick && schedulerState.lastRunAtMs && nowMs - schedulerState.lastRunAtMs < intervalMs) {
    return;
  }

  if (settings.generatedToday >= settings.dailyPostLimit) {
    schedulerState.lastStatus = 'skipped';
    schedulerState.lastMessage = `Daily limit reached (${settings.generatedToday}/${settings.dailyPostLimit}). Resumes tomorrow.`;
    schedulerState.nextPlannedAtMs = nowMs + intervalMs;
    return;
  }

  // Peek if there is at least 1 PENDING keyword before locking
  let pendingCount = 0;
  try {
    const pendingRows = await listKeywordQueue(hooks.uploadsDir, 'PENDING');
    pendingCount = pendingRows.length;
  } catch {
    return;
  }
  if (pendingCount === 0) {
    schedulerState.lastStatus = 'idle';
    schedulerState.lastMessage = 'Active — waiting for PENDING keywords in queue.';
    schedulerState.nextPlannedAtMs = nowMs + intervalMs;
    return;
  }

  schedulerState.runningNow = true;
  schedulerState.lastRunAtMs = nowMs;
  schedulerState.nextPlannedAtMs = nowMs + intervalMs;

  try {
    console.log(`[AutoBlog Scheduler] Running automatic blog generation (${pendingCount} pending, ${settings.generatedToday}/${settings.dailyPostLimit} today)...`);
    const result = await runAutoBlogJob(hooks, {
      bypassDailyLimit: false,
      triggeredBy: 'system_auto_scheduler',
    });

    if (result.success && result.blog) {
      schedulerState.lastStatus = result.blog.status === 'PUBLISHED' ? 'published' : 'drafted';
      schedulerState.lastMessage = `${result.blog.status === 'PUBLISHED' ? 'Published' : 'Drafted'} "${result.blog.title}" automatically.`;
      console.log(`[AutoBlog Scheduler] ${schedulerState.lastMessage}`);
    } else if (result.skipped) {
      schedulerState.lastStatus = 'skipped';
      schedulerState.lastMessage = result.reason || 'Skipped scheduled run.';
    } else {
      schedulerState.lastStatus = 'error';
      schedulerState.lastMessage = result.error || 'Auto-generation failed.';
      console.warn(`[AutoBlog Scheduler] Error: ${schedulerState.lastMessage}`);
    }
  } catch (err: any) {
    schedulerState.lastStatus = 'error';
    schedulerState.lastMessage = formatGeminiErrorMessage(err);
    console.warn('[AutoBlog Scheduler] Tick error:', schedulerState.lastMessage);
  } finally {
    schedulerState.runningNow = false;
  }
}

export function startAutoBlogScheduler(hooks: AutoBlogJobHooks): void {
  if (schedulerState.started) return;
  schedulerState.started = true;
  const initialDelayMs = 45_000;
  schedulerState.nextPlannedAtMs = Date.now() + initialDelayMs;
  schedulerState.lastMessage = 'Automatic scheduler active — checking queue every minute.';

  // Run an initial check 45 seconds after server startup so queued keywords begin publishing automatically
  schedulerBootTimeoutHandle = setTimeout(() => {
    void runSchedulerTick(hooks, true);
  }, initialDelayMs);
  if (typeof schedulerBootTimeoutHandle.unref === 'function') {
    schedulerBootTimeoutHandle.unref();
  }

  // Check every 60 seconds whether the configured interval has elapsed
  schedulerIntervalHandle = setInterval(() => {
    void runSchedulerTick(hooks, false);
  }, 60_000);
  if (typeof schedulerIntervalHandle.unref === 'function') {
    schedulerIntervalHandle.unref();
  }

  console.log('[AutoBlog Scheduler] Built-in automatic blog scheduler started.');
}
