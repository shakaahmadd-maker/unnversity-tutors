import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import {
  BLOG_LANGUAGE_META,
  getBlogCanonicalPath,
  normalizeBlogLanguage,
  SUPPORTED_BLOG_LANGUAGES,
} from '../utils/blogSlug';
import type { BlogLanguage } from '../types';

export type SyndicationPlatformId =
  | 'wordpress'
  | 'blogger'
  | 'hashnode'
  | 'devto'
  | 'ghost'
  | 'telegraph'
  | 'webhook';

export type SyndicationContentMode = 'FULL_CANONICAL' | 'SUMMARY_BACKLINK';
export type SyndicationPublishMode = 'DRAFT' | 'PUBLISHED';
export type SyndicationTopicFilter = 'ALL' | 'STEM_TECH' | 'HOMEWORK_EXAMS' | 'CUSTOM';
export type SyndicationLanguageFilter = 'ALL' | BlogLanguage;
export type SyndicationJobStatus =
  | 'SCHEDULED'
  | 'PROCESSING'
  | 'PUBLISHED'
  | 'DRAFTED'
  | 'SKIPPED'
  | 'FAILED';

export interface SyndicationPlatformConfig {
  id: SyndicationPlatformId;
  enabled: boolean;
  publishMode: SyndicationPublishMode;
  contentMode: SyndicationContentMode;
  delayMinutes: number;
  dailyLimit: number;
  topicFilter: SyndicationTopicFilter;
  languageFilter: SyndicationLanguageFilter;
  customFilterKeywords: string;
}

export interface SyndicationPlatformStatus extends SyndicationPlatformConfig {
  name: string;
  tagline: string;
  supportsCanonical: boolean;
  supportsDraft: boolean;
  configured: boolean;
  envHints: string[];
  sentToday: number;
  destinationLabel: string | null;
}

export interface SyndicationJobRecord {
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
  updatedAt: string;
}

export interface SyndicationBlogInput {
  id: string;
  title: string;
  seoTitle?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  content: string;
  category?: string | null;
  tags?: string[] | null;
  image?: string | null;
  focusKeyword?: string | null;
  shortTailKeywords?: string | null;
  longTailKeywords?: string | null;
  lsiKeywords?: string | null;
  nlpEntities?: string | null;
  language?: BlogLanguage | string | null;
  status?: string | null;
}

export interface SyndicationStoreFile {
  autoSyndicateOnPublish: boolean;
  platforms: Record<SyndicationPlatformId, SyndicationPlatformConfig>;
  jobs: SyndicationJobRecord[];
  updatedAt: string;
}

interface PlatformDefinition {
  id: SyndicationPlatformId;
  name: string;
  tagline: string;
  supportsCanonical: boolean;
  supportsDraft: boolean;
  envHints: string[];
  defaults: Omit<SyndicationPlatformConfig, 'id'>;
}

const SYNDICATION_MODEL = 'gemini-3.5-flash-lite';
const PRIMARY_SITE_URL = 'https://university-tutors.com';

const PLATFORM_DEFINITIONS: PlatformDefinition[] = [
  {
    id: 'wordpress',
    name: 'WordPress',
    tagline: 'Official REST API with Application Password (full article or backlink summary).',
    supportsCanonical: true,
    supportsDraft: true,
    envHints: ['SYNDICATION_WP_URL', 'SYNDICATION_WP_USERNAME', 'SYNDICATION_WP_APP_PASSWORD'],
    defaults: {
      enabled: false,
      publishMode: 'DRAFT',
      contentMode: 'SUMMARY_BACKLINK',
      delayMinutes: 15,
      dailyLimit: 3,
      topicFilter: 'ALL',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'blogger',
    name: 'Blogger (Blogspot)',
    tagline: 'Free Google-hosted blog via Blogger API v3 — ideal for unique study summaries & backlinks.',
    supportsCanonical: false,
    supportsDraft: true,
    envHints: ['SYNDICATION_BLOGGER_BLOG_ID', 'SYNDICATION_BLOGGER_ACCESS_TOKEN (or SYNDICATION_BLOGGER_REFRESH_TOKEN)'],
    defaults: {
      enabled: false,
      publishMode: 'DRAFT',
      contentMode: 'SUMMARY_BACKLINK',
      delayMinutes: 15,
      dailyLimit: 3,
      topicFilter: 'ALL',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'hashnode',
    name: 'Hashnode',
    tagline: 'GraphQL API with native canonical URL support — ideal for STEM, math, coding & data guides.',
    supportsCanonical: true,
    supportsDraft: true,
    envHints: ['SYNDICATION_HASHNODE_TOKEN', 'SYNDICATION_HASHNODE_PUBLICATION_ID'],
    defaults: {
      enabled: false,
      publishMode: 'DRAFT',
      contentMode: 'FULL_CANONICAL',
      delayMinutes: 20,
      dailyLimit: 3,
      topicFilter: 'STEM_TECH',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'devto',
    name: 'Dev.to',
    tagline: 'REST API with native canonical_url — great for programming, Python, Excel & stats tutorials.',
    supportsCanonical: true,
    supportsDraft: true,
    envHints: ['SYNDICATION_DEVTO_API_KEY'],
    defaults: {
      enabled: false,
      publishMode: 'DRAFT',
      contentMode: 'FULL_CANONICAL',
      delayMinutes: 20,
      dailyLimit: 3,
      topicFilter: 'STEM_TECH',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'ghost',
    name: 'Ghost CMS',
    tagline: 'Official Admin API with native canonical_url — ideal for companion study newsletters & hubs.',
    supportsCanonical: true,
    supportsDraft: true,
    envHints: ['SYNDICATION_GHOST_URL', 'SYNDICATION_GHOST_ADMIN_KEY'],
    defaults: {
      enabled: false,
      publishMode: 'DRAFT',
      contentMode: 'FULL_CANONICAL',
      delayMinutes: 15,
      dailyLimit: 3,
      topicFilter: 'ALL',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'telegraph',
    name: 'Telegraph (telegra.ph)',
    tagline: 'Lightweight official API for instant study summaries with contextual backlinks.',
    supportsCanonical: false,
    supportsDraft: false,
    envHints: ['SYNDICATION_TELEGRAPH_ACCESS_TOKEN'],
    defaults: {
      enabled: false,
      publishMode: 'PUBLISHED',
      contentMode: 'SUMMARY_BACKLINK',
      delayMinutes: 15,
      dailyLimit: 5,
      topicFilter: 'ALL',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
  {
    id: 'webhook',
    name: 'n8n / Custom Webhook',
    tagline: 'Signed JSON webhook to automate Pinterest, LinkedIn, Tumblr, Reddit, or any n8n workflow.',
    supportsCanonical: true,
    supportsDraft: true,
    envHints: ['SYNDICATION_WEBHOOK_URL', 'SYNDICATION_WEBHOOK_SECRET (optional HMAC signature)'],
    defaults: {
      enabled: false,
      publishMode: 'PUBLISHED',
      contentMode: 'SUMMARY_BACKLINK',
      delayMinutes: 5,
      dailyLimit: 10,
      topicFilter: 'ALL',
      languageFilter: 'ALL',
      customFilterKeywords: '',
    },
  },
];

export const ALL_SYNDICATION_PLATFORMS: SyndicationPlatformId[] = PLATFORM_DEFINITIONS.map((p) => p.id);

let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiApiKey = '';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  if (!cachedGeminiClient || cachedGeminiApiKey !== apiKey) {
    cachedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedGeminiApiKey = apiKey;
  }
  return cachedGeminiClient;
}

function getStorePath(uploadsDir: string): string {
  return path.join(uploadsDir, 'auto_blog_syndication.json');
}

function createDefaultStore(): SyndicationStoreFile {
  const platforms = {} as Record<SyndicationPlatformId, SyndicationPlatformConfig>;
  for (const def of PLATFORM_DEFINITIONS) {
    platforms[def.id] = { id: def.id, ...def.defaults };
  }
  return {
    autoSyndicateOnPublish: true,
    platforms,
    jobs: [],
    updatedAt: new Date().toISOString(),
  };
}

function normalizePlatformConfig(
  id: SyndicationPlatformId,
  raw?: Partial<SyndicationPlatformConfig>
): SyndicationPlatformConfig {
  const def = PLATFORM_DEFINITIONS.find((p) => p.id === id) || PLATFORM_DEFINITIONS[0];
  const delayNum = Number(raw?.delayMinutes);
  const dailyNum = Number(raw?.dailyLimit);
  const topicFilter: SyndicationTopicFilter =
    raw?.topicFilter === 'STEM_TECH' ||
    raw?.topicFilter === 'HOMEWORK_EXAMS' ||
    raw?.topicFilter === 'CUSTOM'
      ? raw.topicFilter
      : raw?.topicFilter === 'ALL'
        ? 'ALL'
        : def.defaults.topicFilter;

  const publishMode: SyndicationPublishMode = !def.supportsDraft
    ? 'PUBLISHED'
    : raw?.publishMode === 'PUBLISHED'
      ? 'PUBLISHED'
      : raw?.publishMode === 'DRAFT'
        ? 'DRAFT'
        : def.defaults.publishMode;

  const contentMode: SyndicationContentMode =
    raw?.contentMode === 'FULL_CANONICAL'
      ? 'FULL_CANONICAL'
      : raw?.contentMode === 'SUMMARY_BACKLINK'
        ? 'SUMMARY_BACKLINK'
        : def.defaults.contentMode;

  const rawLangFilter = String(raw?.languageFilter || '').trim();
  const languageFilter: SyndicationLanguageFilter =
    rawLangFilter === 'ALL'
      ? 'ALL'
      : SUPPORTED_BLOG_LANGUAGES.includes(rawLangFilter.toLowerCase() as BlogLanguage)
        ? (rawLangFilter.toLowerCase() as BlogLanguage)
        : def.defaults.languageFilter;

  return {
    id,
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : def.defaults.enabled,
    publishMode,
    contentMode,
    delayMinutes: Number.isFinite(delayNum) ? Math.max(0, Math.min(240, Math.round(delayNum))) : def.defaults.delayMinutes,
    dailyLimit: Number.isFinite(dailyNum) ? Math.max(1, Math.min(25, Math.round(dailyNum))) : def.defaults.dailyLimit,
    topicFilter,
    languageFilter,
    customFilterKeywords:
      typeof raw?.customFilterKeywords === 'string'
        ? raw.customFilterKeywords.trim().slice(0, 300)
        : def.defaults.customFilterKeywords,
  };
}

function readStore(uploadsDir: string): SyndicationStoreFile {
  const defaults = createDefaultStore();
  const filePath = getStorePath(uploadsDir);
  try {
    if (!fs.existsSync(filePath)) return defaults;
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const platforms = {} as Record<SyndicationPlatformId, SyndicationPlatformConfig>;
    for (const def of PLATFORM_DEFINITIONS) {
      platforms[def.id] = normalizePlatformConfig(def.id, parsed.platforms?.[def.id]);
    }
    const jobs: SyndicationJobRecord[] = Array.isArray(parsed.jobs)
      ? parsed.jobs.slice(0, 500)
      : [];

    return {
      autoSyndicateOnPublish:
        typeof parsed.autoSyndicateOnPublish === 'boolean'
          ? parsed.autoSyndicateOnPublish
          : true,
      platforms,
      jobs,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return defaults;
  }
}

function writeStore(uploadsDir: string, store: SyndicationStoreFile): void {
  const filePath = getStorePath(uploadsDir);
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    store.updatedAt = new Date().toISOString();
    store.jobs = store.jobs.slice(0, 500);
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err: any) {
    console.warn('[Syndication] Could not persist syndication store:', err?.message || err);
  }
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^169\.254\./.test(host) || /^192\.168\./.test(host)) {
    return true;
  }
  const m172 = host.match(/^172\.(\d+)\./);
  if (m172) {
    const second = parseInt(m172[1], 10);
    if (second >= 16 && second <= 31) return true;
  }
  if (/^(fc|fd|fe80)/i.test(host)) {
    return true;
  }
  return false;
}

function validateSafeOutboundUrl(rawUrl: string, allowInternalViaEnv = false): URL {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Destination URL environment variable is empty.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Destination URL is not a valid http(s) URL.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Destination URL must use http:// or https://.');
  }
  if (!allowInternalViaEnv && isPrivateOrLocalHostname(parsed.hostname)) {
    throw new Error('Private/loopback destination hosts are blocked for security. Use a public HTTPS domain (or set SYNDICATION_ALLOW_INTERNAL_WEBHOOK=true on the server for a private n8n container).');
  }
  return parsed;
}

function getSafeOriginLabel(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const u = new URL(rawUrl.trim());
    return u.hostname;
  } catch {
    return null;
  }
}

function getPlatformEnvStatus(id: SyndicationPlatformId): {
  configured: boolean;
  destinationLabel: string | null;
} {
  switch (id) {
    case 'wordpress': {
      const url = (process.env.SYNDICATION_WP_URL || '').trim();
      const user = (process.env.SYNDICATION_WP_USERNAME || '').trim();
      const pass = (process.env.SYNDICATION_WP_APP_PASSWORD || '').trim();
      return {
        configured: Boolean(url && user && pass),
        destinationLabel: getSafeOriginLabel(url),
      };
    }
    case 'blogger': {
      const blogId = (process.env.SYNDICATION_BLOGGER_BLOG_ID || '').trim();
      const access = (process.env.SYNDICATION_BLOGGER_ACCESS_TOKEN || '').trim();
      const refresh = (process.env.SYNDICATION_BLOGGER_REFRESH_TOKEN || '').trim();
      const clientId = (process.env.SYNDICATION_BLOGGER_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '').trim();
      const clientSecret = (process.env.SYNDICATION_BLOGGER_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET || '').trim();
      const hasToken = Boolean(access || (refresh && clientId && clientSecret));
      return {
        configured: Boolean(blogId && hasToken),
        destinationLabel: blogId ? `Blog #${blogId.slice(0, 10)}…` : null,
      };
    }
    case 'hashnode': {
      const token = (process.env.SYNDICATION_HASHNODE_TOKEN || '').trim();
      const pubId = (process.env.SYNDICATION_HASHNODE_PUBLICATION_ID || '').trim();
      return {
        configured: Boolean(token && pubId),
        destinationLabel: pubId ? `Pub ${pubId.slice(0, 8)}…` : null,
      };
    }
    case 'devto': {
      const key = (process.env.SYNDICATION_DEVTO_API_KEY || '').trim();
      return {
        configured: Boolean(key),
        destinationLabel: key ? 'dev.to API' : null,
      };
    }
    case 'ghost': {
      const url = (process.env.SYNDICATION_GHOST_URL || '').trim();
      const key = (process.env.SYNDICATION_GHOST_ADMIN_KEY || '').trim();
      return {
        configured: Boolean(url && key && key.includes(':')),
        destinationLabel: getSafeOriginLabel(url),
      };
    }
    case 'telegraph': {
      const token = (process.env.SYNDICATION_TELEGRAPH_ACCESS_TOKEN || '').trim();
      return {
        configured: Boolean(token),
        destinationLabel: token ? 'telegra.ph' : null,
      };
    }
    case 'webhook': {
      const url = (process.env.SYNDICATION_WEBHOOK_URL || '').trim();
      return {
        configured: Boolean(url),
        destinationLabel: getSafeOriginLabel(url),
      };
    }
  }
}

function getTodayPrefix(): string {
  return new Date().toISOString().slice(0, 10);
}

function countSentToday(jobs: SyndicationJobRecord[], platform: SyndicationPlatformId): number {
  const today = getTodayPrefix();
  return jobs.filter(
    (j) =>
      j.platform === platform &&
      (j.status === 'PUBLISHED' || j.status === 'DRAFTED' || j.status === 'SCHEDULED' || j.status === 'PROCESSING') &&
      (j.publishedAt || j.createdAt).startsWith(today)
  ).length;
}

export function getSyndicationOverview(uploadsDir: string): {
  autoSyndicateOnPublish: boolean;
  platforms: SyndicationPlatformStatus[];
  jobs: SyndicationJobRecord[];
  counts: {
    configuredPlatforms: number;
    enabledPlatforms: number;
    scheduledJobs: number;
    publishedJobs: number;
    failedJobs: number;
  };
  updatedAt: string;
} {
  const store = readStore(uploadsDir);
  const platforms: SyndicationPlatformStatus[] = PLATFORM_DEFINITIONS.map((def) => {
    const cfg = store.platforms[def.id] || normalizePlatformConfig(def.id);
    const env = getPlatformEnvStatus(def.id);
    return {
      ...cfg,
      name: def.name,
      tagline: def.tagline,
      supportsCanonical: def.supportsCanonical,
      supportsDraft: def.supportsDraft,
      configured: env.configured,
      envHints: def.envHints,
      sentToday: countSentToday(store.jobs, def.id),
      destinationLabel: env.destinationLabel,
    };
  });

  const configuredPlatforms = platforms.filter((p) => p.configured).length;
  const enabledPlatforms = platforms.filter((p) => p.enabled).length;
  const scheduledJobs = store.jobs.filter((j) => j.status === 'SCHEDULED' || j.status === 'PROCESSING').length;
  const publishedJobs = store.jobs.filter((j) => j.status === 'PUBLISHED' || j.status === 'DRAFTED').length;
  const failedJobs = store.jobs.filter((j) => j.status === 'FAILED').length;

  return {
    autoSyndicateOnPublish: store.autoSyndicateOnPublish,
    platforms,
    jobs: store.jobs.slice(0, 120),
    counts: {
      configuredPlatforms,
      enabledPlatforms,
      scheduledJobs,
      publishedJobs,
      failedJobs,
    },
    updatedAt: store.updatedAt,
  };
}

export function updateSyndicationConfig(
  uploadsDir: string,
  updates: {
    autoSyndicateOnPublish?: boolean;
    platform?: Partial<SyndicationPlatformConfig> & { id: SyndicationPlatformId };
    platforms?: Partial<Record<SyndicationPlatformId, Partial<SyndicationPlatformConfig>>>;
  }
) {
  const store = readStore(uploadsDir);
  if (typeof updates.autoSyndicateOnPublish === 'boolean') {
    store.autoSyndicateOnPublish = updates.autoSyndicateOnPublish;
  }
  if (updates.platform && ALL_SYNDICATION_PLATFORMS.includes(updates.platform.id)) {
    const id = updates.platform.id;
    store.platforms[id] = normalizePlatformConfig(id, {
      ...store.platforms[id],
      ...updates.platform,
    });
  }
  if (updates.platforms && typeof updates.platforms === 'object') {
    for (const id of ALL_SYNDICATION_PLATFORMS) {
      if (updates.platforms[id]) {
        store.platforms[id] = normalizePlatformConfig(id, {
          ...store.platforms[id],
          ...updates.platforms[id],
        });
      }
    }
  }
  writeStore(uploadsDir, store);
  return getSyndicationOverview(uploadsDir);
}

function doesBlogMatchTopicFilter(blog: SyndicationBlogInput, cfg: SyndicationPlatformConfig): boolean {
  if (cfg.topicFilter === 'ALL') return true;
  const haystack = [
    blog.title,
    blog.category || '',
    blog.focusKeyword || '',
    blog.shortTailKeywords || '',
    blog.longTailKeywords || '',
    ...(Array.isArray(blog.tags) ? blog.tags : []),
  ]
    .join(' ')
    .toLowerCase();

  if (cfg.topicFilter === 'STEM_TECH') {
    return /\b(python|java|javascript|typescript|sql|r programming|spss|stata|matlab|excel|calculus|algebra|statistics|probability|math|physics|chemistry|engineering|computer science|data science|machine learning|coding|programming|algorithm|finance|accounting|economics)\b/i.test(
      haystack
    );
  }
  if (cfg.topicFilter === 'HOMEWORK_EXAMS') {
    return /\b(homework|coursework|assignment|essay|dissertation|thesis|exam|midterm|final|quiz|proctored|apa|mla|harvard|rubric|study guide|research paper|writing)\b/i.test(
      haystack
    );
  }
  if (cfg.topicFilter === 'CUSTOM') {
    const terms = cfg.customFilterKeywords
      .split(/[,;\n]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (terms.length === 0) return true;
    return terms.some((t) => haystack.includes(t));
  }
  return true;
}

function doesBlogMatchLanguageFilter(
  blog: SyndicationBlogInput,
  cfg: SyndicationPlatformConfig
): boolean {
  if (!cfg.languageFilter || cfg.languageFilter === 'ALL') return true;
  const blogLang = normalizeBlogLanguage(blog.language);
  return blogLang === cfg.languageFilter;
}

function getPrimaryBaseUrl(): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured) && !/localhost|127\.0\.0\.1/i.test(configured)) {
    return configured;
  }
  return PRIMARY_SITE_URL;
}

function buildCanonicalBlogUrl(blog: SyndicationBlogInput): string {
  const canonicalPath = getBlogCanonicalPath(blog);
  return `${getPrimaryBaseUrl()}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
}

function buildAbsoluteCoverUrl(image?: string | null): string | null {
  if (!image || !image.trim()) return null;
  const trimmed = image.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${getPrimaryBaseUrl()}${trimmed}`;
  return null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineMarkdownToHtml(text: string): string {
  let out = escapeHtml(text);
  // Markdown links [label](url) -> safe <a>
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_m, label, rawUrl) => {
    const href = rawUrl.startsWith('/') ? `${getPrimaryBaseUrl()}${rawUrl}` : rawUrl;
    return `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

function convertMarkdownToCleanHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      htmlParts.push('</ul>');
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (/^###\s+/.test(line)) {
      closeList();
      htmlParts.push(`<h3>${formatInlineMarkdownToHtml(line.replace(/^###\s+/, ''))}</h3>`);
      continue;
    }
    if (/^##\s+/.test(line)) {
      closeList();
      htmlParts.push(`<h2>${formatInlineMarkdownToHtml(line.replace(/^##\s+/, ''))}</h2>`);
      continue;
    }
    if (/^#\s+/.test(line)) {
      closeList();
      htmlParts.push(`<h2>${formatInlineMarkdownToHtml(line.replace(/^#\s+/, ''))}</h2>`);
      continue;
    }
    if (/^>\s*\[!(IMPORTANT|TIP|NOTE)\]/i.test(line)) {
      closeList();
      continue;
    }
    if (/^>\s*/.test(line)) {
      closeList();
      htmlParts.push(`<blockquote><p>${formatInlineMarkdownToHtml(line.replace(/^>\s*/, ''))}</p></blockquote>`);
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      if (!inList) {
        htmlParts.push('<ul>');
        inList = true;
      }
      htmlParts.push(`<li>${formatInlineMarkdownToHtml(line.replace(/^[-*+]\s+/, ''))}</li>`);
      continue;
    }
    closeList();
    htmlParts.push(`<p>${formatInlineMarkdownToHtml(line)}</p>`);
  }
  closeList();
  return htmlParts.join('\n');
}

function extractCleanTags(blog: SyndicationBlogInput, maxTags = 4): string[] {
  const rawList: string[] = [];
  if (Array.isArray(blog.tags)) rawList.push(...blog.tags);
  if (blog.category) rawList.push(blog.category);
  if (blog.shortTailKeywords) {
    rawList.push(...blog.shortTailKeywords.split(',').map((s) => s.trim()));
  }
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of rawList) {
    const slug = raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 24);
    if (slug.length >= 2 && !seen.has(slug)) {
      seen.add(slug);
      clean.push(slug);
      if (clean.length >= maxTags) break;
    }
  }
  if (clean.length === 0) clean.push('education', 'studytips');
  return clean;
}

async function buildSyndicationPayloadContent(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  contentMode: SyndicationContentMode
): Promise<{
  markdown: string;
  html: string;
  excerpt: string;
}> {
  const coverUrl = buildAbsoluteCoverUrl(blog.image);
  const attributionMd = `\n\n---\n\n*Originally published on [University-Tutors](${canonicalUrl}). Read the complete guide, examples, and FAQ at [university-tutors.com](${canonicalUrl}).*\n`;

  if (contentMode === 'FULL_CANONICAL') {
    const absolutizedMd = blog.content.replace(
      /\]\((\/[^\s)]+)\)/g,
      (_m, relPath) => `](${getPrimaryBaseUrl()}${relPath})`
    );
    const fullMarkdown = `${absolutizedMd.trim()}${attributionMd}`;
    const fullHtml = convertMarkdownToCleanHtml(fullMarkdown);
    return {
      markdown: fullMarkdown,
      html: fullHtml,
      excerpt: (blog.excerpt || blog.title).slice(0, 260),
    };
  }

  // SUMMARY_BACKLINK mode: write a fresh, unique 250-320 word summary so there is ZERO duplicate content
  const blogLang = normalizeBlogLanguage(blog.language);
  const langMeta = BLOG_LANGUAGE_META[blogLang];
  let uniqueSummaryMd = '';
  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = [
        `Rewrite the core ideas of this University-Tutors study guide into a fresh, unique 250-320 word syndicated overview for an external blog.`,
        `Rules:`,
        `- Write 100% natively in ${langMeta.label} (${langMeta.nativeLabel}) to match the source article's language.`,
        `- Use completely fresh phrasing (do NOT copy sentences verbatim) so there is zero duplicate-content risk.`,
        `- Include: 1 brief opening hook paragraph, 1 short H2 (localized "Key Takeaways" in ${langMeta.nativeLabel}) with 4 concise bullet points, and 1 short closing paragraph inviting students to read the complete guide.`,
        `- Include a natural markdown link to the full guide using this exact URL: ${canonicalUrl}.`,
        `- Output clean Markdown only (no JSON, no code fences, no H1).`,
        ``,
        `Language: ${langMeta.label} (${blogLang})`,
        `Title: ${blog.title}`,
        `Category: ${blog.category || 'Academic Support'}`,
        `Focus Keyword: ${blog.focusKeyword || blog.title}`,
        `Excerpt: ${blog.excerpt || ''}`,
        `Article Snippet:\n${blog.content.slice(0, 2800)}`,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: SYNDICATION_MODEL,
        input: prompt,
        system_instruction:
          'You are a multilingual academic SEO editor creating original, reader-friendly syndicated summaries in the exact language of the source article to drive students to the full guide on university-tutors.com.',
        store: false,
      });
      const out = (interaction.output_text || '').trim();
      if (out.length >= 160) {
        uniqueSummaryMd = out;
      }
    } catch (err: any) {
      console.warn('[Syndication] Gemini summary fallback:', err?.message || err);
    }
  }

  if (!uniqueSummaryMd) {
    const headings = blog.content
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^##\s+/.test(l))
      .map((l) => l.replace(/^##\s+/, '').trim())
      .slice(0, 4);
    const bullets =
      headings.length > 0
        ? headings.map((h) => `- **${h}** — practical step-by-step guidance and examples.`).join('\n')
        : `- Step-by-step framework tailored for university students.\n- Common grading rubric pitfalls and how to avoid them.\n- Worked examples and quick-check study checklist.`;
    uniqueSummaryMd = [
      `${blog.excerpt || `A practical student guide to ${blog.title}, covering structured planning, rubric alignment, and study execution.`}`,
      ``,
      `## Key Takeaways`,
      bullets,
      ``,
      `Want the complete walkthrough, worked examples, and answers to common student questions? **[Read the full guide on University-Tutors](${canonicalUrl})**.`,
    ].join('\n');
  }

  if (!uniqueSummaryMd.includes(canonicalUrl)) {
    uniqueSummaryMd += `\n\n**[Read the full guide on University-Tutors](${canonicalUrl})**`;
  }

  const coverPrefixHtml = coverUrl
    ? `<p><img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(blog.title)}" style="max-width:100%;height:auto;border-radius:12px;" /></p>\n`
    : '';
  const summaryHtml = `${coverPrefixHtml}${convertMarkdownToCleanHtml(uniqueSummaryMd)}`;

  return {
    markdown: uniqueSummaryMd,
    html: summaryHtml,
    excerpt: (blog.excerpt || blog.title).slice(0, 260),
  };
}

// ==========================================
// OFFICIAL PLATFORM CONNECTORS
// ==========================================

async function publishToWordPress(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { html: string; excerpt: string },
  publishMode: SyndicationPublishMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const baseUrl = validateSafeOutboundUrl(process.env.SYNDICATION_WP_URL || '');
  const username = (process.env.SYNDICATION_WP_USERNAME || '').trim();
  const appPassword = (process.env.SYNDICATION_WP_APP_PASSWORD || '').trim();
  if (!username || !appPassword) {
    throw new Error('Missing SYNDICATION_WP_USERNAME or SYNDICATION_WP_APP_PASSWORD in server environment.');
  }

  const endpoint = `${baseUrl.origin}${baseUrl.pathname.replace(/\/+$/, '')}/wp-json/wp/v2/posts`;
  const auth = Buffer.from(`${username}:${appPassword}`).toString('base64');

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      title: blog.title,
      content: payload.html,
      excerpt: payload.excerpt,
      status: publishMode === 'PUBLISHED' ? 'publish' : 'draft',
      meta: {
        _yoast_wpseo_canonical: canonicalUrl,
        rank_math_canonical_url: canonicalUrl,
      },
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `WordPress API returned HTTP ${res.status}`);
  }
  return {
    externalUrl: typeof data?.link === 'string' ? data.link : null,
    externalId: data?.id ? String(data.id) : null,
  };
}

async function resolveBloggerAccessToken(): Promise<string> {
  const direct = (process.env.SYNDICATION_BLOGGER_ACCESS_TOKEN || '').trim();
  const refresh = (process.env.SYNDICATION_BLOGGER_REFRESH_TOKEN || '').trim();
  const clientId = (process.env.SYNDICATION_BLOGGER_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.SYNDICATION_BLOGGER_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET || '').trim();

  if (refresh && clientId && clientSecret) {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refresh,
        grant_type: 'refresh_token',
      }).toString(),
      signal: AbortSignal.timeout(15_000),
    });
    const tokenJson: any = await tokenRes.json().catch(() => ({}));
    if (tokenRes.ok && tokenJson?.access_token) {
      return String(tokenJson.access_token);
    }
    if (!direct) {
      throw new Error(tokenJson?.error_description || 'Could not refresh Blogger OAuth access token.');
    }
  }
  if (!direct) {
    throw new Error('Missing SYNDICATION_BLOGGER_ACCESS_TOKEN (or refresh token) in server environment.');
  }
  return direct;
}

async function publishToBlogger(
  blog: SyndicationBlogInput,
  payload: { html: string },
  publishMode: SyndicationPublishMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const blogId = (process.env.SYNDICATION_BLOGGER_BLOG_ID || '').trim();
  if (!blogId) {
    throw new Error('Missing SYNDICATION_BLOGGER_BLOG_ID in server environment.');
  }
  const accessToken = await resolveBloggerAccessToken();
  const isDraft = publishMode !== 'PUBLISHED';
  const endpoint = `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts/?isDraft=${isDraft ? 'true' : 'false'}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      kind: 'blogger#post',
      title: blog.title,
      content: payload.html,
      labels: extractCleanTags(blog, 6),
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Blogger API returned HTTP ${res.status}`);
  }
  return {
    externalUrl: typeof data?.url === 'string' ? data.url : null,
    externalId: data?.id ? String(data.id) : null,
  };
}

async function publishToHashnode(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { markdown: string; excerpt: string },
  publishMode: SyndicationPublishMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const token = (process.env.SYNDICATION_HASHNODE_TOKEN || '').trim();
  const publicationId = (process.env.SYNDICATION_HASHNODE_PUBLICATION_ID || '').trim();
  if (!token || !publicationId) {
    throw new Error('Missing SYNDICATION_HASHNODE_TOKEN or SYNDICATION_HASHNODE_PUBLICATION_ID in server environment.');
  }
  const coverUrl = buildAbsoluteCoverUrl(blog.image);
  const tags = extractCleanTags(blog, 4).map((slug) => ({ slug, name: slug }));

  const isDraft = publishMode !== 'PUBLISHED';
  const query = isDraft
    ? `mutation CreateDraft($input: CreateDraftInput!) {
         createDraft(input: $input) {
           draft { id slug title }
         }
       }`
    : `mutation PublishPost($input: PublishPostInput!) {
         publishPost(input: $input) {
           post { id url slug }
         }
       }`;

  const input: Record<string, any> = {
    publicationId,
    title: blog.title,
    contentMarkdown: payload.markdown,
    originalArticleURL: canonicalUrl,
    tags,
    metaTags: {
      title: (blog.seoTitle || blog.title).slice(0, 70),
      description: payload.excerpt.slice(0, 160),
    },
  };
  if (coverUrl) {
    input.coverImageOptions = { coverImageURL: coverUrl };
  }

  const res = await fetch('https://gql.hashnode.com', {
    method: 'POST',
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables: { input } }),
    signal: AbortSignal.timeout(25_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || (Array.isArray(data?.errors) && data.errors.length > 0)) {
    throw new Error(data?.errors?.[0]?.message || `Hashnode API returned HTTP ${res.status}`);
  }
  if (isDraft) {
    const draft = data?.data?.createDraft?.draft;
    return {
      externalUrl: draft?.id ? `https://hashnode.com/draft/${draft.id}` : null,
      externalId: draft?.id ? String(draft.id) : null,
    };
  }
  const post = data?.data?.publishPost?.post;
  return {
    externalUrl: typeof post?.url === 'string' ? post.url : null,
    externalId: post?.id ? String(post.id) : null,
  };
}

async function publishToDevTo(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { markdown: string; excerpt: string },
  publishMode: SyndicationPublishMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const apiKey = (process.env.SYNDICATION_DEVTO_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('Missing SYNDICATION_DEVTO_API_KEY in server environment.');
  }
  const coverUrl = buildAbsoluteCoverUrl(blog.image);

  const res = await fetch('https://dev.to/api/articles', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.forem.api-v1+json',
    },
    body: JSON.stringify({
      article: {
        title: blog.title,
        published: publishMode === 'PUBLISHED',
        body_markdown: payload.markdown,
        canonical_url: canonicalUrl,
        description: payload.excerpt.slice(0, 160),
        tags: extractCleanTags(blog, 4),
        ...(coverUrl ? { main_image: coverUrl } : {}),
      },
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Dev.to API returned HTTP ${res.status}`);
  }
  return {
    externalUrl: typeof data?.url === 'string' ? data.url : null,
    externalId: data?.id ? String(data.id) : null,
  };
}

function createGhostAdminJwt(adminKey: string): string {
  const [id, secretHex] = adminKey.split(':');
  if (!id || !secretHex) {
    throw new Error('SYNDICATION_GHOST_ADMIN_KEY must be in "<id>:<hex_secret>" format.');
  }
  const iat = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT', kid: id })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ iat, exp: iat + 300, aud: '/admin/' })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', Buffer.from(secretHex, 'hex'))
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

async function publishToGhost(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { html: string; excerpt: string },
  publishMode: SyndicationPublishMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const baseUrl = validateSafeOutboundUrl(process.env.SYNDICATION_GHOST_URL || '');
  const adminKey = (process.env.SYNDICATION_GHOST_ADMIN_KEY || '').trim();
  const jwt = createGhostAdminJwt(adminKey);
  const coverUrl = buildAbsoluteCoverUrl(blog.image);

  const endpoint = `${baseUrl.origin}${baseUrl.pathname.replace(/\/+$/, '')}/ghost/api/admin/posts/?source=html`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Ghost ${jwt}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      posts: [
        {
          title: blog.title,
          html: payload.html,
          custom_excerpt: payload.excerpt.slice(0, 290),
          canonical_url: canonicalUrl,
          status: publishMode === 'PUBLISHED' ? 'published' : 'draft',
          tags: extractCleanTags(blog, 4).map((name) => ({ name })),
          ...(coverUrl ? { feature_image: coverUrl } : {}),
        },
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.errors?.[0]?.message || `Ghost API returned HTTP ${res.status}`);
  }
  const post = data?.posts?.[0];
  return {
    externalUrl: typeof post?.url === 'string' ? post.url : null,
    externalId: post?.id ? String(post.id) : null,
  };
}

function buildTelegraphNodes(markdown: string, canonicalUrl: string, coverUrl: string | null): any[] {
  const nodes: any[] = [];
  if (coverUrl) {
    nodes.push({
      tag: 'figure',
      children: [{ tag: 'img', attrs: { src: coverUrl } }],
    });
  }
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === '---' || /^>\s*\[!/.test(line)) continue;
    const stripped = line
      .replace(/^#+\s+/, '')
      .replace(/^[-*+]\s+/, '• ')
      .replace(/^>\s*/, '')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
    if (!stripped) continue;
    if (/^##/.test(line)) {
      nodes.push({ tag: 'h4', children: [stripped] });
    } else {
      nodes.push({ tag: 'p', children: [stripped] });
    }
  }
  nodes.push({
    tag: 'p',
    children: [
      'Read the complete guide on ',
      { tag: 'a', attrs: { href: canonicalUrl }, children: ['University-Tutors.com'] },
      '.',
    ],
  });
  return nodes.slice(0, 120);
}

async function publishToTelegraph(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { markdown: string }
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const token = (process.env.SYNDICATION_TELEGRAPH_ACCESS_TOKEN || '').trim();
  if (!token) {
    throw new Error('Missing SYNDICATION_TELEGRAPH_ACCESS_TOKEN in server environment.');
  }
  const authorName = (process.env.SYNDICATION_TELEGRAPH_AUTHOR_NAME || 'University-Tutors Editorial').trim();
  const coverUrl = buildAbsoluteCoverUrl(blog.image);
  const contentNodes = buildTelegraphNodes(payload.markdown, canonicalUrl, coverUrl);

  const res = await fetch('https://api.telegra.ph/createPage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      access_token: token,
      title: blog.title.slice(0, 250),
      author_name: authorName,
      author_url: canonicalUrl,
      content: contentNodes,
      return_content: false,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Telegraph API returned HTTP ${res.status}`);
  }
  return {
    externalUrl: typeof data?.result?.url === 'string' ? data.result.url : null,
    externalId: data?.result?.path ? String(data.result.path) : null,
  };
}

async function publishToWebhook(
  blog: SyndicationBlogInput,
  canonicalUrl: string,
  payload: { markdown: string; html: string; excerpt: string },
  publishMode: SyndicationPublishMode,
  contentMode: SyndicationContentMode
): Promise<{ externalUrl: string | null; externalId: string | null }> {
  const allowInternal = (process.env.SYNDICATION_ALLOW_INTERNAL_WEBHOOK || '').trim().toLowerCase() === 'true';
  const targetUrl = validateSafeOutboundUrl(process.env.SYNDICATION_WEBHOOK_URL || '', allowInternal);
  const secret = (process.env.SYNDICATION_WEBHOOK_SECRET || '').trim();

  const bodyObj = {
    event: 'blog.syndicate',
    timestamp: new Date().toISOString(),
    publishMode,
    contentMode,
    article: {
      id: blog.id,
      language: normalizeBlogLanguage(blog.language),
      title: blog.title,
      seoTitle: blog.seoTitle || blog.title,
      slug: blog.slug || getBlogCanonicalPath(blog).replace(/^\/(?:[a-z]{2}\/)?blog\//, ''),
      canonicalUrl,
      coverImageUrl: buildAbsoluteCoverUrl(blog.image),
      category: blog.category || 'Academic Support',
      excerpt: payload.excerpt,
      markdown: payload.markdown,
      html: payload.html,
      tags: extractCleanTags(blog, 6),
      focusKeyword: blog.focusKeyword || '',
      shortTailKeywords: blog.shortTailKeywords || '',
      longTailKeywords: blog.longTailKeywords || '',
      lsiKeywords: blog.lsiKeywords || '',
      nlpEntities: blog.nlpEntities || '',
    },
  };
  const bodyStr = JSON.stringify(bodyObj);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'University-Tutors-AutoBlog/1.0',
  };
  if (secret) {
    headers['X-UT-Signature'] = crypto.createHmac('sha256', secret).update(bodyStr).digest('hex');
  }

  const res = await fetch(targetUrl.toString(), {
    method: 'POST',
    headers,
    body: bodyStr,
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text().catch(() => '');
  if (!res.ok) {
    throw new Error(`Webhook returned HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
  }
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  return {
    externalUrl: typeof parsed?.url === 'string' ? parsed.url : null,
    externalId: parsed?.id ? String(parsed.id) : `webhook_${Date.now()}`,
  };
}

export async function testSyndicationPlatformConnection(
  platform: SyndicationPlatformId
): Promise<{ success: boolean; message: string }> {
  const envStatus = getPlatformEnvStatus(platform);
  if (!envStatus.configured) {
    const def = PLATFORM_DEFINITIONS.find((p) => p.id === platform);
    return {
      success: false,
      message: `Not configured yet. Add ${def?.envHints.join(', ')} to your server environment variables and restart.`,
    };
  }

  try {
    switch (platform) {
      case 'wordpress': {
        const baseUrl = validateSafeOutboundUrl(process.env.SYNDICATION_WP_URL || '');
        const auth = Buffer.from(
          `${(process.env.SYNDICATION_WP_USERNAME || '').trim()}:${(process.env.SYNDICATION_WP_APP_PASSWORD || '').trim()}`
        ).toString('base64');
        const res = await fetch(
          `${baseUrl.origin}${baseUrl.pathname.replace(/\/+$/, '')}/wp-json/wp/v2/users/me`,
          { headers: { Authorization: `Basic ${auth}` }, signal: AbortSignal.timeout(15_000) }
        );
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
        return { success: true, message: `Connected to WordPress as "${data?.name || 'verified author'}".` };
      }
      case 'blogger': {
        const blogId = (process.env.SYNDICATION_BLOGGER_BLOG_ID || '').trim();
        const token = await resolveBloggerAccessToken();
        const res = await fetch(`https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(15_000),
        });
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        return { success: true, message: `Connected to Blogger "${data?.name || blogId}" (${data?.url || 'ready'}).` };
      }
      case 'hashnode': {
        const token = (process.env.SYNDICATION_HASHNODE_TOKEN || '').trim();
        const pubId = (process.env.SYNDICATION_HASHNODE_PUBLICATION_ID || '').trim();
        const res = await fetch('https://gql.hashnode.com', {
          method: 'POST',
          headers: { Authorization: token, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: `query TestPub($id: ObjectId!) { publication(id: $id) { id title url } }`,
            variables: { id: pubId },
          }),
          signal: AbortSignal.timeout(15_000),
        });
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok || data?.errors?.length) {
          throw new Error(data?.errors?.[0]?.message || `HTTP ${res.status}`);
        }
        const pub = data?.data?.publication;
        if (!pub?.id) throw new Error('Publication ID not found on Hashnode.');
        return { success: true, message: `Connected to Hashnode publication "${pub.title}" (${pub.url || 'ready'}).` };
      }
      case 'devto': {
        const apiKey = (process.env.SYNDICATION_DEVTO_API_KEY || '').trim();
        const res = await fetch('https://dev.to/api/users/me', {
          headers: { 'api-key': apiKey, Accept: 'application/vnd.forem.api-v1+json' },
          signal: AbortSignal.timeout(15_000),
        });
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
        return { success: true, message: `Connected to Dev.to account "@${data?.username || 'verified'}".` };
      }
      case 'ghost': {
        const baseUrl = validateSafeOutboundUrl(process.env.SYNDICATION_GHOST_URL || '');
        const jwt = createGhostAdminJwt((process.env.SYNDICATION_GHOST_ADMIN_KEY || '').trim());
        const res = await fetch(
          `${baseUrl.origin}${baseUrl.pathname.replace(/\/+$/, '')}/ghost/api/admin/site/`,
          { headers: { Authorization: `Ghost ${jwt}` }, signal: AbortSignal.timeout(15_000) }
        );
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.errors?.[0]?.message || `HTTP ${res.status}`);
        return { success: true, message: `Connected to Ghost site "${data?.site?.title || baseUrl.hostname}".` };
      }
      case 'telegraph': {
        const token = (process.env.SYNDICATION_TELEGRAPH_ACCESS_TOKEN || '').trim();
        const res = await fetch(
          `https://api.telegra.ph/getAccountInfo?access_token=${encodeURIComponent(token)}&fields=["short_name","author_name"]`,
          { signal: AbortSignal.timeout(15_000) }
        );
        const data: any = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) throw new Error(data?.error || `HTTP ${res.status}`);
        return { success: true, message: `Connected to Telegraph account "${data?.result?.short_name || 'verified'}".` };
      }
      case 'webhook': {
        const allowInternal = (process.env.SYNDICATION_ALLOW_INTERNAL_WEBHOOK || '').trim().toLowerCase() === 'true';
        const targetUrl = validateSafeOutboundUrl(process.env.SYNDICATION_WEBHOOK_URL || '', allowInternal);
        const secret = (process.env.SYNDICATION_WEBHOOK_SECRET || '').trim();
        const bodyStr = JSON.stringify({
          event: 'blog.syndicate.ping',
          timestamp: new Date().toISOString(),
          source: 'university-tutors.com',
        });
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (secret) {
          headers['X-UT-Signature'] = crypto.createHmac('sha256', secret).update(bodyStr).digest('hex');
        }
        const res = await fetch(targetUrl.toString(), {
          method: 'POST',
          headers,
          body: bodyStr,
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) throw new Error(`Webhook returned HTTP ${res.status}`);
        return { success: true, message: `Webhook test ping delivered to ${targetUrl.hostname} (HTTP ${res.status}).` };
      }
    }
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Connection test failed.',
    };
  }
}

export function enqueueSyndicationForBlog(
  uploadsDir: string,
  blog: SyndicationBlogInput,
  options?: {
    platformIds?: SyndicationPlatformId[];
    immediate?: boolean;
    force?: boolean;
  }
): SyndicationJobRecord[] {
  const store = readStore(uploadsDir);
  if (!options?.force && !store.autoSyndicateOnPublish) {
    return [];
  }

  const targetIds = options?.platformIds?.length
    ? options.platformIds.filter((id) => ALL_SYNDICATION_PLATFORMS.includes(id))
    : ALL_SYNDICATION_PLATFORMS;

  const canonicalUrl = buildCanonicalBlogUrl(blog);
  const slug = blog.slug || getBlogCanonicalPath(blog).replace(/^\/(?:[a-z]{2}\/)?blog\//, '');
  const created: SyndicationJobRecord[] = [];
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  for (const id of targetIds) {
    const cfg = store.platforms[id] || normalizePlatformConfig(id);
    const envStatus = getPlatformEnvStatus(id);

    if (!options?.force && !cfg.enabled) continue;
    if (!envStatus.configured) continue;
    if (!options?.force && !doesBlogMatchTopicFilter(blog, cfg)) continue;
    if (!options?.force && !doesBlogMatchLanguageFilter(blog, cfg)) continue;
    if (!options?.force && countSentToday(store.jobs, id) >= cfg.dailyLimit) continue;

    // Avoid duplicate active/completed job for same blog + platform unless retrying via explicit force
    const existingActive = store.jobs.find(
      (j) =>
        j.blogPostId === blog.id &&
        j.platform === id &&
        (j.status === 'PUBLISHED' || j.status === 'DRAFTED' || j.status === 'SCHEDULED' || j.status === 'PROCESSING')
    );
    if (existingActive && !options?.force) continue;

    const delayMs = options?.immediate ? 0 : cfg.delayMinutes * 60 * 1000;
    const job: SyndicationJobRecord = {
      id: `syn_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      blogPostId: blog.id,
      blogTitle: blog.title,
      blogSlug: slug,
      canonicalUrl,
      platform: id,
      status: 'SCHEDULED',
      contentMode: cfg.contentMode,
      publishMode: cfg.publishMode,
      scheduledFor: new Date(nowMs + delayMs).toISOString(),
      publishedAt: null,
      externalUrl: null,
      externalId: null,
      error: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    store.jobs.unshift(job);
    created.push(job);
  }

  if (created.length > 0) {
    writeStore(uploadsDir, store);
  }
  return created;
}

export async function executeSyndicationJob(
  uploadsDir: string,
  jobId: string,
  loadBlogById: (blogId: string) => Promise<SyndicationBlogInput | null>
): Promise<SyndicationJobRecord | null> {
  const store = readStore(uploadsDir);
  const idx = store.jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return null;

  const job = store.jobs[idx];
  if (job.status === 'PROCESSING') return job;

  job.status = 'PROCESSING';
  job.error = null;
  job.updatedAt = new Date().toISOString();
  writeStore(uploadsDir, store);

  try {
    const blog = await loadBlogById(job.blogPostId);
    if (!blog) {
      throw new Error('Source blog post could not be found.');
    }
    const envStatus = getPlatformEnvStatus(job.platform);
    if (!envStatus.configured) {
      throw new Error(`Platform "${job.platform}" is not configured in server environment variables.`);
    }

    const canonicalUrl = buildCanonicalBlogUrl(blog);
    const payload = await buildSyndicationPayloadContent(blog, canonicalUrl, job.contentMode);

    let result: { externalUrl: string | null; externalId: string | null };
    switch (job.platform) {
      case 'wordpress':
        result = await publishToWordPress(blog, canonicalUrl, payload, job.publishMode);
        break;
      case 'blogger':
        result = await publishToBlogger(blog, payload, job.publishMode);
        break;
      case 'hashnode':
        result = await publishToHashnode(blog, canonicalUrl, payload, job.publishMode);
        break;
      case 'devto':
        result = await publishToDevTo(blog, canonicalUrl, payload, job.publishMode);
        break;
      case 'ghost':
        result = await publishToGhost(blog, canonicalUrl, payload, job.publishMode);
        break;
      case 'telegraph':
        result = await publishToTelegraph(blog, canonicalUrl, payload);
        break;
      case 'webhook':
        result = await publishToWebhook(blog, canonicalUrl, payload, job.publishMode, job.contentMode);
        break;
    }

    const freshStore = readStore(uploadsDir);
    const freshIdx = freshStore.jobs.findIndex((j) => j.id === jobId);
    if (freshIdx !== -1) {
      const doneIso = new Date().toISOString();
      freshStore.jobs[freshIdx] = {
        ...freshStore.jobs[freshIdx],
        status: job.publishMode === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFTED',
        externalUrl: result.externalUrl,
        externalId: result.externalId,
        publishedAt: doneIso,
        error: null,
        updatedAt: doneIso,
      };
      writeStore(uploadsDir, freshStore);
      return freshStore.jobs[freshIdx];
    }
    return job;
  } catch (err: any) {
    const errMsg = String(err?.message || err || 'Syndication failed').slice(0, 500);
    const freshStore = readStore(uploadsDir);
    const freshIdx = freshStore.jobs.findIndex((j) => j.id === jobId);
    if (freshIdx !== -1) {
      freshStore.jobs[freshIdx] = {
        ...freshStore.jobs[freshIdx],
        status: 'FAILED',
        error: errMsg,
        updatedAt: new Date().toISOString(),
      };
      writeStore(uploadsDir, freshStore);
      return freshStore.jobs[freshIdx];
    }
    return null;
  }
}

let isDrainingSyndicationQueue = false;

export async function processDueSyndicationJobs(
  uploadsDir: string,
  loadBlogById: (blogId: string) => Promise<SyndicationBlogInput | null>,
  maxPerTick = 3
): Promise<number> {
  if (isDrainingSyndicationQueue) return 0;
  isDrainingSyndicationQueue = true;
  let processed = 0;

  try {
    const store = readStore(uploadsDir);
    const nowMs = Date.now();
    const dueJobs = store.jobs
      .filter((j) => j.status === 'SCHEDULED' && new Date(j.scheduledFor).getTime() <= nowMs)
      .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())
      .slice(0, maxPerTick);

    for (const due of dueJobs) {
      await executeSyndicationJob(uploadsDir, due.id, loadBlogById);
      processed++;
    }
  } finally {
    isDrainingSyndicationQueue = false;
  }
  return processed;
}
