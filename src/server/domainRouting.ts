import type express from 'express';
import { COUNTRY_ONLINE_TUTORING_PAGES } from '../data/countryOnlineTutoringData';
import { resolveDedicatedServiceRoute } from '../data/dedicatedServiceRoutes';
import { SPECIALIZED_SERVICE_PAGES_MAP } from '../data/specializedTutoringServicesData';
import {
  matchCsRouteView,
  matchMathRouteView,
  matchScienceRouteView,
  matchStudentToolRoute,
} from '../data/toolRouteMatchers';
import { sanitizeRawQueryString } from '../utils/urlSanitizer';
import { UNIVERSITIES_DATA } from '../data/universities54';
import { getUopDeliverableSubpage, isKnownUopTier2CourseSlug } from '../data/uopCoursesCatalog';
import {
  isKnownGlobalUniCourse,
  isKnownGlobalUniDeliverable,
} from '../data/globalUniversityCoursesCatalog';

const UNIVERSITY_HUB_SLUG_SET = new Set<string>(UNIVERSITIES_DATA.map((u) => u.slug.toLowerCase()));

export const CANONICAL_MAIN_SITE_ORIGIN = 'https://university-tutors.com';
export const API_SUBDOMAIN_HOST = 'api.university-tutors.com';
export const API_ROBOTS_TAG_HEADER = 'noindex, nofollow';

const COUNTRY_TUTORING_PATH_SET = new Set<string>(
  Object.values(COUNTRY_ONLINE_TUTORING_PAGES).map((entry) => entry.path.toLowerCase())
);

const STATIC_MAIN_WEBSITE_PATHS = new Set<string>([
  '/',
  '/tutors',
  '/tutors-directory',
  '/find-a-tutor',
  '/about',
  '/about-us',
  '/contact',
  '/contact-us',
  '/faqs',
  '/faq',
  '/services',
  '/blog',
  '/our-blog',
  '/tools',
  '/get-a-quote',
  '/get-quote',
  '/pricing',
  '/book',
  '/how-it-works',
  '/earn$2000',
  '/earn%242000',
  '/earn-2000',
  '/affiliate',
  '/myuniversity',
  '/myuniversity/university-of-phoenix',
  '/myuniversity/university-of-phoenix/ldr-531',
  '/myuniversity/massey-university-distance-learning',
  '/universities',
  '/universities/university-of-phoenix',
  '/universities/university-of-phoenix/ldr-531',
  '/universities/massey-university-distance-learning',
  '/de/online-nachhilfe',
  '/fr/soutien-universitaire',
  '/ar/online-tutoring',
  '/de/services',
  '/fr/services',
  '/ar/services',
  '/es/services',
  '/it/services',
  '/tutoring',
  '/assignment-help',
  '/coursework-management',
  '/essay-referencing-checks',
  '/privacy',
  '/privacy-policy',
  '/terms',
  '/terms-of-service',
  '/google-disclosure',
  '/google-oauth-disclosure',
  '/data-deletion',
  '/data-deletion-instructions',
  '/user-data-deletion',
  '/whatsapp',
  '/whatsapp-desk',
  '/sop',
  '/auth',
  '/login',
  '/signup',
  '/reset-password',
  '/verify-email',
  '/admin-login',
  '/dashboard',
  '/student',
  '/student/dashboard',
  '/student/chat',
  '/tutor/dashboard',
  '/chat',
  '/chats',
  '/admin',
]);

const DYNAMIC_DETAIL_PREFIXES = [
  '/tutor/',
  '/tutors/',
  '/tutor-profile/',
  '/blog/',
  '/our-blog/',
  '/de/blog/',
  '/fr/blog/',
  '/ar/blog/',
  '/es/blog/',
  '/it/blog/',
  '/pt/blog/',
  '/ga/blog/',
];
const NATIVE_SERVICE_DETAIL_RE = /^\/(de|fr|ar|es|it)\/services\/(1-on-1-live-tutoring|assignment-guidance|coursework-track|essay-reference-checks)$/i;
const SAFE_SLUG_SEGMENT_PATTERN = /^[a-z0-9][a-z0-9_-]{0,160}$/i;

function readFirstHeaderValue(value: string | string[] | undefined): string {
  if (!value) return '';
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== 'string') return '';
  return raw.split(',')[0].trim();
}

function parseForwardedHeaderHost(forwardedHeader: string | string[] | undefined): string {
  const firstEntry = readFirstHeaderValue(forwardedHeader);
  if (!firstEntry) return '';
  const parts = firstEntry.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (/^host=/i.test(trimmed)) {
      return trimmed.slice(5).trim();
    }
  }
  return '';
}

export function normalizeHostnameValue(rawCandidate: string): string {
  let candidate = String(rawCandidate || '').split(',')[0].trim();
  if (!candidate) return '';

  // Strip surrounding quotes (e.g., RFC 7239 Forwarded host="api.university-tutors.com")
  if (
    candidate.length >= 2 &&
    ((candidate.startsWith('"') && candidate.endsWith('"')) ||
      (candidate.startsWith("'") && candidate.endsWith("'")))
  ) {
    candidate = candidate.slice(1, -1).trim();
  }

  candidate = candidate.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
  if (!candidate) return '';

  // Handle IPv6 literal with optional port, e.g. [::1]:3000 -> [::1]
  if (candidate.startsWith('[')) {
    const closeIdx = candidate.indexOf(']');
    return closeIdx >= 0 ? candidate.slice(0, closeIdx + 1) : candidate;
  }

  // Strip port and trailing FQDN dot
  return candidate.replace(/:\d+$/, '').replace(/\.+$/, '');
}

/**
 * Extracts the external request hostname reliably behind Dokploy, Traefik, and CDN proxies.
 * Priority: X-Forwarded-Host -> X-Original-Host -> RFC 7239 Forwarded(host=) -> Host -> req.hostname.
 */
export function getNormalizedRequestHost(req: express.Request): string {
  const candidates = [
    readFirstHeaderValue(req.headers['x-forwarded-host']),
    readFirstHeaderValue(req.headers['x-original-host']),
    parseForwardedHeaderHost(req.headers.forwarded),
    readFirstHeaderValue(req.headers.host),
    typeof req.hostname === 'string' ? req.hostname : '',
  ];

  for (const candidate of candidates) {
    const normalized = normalizeHostnameValue(candidate);
    if (normalized) {
      return normalized;
    }
  }

  return '';
}

export function isApiSubdomainRequest(req: express.Request, configuredApiHostname = ''): boolean {
  const host = getNormalizedRequestHost(req);
  if (!host) return false;
  if (host === API_SUBDOMAIN_HOST) return true;
  const normalizedConfigured = normalizeHostnameValue(configuredApiHostname);
  return Boolean(normalizedConfigured && host === normalizedConfigured);
}

/**
 * Paths permitted to be served directly by api.university-tutors.com.
 * Keeps /api/*, uploaded media under /uploads/*, and container /health functional.
 */
export function isApiOrUploadPath(reqPath: string): boolean {
  const clean = reqPath || '/';
  return (
    clean === '/api' ||
    clean.startsWith('/api/') ||
    clean === '/uploads' ||
    clean.startsWith('/uploads/') ||
    clean === '/health' ||
    clean === '/healthz' ||
    clean === '/webhook' ||
    clean.startsWith('/webhooks/')
  );
}

/**
 * Legacy and alias public routes that must 301-redirect permanently to their single canonical URL
 * so Google Search Console never records duplicate or alternate-canonical conflicts.
 */
export const LEGACY_ALIAS_REDIRECTS: Record<string, string> = {
  '/home': '/',
  '/how-it-works': '/',
  '/pricing': '/get-a-quote',
  '/get-quote': '/get-a-quote',
  '/book': '/get-a-quote',
  '/tutors-directory': '/tutors',
  '/find-a-tutor': '/tutors',
  '/tutor': '/tutors',
  '/about-us': '/about',
  '/faq': '/faqs',
  '/contact-us': '/contact',
  '/our-blog': '/blog',
  '/earn-2000': '/earn$2000',
  '/earn%242000': '/earn$2000',
  '/affiliate': '/earn$2000',
  '/universities': '/myuniversity',
  '/universities/university-of-phoenix': '/myuniversity/university-of-phoenix',
  '/universities/university-of-phoenix/ldr-531': '/myuniversity/university-of-phoenix/ldr-531',
  '/tutoring': '/services/1-on-1-live-tutoring',
  '/assignment-help': '/services/assignment-guidance',
  '/coursework-management': '/services/coursework-track',
  '/essay-referencing-checks': '/services/essay-reference-checks',
  '/de': '/de/online-nachhilfe',
  '/fr': '/fr/soutien-universitaire',
  '/ar': '/ar/online-tutoring',
  '/es': '/es/services',
  '/it': '/it/services',
  '/privacy-policy': '/privacy',
  '/terms-of-service': '/terms',
  '/google-oauth-disclosure': '/google-disclosure',
  '/data-deletion-instructions': '/data-deletion',
  '/user-data-deletion': '/data-deletion',
};

/**
 * Canonicalizes a public pathname: strips control chars/backslashes, collapses duplicate
 * slashes, removes trailing slashes (except root '/'), lowercases, and resolves legacy alias paths.
 */
export function canonicalizePublicPath(rawPathname: string): string {
  const cleaned = String(rawPathname || '/')
    .replace(/[\r\n\0\\]/g, '')
    .replace(/\/{2,}/g, '/');

  let normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  normalized = normalized.toLowerCase();

  if (Object.prototype.hasOwnProperty.call(LEGACY_ALIAS_REDIRECTS, normalized)) {
    return LEGACY_ALIAS_REDIRECTS[normalized];
  }
  if (normalized.startsWith('/our-blog/')) {
    const rest = normalized.slice('/our-blog/'.length).replace(/^\/+/, '');
    return rest ? `/blog/${rest}` : '/blog';
  }
  if (normalized.startsWith('/tutor-profile/')) {
    const rest = normalized.slice('/tutor-profile/'.length).replace(/^\/+/, '');
    return rest ? `/tutor/${rest}` : '/tutors';
  }
  if (normalized.startsWith('/tutors/') && normalized !== '/tutors-directory') {
    const rest = normalized.slice('/tutors/'.length).replace(/^\/+/, '');
    return rest ? `/tutor/${rest}` : '/tutors';
  }
  if (normalized.startsWith('/universities/')) {
    const rest = normalized.slice('/universities/'.length).replace(/^\/+/, '');
    return rest ? `/myuniversity/${rest}` : '/myuniversity';
  }
  return normalized || '/';
}

/**
 * Returns true if the requested path corresponds to a real page on https://university-tutors.com
 * that should permanently 301-redirect from api.university-tutors.com to the main website.
 * Unknown paths, file extensions (.xml, .html, .php, .js, etc.), and traversal inputs return false
 * so the API host returns a clean JSON 404.
 */
export function isEquivalentMainWebsitePath(rawPathname: string): boolean {
  if (typeof rawPathname !== 'string' || !rawPathname) return false;

  // Reject control characters, backslashes, or traversal attempts
  if (/[\r\n\0\\]/.test(rawPathname) || rawPathname.includes('..')) {
    return false;
  }

  // Collapse multiple slashes and strip trailing slash (except root '/')
  let normalized = rawPathname.replace(/\/{2,}/g, '/');
  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }

  const lower = normalized.toLowerCase();

  // Never treat API, uploads, well-known, or file-extension URLs as frontend pages to redirect
  if (
    isApiOrUploadPath(lower) ||
    lower.startsWith('/.well-known') ||
    lower.startsWith('/assets/') ||
    /\.[a-z0-9]{1,8}$/i.test(lower)
  ) {
    return false;
  }

  if (STATIC_MAIN_WEBSITE_PATHS.has(lower)) {
    return true;
  }

  const uniHubMatch = lower.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)$/);
  if (uniHubMatch && UNIVERSITY_HUB_SLUG_SET.has(uniHubMatch[1])) {
    return true;
  }

  const uopCourseMatch = lower.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/);
  if (uopCourseMatch && isKnownUopTier2CourseSlug(uopCourseMatch[1])) {
    return true;
  }

  const uopSubpageMatch = lower.match(
    /^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/
  );
  if (uopSubpageMatch && getUopDeliverableSubpage(uopSubpageMatch[1], uopSubpageMatch[2])) {
    return true;
  }

  const globalSubpageMatch = lower.match(
    /^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/
  );
  if (
    globalSubpageMatch &&
    isKnownGlobalUniDeliverable(globalSubpageMatch[1], globalSubpageMatch[2], globalSubpageMatch[3])
  ) {
    return true;
  }

  const globalCourseMatch = lower.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (globalCourseMatch && isKnownGlobalUniCourse(globalCourseMatch[1], globalCourseMatch[2])) {
    return true;
  }

  if (NATIVE_SERVICE_DETAIL_RE.test(lower)) {
    return true;
  }

  if (COUNTRY_TUTORING_PATH_SET.has(lower)) {
    return true;
  }

  if (Object.prototype.hasOwnProperty.call(SPECIALIZED_SERVICE_PAGES_MAP, lower)) {
    return true;
  }

  if (resolveDedicatedServiceRoute(lower)) {
    return true;
  }

  if (
    matchMathRouteView(lower) ||
    matchScienceRouteView(lower) ||
    matchCsRouteView(lower) ||
    matchStudentToolRoute(lower)
  ) {
    return true;
  }

  // Public single-segment detail pages (tutor profiles and blog articles)
  for (const prefix of DYNAMIC_DETAIL_PREFIXES) {
    if (lower.startsWith(prefix)) {
      const rest = lower.slice(prefix.length);
      if (rest && !rest.includes('/') && !rest.includes('.') && SAFE_SLUG_SEGMENT_PATTERN.test(rest)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Builds a strict, open-redirect-safe, single-hop canonical redirect URL on
 * https://university-tutors.com from api.university-tutors.com.
 * Resolves aliases/trailing slashes immediately and strips filter/malformed query bloat
 * (e.g. ?subject=... with spaces/newlines, ?page=...) so search engines converge cleanly
 * on the primary canonical URL in a single 301 hop.
 */
export function buildCanonicalMainSiteRedirectUrl(reqPath: string, _originalUrl = ''): string {
  const canonicalPath = canonicalizePublicPath(reqPath);
  return `${CANONICAL_MAIN_SITE_ORIGIN}${canonicalPath}`;
}

/**
 * Evaluates a main-site request and returns a canonical 301 redirect target URL when:
 *  1. Host is www.university-tutors.com -> strictly 301 to https://university-tutors.com/*
 *     preserving full path and query string in a single hop (resolving trailing slash / alias
 *     on public HTML routes in the same hop so no 2-hop redirect chains occur).
 *  2. Scheme is insecure http:// on university-tutors.com behind Traefik/proxy -> https://.
 *  3. Apex path has duplicate slashes, trailing slashes, uppercase letters, legacy aliases,
 *     or malformed query bloat.
 * Returns null when the request is already canonical or should bypass redirects.
 */
export function resolveCanonicalMainSiteRedirect(req: express.Request): string | null {
  if (req.method !== 'GET' && req.method !== 'HEAD') return null;

  const rawPath = String(req.path || '/');
  if (/[\r\n\0\\]/.test(rawPath) || rawPath.includes('..')) return null;

  const host = getNormalizedRequestHost(req);
  const isWwwHost = host === 'www.university-tutors.com';
  const forwardedProto = readFirstHeaderValue(req.headers['x-forwarded-proto']).toLowerCase();
  const isApexInsecureHttp = host === 'university-tutors.com' && forwardedProto === 'http';

  const lowerRaw = rawPath.toLowerCase();
  const rawOriginal = String(req.originalUrl || '');
  const qIdx = rawOriginal.indexOf('?');
  const rawQuerySuffix = qIdx >= 0 ? rawOriginal.slice(qIdx).split('#')[0].replace(/[\r\n\0]/g, '') : '';

  const isBypassStaticOrSystemPath =
    isApiOrUploadPath(lowerRaw) ||
    lowerRaw.startsWith('/assets/') ||
    lowerRaw.startsWith('/.well-known/') ||
    lowerRaw.startsWith('/@') ||
    lowerRaw.startsWith('/src/') ||
    lowerRaw.startsWith('/node_modules/') ||
    lowerRaw.startsWith('/v/') ||
    /\.[a-z0-9]{1,8}$/i.test(lowerRaw);

  // 1. Strict www.university-tutors.com/* -> https://university-tutors.com/* (301 permanent, preserving full path + query)
  if (isWwwHost) {
    if (isApiOrUploadPath(lowerRaw)) {
      return null;
    }
    const targetPath = isBypassStaticOrSystemPath ? rawPath.replace(/\/{2,}/g, '/') || '/' : canonicalizePublicPath(rawPath);
    return `${CANONICAL_MAIN_SITE_ORIGIN}${targetPath}${rawQuerySuffix}`;
  }

  // 2. Apex crawler metadata files bypass path-rewriting unless insecure HTTP
  const isCrawlerMetadataFile =
    lowerRaw === '/robots.txt' ||
    lowerRaw === '/sitemap.xml' ||
    lowerRaw === '/llms.txt' ||
    /^\/sitemap-\d+\.xml$/i.test(lowerRaw);

  if (isCrawlerMetadataFile) {
    return isApexInsecureHttp ? `${CANONICAL_MAIN_SITE_ORIGIN}${lowerRaw}` : null;
  }

  // 3. Never rewrite API, uploads, static assets, dev bundler internals, well-known, or /v/:code verification links
  if (isBypassStaticOrSystemPath) {
    if (isApexInsecureHttp && !isApiOrUploadPath(lowerRaw)) {
      return `${CANONICAL_MAIN_SITE_ORIGIN}${rawPath}${rawQuerySuffix}`;
    }
    return null;
  }

  const normalizedPath = canonicalizePublicPath(rawPath);
  const pathChanged = normalizedPath !== rawPath;

  let cleanQuerySuffix = '';
  let queryChanged = false;

  if (rawQuerySuffix) {
    // Strip unused filter query bloat from non-filter static routes like /get-a-quote?subject=...
    if (normalizedPath === '/get-a-quote') {
      const sanitized = sanitizeRawQueryString(rawQuerySuffix);
      const parsed = new URLSearchParams(sanitized.cleanQuery.replace(/^\?/, ''));
      if (parsed.has('subject')) {
        parsed.delete('subject');
        const rebuilt = parsed.toString();
        cleanQuerySuffix = rebuilt ? `?${rebuilt}` : '';
        queryChanged = true;
      } else {
        cleanQuerySuffix = sanitized.cleanQuery;
        queryChanged = sanitized.changed;
      }
    } else {
      const sanitized = sanitizeRawQueryString(rawQuerySuffix);
      cleanQuerySuffix = sanitized.cleanQuery;
      queryChanged = sanitized.changed;
    }
  }

  if (!isApexInsecureHttp && !pathChanged && !queryChanged) {
    return null;
  }

  if (isApexInsecureHttp) {
    return `${CANONICAL_MAIN_SITE_ORIGIN}${normalizedPath}${cleanQuerySuffix}`;
  }
  return `${normalizedPath}${cleanQuerySuffix}`;
}

