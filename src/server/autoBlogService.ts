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
import { getBlogCanonicalPath } from '../utils/blogSlug';
import { queueIndexNowSubmission } from './indexNow';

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
};

export interface AutoBlogSettingsRecord {
  autoBlogMode: AutoBlogMode;
  dailyPostLimit: number;
  editorialRules: AutoBlogEditorialRules;
  updatedAt: string;
  generatedToday: number;
  cronConfigured: boolean;
  aiImageModelConfigured: boolean;
}

export interface KeywordImportInputRow {
  focusKeyword: string;
  shortTail?: string;
  longTail?: string;
  semanticLsi?: string;
  clusterName?: string;
  targetServiceUrl?: string;
  priority?: number | string;
}

export interface AutoBlogJobHooks {
  uploadsDir: string;
  invalidateSitemapCache: () => void;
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
    status: AutoBlogMode;
    image: string;
  };
  indexNowQueued?: boolean;
  error?: string;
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
  content: string;
  imagePrompt: string;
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

export function parseBulkKeywordText(rawText: string): KeywordImportInputRow[] {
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
    headerCells.includes('targetserviceurl');

  // Map column indexes dynamically if header exists, otherwise use positional order
  const colIndex = {
    focusKeyword: 0,
    shortTail: 1,
    longTail: 2,
    semanticLsi: 3,
    clusterName: 4,
    targetServiceUrl: 5,
    priority: 6,
  };

  if (looksLikeHeader) {
    startIndex = 1;
    const findIdx = (names: string[], fallback: number) => {
      const found = headerCells.findIndex((h) => names.includes(h));
      return found >= 0 ? found : fallback;
    };
    colIndex.focusKeyword = findIdx(['focuskeyword', 'keyword', 'primarykeyword', 'topic'], 0);
    colIndex.shortTail = findIdx(['shorttail', 'shorttailkeyword', 'shorttailkeywords'], 1);
    colIndex.longTail = findIdx(['longtail', 'longtailkeyword', 'longtailkeywords'], 2);
    colIndex.semanticLsi = findIdx(['semanticlsi', 'lsi', 'lsikeywords', 'nlp', 'semantic'], 3);
    colIndex.clusterName = findIdx(['clustername', 'cluster', 'category', 'pillar'], 4);
    colIndex.targetServiceUrl = findIdx(['targetserviceurl', 'serviceurl', 'targeturl', 'url'], 5);
    colIndex.priority = findIdx(['priority', 'rank', 'weight'], 6);
  }

  const parsedRows: KeywordImportInputRow[] = [];
  for (let i = startIndex; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delimiter);
    const focusKeyword = (cells[colIndex.focusKeyword] || '').trim();
    if (!focusKeyword) continue;

    parsedRows.push({
      focusKeyword,
      shortTail: cells[colIndex.shortTail] || undefined,
      longTail: cells[colIndex.longTail] || undefined,
      semanticLsi: cells[colIndex.semanticLsi] || undefined,
      clusterName: cells[colIndex.clusterName] || undefined,
      targetServiceUrl: cells[colIndex.targetServiceUrl] || undefined,
      priority: cells[colIndex.priority] || undefined,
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

async function countGeneratedToday(uploadsDir: string): Promise<number> {
  const todayPrefix = getTodayUtcPrefix();
  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db
          .select({
            status: blogKeywordQueue.status,
            blogPostId: blogKeywordQueue.blogPostId,
            updatedAt: blogKeywordQueue.updatedAt,
          })
          .from(blogKeywordQueue),
        8000,
        'Count auto-blog generated today'
      );
      return rows.filter(
        (r) =>
          Boolean(r.blogPostId) &&
          (r.status === 'PUBLISHED' || r.status === 'DRAFT_READY') &&
          String(r.updatedAt || '').startsWith(todayPrefix)
      ).length;
    } catch (err: any) {
      console.warn('[AutoBlog] Notice counting today rows in DB:', err?.message || err);
    }
  }
  const fallback = readFallbackStore(uploadsDir);
  return fallback.queue.filter(
    (r) =>
      Boolean(r.blogPostId) &&
      (r.status === 'PUBLISHED' || r.status === 'DRAFT_READY') &&
      String(r.updatedAt || '').startsWith(todayPrefix)
  ).length;
}

export async function getAutoBlogSettings(uploadsDir: string): Promise<AutoBlogSettingsRecord> {
  const generatedToday = await countGeneratedToday(uploadsDir);
  const cronConfigured = Boolean((process.env.CRON_SECRET || '').trim());
  const aiImageModelConfigured = Boolean(
    (process.env.AUTO_BLOG_IMAGE_MODEL || '').trim() && (process.env.GEMINI_API_KEY || '').trim()
  );

  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db.select().from(autoBlogSettings).where(eq(autoBlogSettings.id, SETTINGS_ROW_ID)).limit(1),
        8000,
        'Read auto-blog settings'
      );
      if (rows.length > 0) {
        return {
          autoBlogMode: rows[0].autoBlogMode === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
          dailyPostLimit: Math.max(1, Math.min(50, rows[0].dailyPostLimit || 3)),
          editorialRules: normalizeEditorialRules(rows[0].editorialRules),
          updatedAt: rows[0].updatedAt,
          generatedToday,
          cronConfigured,
          aiImageModelConfigured,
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
      return {
        autoBlogMode: defaults.autoBlogMode,
        dailyPostLimit: defaults.dailyPostLimit,
        editorialRules: { ...DEFAULT_EDITORIAL_RULES },
        updatedAt: defaults.updatedAt,
        generatedToday,
        cronConfigured,
        aiImageModelConfigured,
      };
    } catch (err: any) {
      console.warn('[AutoBlog] Notice reading settings from DB:', err?.message || err);
    }
  }

  const fallback = readFallbackStore(uploadsDir);
  return {
    autoBlogMode: fallback.settings.autoBlogMode,
    dailyPostLimit: fallback.settings.dailyPostLimit,
    editorialRules: normalizeEditorialRules(fallback.settings.editorialRules),
    updatedAt: fallback.settings.updatedAt,
    generatedToday,
    cronConfigured,
    aiImageModelConfigured,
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
  const filtered = normalizedFilter
    ? fallback.queue.filter((r) => r.status === normalizedFilter)
    : fallback.queue;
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
  const raw = `${item.focusKeyword} ${item.clusterName || ''} ${item.shortTail || ''} ${item.longTail || ''} ${item.semanticLsi || ''}`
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

  // 5. Match Country Online Tutoring Page when geo-relevant
  if (rules.linkCountryPages) {
    const rankedCountries = Object.values(COUNTRY_ONLINE_TUTORING_PAGES)
      .map((country) => {
        const hay = `${country.countryName} ${country.slug} ${(country.citiesList || []).join(' ')}`;
        const score = scoreTextRelevance(hay, tokens);
        return { country, score };
      })
      .filter((entry) => entry.score >= 2)
      .sort((a, b) => b.score - a.score);

    for (const entry of rankedCountries.slice(0, 1)) {
      pushLink(
        entry.country.path || `/online-tutoring-${entry.country.slug}`,
        `Online University Tutoring in ${entry.country.countryName}`,
        'country'
      );
    }
  }

  // 6. Query real published blogs from PostgreSQL (or memoryStore fallback)
  if (rules.linkRelatedBlogs) {
    let liveBlogs: Array<{ id: string; title: string; slug?: string | null; category?: string | null; status?: string | null }> = [];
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
            })
            .from(blogs)
            .where(eq(blogs.status, 'PUBLISHED'))
            .orderBy(desc(blogs.publishedAt))
            .limit(50),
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
      const scoreA = scoreTextRelevance(`${a.title} ${a.category || ''}`, tokens, clusterPhrase);
      const scoreB = scoreTextRelevance(`${b.title} ${b.category || ''}`, tokens, clusterPhrase);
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

/**
 * Generates a crisp 1200x630 2D flat editorial geometric vector PNG (no text overlay)
 * using brand colors (#F97316 orange, #1B2432 navy, warm cream) and writes it strictly
 * inside ${uploadsDir}/blogs/.
 */
async function generateEditorialCoverPng(
  uploadsDir: string,
  slug: string,
  seedText: string
): Promise<string> {
  const blogsDir = path.resolve(uploadsDir, 'blogs');
  fs.mkdirSync(blogsDir, { recursive: true });

  const safeSlug = sanitizeSlug(slug).slice(0, 60);
  const fileName = `autoblog-${safeSlug}-${Date.now()}.png`;
  const targetPath = path.resolve(blogsDir, fileName);
  if (!targetPath.startsWith(blogsDir + path.sep)) {
    throw new Error('Resolved cover image path escaped blogs directory.');
  }

  const hash = crypto.createHash('sha256').update(seedText || slug).digest();
  const variant = hash[0] % 4;
  const cx1 = 220 + (hash[1] % 220);
  const cy1 = 140 + (hash[2] % 180);
  const cx2 = 760 + (hash[3] % 240);
  const cy2 = 240 + (hash[4] % 220);
  const accentOffset = (hash[5] % 90) - 45;

  const palettes = [
    { bg: '#1B2432', surface: '#253247', primary: '#F97316', secondary: '#FB923C', light: '#FFF7ED', mint: '#38BDF8' },
    { bg: '#FFF7ED', surface: '#FFEDD5', primary: '#F97316', secondary: '#1B2432', light: '#FFFFFF', mint: '#EA580C' },
    { bg: '#1B2432', surface: '#2A3950', primary: '#EA580C', secondary: '#FDBA74', light: '#FFF7ED', mint: '#F97316' },
    { bg: '#F8FAFC', surface: '#E2E8F0', primary: '#F97316', secondary: '#1B2432', light: '#FFFFFF', mint: '#FB923C' },
  ];
  const p = palettes[variant];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${p.bg}" />
    <circle cx="${cx2}" cy="${cy2}" r="260" fill="${p.surface}" opacity="0.92" />
    <circle cx="${cx1}" cy="${cy1}" r="175" fill="${p.primary}" opacity="0.16" />
    <rect x="92" y="94" width="430" height="442" rx="34" fill="${p.surface}" />
    <rect x="136" y="148" width="210" height="24" rx="12" fill="${p.primary}" />
    <rect x="136" y="198" width="340" height="16" rx="8" fill="${p.light}" opacity="0.82" />
    <rect x="136" y="232" width="290" height="16" rx="8" fill="${p.light}" opacity="0.55" />
    <rect x="136" y="266" width="318" height="16" rx="8" fill="${p.light}" opacity="0.4" />
    <rect x="136" y="330" width="152" height="152" rx="22" fill="${p.primary}" opacity="0.92" />
    <rect x="312" y="330" width="164" height="66" rx="16" fill="${p.light}" opacity="0.9" />
    <rect x="312" y="416" width="164" height="66" rx="16" fill="${p.secondary}" opacity="0.85" />
    <g transform="translate(${610 + accentOffset}, 106)">
      <rect x="0" y="0" width="470" height="418" rx="36" fill="${p.light}" opacity="0.96" />
      <rect x="44" y="46" width="130" height="130" rx="28" fill="${p.primary}" />
      <circle cx="109" cy="111" r="34" fill="${p.light}" />
      <rect x="204" y="54" width="220" height="22" rx="11" fill="${p.secondary}" opacity="0.9" />
      <rect x="204" y="96" width="180" height="16" rx="8" fill="${p.secondary}" opacity="0.4" />
      <rect x="204" y="128" width="144" height="16" rx="8" fill="${p.primary}" opacity="0.55" />
      <path d="M48 334 L152 246 L246 296 L354 204 L424 252" fill="none" stroke="${p.primary}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="152" cy="246" r="14" fill="${p.secondary}" />
      <circle cx="246" cy="296" r="14" fill="${p.primary}" />
      <circle cx="354" cy="204" r="16" fill="${p.secondary}" />
      <rect x="44" y="362" width="380" height="14" rx="7" fill="${p.secondary}" opacity="0.2" />
    </g>
    <circle cx="1088" cy="116" r="46" fill="${p.primary}" />
    <circle cx="1088" cy="116" r="20" fill="${p.light}" />
  </svg>`;

  const pngBuffer = await sharp(Buffer.from(svg, 'utf8')).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(targetPath, pngBuffer);
  return `/uploads/blogs/${fileName}`;
}

/**
 * Generates and saves a cover image into /uploads/blogs/.
 * When AUTO_BLOG_IMAGE_MODEL is configured in server environment variables (e.g.
 * AUTO_BLOG_IMAGE_MODEL=gemini-3.1-flash-lite-image with a paid GEMINI_API_KEY),
 * calls Gemini's Interactions API image output and saves the decoded PNG/WebP/JPEG directly.
 * Otherwise (or on transient image model failure), renders a crisp 2D flat editorial PNG locally.
 */
async function generateCoverImageForBlog(
  uploadsDir: string,
  slug: string,
  imagePrompt: string,
  focusKeyword: string
): Promise<string> {
  const configuredImageModel = (process.env.AUTO_BLOG_IMAGE_MODEL || '').trim();
  const allowedImageModels = new Set([
    'gemini-3.1-flash-lite-image',
    'gemini-nano-banana-3',
    'gemini-3-pro-image',
  ]);

  if (configuredImageModel && allowedImageModels.has(configuredImageModel) && (process.env.GEMINI_API_KEY || '').trim()) {
    try {
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: configuredImageModel,
        input: `${imagePrompt}. Clean 2D flat editorial vector graphic, modern university education theme, brand palette warm orange (#F97316) and deep navy (#1B2432), strictly no text, no letters, no watermark.`,
        response_format: {
          type: 'image',
          aspect_ratio: '16:9',
        },
        store: false,
      });

      const img = interaction.output_image;
      if (img?.data) {
        const blogsDir = path.resolve(uploadsDir, 'blogs');
        fs.mkdirSync(blogsDir, { recursive: true });
        const mime = (img.mime_type || 'image/png').toLowerCase();
        const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
        const safeSlug = sanitizeSlug(slug).slice(0, 60);
        const fileName = `autoblog-${safeSlug}-${Date.now()}.${ext}`;
        const targetPath = path.resolve(blogsDir, fileName);
        if (!targetPath.startsWith(blogsDir + path.sep)) {
          throw new Error('Resolved AI cover path escaped blogs directory.');
        }
        const rawBytes = Buffer.from(img.data, 'base64');
        fs.writeFileSync(targetPath, rawBytes);
        return `/uploads/blogs/${fileName}`;
      }
    } catch (aiImgErr: any) {
      console.warn(
        '[AutoBlog] AI cover image generation fell back to local editorial PNG:',
        aiImgErr?.message || aiImgErr
      );
    }
  }

  return generateEditorialCoverPng(uploadsDir, slug, `${focusKeyword}|${imagePrompt}`);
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

  const systemInstruction = [
    'You are a senior academic SEO content strategist and university writing editor for University-Tutors.com.',
    'Write authoritative, original, practical, student-focused educational guides that strictly uphold academic integrity (1-on-1 tutoring, rubric analysis, study strategy, writing mentorship — NEVER ghostwriting or cheating).',
    'Output MUST strictly match the requested JSON schema.',
    '',
    'EXACT BLOG STUDIO STRUCTURE & FORMATTING RULES (must match University-Tutors.com blog posts):',
    '- Do NOT start `content` with a `#` H1 heading (the article `title` is already rendered as the sole page H1).',
    '- Opening Hook (2 crisp paragraphs): Introduce the focus keyword naturally in the first 100 words, state the concrete student pain point, and weave in 1 natural early internal link.',
    '- Include an `## Academic Topic & Search Reference` section (right after the introduction or as the second section) with a structured overview of Primary & Short-Tail Keywords, Long-Tail Student Queries, Semantic / LSI Concepts, and NLP Academic Entities (matching our professional academic reference card format).',
    '- Organize the body into 4 to 6 well-structured numbered H2 sections (`## 1. ...`, `## 2. ...`, `## 3. ...`) with clear `###` subheadings and short, scannable paragraphs (2–4 sentences max per paragraph).',
    '- Use bold lead-in bullet points (`- **Concept Name:** clear practical explanation`) for rules, criteria, and checklists.',
    ...calloutInstructions,
    ...checklistInstructions,
    ...faqInstructions,
    '',
    'SITE-WIDE INTERNAL LINKING RULES (CRITICAL):',
    `- Weave ${rules.minInternalLinks} to ${rules.maxInternalLinks} natural Markdown internal links \`[Descriptive Anchor Text](/exact-path)\` distributed evenly across different sections (intro, middle how-to sections, tool/university recommendation, and closing CTA).`,
    '- Use EXCLUSIVELY exact URLs from the VERIFIED SITE PAGES list below. NEVER invent, shorten, modify, or guess any other URL.',
    '- Use natural, descriptive anchor text matching the sentence flow (NEVER generic "click here" or bare URLs).',
    '- Link a balanced mix of site page types when provided (primary target service page, relevant free student tool, university hub/guide, and related published blog article).',
    '- Never stack multiple links in one sentence or dump all links in a single list unless adding a brief resource callout.',
    '',
    'SEO METADATA & IMAGE RULES:',
    '- seoTitle MUST be strictly 60 characters or fewer and include the focus keyword naturally.',
    '- metaDescription MUST be between 140 and 160 characters with a clear student benefit and soft CTA.',
    '- slug MUST be clean lowercase hyphenated English (no slashes, no punctuation).',
    '- imagePrompt MUST describe a clean 2D flat editorial vector graphic suitable for a university blog hero banner with strictly zero text overlay.',
    rules.customInstructions
      ? `\nADDITIONAL EDITORIAL RULES FROM SITE ADMIN:\n${rules.customInstructions}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = [
    'Generate a complete, well-organized University-Tutors.com blog article following our Blog Studio format for this keyword profile:',
    `- Focus Keyword: ${item.focusKeyword}`,
    item.shortTail ? `- Short-Tail Keywords: ${item.shortTail}` : null,
    item.longTail ? `- Long-Tail Keywords (weave naturally into H2/H3 subheadings & body): ${item.longTail}` : null,
    item.semanticLsi ? `- Semantic / NLP LSI Terms: ${item.semanticLsi}` : null,
    item.clusterName ? `- Content Cluster / Pillar: ${item.clusterName}` : null,
    item.targetServiceUrl
      ? `- Primary Conversion URL (MUST be linked naturally in the body or conclusion CTA): ${item.targetServiceUrl}`
      : null,
    '',
    'VERIFIED SITE PAGES FOR INTERNAL LINKING (ONLY use exact URLs from this list):',
    linksListText,
    '',
    `Target length: ${wordMin.toLocaleString()} to ${wordMax.toLocaleString()} words of well-organized, practical university guidance.`,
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
      content: {
        type: 'string',
        description: 'Full Blog Studio formatted Markdown article (no duplicate # H1) with numbered H2/H3 sections, bold lead-in lists, [!IMPORTANT]/[!TIP] callout boxes, horizontal dividers, distributed verified internal links, and a 4-question FAQ section.',
      },
      imagePrompt: {
        type: 'string',
        description: 'Clean 2D flat editorial vector graphic description with zero text overlay.',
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
      'content',
      'imagePrompt',
    ],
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
      const sanitizedContent = enforceVerifiedInternalLinks(
        String(parsed.content).trim(),
        verifiedLinks,
        rules,
        item.targetServiceUrl
      );
      const imagePrompt = String(
        parsed.imagePrompt ||
          `2D flat editorial vector illustration representing ${item.focusKeyword} in warm orange and deep navy tones, minimalist geometric academic composition, no text`
      ).trim();

      return {
        title,
        seoTitle,
        metaDescription,
        slug,
        excerpt,
        category,
        readTime,
        tags,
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

async function lockNextPendingQueueItem(
  uploadsDir: string,
  specificQueueId?: string
): Promise<BlogKeywordQueueItem | null> {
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

      const candidates = await withDbTimeout(
        specificQueueId
          ? db
              .select()
              .from(blogKeywordQueue)
              .where(eq(blogKeywordQueue.id, specificQueueId))
              .limit(1)
          : db
              .select()
              .from(blogKeywordQueue)
              .where(eq(blogKeywordQueue.status, 'PENDING'))
              .orderBy(desc(blogKeywordQueue.priority), asc(blogKeywordQueue.createdAt))
              .limit(1),
        8000,
        'Select next PENDING keyword row'
      );

      if (candidates.length === 0) return null;
      const target = candidates[0];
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
      if (locked.length === 0) return null;
      const r = locked[0];
      return {
        id: r.id,
        focusKeyword: r.focusKeyword,
        shortTail: r.shortTail,
        longTail: r.longTail,
        semanticLsi: r.semanticLsi,
        clusterName: r.clusterName,
        targetServiceUrl: r.targetServiceUrl,
        priority: r.priority,
        status: 'GENERATING',
        blogPostId: r.blogPostId,
        imagePrompt: r.imagePrompt,
        errorLog: null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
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
  const candidates = specificQueueId
    ? fallback.queue.filter((r) => r.id === specificQueueId)
    : fallback.queue
        .filter((r) => r.status === 'PENDING')
        .sort((a, b) => b.priority - a.priority || a.createdAt.localeCompare(b.createdAt));

  if (candidates.length === 0) return null;
  const chosen = candidates[0];
  if (chosen.status === 'GENERATING') {
    throw new Error('Selected keyword row is already generating.');
  }
  chosen.status = 'GENERATING';
  chosen.errorLog = null;
  chosen.updatedAt = now;
  writeFallbackStore(uploadsDir, fallback);
  return { ...chosen };
}

async function finalizeQueueItem(
  uploadsDir: string,
  id: string,
  patch: {
    status: QueueStatus;
    blogPostId?: string | null;
    imagePrompt?: string | null;
    errorLog?: string | null;
  }
): Promise<BlogKeywordQueueItem | null> {
  const now = new Date().toISOString();
  if (isDbConnected() && db) {
    try {
      const rows = await withDbTimeout(
        db
          .update(blogKeywordQueue)
          .set({
            status: patch.status,
            blogPostId: patch.blogPostId ?? null,
            imagePrompt: patch.imagePrompt ?? null,
            errorLog: patch.errorLog ?? null,
            updatedAt: now,
          })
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

  const lockedItem = await lockNextPendingQueueItem(hooks.uploadsDir, options?.queueId);
  if (!lockedItem) {
    return {
      success: true,
      skipped: true,
      reason: options?.queueId
        ? 'Queue item not found.'
        : 'No PENDING keywords in queue.',
    };
  }

  try {
    const rules = settings.editorialRules;
    const verifiedLinks = await getVerifiedInternalLinks(lockedItem, rules);
    const article = await generateArticleWithGemini(lockedItem, verifiedLinks, rules);
    const uniqueSlug = await ensureUniqueBlogSlug(article.slug);

    // Generate cover PNG directly into /uploads/blogs/ (uses configured AI image model if set, else crisp 2D flat editorial PNG)
    let coverImageUrl = 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80';
    try {
      coverImageUrl = await generateCoverImageForBlog(
        hooks.uploadsDir,
        uniqueSlug,
        article.imagePrompt,
        lockedItem.focusKeyword
      );
    } catch (imgErr: any) {
      console.warn('[AutoBlog] Non-fatal editorial cover generation fallback:', imgErr?.message || imgErr);
    }

    const now = new Date().toISOString();
    const blogStatus: AutoBlogMode = settings.autoBlogMode;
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
      language: 'en',
      translationGroupId: null,
      metaDescription: article.metaDescription,
      focusKeyword: lockedItem.focusKeyword,
      shortTailKeywords: lockedItem.shortTail || '',
      longTailKeywords: lockedItem.longTail || '',
      lsiKeywords: lockedItem.semanticLsi || '',
      nlpEntities: lockedItem.clusterName || '',
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    // Save into PostgreSQL first (when connected), then hydrate memoryStore so failed DB writes never leave ghost posts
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

    const updatedQueueItem = await finalizeQueueItem(hooks.uploadsDir, lockedItem.id, {
      status: queueFinalStatus,
      blogPostId: newBlog.id,
      imagePrompt: article.imagePrompt,
      errorLog: null,
    });

    const canonicalPath = getBlogCanonicalPath(newBlog);

    // Revalidate sitemap cache immediately & ping IndexNow (non-blocking) if PUBLISHED
    hooks.invalidateSitemapCache();
    let indexNowQueued = false;
    if (blogStatus === 'PUBLISHED') {
      try {
        queueIndexNowSubmission([canonicalPath, '/blog'], 'auto_blog_published');
        indexNowQueued = true;
      } catch (indexErr: any) {
        console.warn('[AutoBlog] Non-fatal IndexNow ping notice:', indexErr?.message || indexErr);
      }
    }

    if (hooks.logAudit) {
      try {
        await hooks.logAudit(
          'AUTO_BLOG_GENERATE',
          `${blogStatus === 'PUBLISHED' ? 'Published' : 'Drafted'} auto-blog "${newBlog.title}" (${canonicalPath}) for keyword "${lockedItem.focusKeyword}"`
        );
      } catch {
        // non-fatal audit log error
      }
    }

    return {
      success: true,
      queueItem: updatedQueueItem
        ? { ...updatedQueueItem, blogSlug: uniqueSlug, blogTitle: newBlog.title }
        : undefined,
      blog: {
        id: newBlog.id,
        title: newBlog.title,
        seoTitle: newBlog.seoTitle,
        slug: uniqueSlug,
        canonicalPath,
        status: blogStatus,
        image: coverImageUrl,
      },
      indexNowQueued,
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
