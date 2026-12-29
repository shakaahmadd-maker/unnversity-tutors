import fs from 'fs';
import path from 'path';
import { DEDICATED_SERVICE_ROUTES } from '../data/dedicatedServiceRoutes';
import { COUNTRY_ONLINE_TUTORING_PAGES } from '../data/countryOnlineTutoringData';
import { SPECIALIZED_SERVICE_PAGES_MAP } from '../data/specializedTutoringServicesData';
import { CSV_KEYWORD_PAGES } from '../data/csvKeywordPagesData';
import {
  MATH_TOOL_SLUGS,
  BIOLOGY_TOOL_SLUGS,
  CHEMISTRY_TOOL_SLUGS,
  CS_TOOL_SLUGS,
  STUDENT_TOOL_SLUGS,
} from '../data/toolRouteMatchers';
import { getBlogCanonicalSlug, normalizeBlogLanguage } from '../utils/blogSlug';
import { assignUniqueTutorSlugs, getTutorCanonicalSlug } from '../utils/tutorSlug';
import { UNIVERSITIES_DATA } from '../data/universities54';
import { getAllUopTier2Slugs, getAllUopTier3Routes } from '../data/uopCoursesCatalog';
import { getUopxSitemapEntries } from './uopxSsrMap';
import {
  ALL_GLOBAL_UNI_COURSES,
  ALL_GLOBAL_UNI_DELIVERABLES,
} from '../data/globalUniversityCoursesCatalog';

export const SITEMAP_BASE_URL = 'https://university-tutors.com';
export const SITEMAP_MAX_URLS_PER_FILE = 1000;
const SITEMAP_CACHE_TTL_MS = 60 * 1000; // 60-second cache so newly published auto-blogs appear immediately in sitemaps
const STATIC_CONTENT_LASTMOD_ISO = new Date().toISOString();

export type SitemapChangeFreq =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  changefreq: SitemapChangeFreq;
  priority: string;
}

export interface SitemapBlogInput {
  id: string;
  title: string;
  slug?: string | null;
  language?: string | null;
  publishedAt?: string | Date | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  status?: string | null;
  isPublished?: boolean | null;
}

export interface SitemapTutorInput {
  id: string;
  name?: string | null;
  slug?: string | null;
  updatedAt?: string | Date | null;
  createdAt?: string | Date | null;
  suspended?: boolean | null;
  deleted?: boolean | null;
  isApproved?: boolean | null;
  status?: string | null;
}

// Strict denylist of private, authenticated, system, checkout, verification, and utility routes
export const EXCLUDED_ROUTE_PREFIXES = [
  '/login',
  '/signup',
  '/register',
  '/auth',
  '/dashboard',
  '/student',
  '/tutor/dashboard',
  '/admin',
  '/admin-login',
  '/api',
  '/uploads',
  '/health',
  '/reset-password',
  '/verify-email',
  '/v',
  '/checkout',
  '/user-data',
  '/users-data',
  '/chat',
  '/chats',
  '/tutors/',
  '/tutor-profile/',
  '/our-blog/',
];

// Legacy aliases, redirects, and non-indexable utility exact paths (never emitted in sitemap.xml)
export const EXCLUDED_EXACT_PATHS = new Set([
  '/how-it-works',
  '/pricing',
  '/get-quote',
  '/book',
  '/tutor',
  '/tutors-directory',
  '/find-a-tutor',
  '/about-us',
  '/contact-us',
  '/faq',
  '/our-blog',
  '/privacy-policy',
  '/terms-of-service',
  '/google-oauth-disclosure',
  '/data-deletion-instructions',
  '/user-data-deletion',
  '/earn-2000',
  '/earn%242000',
  '/affiliate',
  '/tutoring',
  '/assignment-help',
  '/coursework-management',
  '/essay-referencing-checks',
  '/sop',
  '/whatsapp',
  '/whatsapp-desk',
]);

export const ROBOTS_TXT_CONTENT = [
  'User-agent: *',
  'Allow: /',
  'Allow: /assets/',
  'Allow: /registerSW.js',
  'Allow: /sitemap.xml',
  'Disallow: /api/',
  'Disallow: /admin',
  'Disallow: /admin/',
  'Disallow: /admin-login',
  'Disallow: /auto-blog',
  'Disallow: /dashboard',
  'Disallow: /dashboard/',
  'Disallow: /student',
  'Disallow: /student/',
  'Disallow: /tutor/dashboard',
  'Disallow: /auth',
  'Disallow: /login',
  'Disallow: /signup',
  'Disallow: /register$',
  'Disallow: /register/',
  'Disallow: /reset-password',
  'Disallow: /verify-email',
  'Disallow: /v/',
  'Disallow: /checkout',
  'Disallow: /user-data',
  'Disallow: /users-data',
  'Disallow: /uploads/documents/',
  'Disallow: /uploads/reports/',
  '',
  `Sitemap: ${SITEMAP_BASE_URL}/sitemap.xml`,
  '',
].join('\n');

export const API_ROBOTS_TXT_CONTENT = [
  'User-agent: *',
  'Allow: /health',
  'Allow: /api/health',
  'Allow: /api/webhooks/',
  'Allow: /api/stripe/webhook',
  'Disallow: /',
  '',
].join('\n');

interface CachedSitemapPayload {
  generatedAtMs: number;
  generatedIso: string;
  entries: SitemapUrlEntry[];
  indexOrSingleXml: string;
  shardsXml: string[];
}

let cachedSitemap: CachedSitemapPayload | null = null;
let cachedFilesystemToolPaths: string[] | null = null;

export function invalidateSitemapCache(): void {
  cachedSitemap = null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatW3CDate(input?: string | Date | null): string | undefined {
  if (!input) return undefined;
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString();
}

export function isExcludedFromSitemap(routePath: string): boolean {
  const raw = String(routePath || '').trim();
  const rawLower = raw.toLowerCase();
  if (
    !raw ||
    rawLower.includes('api.university-tutors.com') ||
    rawLower.includes('www.university-tutors.com')
  ) {
    return true;
  }
  // Strictly exclude query-parameterized URLs, fragments, whitespace, control chars, or encoded newlines/spaces
  if (
    raw.includes('?') ||
    raw.includes('#') ||
    /[\x00-\x1F\x7F\s\\]/.test(raw) ||
    /%(?:0[0-9a-f]|1[0-9a-f]|20|7f)/i.test(raw)
  ) {
    return true;
  }

  const normalized = ('/' + raw.replace(/^\/+/, ''))
    .replace(/\/{2,}/g, '/')
    .replace(/\/+$/, '') || '/';
  const lower = normalized.toLowerCase();

  if (EXCLUDED_EXACT_PATHS.has(lower)) return true;

  for (const prefix of EXCLUDED_ROUTE_PREFIXES) {
    const cleanPrefix = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
    if (prefix.endsWith('/')) {
      if (lower.startsWith(prefix)) return true;
    } else if (lower === cleanPrefix || lower.startsWith(cleanPrefix + '/')) {
      return true;
    }
  }
  return false;
}

function toCanonicalLoc(routePath: string): string | null {
  const raw = String(routePath || '').trim();
  if (
    !raw ||
    raw.includes('?') ||
    raw.includes('#') ||
    /[\x00-\x1F\x7F\s\\]/.test(raw) ||
    /%(?:0[0-9a-f]|1[0-9a-f]|20|7f)/i.test(raw)
  ) {
    return null;
  }

  const cleanPath = ('/' + raw.replace(/^\/+/, ''))
    .replace(/\/{2,}/g, '/')
    .toLowerCase();
  const normalized = cleanPath === '/' ? '/' : cleanPath.replace(/\/+$/, '');
  if (isExcludedFromSitemap(normalized)) return null;

  const candidate = normalized === '/' ? `${SITEMAP_BASE_URL}/` : `${SITEMAP_BASE_URL}${normalized}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.origin !== SITEMAP_BASE_URL || parsed.search || parsed.hash) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Scans src/data/*Tools*.ts and src/App.tsx (when source files are available at runtime)
 * to automatically pick up any newly added /tools/* routes even if a developer only adds
 * them to a UI registry file.
 */
function discoverToolPathsFromSourceFiles(): string[] {
  if (cachedFilesystemToolPaths !== null) {
    return cachedFilesystemToolPaths;
  }

  const discovered = new Set<string>();
  const candidateFiles = [
    path.join(process.cwd(), 'src', 'data', 'studentToolsData.ts'),
    path.join(process.cwd(), 'src', 'data', 'mathToolsRegistry.ts'),
    path.join(process.cwd(), 'src', 'data', 'scienceToolsRegistry.ts'),
    path.join(process.cwd(), 'src', 'data', 'csToolsRegistry.ts'),
    path.join(process.cwd(), 'src', 'data', 'toolRouteMatchers.ts'),
  ];

  const toolPathRegex = /['"](\/tools\/[a-z0-9][a-z0-9/-]*)['"]/gi;

  for (const filePath of candidateFiles) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const source = fs.readFileSync(filePath, 'utf8');
      let match: RegExpExecArray | null;
      while ((match = toolPathRegex.exec(source)) !== null) {
        const clean = match[1].toLowerCase().replace(/\/+$/, '');
        if (clean && clean !== '/tools') {
          discovered.add(clean);
        }
      }
    } catch {
      // Ignore optional source-scan errors in bundled production environments
    }
  }

  cachedFilesystemToolPaths = Array.from(discovered);
  return cachedFilesystemToolPaths;
}

export function buildAllSitemapEntries(params: {
  blogs: SitemapBlogInput[];
  tutors: SitemapTutorInput[];
}): SitemapUrlEntry[] {
  const entryMap = new Map<string, SitemapUrlEntry>();

  const addRoute = (
    routePath: string,
    priority: string,
    changefreq: SitemapChangeFreq,
    lastmod?: string | Date | null
  ) => {
    const loc = toCanonicalLoc(routePath);
    if (!loc) return;
    if (entryMap.has(loc)) return;

    const formattedLastmod = formatW3CDate(lastmod) || STATIC_CONTENT_LASTMOD_ISO;
    entryMap.set(loc, {
      loc,
      lastmod: formattedLastmod,
      changefreq,
      priority,
    });
  };

  // 1. Core Static & Primary Navigation Pages
  addRoute('/', '1.0', 'daily');
  addRoute('/tutors', '0.9', 'daily');
  addRoute('/services', '0.9', 'weekly');
  addRoute('/get-a-quote', '0.9', 'weekly');
  addRoute('/tools', '0.9', 'weekly');
  addRoute('/blog', '0.9', 'weekly');
  addRoute('/about', '0.8', 'weekly');
  addRoute('/faqs', '0.8', 'weekly');
  addRoute('/contact', '0.8', 'weekly');
  addRoute('/earn$2000', '0.85', 'weekly');
  addRoute('/de/online-nachhilfe', '0.85', 'weekly');
  addRoute('/fr/soutien-universitaire', '0.85', 'weekly');
  addRoute('/ar/online-tutoring', '0.85', 'weekly');

  // Online Universities Hub, Dedicated 23-Page UOPX Cluster, All University Hub Pages & Course Pages
  addRoute('/myuniversity', '0.9', 'weekly');
  addRoute('/myuniversity/massey-university-distance-learning', '0.85', 'weekly');
  for (const uopxEntry of getUopxSitemapEntries()) {
    addRoute(
      uopxEntry.path,
      uopxEntry.priority.toFixed(2).replace(/0$/, ''),
      uopxEntry.changefreq,
      uopxEntry.lastmod
    );
  }
  for (const uni of UNIVERSITIES_DATA) {
    addRoute(`/myuniversity/${uni.slug}`, '0.85', 'weekly');
  }
  for (const uopCourseSlug of getAllUopTier2Slugs()) {
    addRoute(`/myuniversity/university-of-phoenix/${uopCourseSlug}`, '0.85', 'weekly');
  }
  for (const uopSub of getAllUopTier3Routes()) {
    addRoute(uopSub.path, '0.8', 'weekly');
  }
  for (const gCourse of ALL_GLOBAL_UNI_COURSES) {
    addRoute(`/myuniversity/${gCourse.uniSlug}/${gCourse.slug}`, '0.85', 'weekly');
  }
  for (const gSub of ALL_GLOBAL_UNI_DELIVERABLES) {
    addRoute(`/myuniversity/${gSub.uniSlug}/${gSub.courseSlug}/${gSub.slug}`, '0.8', 'weekly');
  }

  // Native Language All-Services Hubs & Core Service Pages (de, fr, ar, es, it)
  for (const lang of ['de', 'fr', 'ar', 'es', 'it']) {
    addRoute(`/${lang}/services`, '0.85', 'weekly');
    for (const sSlug of ['1-on-1-live-tutoring', 'assignment-guidance', 'coursework-track', 'essay-reference-checks']) {
      addRoute(`/${lang}/services/${sSlug}`, '0.85', 'weekly');
    }
  }

  // Public Legal, Privacy & Compliance Pages
  addRoute('/privacy', '0.5', 'monthly');
  addRoute('/terms', '0.5', 'monthly');
  addRoute('/google-disclosure', '0.5', 'monthly');
  addRoute('/data-deletion', '0.5', 'monthly');

  // 2. Dedicated Academic Service Pages (auto-discovered from DEDICATED_SERVICE_ROUTES)
  for (const service of DEDICATED_SERVICE_ROUTES) {
    if (service.path) {
      addRoute(service.path, '0.85', 'weekly');
    }
  }

  // 3. Country Online Tutoring Landing Pages (auto-discovered from COUNTRY_ONLINE_TUTORING_PAGES)
  for (const country of Object.values(COUNTRY_ONLINE_TUTORING_PAGES)) {
    if (country.slug) {
      addRoute(`/online-tutoring-${country.slug}`, '0.8', 'weekly');
    }
  }

  // 4. Specialized Academic Service Landing Pages (auto-discovered from SPECIALIZED_SERVICE_PAGES_MAP)
  for (const specPage of Object.values(SPECIALIZED_SERVICE_PAGES_MAP)) {
    if (specPage?.path) {
      addRoute(specPage.path, '0.8', 'weekly');
    }
  }

  // 4b. Exact CSV Keyword Landing Pages (52 dedicated homework, assignment, coursework, essay/tool & writing guide URLs)
  for (const kwPage of CSV_KEYWORD_PAGES) {
    if (kwPage?.path) {
      addRoute(kwPage.path, '0.8', 'weekly');
    }
  }

  // 5. Free Student Tools, Math Tools, Biology Tools & Chemistry Tools (auto-discovered)
  // Category Hubs
  addRoute('/tools/computer-science', '0.85', 'weekly');
  addRoute('/tools/math', '0.85', 'weekly');
  addRoute('/tools/biology', '0.85', 'weekly');
  addRoute('/tools/chemistry', '0.85', 'weekly');

  // Computer Science & Programming Student Tools (10 tools)
  for (const slug of CS_TOOL_SLUGS) {
    addRoute(`/tools/${slug}`, '0.8', 'weekly');
  }

  // Student Utility Tools (CV Maker, Grade Converter, Paraphraser, Whiteboard, Graph Builders, PDF, OCR, etc.)
  for (const slug of STUDENT_TOOL_SLUGS) {
    addRoute(`/tools/${slug}`, '0.8', 'weekly');
  }

  // University Mathematics & Statistics Solvers (27 tools)
  for (const slug of MATH_TOOL_SLUGS) {
    addRoute(`/tools/math/${slug}`, '0.8', 'weekly');
  }

  // Biology & Genetics Lab Calculators (14 tools)
  for (const slug of BIOLOGY_TOOL_SLUGS) {
    addRoute(`/tools/biology/${slug}`, '0.8', 'weekly');
  }

  // Chemistry & Spectroscopy Calculators (16 tools)
  for (const slug of CHEMISTRY_TOOL_SLUGS) {
    addRoute(`/tools/chemistry/${slug}`, '0.8', 'weekly');
  }

  // Source-file auto-discovery safety net for any newly added /tools/* routes
  for (const discoveredPath of discoverToolPathsFromSourceFiles()) {
    addRoute(discoveredPath, '0.8', 'weekly');
  }

  // 6. All Published Blog Posts (Database-driven: English /blog/:slug + genuine native-language /de|fr|ar/blog/:slug)
  const usedBlogKeys = new Set<string>();
  for (const blog of params.blogs) {
    if (!blog || !blog.id || !blog.title) continue;
    // Strictly skip unpublished/draft posts
    if (blog.isPublished === false) continue;
    if (blog.status && ['draft', 'archived', 'deleted', 'unpublished'].includes(String(blog.status).toLowerCase())) {
      continue;
    }

    const lang = normalizeBlogLanguage(blog.language);
    let slug = getBlogCanonicalSlug(blog);
    let dedupeKey = `${lang}:${slug}`;
    if (usedBlogKeys.has(dedupeKey)) {
      slug = `${slug}-${String(blog.id).toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`;
      dedupeKey = `${lang}:${slug}`;
    }
    usedBlogKeys.add(dedupeKey);

    const blogPath = lang === 'en' ? `/blog/${encodeURIComponent(slug)}` : `/${lang}/blog/${encodeURIComponent(slug)}`;
    const lastmod = blog.updatedAt || blog.publishedAt || blog.createdAt || undefined;
    addRoute(blogPath, '0.8', 'weekly', lastmod);
  }

  // 7. All Active Public Tutor Profiles (Database-driven, unique name-based slugs)
  const eligibleTutors = params.tutors.filter((tutor) => {
    if (!tutor || !tutor.id) return false;
    if (tutor.suspended === true || tutor.deleted === true) return false;
    const statusLower = tutor.status ? String(tutor.status).toLowerCase() : '';
    if (
      statusLower === 'suspended' ||
      statusLower === 'rejected' ||
      statusLower === 'pending' ||
      statusLower === 'deleted' ||
      statusLower === 'inactive' ||
      statusLower === 'archived'
    ) {
      return false;
    }
    if (tutor.isApproved === false) return false;
    return true;
  });

  const tutorSlugMap = assignUniqueTutorSlugs(eligibleTutors);
  for (const tutor of eligibleTutors) {
    const slug = getTutorCanonicalSlug(tutor, tutorSlugMap);
    const lastmod = tutor.updatedAt || tutor.createdAt || undefined;
    addRoute(`/tutor/${encodeURIComponent(slug)}`, '0.7', 'weekly', lastmod);
  }

  return Array.from(entryMap.values());
}

export function renderUrlSetXml(entries: SitemapUrlEntry[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const entry of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

export function renderSitemapIndexXml(shardCount: number, lastmodIso: string): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (let i = 1; i <= shardCount; i++) {
    lines.push('  <sitemap>');
    lines.push(`    <loc>${escapeXml(`${SITEMAP_BASE_URL}/sitemap-${i}.xml`)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(lastmodIso)}</lastmod>`);
    lines.push('  </sitemap>');
  }

  lines.push('</sitemapindex>');
  return lines.join('\n') + '\n';
}

export async function getOrBuildSitemapPayload(
  loader: () => Promise<{ blogs: SitemapBlogInput[]; tutors: SitemapTutorInput[] }>,
  forceRefresh = false
): Promise<CachedSitemapPayload> {
  const now = Date.now();
  if (!forceRefresh && cachedSitemap && now - cachedSitemap.generatedAtMs < SITEMAP_CACHE_TTL_MS) {
    return cachedSitemap;
  }

  const { blogs, tutors } = await loader();
  const entries = buildAllSitemapEntries({ blogs, tutors });
  const generatedIso = new Date(now).toISOString();

  let indexOrSingleXml: string;
  const shardsXml: string[] = [];

  if (entries.length > SITEMAP_MAX_URLS_PER_FILE) {
    for (let offset = 0; offset < entries.length; offset += SITEMAP_MAX_URLS_PER_FILE) {
      const slice = entries.slice(offset, offset + SITEMAP_MAX_URLS_PER_FILE);
      shardsXml.push(renderUrlSetXml(slice));
    }
    indexOrSingleXml = renderSitemapIndexXml(shardsXml.length, generatedIso);
  } else {
    const singleXml = renderUrlSetXml(entries);
    indexOrSingleXml = singleXml;
    shardsXml.push(singleXml);
  }

  cachedSitemap = {
    generatedAtMs: now,
    generatedIso,
    entries,
    indexOrSingleXml,
    shardsXml,
  };

  return cachedSitemap;
}

export type LiveUrlAuditSection =
  | 'Landing'
  | 'Service'
  | 'SEO Guide'
  | 'Tool'
  | 'University'
  | 'Country'
  | 'Tutor'
  | 'Blog'
  | 'Legal';

export interface LiveUrlAuditRecord {
  url: string;
  path: string;
  section: LiveUrlAuditSection;
  language: string;
  status: 'PUBLISHED' | 'DRAFT';
  inSitemap: 'YES' | 'NO';
  sitemapShard: string;
  lastModified: string;
  title: string;
}

export interface LiveUrlAuditSummary {
  totalLiveUrls: number;
  totalInSitemap: number;
  totalDraftBlogs: number;
  shardCount: number;
  bySection: Record<string, number>;
  byLanguage: Record<string, number>;
}

const LEGAL_PATHS = new Set(['/privacy', '/terms', '/google-disclosure', '/data-deletion']);
const CSV_KEYWORD_PATH_SET = new Set(
  CSV_KEYWORD_PAGES.map((p) => String(p?.path || '').trim().toLowerCase()).filter(Boolean)
);

export function classifyLiveUrl(routePath: string): { section: LiveUrlAuditSection; language: string } {
  const clean = ('/' + String(routePath || '').replace(/^\/+/, '')).replace(/\/+$/, '') || '/';
  const lower = clean.toLowerCase();

  const nativeBlogMatch = lower.match(/^\/(de|fr|ar|es|it|pt|ga)\/blog\/[^/]+$/);
  if (nativeBlogMatch) {
    return { section: 'Blog', language: nativeBlogMatch[1] };
  }
  if (lower.startsWith('/blog/')) {
    return { section: 'Blog', language: 'en' };
  }
  if (lower === '/blog') {
    return { section: 'Landing', language: 'en' };
  }
  const nativeServiceMatch = lower.match(/^\/(de|fr|ar|es|it)\/services(?:\/[^/]+)?$/);
  if (nativeServiceMatch) {
    return { section: 'Service', language: nativeServiceMatch[1] };
  }
  if (lower === '/de/online-nachhilfe') return { section: 'Landing', language: 'de' };
  if (lower === '/fr/soutien-universitaire') return { section: 'Landing', language: 'fr' };
  if (lower === '/ar/online-tutoring') return { section: 'Landing', language: 'ar' };

  if (lower.startsWith('/tutor/')) return { section: 'Tutor', language: 'en' };
  if (lower.startsWith('/tools/') || lower === '/tools') return { section: 'Tool', language: 'en' };
  if (lower.startsWith('/myuniversity')) return { section: 'University', language: 'en' };
  if (lower.startsWith('/online-tutoring-')) return { section: 'Country', language: 'en' };
  if (LEGAL_PATHS.has(lower)) return { section: 'Legal', language: 'en' };
  if (CSV_KEYWORD_PATH_SET.has(lower)) return { section: 'SEO Guide', language: 'en' };
  if (
    lower === '/services' ||
    lower.startsWith('/services/') ||
    lower.endsWith('-tutoring') ||
    lower.endsWith('-help') ||
    lower.endsWith('-tutors')
  ) {
    return { section: 'Service', language: 'en' };
  }
  return { section: 'Landing', language: 'en' };
}

export function buildLiveUrlAuditInventory(params: {
  blogs: SitemapBlogInput[];
  draftBlogs?: SitemapBlogInput[];
  tutors: SitemapTutorInput[];
}): {
  records: LiveUrlAuditRecord[];
  summary: LiveUrlAuditSummary;
} {
  const entries = buildAllSitemapEntries({
    blogs: params.blogs,
    tutors: params.tutors,
  });
  const shardCount = Math.max(1, Math.ceil(entries.length / SITEMAP_MAX_URLS_PER_FILE));
  const usesShards = entries.length > SITEMAP_MAX_URLS_PER_FILE;

  // Build lookup from canonical blog URL -> title so blog rows carry readable titles
  const blogTitleByLoc = new Map<string, string>();
  const usedBlogKeys = new Set<string>();
  for (const blog of params.blogs) {
    if (!blog || !blog.id || !blog.title) continue;
    if (blog.isPublished === false) continue;
    if (
      blog.status &&
      ['draft', 'archived', 'deleted', 'unpublished'].includes(String(blog.status).toLowerCase())
    ) {
      continue;
    }
    const lang = normalizeBlogLanguage(blog.language);
    let slug = getBlogCanonicalSlug(blog);
    let dedupeKey = `${lang}:${slug}`;
    if (usedBlogKeys.has(dedupeKey)) {
      slug = `${slug}-${String(blog.id).toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`;
      dedupeKey = `${lang}:${slug}`;
    }
    usedBlogKeys.add(dedupeKey);
    const blogPath =
      lang === 'en' ? `/blog/${encodeURIComponent(slug)}` : `/${lang}/blog/${encodeURIComponent(slug)}`;
    const loc = toCanonicalLoc(blogPath);
    if (loc) blogTitleByLoc.set(loc, String(blog.title || '').trim());
  }

  const records: LiveUrlAuditRecord[] = [];
  const bySection: Record<string, number> = {};
  const byLanguage: Record<string, number> = {};

  entries.forEach((entry, index) => {
    let routePath = '/';
    try {
      routePath = new URL(entry.loc).pathname || '/';
    } catch {
      routePath = '/';
    }
    const { section, language } = classifyLiveUrl(routePath);
    const shardName = usesShards
      ? `sitemap-${Math.floor(index / SITEMAP_MAX_URLS_PER_FILE) + 1}.xml`
      : 'sitemap.xml';

    records.push({
      url: entry.loc,
      path: routePath,
      section,
      language,
      status: 'PUBLISHED',
      inSitemap: 'YES',
      sitemapShard: shardName,
      lastModified: entry.lastmod || STATIC_CONTENT_LASTMOD_ISO,
      title: blogTitleByLoc.get(entry.loc) || '',
    });

    bySection[section] = (bySection[section] || 0) + 1;
    byLanguage[language] = (byLanguage[language] || 0) + 1;
  });

  // Append DRAFT blog rows (flagged as DRAFT / inSitemap = NO) for complete audit visibility
  let totalDraftBlogs = 0;
  const seenDraftUrls = new Set<string>();
  for (const draft of params.draftBlogs || []) {
    if (!draft || !draft.id || !draft.title) continue;
    const lang = normalizeBlogLanguage(draft.language);
    const slug = getBlogCanonicalSlug(draft);
    const blogPath =
      lang === 'en' ? `/blog/${encodeURIComponent(slug)}` : `/${lang}/blog/${encodeURIComponent(slug)}`;
    const fullUrl = `${SITEMAP_BASE_URL}${blogPath}`;
    if (seenDraftUrls.has(fullUrl)) continue;
    seenDraftUrls.add(fullUrl);
    totalDraftBlogs += 1;

    records.push({
      url: fullUrl,
      path: blogPath,
      section: 'Blog',
      language: lang,
      status: 'DRAFT',
      inSitemap: 'NO',
      sitemapShard: 'none',
      lastModified:
        formatW3CDate(draft.updatedAt || draft.publishedAt || draft.createdAt) ||
        STATIC_CONTENT_LASTMOD_ISO,
      title: String(draft.title || '').trim(),
    });
  }

  return {
    records,
    summary: {
      totalLiveUrls: entries.length,
      totalInSitemap: entries.length,
      totalDraftBlogs,
      shardCount,
      bySection,
      byLanguage,
    },
  };
}

function escapeCsvCell(raw: unknown): string {
  let str = String(raw ?? '').replace(/\r?\n/g, ' ').trim();
  // Neutralize CSV formula injection in Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function renderLiveUrlAuditCsv(records: LiveUrlAuditRecord[]): string {
  const header = [
    'url',
    'path',
    'section',
    'language',
    'status',
    'inSitemap',
    'sitemapShard',
    'lastModified',
    'title',
  ].join(',');

  const rows = records.map((r) =>
    [
      escapeCsvCell(r.url),
      escapeCsvCell(r.path),
      escapeCsvCell(r.section),
      escapeCsvCell(r.language),
      escapeCsvCell(r.status),
      escapeCsvCell(r.inSitemap),
      escapeCsvCell(r.sitemapShard),
      escapeCsvCell(r.lastModified),
      escapeCsvCell(r.title),
    ].join(',')
  );

  // Prefix UTF-8 BOM so Excel displays Arabic/Spanish/German/Irish titles cleanly
  return `\uFEFF${header}\n${rows.join('\n')}\n`;
}

