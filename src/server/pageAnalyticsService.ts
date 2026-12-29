import fs from 'fs';
import path from 'path';
import { gte, sql } from 'drizzle-orm';
import { db, isDbConnected } from '../db/index';
import { pageLocationDaily, pageReferrerDaily, pageViewDaily } from '../db/schema';
import { classifyLiveUrl, isExcludedFromSitemap, SITEMAP_BASE_URL } from './sitemapGenerator';

export type PageAnalyticsRange = 'today' | '7d' | '30d' | 'all';
export type PageAnalyticsSortBy = 'views' | 'duration';

export interface VisitorGeoHeaders {
  countryCode?: string;
  city?: string;
  timezone?: string;
}

export interface PageViewRecordInput {
  path: string;
  referrer?: string;
  deviceType?: string;
  userAgent?: string;
  clientIp?: string;
  geo?: VisitorGeoHeaders;
}

export interface PageDurationRecordInput {
  path: string;
  durationSeconds: number;
  isNewSession?: boolean;
  userAgent?: string;
  clientIp?: string;
  geo?: VisitorGeoHeaders;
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
  avgDurationSeconds: number;
  maxDurationSeconds: number;
  durationSessions: number;
  lastVisitedAt: string;
}

export interface PageAnalyticsCountryRow {
  countryCode: string;
  countryName: string;
  views: number;
  landingViews: number;
  sharePct: number;
  avgDurationSeconds: number;
  topCities: string[];
}

export interface PageAnalyticsCityRow {
  countryCode: string;
  countryName: string;
  city: string;
  views: number;
  landingViews: number;
  sharePct: number;
  avgDurationSeconds: number;
}

export interface PageAnalyticsReport {
  range: PageAnalyticsRange;
  sortBy: PageAnalyticsSortBy;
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
    avgDurationSeconds: number;
    landingAvgDurationSeconds: number;
    landingLongestStaySeconds: number;
    landingViews: number;
    totalDurationSessions: number;
    topCountryCode: string;
    topCountryName: string;
    topCountrySharePct: number;
    uniqueCountries: number;
  };
  dailyTrend: Array<{ date: string; views: number }>;
  bySection: Array<{ section: string; views: number; pages: number; avgDurationSeconds: number }>;
  byLanguage: Array<{ language: string; views: number; pages: number }>;
  topReferrers: Array<{ source: string; views: number; sharePct: number }>;
  topLocations: PageAnalyticsCountryRow[];
  topCities: PageAnalyticsCityRow[];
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
  totalDurationSeconds: number;
  durationSessions: number;
  maxDurationSeconds: number;
  lastVisitedAt: string;
}

interface PersistedReferrerRow {
  id: string;
  dateKey: string;
  source: string;
  views: number;
  lastVisitedAt: string;
}

interface PersistedLocationRow {
  id: string;
  dateKey: string;
  countryCode: string;
  countryName: string;
  city: string;
  views: number;
  landingViews: number;
  totalDurationSeconds: number;
  durationSessions: number;
  lastVisitedAt: string;
}

interface FallbackAnalyticsStore {
  pages: Record<string, PersistedPageViewRow>;
  referrers: Record<string, PersistedReferrerRow>;
  locations: Record<string, PersistedLocationRow>;
  updatedAt: string;
}

const FALLBACK_FILE_NAME = 'persisted_page_analytics.json';
const MAX_PATH_LENGTH = 240;
const MAX_REFERRER_LENGTH = 512;
const MAX_SINGLE_DURATION_SECONDS = 1800; // 30-minute active cap to prevent idle tab skew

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

// Comprehensive IANA Timezone -> Country/City fallback when CDN geo headers are not present
const TIMEZONE_LOCATION_MAP: Record<string, { countryCode: string; city: string }> = {
  'America/New_York': { countryCode: 'US', city: 'New York' },
  'America/Chicago': { countryCode: 'US', city: 'Chicago' },
  'America/Denver': { countryCode: 'US', city: 'Denver' },
  'America/Los_Angeles': { countryCode: 'US', city: 'Los Angeles' },
  'America/Phoenix': { countryCode: 'US', city: 'Phoenix' },
  'America/Detroit': { countryCode: 'US', city: 'Detroit' },
  'America/Anchorage': { countryCode: 'US', city: 'Anchorage' },
  'Pacific/Honolulu': { countryCode: 'US', city: 'Honolulu' },
  'America/Toronto': { countryCode: 'CA', city: 'Toronto' },
  'America/Vancouver': { countryCode: 'CA', city: 'Vancouver' },
  'America/Montreal': { countryCode: 'CA', city: 'Montreal' },
  'America/Edmonton': { countryCode: 'CA', city: 'Edmonton' },
  'America/Winnipeg': { countryCode: 'CA', city: 'Winnipeg' },
  'America/Halifax': { countryCode: 'CA', city: 'Halifax' },
  'Europe/London': { countryCode: 'GB', city: 'London' },
  'Europe/Dublin': { countryCode: 'IE', city: 'Dublin' },
  'Europe/Berlin': { countryCode: 'DE', city: 'Berlin' },
  'Europe/Zurich': { countryCode: 'CH', city: 'Zurich' },
  'Europe/Vienna': { countryCode: 'AT', city: 'Vienna' },
  'Europe/Paris': { countryCode: 'FR', city: 'Paris' },
  'Europe/Madrid': { countryCode: 'ES', city: 'Madrid' },
  'Europe/Rome': { countryCode: 'IT', city: 'Rome' },
  'Europe/Lisbon': { countryCode: 'PT', city: 'Lisbon' },
  'Europe/Amsterdam': { countryCode: 'NL', city: 'Amsterdam' },
  'Europe/Brussels': { countryCode: 'BE', city: 'Brussels' },
  'Europe/Stockholm': { countryCode: 'SE', city: 'Stockholm' },
  'Europe/Oslo': { countryCode: 'NO', city: 'Oslo' },
  'Europe/Copenhagen': { countryCode: 'DK', city: 'Copenhagen' },
  'Europe/Helsinki': { countryCode: 'FI', city: 'Helsinki' },
  'Europe/Warsaw': { countryCode: 'PL', city: 'Warsaw' },
  'Europe/Prague': { countryCode: 'CZ', city: 'Prague' },
  'Europe/Athens': { countryCode: 'GR', city: 'Athens' },
  'Europe/Istanbul': { countryCode: 'TR', city: 'Istanbul' },
  'Europe/Bucharest': { countryCode: 'RO', city: 'Bucharest' },
  'Europe/Budapest': { countryCode: 'HU', city: 'Budapest' },
  'Europe/Kyiv': { countryCode: 'UA', city: 'Kyiv' },
  'Asia/Dubai': { countryCode: 'AE', city: 'Dubai' },
  'Asia/Riyadh': { countryCode: 'SA', city: 'Riyadh' },
  'Asia/Qatar': { countryCode: 'QA', city: 'Doha' },
  'Asia/Kuwait': { countryCode: 'KW', city: 'Kuwait City' },
  'Asia/Bahrain': { countryCode: 'BH', city: 'Manama' },
  'Asia/Muscat': { countryCode: 'OM', city: 'Muscat' },
  'Asia/Amman': { countryCode: 'JO', city: 'Amman' },
  'Asia/Beirut': { countryCode: 'LB', city: 'Beirut' },
  'Africa/Cairo': { countryCode: 'EG', city: 'Cairo' },
  'Africa/Casablanca': { countryCode: 'MA', city: 'Casablanca' },
  'Africa/Johannesburg': { countryCode: 'ZA', city: 'Johannesburg' },
  'Africa/Lagos': { countryCode: 'NG', city: 'Lagos' },
  'Africa/Nairobi': { countryCode: 'KE', city: 'Nairobi' },
  'Asia/Karachi': { countryCode: 'PK', city: 'Karachi' },
  'Asia/Kolkata': { countryCode: 'IN', city: 'Mumbai' },
  'Asia/Calcutta': { countryCode: 'IN', city: 'Mumbai' },
  'Asia/Dhaka': { countryCode: 'BD', city: 'Dhaka' },
  'Asia/Colombo': { countryCode: 'LK', city: 'Colombo' },
  'Asia/Singapore': { countryCode: 'SG', city: 'Singapore' },
  'Asia/Kuala_Lumpur': { countryCode: 'MY', city: 'Kuala Lumpur' },
  'Asia/Jakarta': { countryCode: 'ID', city: 'Jakarta' },
  'Asia/Manila': { countryCode: 'PH', city: 'Manila' },
  'Asia/Bangkok': { countryCode: 'TH', city: 'Bangkok' },
  'Asia/Ho_Chi_Minh': { countryCode: 'VN', city: 'Ho Chi Minh City' },
  'Asia/Hong_Kong': { countryCode: 'HK', city: 'Hong Kong' },
  'Asia/Tokyo': { countryCode: 'JP', city: 'Tokyo' },
  'Asia/Seoul': { countryCode: 'KR', city: 'Seoul' },
  'Asia/Shanghai': { countryCode: 'CN', city: 'Shanghai' },
  'Asia/Taipei': { countryCode: 'TW', city: 'Taipei' },
  'Australia/Sydney': { countryCode: 'AU', city: 'Sydney' },
  'Australia/Melbourne': { countryCode: 'AU', city: 'Melbourne' },
  'Australia/Brisbane': { countryCode: 'AU', city: 'Brisbane' },
  'Australia/Perth': { countryCode: 'AU', city: 'Perth' },
  'Australia/Adelaide': { countryCode: 'AU', city: 'Adelaide' },
  'Pacific/Auckland': { countryCode: 'NZ', city: 'Auckland' },
  'America/Sao_Paulo': { countryCode: 'BR', city: 'Sao Paulo' },
  'America/Mexico_City': { countryCode: 'MX', city: 'Mexico City' },
  'America/Bogota': { countryCode: 'CO', city: 'Bogota' },
  'America/Argentina/Buenos_Aires': { countryCode: 'AR', city: 'Buenos Aires' },
  'America/Santiago': { countryCode: 'CL', city: 'Santiago' },
  'America/Lima': { countryCode: 'PE', city: 'Lima' },
};

let regionDisplayNames: Intl.DisplayNames | null = null;
try {
  regionDisplayNames = new Intl.DisplayNames(['en'], { type: 'region' });
} catch {
  regionDisplayNames = null;
}

// Bounded in-memory abuse protection (never persisted, zero PII stored)
const ipHitWindow = new Map<string, { count: number; resetAt: number }>();
const recentIpPathHits = new Map<string, number>();
const durationHitWindow = new Map<string, { count: number; resetAt: number }>();
const MAX_TRACKED_IPS = 4000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_PER_MIN = 60;
const DURATION_RATE_LIMIT_MAX_PER_MIN = 90;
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
  if (!ua) return true;
  if (ua.length < 12) return true;
  return BOT_USER_AGENT_REGEX.test(ua);
}

export function isLandingRoute(section: string, routePath: string): boolean {
  return (
    routePath === '/' ||
    section === 'Landing' ||
    section === 'Country' ||
    section === 'Service'
  );
}

export function sanitizeTrackablePath(rawPath: unknown): string | null {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > MAX_PATH_LENGTH) return null;

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('//')) return null;
  if (/[\x00-\x1F\x7F\s\\]/.test(trimmed)) return null;

  const withoutHash = trimmed.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0].trim();
  if (!withoutQuery || !withoutQuery.startsWith('/')) return null;

  if (/%(?:0[0-9a-f]|1[0-9a-f]|20|7f)/i.test(withoutQuery) || withoutQuery.includes('..')) {
    return null;
  }

  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  const normalized = collapsed === '/' ? '/' : collapsed.replace(/\/+$/, '');
  const lower = normalized.toLowerCase();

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

function sanitizeCityName(rawCity?: unknown): string {
  if (typeof rawCity !== 'string') return '';
  let decoded = rawCity.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw trimmed value
  }
  const clean = decoded
    .replace(/[^A-Za-z0-9\s\-'.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  if (!clean || clean.toLowerCase() === 'unknown' || clean === '-') return '';
  return clean;
}

function resolveCountryNameFromIso(iso: string): string {
  if (!iso || iso === 'ZZ') return 'Unknown';
  try {
    const resolved = regionDisplayNames?.of(iso);
    if (resolved && resolved !== iso) return resolved;
  } catch {
    // ignore
  }
  return iso;
}

export function resolveVisitorLocation(geo?: VisitorGeoHeaders): {
  countryCode: string;
  countryName: string;
  city: string;
} {
  // 1. Prefer trusted edge/proxy CDN country & city headers
  const rawIso = String(geo?.countryCode || '').trim().toUpperCase();
  const validIso =
    /^[A-Z]{2}$/.test(rawIso) && rawIso !== 'XX' && rawIso !== 'T1' && rawIso !== 'ZZ'
      ? rawIso
      : '';
  const headerCity = sanitizeCityName(geo?.city);

  if (validIso) {
    return {
      countryCode: validIso,
      countryName: resolveCountryNameFromIso(validIso),
      city: headerCity,
    };
  }

  // 2. Fallback to validated IANA timezone (works cleanly in local dev & proxies without CF headers)
  const rawTz = String(geo?.timezone || '').trim();
  if (rawTz && /^[A-Za-z0-9_\/+-]{2,64}$/.test(rawTz)) {
    const exact = TIMEZONE_LOCATION_MAP[rawTz];
    if (exact) {
      return {
        countryCode: exact.countryCode,
        countryName: resolveCountryNameFromIso(exact.countryCode),
        city: headerCity || exact.city,
      };
    }
    const lowerTz = rawTz.toLowerCase();
    if (lowerTz.startsWith('australia/')) {
      return { countryCode: 'AU', countryName: 'Australia', city: headerCity || sanitizeCityName(rawTz.split('/')[1]?.replace(/_/g, ' ')) };
    }
    if (lowerTz.startsWith('us/')) {
      return { countryCode: 'US', countryName: 'United States', city: headerCity };
    }
    if (lowerTz.startsWith('canada/')) {
      return { countryCode: 'CA', countryName: 'Canada', city: headerCity };
    }
  }

  return {
    countryCode: 'ZZ',
    countryName: 'Unknown',
    city: '',
  };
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

  if (host === 'university-tutors.com' || host.endsWith('.university-tutors.com')) {
    return 'Direct';
  }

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

function checkDurationRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const ipKey = (clientIp || 'unknown').slice(0, 64);
  if (durationHitWindow.size > MAX_TRACKED_IPS) {
    for (const [k, v] of durationHitWindow.entries()) {
      if (v.resetAt <= now) durationHitWindow.delete(k);
    }
    if (durationHitWindow.size > MAX_TRACKED_IPS) durationHitWindow.clear();
  }
  const entry = durationHitWindow.get(ipKey);
  if (!entry || entry.resetAt <= now) {
    durationHitWindow.set(ipKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= DURATION_RATE_LIMIT_MAX_PER_MIN) {
    return false;
  }
  entry.count += 1;
  return true;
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
          locations: parsed.locations && typeof parsed.locations === 'object' ? parsed.locations : {},
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // start fresh on corrupt fallback
  }
  return { pages: {}, referrers: {}, locations: {}, updatedAt: new Date().toISOString() };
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
): Promise<{ recorded: boolean; reason?: string; path?: string; countryCode?: string }> {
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
  const location = resolveVisitorLocation(input.geo);
  const landingInc = isLandingRoute(section, normalizedPath) ? 1 : 0;

  const pageRowId = `${dateKey}::${normalizedPath}`;
  const refRowId = `${dateKey}::${referrerSource}`;
  const locCityKey = location.city ? location.city.toLowerCase() : '_country';
  const locRowId = `${dateKey}::${location.countryCode}::${locCityKey}`;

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
          totalDurationSeconds: 0,
          durationSessions: 0,
          maxDurationSeconds: 0,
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

      await db
        .insert(pageLocationDaily)
        .values({
          id: locRowId,
          dateKey,
          countryCode: location.countryCode,
          countryName: location.countryName,
          city: location.city,
          views: 1,
          landingViews: landingInc,
          totalDurationSeconds: 0,
          durationSessions: 0,
          lastVisitedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: pageLocationDaily.id,
          set: {
            views: sql`${pageLocationDaily.views} + 1`,
            landingViews: sql`${pageLocationDaily.landingViews} + ${landingInc}`,
            countryName: location.countryName,
            lastVisitedAt: nowIso,
          },
        });

      return { recorded: true, path: normalizedPath, countryCode: location.countryCode };
    } catch (err: any) {
      console.warn('[PageAnalytics] DB write failed, falling back to file store:', err?.message || err);
    }
  }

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
      totalDurationSeconds: 0,
      durationSessions: 0,
      maxDurationSeconds: 0,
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

  const existingLoc = store.locations[locRowId];
  if (existingLoc) {
    existingLoc.views += 1;
    existingLoc.landingViews += landingInc;
    existingLoc.countryName = location.countryName;
    existingLoc.lastVisitedAt = nowIso;
  } else {
    store.locations[locRowId] = {
      id: locRowId,
      dateKey,
      countryCode: location.countryCode,
      countryName: location.countryName,
      city: location.city,
      views: 1,
      landingViews: landingInc,
      totalDurationSeconds: 0,
      durationSessions: 0,
      lastVisitedAt: nowIso,
    };
  }

  store.updatedAt = nowIso;
  writeFallbackStore(uploadsDir, store);
  return { recorded: true, path: normalizedPath, countryCode: location.countryCode };
}

export async function recordPageDuration(
  uploadsDir: string,
  input: PageDurationRecordInput
): Promise<{ recorded: boolean; reason?: string; durationSeconds?: number }> {
  if (isBotUserAgent(input.userAgent)) {
    return { recorded: false, reason: 'bot_filtered' };
  }

  const normalizedPath = sanitizeTrackablePath(input.path);
  if (!normalizedPath) {
    return { recorded: false, reason: 'path_excluded' };
  }

  const rawDuration = Number(input.durationSeconds);
  if (!Number.isFinite(rawDuration) || rawDuration < 1) {
    return { recorded: false, reason: 'duration_too_short' };
  }
  const clampedSeconds = Math.min(MAX_SINGLE_DURATION_SECONDS, Math.max(1, Math.round(rawDuration)));

  if (!checkDurationRateLimit(input.clientIp || 'unknown')) {
    return { recorded: false, reason: 'rate_limited' };
  }

  const nowIso = new Date().toISOString();
  const dateKey = getUtcDateKey();
  const { section, language } = classifyLiveUrl(normalizedPath);
  const sessionInc = input.isNewSession === false ? 0 : 1;
  const location = resolveVisitorLocation(input.geo);

  const pageRowId = `${dateKey}::${normalizedPath}`;
  const locCityKey = location.city ? location.city.toLowerCase() : '_country';
  const locRowId = `${dateKey}::${location.countryCode}::${locCityKey}`;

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
          views: 0,
          mobileViews: 0,
          desktopViews: 0,
          totalDurationSeconds: clampedSeconds,
          durationSessions: sessionInc,
          maxDurationSeconds: clampedSeconds,
          lastVisitedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: pageViewDaily.id,
          set: {
            totalDurationSeconds: sql`${pageViewDaily.totalDurationSeconds} + ${clampedSeconds}`,
            durationSessions: sql`${pageViewDaily.durationSessions} + ${sessionInc}`,
            maxDurationSeconds: sql`GREATEST(${pageViewDaily.maxDurationSeconds}, ${clampedSeconds})`,
            lastVisitedAt: nowIso,
          },
        });

      await db
        .insert(pageLocationDaily)
        .values({
          id: locRowId,
          dateKey,
          countryCode: location.countryCode,
          countryName: location.countryName,
          city: location.city,
          views: 0,
          landingViews: 0,
          totalDurationSeconds: clampedSeconds,
          durationSessions: sessionInc,
          lastVisitedAt: nowIso,
        })
        .onConflictDoUpdate({
          target: pageLocationDaily.id,
          set: {
            totalDurationSeconds: sql`${pageLocationDaily.totalDurationSeconds} + ${clampedSeconds}`,
            durationSessions: sql`${pageLocationDaily.durationSessions} + ${sessionInc}`,
            lastVisitedAt: nowIso,
          },
        });

      return { recorded: true, durationSeconds: clampedSeconds };
    } catch (err: any) {
      console.warn('[PageAnalytics] DB duration write failed, falling back to file store:', err?.message || err);
    }
  }

  const store = readFallbackStore(uploadsDir);
  const existingPage = store.pages[pageRowId];
  if (existingPage) {
    existingPage.totalDurationSeconds = (existingPage.totalDurationSeconds || 0) + clampedSeconds;
    existingPage.durationSessions = (existingPage.durationSessions || 0) + sessionInc;
    existingPage.maxDurationSeconds = Math.max(existingPage.maxDurationSeconds || 0, clampedSeconds);
    existingPage.lastVisitedAt = nowIso;
  } else {
    store.pages[pageRowId] = {
      id: pageRowId,
      dateKey,
      path: normalizedPath,
      section,
      language,
      views: 0,
      mobileViews: 0,
      desktopViews: 0,
      totalDurationSeconds: clampedSeconds,
      durationSessions: sessionInc,
      maxDurationSeconds: clampedSeconds,
      lastVisitedAt: nowIso,
    };
  }

  const existingLoc = store.locations[locRowId];
  if (existingLoc) {
    existingLoc.totalDurationSeconds = (existingLoc.totalDurationSeconds || 0) + clampedSeconds;
    existingLoc.durationSessions = (existingLoc.durationSessions || 0) + sessionInc;
    existingLoc.lastVisitedAt = nowIso;
  } else {
    store.locations[locRowId] = {
      id: locRowId,
      dateKey,
      countryCode: location.countryCode,
      countryName: location.countryName,
      city: location.city,
      views: 0,
      landingViews: 0,
      totalDurationSeconds: clampedSeconds,
      durationSessions: sessionInc,
      lastVisitedAt: nowIso,
    };
  }

  store.updatedAt = nowIso;
  writeFallbackStore(uploadsDir, store);
  return { recorded: true, durationSeconds: clampedSeconds };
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
  const sorted = Array.from(new Set(observedDates)).sort();
  if (sorted.length === 0) return [getUtcDateKey(today)];
  return sorted.slice(-60);
}

export function formatDurationCompact(seconds: number): string {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s === 0) return '0s';
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export async function getPageAnalyticsReport(
  uploadsDir: string,
  options?: {
    range?: string;
    section?: string;
    language?: string;
    search?: string;
    sortBy?: string;
    limit?: number;
  }
): Promise<PageAnalyticsReport> {
  const rawRange = String(options?.range || '30d').trim().toLowerCase();
  const range: PageAnalyticsRange =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
      ? rawRange
      : '30d';

  const sortBy: PageAnalyticsSortBy =
    String(options?.sortBy || 'views').trim().toLowerCase() === 'duration' ? 'duration' : 'views';

  const sectionFilter = String(options?.section || 'ALL').trim();
  const languageFilter = String(options?.language || 'ALL').trim().toLowerCase();
  const searchFilter = String(options?.search || '').trim().toLowerCase().slice(0, 120);
  const limit = Math.max(1, Math.min(500, Number(options?.limit) || 100));

  const cutoffDateKey = getCutoffDateKey(range);
  const todayKey = getUtcDateKey();
  const last7CutoffKey = getCutoffDateKey('7d')!;

  let allPageRows: PersistedPageViewRow[] = [];
  let allRefRows: PersistedReferrerRow[] = [];
  let allLocRows: PersistedLocationRow[] = [];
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

      const dbLocs = cutoffDateKey
        ? await db.select().from(pageLocationDaily).where(gte(pageLocationDaily.dateKey, cutoffDateKey))
        : await db.select().from(pageLocationDaily);

      allPageRows = dbPages.map((r) => ({
        ...r,
        totalDurationSeconds: Number(r.totalDurationSeconds || 0),
        durationSessions: Number(r.durationSessions || 0),
        maxDurationSeconds: Number(r.maxDurationSeconds || 0),
      }));
      allRefRows = dbRefs;
      allLocRows = dbLocs.map((r) => ({
        ...r,
        landingViews: Number(r.landingViews || 0),
        totalDurationSeconds: Number(r.totalDurationSeconds || 0),
        durationSessions: Number(r.durationSessions || 0),
      }));
      storageMode = 'postgres';
    } catch (err: any) {
      console.warn('[PageAnalytics] DB read failed, using fallback store:', err?.message || err);
    }
  }

  if (storageMode === 'file_fallback') {
    const fallback = readFallbackStore(uploadsDir);
    allPageRows = Object.values(fallback.pages).map((r) => ({
      ...r,
      totalDurationSeconds: Number(r.totalDurationSeconds || 0),
      durationSessions: Number(r.durationSessions || 0),
      maxDurationSeconds: Number(r.maxDurationSeconds || 0),
    }));
    allRefRows = Object.values(fallback.referrers);
    allLocRows = Object.values(fallback.locations).map((r) => ({
      ...r,
      landingViews: Number(r.landingViews || 0),
      totalDurationSeconds: Number(r.totalDurationSeconds || 0),
      durationSessions: Number(r.durationSessions || 0),
    }));
  }

  let todayViews = 0;
  let last7DaysViews = 0;
  for (const row of allPageRows) {
    if (row.dateKey === todayKey) todayViews += row.views;
    if (row.dateKey >= last7CutoffKey) last7DaysViews += row.views;
  }

  const rangePageRows = cutoffDateKey
    ? allPageRows.filter((r) => r.dateKey >= cutoffDateKey)
    : allPageRows;

  const rangeRefRows = cutoffDateKey
    ? allRefRows.filter((r) => r.dateKey >= cutoffDateKey)
    : allRefRows;

  const rangeLocRows = cutoffDateKey
    ? allLocRows.filter((r) => r.dateKey >= cutoffDateKey)
    : allLocRows;

  const trendMap = new Map<string, number>();
  const sectionAgg = new Map<
    string,
    { views: number; paths: Set<string>; totalDurationSeconds: number; durationSessions: number }
  >();
  const languageAgg = new Map<string, { views: number; paths: Set<string> }>();

  let totalViews = 0;
  let mobileViews = 0;
  let desktopViews = 0;
  let totalDurationSeconds = 0;
  let totalDurationSessions = 0;
  let landingTotalDurationSeconds = 0;
  let landingDurationSessions = 0;
  let landingLongestStaySeconds = 0;
  let landingViews = 0;
  const uniquePathsAll = new Set<string>();

  for (const row of rangePageRows) {
    totalViews += row.views;
    mobileViews += row.mobileViews;
    desktopViews += row.desktopViews;
    totalDurationSeconds += row.totalDurationSeconds || 0;
    totalDurationSessions += row.durationSessions || 0;
    uniquePathsAll.add(row.path);

    if (isLandingRoute(row.section, row.path)) {
      landingViews += row.views;
      landingTotalDurationSeconds += row.totalDurationSeconds || 0;
      landingDurationSessions += row.durationSessions || 0;
      if ((row.maxDurationSeconds || 0) > landingLongestStaySeconds) {
        landingLongestStaySeconds = row.maxDurationSeconds || 0;
      }
    }

    trendMap.set(row.dateKey, (trendMap.get(row.dateKey) || 0) + row.views);

    const secEntry = sectionAgg.get(row.section) || {
      views: 0,
      paths: new Set<string>(),
      totalDurationSeconds: 0,
      durationSessions: 0,
    };
    secEntry.views += row.views;
    secEntry.paths.add(row.path);
    secEntry.totalDurationSeconds += row.totalDurationSeconds || 0;
    secEntry.durationSessions += row.durationSessions || 0;
    sectionAgg.set(row.section, secEntry);

    const langKey = (row.language || 'en').toLowerCase();
    const langEntry = languageAgg.get(langKey) || { views: 0, paths: new Set<string>() };
    langEntry.views += row.views;
    langEntry.paths.add(row.path);
    languageAgg.set(langKey, langEntry);
  }

  const pageAgg = new Map<
    string,
    {
      path: string;
      section: string;
      language: string;
      views: number;
      mobileViews: number;
      desktopViews: number;
      totalDurationSeconds: number;
      durationSessions: number;
      maxDurationSeconds: number;
      lastVisitedAt: string;
    }
  >();

  for (const row of rangePageRows) {
    if (sectionFilter === 'LANDING_ALL') {
      if (!isLandingRoute(row.section, row.path)) continue;
    } else if (sectionFilter && sectionFilter !== 'ALL' && row.section !== sectionFilter) {
      continue;
    }
    if (languageFilter && languageFilter !== 'all' && (row.language || 'en').toLowerCase() !== languageFilter) {
      continue;
    }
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
      existing.totalDurationSeconds += row.totalDurationSeconds || 0;
      existing.durationSessions += row.durationSessions || 0;
      existing.maxDurationSeconds = Math.max(existing.maxDurationSeconds, row.maxDurationSeconds || 0);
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
        totalDurationSeconds: row.totalDurationSeconds || 0,
        durationSessions: row.durationSessions || 0,
        maxDurationSeconds: row.maxDurationSeconds || 0,
        lastVisitedAt: row.lastVisitedAt,
      });
    }
  }

  const enrichedPages = Array.from(pageAgg.values()).map((item) => ({
    ...item,
    avgDurationSeconds:
      item.durationSessions > 0 ? Math.round(item.totalDurationSeconds / item.durationSessions) : 0,
  }));

  const sortedPages = enrichedPages.sort((a, b) => {
    if (sortBy === 'duration') {
      return (
        b.avgDurationSeconds - a.avgDurationSeconds ||
        b.views - a.views ||
        b.lastVisitedAt.localeCompare(a.lastVisitedAt)
      );
    }
    return b.views - a.views || b.avgDurationSeconds - a.avgDurationSeconds || b.lastVisitedAt.localeCompare(a.lastVisitedAt);
  });

  const topPages: PageAnalyticsTopPage[] = sortedPages.slice(0, limit).map((item, idx) => ({
    rank: idx + 1,
    url: item.path === '/' ? `${SITEMAP_BASE_URL}/` : `${SITEMAP_BASE_URL}${item.path}`,
    path: item.path,
    section: item.section,
    language: item.language,
    views: item.views,
    mobileViews: item.mobileViews,
    desktopViews: item.desktopViews,
    avgDurationSeconds: item.avgDurationSeconds,
    maxDurationSeconds: item.maxDurationSeconds,
    durationSessions: item.durationSessions,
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

  // Visitor Locations breakdown (Countries + Cities)
  const countryAgg = new Map<
    string,
    {
      countryCode: string;
      countryName: string;
      views: number;
      landingViews: number;
      totalDurationSeconds: number;
      durationSessions: number;
      cityCounts: Map<string, number>;
    }
  >();
  const cityAgg = new Map<
    string,
    {
      countryCode: string;
      countryName: string;
      city: string;
      views: number;
      landingViews: number;
      totalDurationSeconds: number;
      durationSessions: number;
    }
  >();

  let totalLocViews = 0;
  for (const row of rangeLocRows) {
    const code = (row.countryCode || 'ZZ').toUpperCase();
    const name = row.countryName || resolveCountryNameFromIso(code);
    totalLocViews += row.views;

    const cEntry = countryAgg.get(code) || {
      countryCode: code,
      countryName: name,
      views: 0,
      landingViews: 0,
      totalDurationSeconds: 0,
      durationSessions: 0,
      cityCounts: new Map<string, number>(),
    };
    cEntry.views += row.views;
    cEntry.landingViews += row.landingViews || 0;
    cEntry.totalDurationSeconds += row.totalDurationSeconds || 0;
    cEntry.durationSessions += row.durationSessions || 0;
    if (row.city) {
      cEntry.cityCounts.set(row.city, (cEntry.cityCounts.get(row.city) || 0) + row.views);
    }
    countryAgg.set(code, cEntry);

    if (row.city) {
      const cityKey = `${code}::${row.city.toLowerCase()}`;
      const cityEntry = cityAgg.get(cityKey) || {
        countryCode: code,
        countryName: name,
        city: row.city,
        views: 0,
        landingViews: 0,
        totalDurationSeconds: 0,
        durationSessions: 0,
      };
      cityEntry.views += row.views;
      cityEntry.landingViews += row.landingViews || 0;
      cityEntry.totalDurationSeconds += row.totalDurationSeconds || 0;
      cityEntry.durationSessions += row.durationSessions || 0;
      cityAgg.set(cityKey, cityEntry);
    }
  }

  const topLocations: PageAnalyticsCountryRow[] = Array.from(countryAgg.values())
    .sort((a, b) => b.views - a.views || b.totalDurationSeconds - a.totalDurationSeconds)
    .slice(0, 25)
    .map((c) => ({
      countryCode: c.countryCode,
      countryName: c.countryName,
      views: c.views,
      landingViews: c.landingViews,
      sharePct: totalLocViews > 0 ? Math.round((c.views / totalLocViews) * 100) : 0,
      avgDurationSeconds:
        c.durationSessions > 0 ? Math.round(c.totalDurationSeconds / c.durationSessions) : 0,
      topCities: Array.from(c.cityCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([cityName]) => cityName),
    }));

  const topCities: PageAnalyticsCityRow[] = Array.from(cityAgg.values())
    .sort((a, b) => b.views - a.views || b.totalDurationSeconds - a.totalDurationSeconds)
    .slice(0, 25)
    .map((c) => ({
      countryCode: c.countryCode,
      countryName: c.countryName,
      city: c.city,
      views: c.views,
      landingViews: c.landingViews,
      sharePct: totalLocViews > 0 ? Math.round((c.views / totalLocViews) * 100) : 0,
      avgDurationSeconds:
        c.durationSessions > 0 ? Math.round(c.totalDurationSeconds / c.durationSessions) : 0,
    }));

  const knownCountries = topLocations.filter((c) => c.countryCode !== 'ZZ');
  const primaryCountry = knownCountries[0] || topLocations[0];

  const bySection = Array.from(sectionAgg.entries())
    .map(([section, data]) => ({
      section,
      views: data.views,
      pages: data.paths.size,
      avgDurationSeconds:
        data.durationSessions > 0 ? Math.round(data.totalDurationSeconds / data.durationSessions) : 0,
    }))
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
    sortBy,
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
      avgDurationSeconds:
        totalDurationSessions > 0 ? Math.round(totalDurationSeconds / totalDurationSessions) : 0,
      landingAvgDurationSeconds:
        landingDurationSessions > 0
          ? Math.round(landingTotalDurationSeconds / landingDurationSessions)
          : 0,
      landingLongestStaySeconds,
      landingViews,
      totalDurationSessions,
      topCountryCode: primaryCountry?.countryCode || 'ZZ',
      topCountryName: primaryCountry?.countryName || 'Not detected yet',
      topCountrySharePct: primaryCountry?.sharePct || 0,
      uniqueCountries: knownCountries.length,
    },
    dailyTrend,
    bySection,
    byLanguage,
    topReferrers,
    topLocations,
    topCities,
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
    'Avg Time on Page',
    'Avg Time on Page (sec)',
    'Longest Stay (sec)',
    'Measured Sessions',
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
        escapeCsvCell(formatDurationCompact(p.avgDurationSeconds)),
        escapeCsvCell(p.avgDurationSeconds),
        escapeCsvCell(p.maxDurationSeconds),
        escapeCsvCell(p.durationSessions),
        escapeCsvCell(p.mobileViews),
        escapeCsvCell(p.desktopViews),
        escapeCsvCell(p.lastVisitedAt),
      ].join(',')
    );
  }
  return lines.join('\r\n');
}

export function renderLocationAnalyticsCsv(locations: PageAnalyticsCountryRow[]): string {
  const headers = [
    'Country Code',
    'Country',
    'Total Visits',
    'Landing Page Visits',
    'Share (%)',
    'Avg Time on Page',
    'Avg Time on Page (sec)',
    'Top Cities',
  ];
  const lines = [headers.join(',')];
  for (const loc of locations) {
    lines.push(
      [
        escapeCsvCell(loc.countryCode),
        escapeCsvCell(loc.countryName),
        escapeCsvCell(loc.views),
        escapeCsvCell(loc.landingViews),
        escapeCsvCell(loc.sharePct),
        escapeCsvCell(formatDurationCompact(loc.avgDurationSeconds)),
        escapeCsvCell(loc.avgDurationSeconds),
        escapeCsvCell(loc.topCities.join('; ')),
      ].join(',')
    );
  }
  return lines.join('\r\n');
}
