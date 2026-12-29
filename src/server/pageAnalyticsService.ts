import fs from 'fs';
import path from 'path';
import { gte, sql } from 'drizzle-orm';
import { db, isDbConnected } from '../db/index';
import { pageReferrerDaily, pageViewDaily } from '../db/schema';
import { classifyLiveUrl, isExcludedFromSitemap, SITEMAP_BASE_URL } from './sitemapGenerator';

export type PageAnalyticsRange = 'today' | '7d' | '30d' | 'all';

export interface PageViewRecordInput {
  path: string;
  referrer?: string;
  deviceType?: string;
  userAgent?: string;
  clientIp?: string;
}

export interface PageAnalyticsTopPage {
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

export interface PageAnalyticsReport {
  range: PageAnalyticsRange;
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
  topPages: PageAnalyticsTopPage[];
  totalMatchingPages: number;
}

interface PersistedPageViewRow {
  id: string;
  dateKey: string;
  path: string;
  section: string;
  language: string;
  views: number;
  mobileViews: number;
  desktopViews: number;
  lastVisitedAt: string;
}

interface PersistedReferrerRow {
  id: string;
  dateKey: string;
  source: string;
  views: number;
  lastVisitedAt: string;
}

interface FallbackAnalyticsStore {
  pages: Record<string, PersistedPageViewRow>;
  referrers: Record<string, PersistedReferrerRow>;
  updatedAt: string;
}

const FALLBACK_FILE_NAME = 'persisted_page_analytics.json';
const MAX_PATH_LENGTH = 240;
const MAX_REFERRER_LENGTH = 512;

const BOT_USER_AGENT_REGEX =
  /bot|crawler|spider|slurp|mediapartners|adsbot|bingpreview|ahrefs|semrush|mj12bot|dotbot|petalbot|yandex|baiduspider|duckduckbot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|applebot|gptbot|claudebot|bytespider|ccbot|screaming frog|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|python-urllib|go-http-client|axios\/|node-fetch|postmanruntime|insomnia|uptime|pingdom|statuscake|datadog|lighthouse|pagespeed|gtmetrix/i;

const EXTRA_PRIVATE_PREFIXES = [
  '/admin',
  '/api',
  '/dashboard',
  '/student',
  '/tutor/dashboard',
  '/auth',
  '/login',
  '/signup',
  '/register',
  '/checkout',
  '/chat',
  '/uploads',
  '/assets',
  '/user-data',
  '/users-data',
  '/verify-email',
  '/reset-password',
  '/forgot-password',
  '/auto-blog',
];

// Bounded in-memory abuse protection (never persisted, zero PII stored)
const ipHitWindow = new Map<string, { count: number; resetAt: number }>();
const recentIpPathHits = new Map<string, number>();
const MAX_TRACKED_IPS = 4000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_PER_MIN = 60;
const DEDUPE_SAME_PATH_MS = 5_000;

function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function getCutoffDateKey(range: PageAnalyticsRange): string | null {
  if (range === 'all') return null;
  const now = new Date();
  if (range === 'today') return getUtcDateKey(now);
  const daysBack = range === '7d' ? 6 : 29;
  const cutoff = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysBack));
  return getUtcDateKey(cutoff);
}

export function isBotUserAgent(userAgent?: string | null): boolean {
  const ua = String(userAgent || '').trim();
  if (!ua) return true; // Empty UA is typically automated probe/script
  if (ua.length < 12) return true;
  return BOT_USER_AGENT_REGEX.test(ua);
}

export function sanitizeTrackablePath(rawPath: unknown): string | null {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > MAX_PATH_LENGTH) return null;

  // Reject scheme-relative URLs, full URLs with host, whitespace, or control chars
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('//')) return null;
  if (/[\x00-\x1F\x7F\s\\]/.test(trimmed)) return null;

  // Strip query string and hash cleanly
  const withoutHash = trimmed.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0].trim();
  if (!withoutQuery || !withoutQuery.startsWith('/')) return null;

  // Reject encoded control chars / traversal attempts
  if (/%(?:0[0-9a-f]|1[0-9a-f]|20|7f)/i.test(withoutQuery) || withoutQuery.includes('..')) {
    return null;
  }

  // Collapse repeated slashes and strip trailing slash (except root '/')
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  const normalized = collapsed === '/' ? '/' : collapsed.replace(/\/+$/, '');
  const lower = normalized.toLowerCase();

  // Exclude static asset extensions
  if (/\.(?:js|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|xml|txt|json|pdf|zip|mp4|webm)$/i.test(lower)) {
    return null;
  }

  for (const prefix of EXTRA_PRIVATE_PREFIXES) {
    if (lower === prefix || lower.startsWith(`${prefix}/`)) {
      return null;
    }
  }

  if (isExcludedFromSitemap(normalized)) {
    return null;
  }

  return lower;
}

export function normalizeReferrerSource(rawReferrer?: unknown): string {
  if (typeof rawReferrer !== 'string') return 'Direct';
  const trimmed = rawReferrer.trim();
  if (!trimmed || trimmed.length > MAX_REFERRER_LENGTH) return 'Direct';

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Direct';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'Direct';
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return 'Direct';
  }

  // Ignore internal/self-referrals
  if (
    host === 'university-tutors.com' ||
    host.endsWith('.university-tutors.com')
  ) {
    return 'Direct';
  }

  // Friendly grouping for search engines, social, AI search, and syndication platforms
  if (host === 'google.com' || host.startsWith('google.') || host.endsWith('.google.com') || host.includes('.google.')) {
    return 'Google Search';
  }
  if (host === 'bing.com' || host.endsWith('.bing.com')) return 'Bing';
  if (host === 'duckduckgo.com' || host.endsWith('.duckduckgo.com')) return 'DuckDuckGo';
  if (host === 'search.yahoo.com' || host === 'yahoo.com' || host.endsWith('.yahoo.com')) return 'Yahoo';
  if (host === 'yandex.com' || host === 'yandex.ru' || host.endsWith('.yandex.com')) return 'Yandex';
  if (host === 'ecosia.org') return 'Ecosia';
  if (host === 'chatgpt.com' || host === 'chat.openai.com' || host === 'perplexity.ai' || host === 'claude.ai' || host === 'gemini.google.com') {
    return 'AI Search';
  }
  if (host === 'wordpress.com' || host.endsWith('.wordpress.com')) return 'WordPress';
  if (host === 'blogger.com' || host === 'blogspot.com' || host.endsWith('.blogspot.com')) return 'Blogger';
  if (host === 'hashnode.com' || host === 'hashnode.dev' || host.endsWith('.hashnode.dev')) return 'Hashnode';
  if (host === 'dev.to') return 'Dev.to';
  if (host === 'telegra.ph') return 'Telegraph';
  if (host === 'medium.com' || host.endsWith('.medium.com')) return 'Medium';
  if (host === 'pinterest.com' || host.startsWith('pinterest.') || host.endsWith('.pinterest.com') || host === 'pin.it') {
    return 'Pinterest';
  }
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com') || host === 'lnkd.in') return 'LinkedIn';
  if (host === 'reddit.com' || host.endsWith('.reddit.com') || host === 'out.reddit.com') return 'Reddit';
  if (host === 't.co' || host === 'x.com' || host === 'twitter.com' || host.endsWith('.twitter.com')) return 'X / Twitter';
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.me' || host === 'l.facebook.com' || host === 'm.facebook.com') {
    return 'Facebook';
  }
  if (host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'l.instagram.com') return 'Instagram';
  if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') return 'YouTube';
  if (host === 'quora.com' || host.endsWith('.quora.com')) return 'Quora';

  // Return clean ASCII hostname capped to 64 chars
  const safeHost = host.replace(/[^a-z0-9.-]/g, '').slice(0, 64);
  return safeHost || 'Direct';
}

function resolveDeviceType(rawDeviceType?: unknown, userAgent?: string | null): 'mobile' | 'desktop' {
  const normalized = String(rawDeviceType || '').trim().toLowerCase();
  if (normalized === 'mobile') return 'mobile';
  if (normalized === 'desktop') return 'desktop';
  const ua = String(userAgent || '');
  if (/mobile|android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

function checkRateLimitAndDedupe(clientIp: string, normalizedPath: string): { allowed: boolean; reason?: string } {
  const now = Date.now();
  const ipKey = (clientIp || 'unknown').slice(0, 64);

  // Evict stale entries if maps grow large
  if (ipHitWindow.size > MAX_TRACKED_IPS) {
    for (const [k, v] of ipHitWindow.entries()) {
      if (v.resetAt <= now) ipHitWindow.delete(k);
    }
    if (ipHitWindow.size > MAX_TRACKED_IPS) ipHitWindow.clear();
  }
  if (recentIpPathHits.size > MAX_TRACKED_IPS * 2) {
    for (const [k, ts] of recentIpPathHits.entries()) {
      if (now - ts > DEDUPE_SAME_PATH_MS) recentIpPathHits.delete(k);
    }
    if (recentIpPathHits.size > MAX_TRACKED_IPS * 2) recentIpPathHits.clear();
  }

  const dedupeKey = `${ipKey}::${normalizedPath}`;
  const lastSeen = recentIpPathHits.get(dedupeKey);
  if (lastSeen && now - lastSeen < DEDUPE_SAME_PATH_MS) {
    return { allowed: false, reason: 'deduped' };
  }
  recentIpPathHits.set(dedupeKey, now);

  const windowEntry = ipHitWindow.get(ipKey);
  if (!windowEntry || windowEntry.resetAt <= now) {
    ipHitWindow.set(ipKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (windowEntry.count >= RATE_LIMIT_MAX_PER_MIN) {
    return { allowed: false, reason: 'rate_limited' };
  }
  windowEntry.count += 1;
  return { allowed: true };
}

function getFallbackFilePath(uploadsDir: string): string {
  const resolvedBase = path.resolve(uploadsDir);
  return path.join(resolvedBase, FALLBACK_FILE_NAME);
}

function readFallbackStore(uploadsDir: string): FallbackAnalyticsStore {
  const filePath = getFallbackFilePath(uploadsDir);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          pages: parsed.pages && typeof parsed.pages === 'object' ? parsed.pages : {},
          referrers: parsed.referrers && typeof parsed.referrers === 'object' ? parsed.referrers : {},
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // start fresh on corrupt fallback
  }
  return { pages: {}, referrers: {}, updatedAt: new Date().toISOString() };
}

function writeFallbackStore(uploadsDir: string, data: FallbackAnalyticsStore): void {
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const filePath = getFallbackFilePath(uploadsDir);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err: any) {
    console.warn('[PageAnalytics] Fallback file write notice:', err?.message || err);
  }
}

export async function recordPageView(
  uploadsDir: string,
  input: PageViewRecordInput
): Promise<{ recorded: boolean; reason?: string; path?: string }> {
  if (isBotUserAgent(input.userAgent)) {
    return { recorded: false, reason: 'bot_filtered' };
  }

  const normalizedPath = sanitizeTrackablePath(input.path);
  if (!normalizedPath) {
    return { recorded: false, reason: 'path_excluded' };
  }

  const rateCheck = checkRateLimitAndDedupe(input.clientIp || 'unknown', normalizedPath);
  if (!rateCheck.allowed) {
    return { recorded: false, reason: rateCheck.reason };
  }

  const nowIso = new Date().toISOString();
  const dateKey = getUtcDateKey();
  const { section, language } = classifyLiveUrl(normalizedPath);
  const deviceType = resolveDeviceType(input.deviceType, input.userAgent);
  const mobileInc = deviceType === 'mobile' ? 1 : 0;
  const desktopInc = deviceType === 'desktop' ? 1 : 0;
  const referrerSource = normalizeReferrerSource(input.referrer);

  const pageRowId = `${dateKey}::${normalizedPath}`;
  const refRowId = `${dateKey}::${referrerSource}`;

  if (isDbConnected() && db) {
    try {
      await db
        .insert(pageViewDaily)
        .values({
          id: pageRowId,
          dateKey,
          path: normalizedPath,
          section,
          language,
          views: 1,
          mobileViews: mobileInc,
          desktopViews: desktopInc,
          lastVisitedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: pageViewDaily.id,
          set: {
            views: sql`${pageViewDaily.views} + 1`,
            mobileViews: sql`${pageViewDaily.mobileViews} + ${mobileInc}`,
            desktopViews: sql`${pageViewDaily.desktopViews} + ${desktopInc}`,
            section,
            language,
            lastVisitedAt: nowIso,
          },
        });

      await db
        .insert(pageReferrerDaily)
        .values({
          id: refRowId,
          dateKey,
          source: referrerSource,
          views: 1,
          lastVisitedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: pageReferrerDaily.id,
          set: {
            views: sql`${pageReferrerDaily.views} + 1`,
            lastVisitedAt: nowIso,
          },
        });

      return { recorded: true, path: normalizedPath };
    } catch (err: any) {
      console.warn('[PageAnalytics] DB write failed, falling back to file store:', err?.message || err);
    }
  }

  // File fallback if DB is temporarily unavailable
  const store = readFallbackStore(uploadsDir);
  const existingPage = store.pages[pageRowId];
  if (existingPage) {
    existingPage.views += 1;
    existingPage.mobileViews += mobileInc;
    existingPage.desktopViews += desktopInc;
    existingPage.section = section;
    existingPage.language = language;
    existingPage.lastVisitedAt = nowIso;
  } else {
    store.pages[pageRowId] = {
      id: pageRowId,
      dateKey,
      path: normalizedPath,
      section,
      language,
      views: 1,
      mobileViews: mobileInc,
      desktopViews: desktopInc,
      lastVisitedAt: nowIso,
    };
  }

  const existingRef = store.referrers[refRowId];
  if (existingRef) {
    existingRef.views += 1;
    existingRef.lastVisitedAt = nowIso;
  } else {
    store.referrers[refRowId] = {
      id: refRowId,
      dateKey,
      source: referrerSource,
      views: 1,
      lastVisitedAt: nowIso,
    };
  }

  store.updatedAt = nowIso;
  writeFallbackStore(uploadsDir, store);
  return { recorded: true, path: normalizedPath };
}

function buildDateRangeKeys(range: PageAnalyticsRange, observedDates: string[]): string[] {
  const today = new Date();
  if (range === 'today') {
    return [getUtcDateKey(today)];
  }
  if (range === '7d' || range === '30d') {
    const count = range === '7d' ? 7 : 30;
    const keys: string[] = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
      keys.push(getUtcDateKey(d));
    }
    return keys;
  }
  // 'all': show last 30 days or all observed dates sorted ascending (capped to 60 points for clean chart)
  const sorted = Array.from(new Set(observedDates)).sort();
  if (sorted.length === 0) return [getUtcDateKey(today)];
  return sorted.slice(-60);
}

export async function getPageAnalyticsReport(
  uploadsDir: string,
  options?: {
    range?: string;
    section?: string;
    language?: string;
    search?: string;
    limit?: number;
  }
): Promise<PageAnalyticsReport> {
  const rawRange = String(options?.range || '30d').trim().toLowerCase();
  const range: PageAnalyticsRange =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
      ? rawRange
      : '30d';

  const sectionFilter = String(options?.section || 'ALL').trim();
  const languageFilter = String(options?.language || 'ALL').trim().toLowerCase();
  const searchFilter = String(options?.search || '').trim().toLowerCase().slice(0, 120);
  const limit = Math.max(1, Math.min(500, Number(options?.limit) || 100));

  const cutoffDateKey = getCutoffDateKey(range);
  const todayKey = getUtcDateKey();
  const last7CutoffKey = getCutoffDateKey('7d')!;

  let allPageRows: PersistedPageViewRow[] = [];
  let allRefRows: PersistedReferrerRow[] = [];
  let storageMode: 'postgres' | 'file_fallback' = 'file_fallback';

  if (isDbConnected() && db) {
    try {
      const queryCutoff =
        cutoffDateKey && cutoffDateKey < last7CutoffKey
          ? cutoffDateKey
          : range === 'all'
            ? null
            : last7CutoffKey;

      const dbPages = queryCutoff
        ? await db.select().from(pageViewDaily).where(gte(pageViewDaily.dateKey, queryCutoff))
        : await db.select().from(pageViewDaily);

      const dbRefs = cutoffDateKey
        ? await db.select().from(pageReferrerDaily).where(gte(pageReferrerDaily.dateKey, cutoffDateKey))
        : await db.select().from(pageReferrerDaily);

      allPageRows = dbPages;
      allRefRows = dbRefs;
      storageMode = 'postgres';
    } catch (err: any) {
      console.warn('[PageAnalytics] DB read failed, using fallback store:', err?.message || err);
    }
  }

  if (storageMode === 'file_fallback') {
    const fallback = readFallbackStore(uploadsDir);
    allPageRows = Object.values(fallback.pages);
    allRefRows = Object.values(fallback.referrers);
  }

  // Compute global Today & Last 7 Days KPI totals (regardless of active range filter)
  let todayViews = 0;
  let last7DaysViews = 0;
  for (const row of allPageRows) {
    if (row.dateKey === todayKey) todayViews += row.views;
    if (row.dateKey >= last7CutoffKey) last7DaysViews += row.views;
  }

  // Filter rows by active range
  const rangePageRows = cutoffDateKey
    ? allPageRows.filter((r) => r.dateKey >= cutoffDateKey)
    : allPageRows;

  const rangeRefRows = cutoffDateKey
    ? allRefRows.filter((r) => r.dateKey >= cutoffDateKey)
    : allRefRows;

  // Aggregate daily trend across active range (unfiltered by section/search so overall pulse is visible, or filtered if section/lang chosen)
  const trendMap = new Map<string, number>();
  const sectionAgg = new Map<string, { views: number; paths: Set<string> }>();
  const languageAgg = new Map<string, { views: number; paths: Set<string> }>();

  let totalViews = 0;
  let mobileViews = 0;
  let desktopViews = 0;
  const uniquePathsAll = new Set<string>();

  for (const row of rangePageRows) {
    totalViews += row.views;
    mobileViews += row.mobileViews;
    desktopViews += row.desktopViews;
    uniquePathsAll.add(row.path);

    trendMap.set(row.dateKey, (trendMap.get(row.dateKey) || 0) + row.views);

    const secEntry = sectionAgg.get(row.section) || { views: 0, paths: new Set<string>() };
    secEntry.views += row.views;
    secEntry.paths.add(row.path);
    sectionAgg.set(row.section, secEntry);

    const langKey = (row.language || 'en').toLowerCase();
    const langEntry = languageAgg.get(langKey) || { views: 0, paths: new Set<string>() };
    langEntry.views += row.views;
    langEntry.paths.add(row.path);
    languageAgg.set(langKey, langEntry);
  }

  // Aggregate pages matching section/language/search filters
  const pageAgg = new Map<
    string,
    {
      path: string;
      section: string;
      language: string;
      views: number;
      mobileViews: number;
      desktopViews: number;
      lastVisitedAt: string;
    }
  >();

  for (const row of rangePageRows) {
    if (sectionFilter && sectionFilter !== 'ALL' && row.section !== sectionFilter) continue;
    if (languageFilter && languageFilter !== 'all' && (row.language || 'en').toLowerCase() !== languageFilter) continue;
    if (
      searchFilter &&
      !row.path.toLowerCase().includes(searchFilter) &&
      !row.section.toLowerCase().includes(searchFilter)
    ) {
      continue;
    }

    const existing = pageAgg.get(row.path);
    if (existing) {
      existing.views += row.views;
      existing.mobileViews += row.mobileViews;
      existing.desktopViews += row.desktopViews;
      if (row.lastVisitedAt > existing.lastVisitedAt) {
        existing.lastVisitedAt = row.lastVisitedAt;
      }
    } else {
      pageAgg.set(row.path, {
        path: row.path,
        section: row.section,
        language: (row.language || 'en').toLowerCase(),
        views: row.views,
        mobileViews: row.mobileViews,
        desktopViews: row.desktopViews,
        lastVisitedAt: row.lastVisitedAt,
      });
    }
  }

  const sortedPages = Array.from(pageAgg.values()).sort(
    (a, b) => b.views - a.views || b.lastVisitedAt.localeCompare(a.lastVisitedAt)
  );

  const topPages: PageAnalyticsTopPage[] = sortedPages.slice(0, limit).map((item, idx) => ({
    rank: idx + 1,
    url: item.path === '/' ? `${SITEMAP_BASE_URL}/` : `${SITEMAP_BASE_URL}${item.path}`,
    path: item.path,
    section: item.section,
    language: item.language,
    views: item.views,
    mobileViews: item.mobileViews,
    desktopViews: item.desktopViews,
    lastVisitedAt: item.lastVisitedAt,
  }));

  // Referrers breakdown
  const refAgg = new Map<string, number>();
  let totalRefViews = 0;
  for (const r of rangeRefRows) {
    refAgg.set(r.source, (refAgg.get(r.source) || 0) + r.views);
    totalRefViews += r.views;
  }
  const topReferrers = Array.from(refAgg.entries())
    .map(([source, views]) => ({
      source,
      views,
      sharePct: totalRefViews > 0 ? Math.round((views / totalRefViews) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  const bySection = Array.from(sectionAgg.entries())
    .map(([section, data]) => ({ section, views: data.views, pages: data.paths.size }))
    .sort((a, b) => b.views - a.views);

  const byLanguage = Array.from(languageAgg.entries())
    .map(([language, data]) => ({ language, views: data.views, pages: data.paths.size }))
    .sort((a, b) => b.views - a.views);

  const dateKeys = buildDateRangeKeys(range, Array.from(trendMap.keys()));
  const dailyTrend = dateKeys.map((date) => ({
    date,
    views: trendMap.get(date) || 0,
  }));

  return {
    range,
    generatedAt: new Date().toISOString(),
    storageMode,
    summary: {
      totalViews,
      uniquePages: uniquePathsAll.size,
      mobileViews,
      desktopViews,
      mobileSharePct: totalViews > 0 ? Math.round((mobileViews / totalViews) * 100) : 0,
      todayViews,
      last7DaysViews,
      topLanguage: byLanguage[0]?.language || 'en',
      topReferrer: topReferrers[0]?.source || 'Direct',
    },
    dailyTrend,
    bySection,
    byLanguage,
    topReferrers,
    topPages,
    totalMatchingPages: sortedPages.length,
  };
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function renderPageAnalyticsCsv(pages: PageAnalyticsTopPage[]): string {
  const headers = [
    'Rank',
    'URL',
    'Path',
    'Section',
    'Language',
    'Total Visits',
    'Mobile Visits',
    'Desktop Visits',
    'Last Visited (UTC)',
  ];
  const lines = [headers.join(',')];
  for (const p of pages) {
    lines.push(
      [
        escapeCsvCell(p.rank),
        escapeCsvCell(p.url),
        escapeCsvCell(p.path),
        escapeCsvCell(p.section),
        escapeCsvCell(p.language.toUpperCase()),
        escapeCsvCell(p.views),
        escapeCsvCell(p.mobileViews),
        escapeCsvCell(p.desktopViews),
        escapeCsvCell(p.lastVisitedAt),
      ].join(',')
    );
  }
  return lines.join('\r\n');
}
