import { COUNTRY_ONLINE_TUTORING_PAGES } from '../data/countryOnlineTutoringData';
import { DEDICATED_SERVICE_ROUTES, resolveDedicatedServiceRoute } from '../data/dedicatedServiceRoutes';
import { SPECIALIZED_SERVICE_PAGES_MAP } from '../data/specializedTutoringServicesData';
import { getCsvKeywordPage } from '../data/csvKeywordPagesData';
import {
  buildCoreServiceHreflangLinks,
  buildRegionalHreflangLinks,
  buildServicesHubHreflangLinks,
  HreflangAlternateLink,
} from '../data/supportedCountries';
import { TOOLS_SEO_META_BY_PATH, TOOLS_SEO_META_LIST } from '../data/toolsSeoMeta';
import { CS_HUB_KEYWORDS } from '../data/csToolsRegistry';
import { DEFAULT_20_BLOGS } from '../data/defaultBlogsData';
import {
  BLOG_LANGUAGE_META,
  getBlogCanonicalPath,
  getBlogCanonicalSlug,
  isBlogPublished,
  matchesBlogSlugOrId,
  normalizeBlogLanguage,
  parseBlogRoutePath,
  parseKeywordCsv,
} from '../utils/blogSlug';
import { getTutorCanonicalSlug, matchesTutorSlugOrId } from '../utils/tutorSlug';
import { stripControlAndLineBreaks } from '../utils/urlSanitizer';
import { getUniversityHubProfile } from '../data/universityHubProfiles';
import { UNIVERSITIES_DATA } from '../data/universities54';
import { getUopDeliverableSubpage, getUopTier2Course, LDR_531_SUBPAGES } from '../data/uopCoursesCatalog';
import { UOPX_PAGES_LIST } from '../data/uopxPagesData';
import { resolveUopxSsrRoute } from './uopxSsrMap';
import {
  getGlobalUniCourse,
  getGlobalUniDeliverable,
} from '../data/globalUniversityCoursesCatalog';
import {
  MASSEY_DISTANCE_FAQS,
  MASSEY_DISTANCE_PAPERS,
  MASSEY_DISTANCE_SEO,
} from '../data/masseyDistanceLearningData';
import {
  buildSaraWhatsAppUrl,
  buildUniversityBreadcrumbSchema,
  buildUniversityCourseSeoMeta,
  buildUniversityDeliverableSeoMeta,
  buildUniversityHubSeoMeta,
  getRelevantToolsForUniversityContext,
  hasUniversityDuplicateQueryParams,
} from '../utils/universitySeo';
import type { RegionalSeoKeywordClusters } from '../components/RegionalSeoKeywordsSection';
import {
  getKeywordBridgeConfig,
  PageKeywordBridgeConfig,
} from '../data/seoKeywordBridgeRegistry';

import { buildTutorSeoTitle, fitSeoTitle } from '../utils/seoTitle';

export const CANONICAL_BASE_URL = 'https://university-tutors.com';
const TUTORS_PER_SSR_PAGE = 24;

function renderKeywordBridgeSsrHtml(bridge: PageKeywordBridgeConfig | null): string {
  if (!bridge || !bridge.bridgeCards.length) return '';
  const cardsHtml = bridge.bridgeCards
    .map((card) => {
      const heading = card.isSpokeLive
        ? `<a href="${escapeHtml(card.futureSpokeUrl)}">${escapeHtml(card.title)}</a>`
        : escapeHtml(card.title);
      const topics = card.coveredTopics.map((t) => escapeHtml(t)).join(' · ');
      return `<div class="preboot-card"><h3>${heading}</h3><p>${escapeHtml(card.summary)}</p><p><strong>Topics:</strong> ${topics}</p></div>`;
    })
    .join('');

  const regionalHtml =
    bridge.regionalCrossLinks && bridge.regionalCrossLinks.length > 0
      ? `<div class="preboot-links-wrap">${bridge.regionalCrossLinks
          .map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`)
          .join('')}</div>`
      : '';

  return `
    <section class="preboot-section" aria-label="${escapeHtml(bridge.sectionHeading)}">
      <h2>${escapeHtml(bridge.sectionHeading)}</h2>
      <p>${escapeHtml(bridge.sectionIntro)}</p>
      <div class="preboot-grid">${cardsHtml}</div>
      ${regionalHtml}
    </section>
  `;
}

export interface SsrRenderParams {
  reqPath: string;
  reqOriginalUrl?: string;
  templateHtml: string;
  loadMergedPublicTutorCatalog: (opts?: { activeOnly?: boolean }) => Promise<{
    allTutors: any[];
    slugMap: Map<string, string>;
    canonicalByRawId: Map<string, any>;
  }>;
  loadSitemapDatabaseRecords: () => Promise<{
    blogs: any[];
    tutors: any[];
  }>;
  resolveMissingBlogBySlug?: (slugOrId: string, language?: string) => Promise<any | null>;
}

export interface SsrRenderResult {
  html: string;
  statusCode: number;
  xRobotsTag?: string;
}

interface ResolvedRouteSeo {
  statusCode?: number;
  xRobotsTag?: string;
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article' | 'profile';
  ogImage: string;
  hreflangLinks?: HreflangAlternateLink[];
  htmlLang?: string;
  htmlDir?: 'ltr' | 'rtl';
  structuredData: Record<string, any>[];
  initialClientData?: Record<string, any> | null;
  preserveCanonicalQuery?: boolean;
  paginationLinks?: { prev?: string; next?: string };
  mainHtml: string;
}

const INDEX_FOLLOW_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const PRIVATE_NOINDEX_EXACT_PATHS = new Set([
  '/auth',
  '/login',
  '/signup',
  '/register',
  '/admin',
  '/admin-login',
  '/auto-blog',
  '/student',
  '/tutor/dashboard',
  '/chat',
  '/chats',
  '/dashboard',
  '/user-data',
  '/users-data',
  '/reset-password',
  '/verify-email',
  '/checkout',
  '/whatsapp',
  '/whatsapp-desk',
]);

const PRIVATE_NOINDEX_PREFIXES = ['/admin/', '/student/', '/dashboard/', '/v/', '/checkout/'];

const FILTER_QUERY_KEYS = new Set([
  'q',
  'search',
  'subject',
  'location',
  'country',
  'sort',
  'minrate',
  'maxrate',
  'tier',
  'category',
  'filter',
]);

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function normalizePathname(rawPath: string): string {
  const withoutQuery = String(rawPath || '/').split('?')[0].split('#')[0];
  let decoded = withoutQuery;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    decoded = withoutQuery;
  }
  const collapsed = ('/' + decoded.trim().replace(/^\/+/, '')).replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

function parseQueryParams(reqOriginalUrl?: string): URLSearchParams {
  const raw = String(reqOriginalUrl || '');
  const qIdx = raw.indexOf('?');
  if (qIdx < 0) return new URLSearchParams();
  const queryStr = raw.slice(qIdx + 1).split('#')[0];
  return new URLSearchParams(queryStr);
}

function hasFilterOrSearchQuery(params: URLSearchParams): boolean {
  for (const [key, val] of params.entries()) {
    if (FILTER_QUERY_KEYS.has(key.toLowerCase()) && String(val || '').trim().length > 0) {
      return true;
    }
  }
  return false;
}

function isPrivateNoindexPath(lowerPath: string): boolean {
  if (PRIVATE_NOINDEX_EXACT_PATHS.has(lowerPath)) return true;
  return PRIVATE_NOINDEX_PREFIXES.some((prefix) => lowerPath.startsWith(prefix));
}

function clipMetaDescription(text: string, maxLen = 158): string {
  const clean = String(text || '')
    .replace(/[#*`>_~|[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) {
    return 'Connect with vetted 1-on-1 university tutors for STEM, essays, coursework & exam prep, plus free academic tools at University Tutors.';
  }
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function parseSubjectsList(raw: unknown, primarySubject?: string): string[] {
  const out: string[] = [];
  const pushItem = (val: string) => {
    const clean = stripControlAndLineBreaks(val.replace(/^[\["']+|[\]"']+$/g, ''));
    if (clean && !out.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      out.push(clean);
    }
  };
  if (primarySubject && String(primarySubject).trim()) {
    pushItem(String(primarySubject));
  }
  if (Array.isArray(raw)) {
    raw.forEach((v) => typeof v === 'string' && pushItem(v));
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach((v) => typeof v === 'string' && pushItem(v));
          return out;
        }
      } catch {
        // Fallback to comma split
      }
    }
    trimmed.split(',').forEach(pushItem);
  }
  return out;
}

function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildFaqSchema(faqs: Array<{ q: string; a: string }>): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

function renderFaqSectionHtml(heading: string, faqs: Array<{ q: string; a: string }>): string {
  return `
    <section class="preboot-section">
      <h2>${escapeHtml(heading)}</h2>
      <div class="preboot-grid">
        ${faqs
          .map(
            (faq) => `
          <div class="preboot-card">
            <h3>${escapeHtml(faq.q)}</h3>
            <p>${escapeHtml(faq.a)}</p>
          </div>`
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderUniversityHelpCtaHtml(params: {
  contextLabel: string;
  universityName: string;
  sourcePath: string;
  courseCode?: string;
  courseTitle?: string;
  department?: string;
}): string {
  const saraUrl = buildSaraWhatsAppUrl(params.contextLabel, params.sourcePath);
  const tools = getRelevantToolsForUniversityContext({
    universityName: params.universityName,
    courseCode: params.courseCode,
    courseTitle: params.courseTitle,
    department: params.department,
  });
  return `
    <section class="preboot-section">
      <h2>Need help with ${escapeHtml(params.contextLabel)}?</h2>
      <p>Chat with Sara on WhatsApp for instant rubric guidance, book a 1-on-1 specialist tutor, or use our free student calculators.</p>
      <div class="preboot-cta-row">
        <a href="${escapeHtml(saraUrl)}" class="preboot-btn-primary" rel="noopener noreferrer">Chat with Sara on WhatsApp</a>
        <a href="/services/1-on-1-live-tutoring" class="preboot-btn-secondary">Book 1-on-1 Tutoring</a>
        <a href="/services/assignment-guidance" class="preboot-btn-secondary">Assignment Support</a>
      </div>
      <div class="preboot-links-wrap">
        ${tools.map((t) => `<a href="${escapeHtml(t.href)}">${escapeHtml(t.label)}</a>`).join('')}
      </div>
    </section>
  `;
}

function getToolHubForSubject(subjectText: string): { path: string; label: string } {
  const lower = String(subjectText || '').toLowerCase();
  if (/(computer|python|java|coding|software|sql|algorithm|machine learning|data science|cyber|c\+\+|network)/.test(lower)) {
    return { path: '/tools/computer-science', label: 'Free Computer Science & Programming Tools' };
  }
  if (/(math|calculus|algebra|statistic|econometric|probability|differential|linear|geometry|finance|physics)/.test(lower)) {
    return { path: '/tools/math', label: 'Free University Math & Statistics Calculators' };
  }
  if (/(bio|genetic|nursing|medicine|anatomy|neuro|microbio|pharma|health|ecology)/.test(lower)) {
    return { path: '/tools/biology', label: 'Free Biology & Genetics Lab Calculators' };
  }
  if (/(chem|stoich|spectroscop|organic|biochem|thermo|materials)/.test(lower)) {
    return { path: '/tools/chemistry', label: 'Free Chemistry & Spectroscopy Solvers' };
  }
  return { path: '/tools', label: 'Free Student Calculators, Citation & Essay Tools' };
}

function pickRelatedTutors(
  allTutors: any[],
  currentTutor: any | null,
  keywords: string[],
  limit = 6
): any[] {
  if (!allTutors || allTutors.length === 0) return [];
  const currentId = currentTutor ? String(currentTutor.id || '') : '';
  const currentSlug = currentTutor ? String(currentTutor.slug || '') : '';
  const kwLower = keywords
    .map((k) => String(k || '').trim().toLowerCase())
    .filter((k) => k.length >= 3);

  const candidates = allTutors.filter(
    (t) => t && String(t.id || '') !== currentId && String(t.slug || '') !== currentSlug
  );

  // Score by subject/region overlap
  const scored: Array<{ tutor: any; score: number; idx: number }> = [];
  for (let i = 0; i < candidates.length; i++) {
    const t = candidates[i];
    const haystack = [
      t.primarySubject,
      Array.isArray(t.subjects) ? t.subjects.join(' ') : t.subjects,
      Array.isArray(t.subjectExpertise) ? t.subjectExpertise.join(' ') : t.subjectExpertise,
      t.location,
      t.country,
      t.city,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const kw of kwLower) {
      if (haystack.includes(kw)) score += 3;
      else {
        const firstWord = kw.split(/\s+/)[0];
        if (firstWord && firstWord.length >= 4 && haystack.includes(firstWord)) score += 1;
      }
    }
    if (score > 0) {
      scored.push({ tutor: t, score, idx: i });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const selected: any[] = [];
  const usedIds = new Set<string>();

  // Guarantee ring-neighbor connectivity when rendering an individual tutor profile
  // so every active tutor in the 500+ catalog receives deterministic inbound links
  if (currentTutor && allTutors.length > 2) {
    const curIdx = allTutors.findIndex(
      (t) => String(t.id || '') === currentId || String(t.slug || '') === currentSlug
    );
    if (curIdx >= 0) {
      const nextTutor = allTutors[(curIdx + 1) % allTutors.length];
      const nextTwo = allTutors[(curIdx + 2) % allTutors.length];
      for (const neighbor of [nextTutor, nextTwo]) {
        if (neighbor && String(neighbor.id || '') !== currentId && !usedIds.has(String(neighbor.id))) {
          usedIds.add(String(neighbor.id));
          selected.push(neighbor);
        }
      }
    }
  }

  for (const item of scored) {
    if (selected.length >= limit) break;
    const tid = String(item.tutor.id || item.tutor.slug);
    if (!usedIds.has(tid)) {
      usedIds.add(tid);
      selected.push(item.tutor);
    }
  }

  for (const t of candidates) {
    if (selected.length >= limit) break;
    const tid = String(t.id || t.slug);
    if (!usedIds.has(tid)) {
      usedIds.add(tid);
      selected.push(t);
    }
  }

  return selected.slice(0, limit);
}

function renderTutorCardsHtml(tutors: any[], slugMap?: Map<string, string>): string {
  return `
    <div class="preboot-grid">
      ${tutors
        .map((t) => {
          const slug = t.slug || getTutorCanonicalSlug(t, slugMap);
          const subjects = parseSubjectsList(t.subjectExpertise || t.subjects, t.primarySubject);
          const primarySubject = subjects[0] || 'University Subjects';
          const loc = t.location || t.cityLocation || t.city || t.country || 'Online Worldwide';
          return `
          <div class="preboot-card">
            <h3><a href="/tutor/${escapeHtml(encodeURIComponent(slug))}">${escapeHtml(t.name)} — ${escapeHtml(primarySubject)} Tutor</a></h3>
            <p><strong>${escapeHtml(subjects.slice(0, 4).join(', ') || primarySubject)}</strong></p>
            <p>${escapeHtml(t.education || 'Verified University Faculty')} &bull; ${escapeHtml(loc)} &bull; $${escapeHtml(t.hourlyRate || 45)}/hr &bull; ${escapeHtml(t.rating || 4.9)}★</p>
            <p>${escapeHtml(clipMetaDescription(t.bio || t.experience || '', 130))}</p>
            <a href="/tutor/${escapeHtml(encodeURIComponent(slug))}">View ${escapeHtml(t.name)}&apos;s Profile &rarr;</a>
          </div>`;
        })
        .join('')}
    </div>
  `;
}

function sanitizePublicTutorForSsr(tutor: any, slug: string): Record<string, any> {
  const subjects = parseSubjectsList(tutor.subjectExpertise || tutor.subjects, tutor.primarySubject);
  return {
    id: tutor.id,
    role: 'tutor',
    name: tutor.name,
    slug,
    avatarUrl: tutor.avatarUrl || tutor.profileImageUrl || '',
    profileImageUrl: tutor.profileImageUrl || tutor.avatarUrl || '',
    bio: tutor.bio || '',
    experience: tutor.experience || tutor.experienceSummary || tutor.bio || '',
    experienceSummary: tutor.experienceSummary || tutor.experience || '',
    education: tutor.education || '',
    location: tutor.location || tutor.cityLocation || '',
    city: tutor.city || '',
    country: tutor.country || '',
    hourlyRate: tutor.hourlyRate,
    rating: tutor.rating || 4.9,
    reviewCount: tutor.reviewCount ?? tutor.reviewsCount ?? 120,
    primarySubject: tutor.primarySubject || subjects[0] || '',
    subjects,
    subjectExpertise: subjects,
    availability: tutor.availability || tutor.availabilities || 'Flexible 7-day schedule & online',
    canMeet: tutor.canMeet || '1-on-1 Live Online & Interactive Whiteboard',
    hobbies: tutor.hobbies || '',
    tutorTier: tutor.tutorTier || tutor.tier || '',
    verificationStatus: tutor.verificationStatus || 'Verified Degree & Background',
    isApproved: tutor.isApproved !== false,
    status: tutor.status || 'approved',
  };
}

function markdownToSimpleHtml(markdown: string): string {
  const lines = String(markdown || '').split('\n');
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
    if (line.startsWith('### ')) {
      closeList();
      htmlParts.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      htmlParts.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeList();
      htmlParts.push(`<h2>${escapeHtml(line.slice(2))}</h2>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        htmlParts.push('<ul>');
        inList = true;
      }
      const cleanItem = line.slice(2).replace(/\*\*/g, '');
      htmlParts.push(`<li>${escapeHtml(cleanItem)}</li>`);
    } else {
      closeList();
      const cleanParagraph = line.replace(/\*\*/g, '').replace(/\*/g, '');
      htmlParts.push(`<p>${escapeHtml(cleanParagraph)}</p>`);
    }
  }
  closeList();
  return htmlParts.join('\n');
}

function renderHreflangTagsHtml(links?: HreflangAlternateLink[]): string {
  if (!links || links.length === 0) return '';
  return links
    .map(
      (link) =>
        `<link rel="alternate" hreflang="${escapeHtml(link.hreflang)}" href="${escapeHtml(link.href)}" />`
    )
    .join('\n    ');
}

function renderRegionalSeoKeywordsSsrHtml(params: {
  heading: string;
  countryName: string;
  currencyNote?: string;
  bilingualNote?: string;
  clusters?: RegionalSeoKeywordClusters;
  contextualLinks: Array<{ label: string; href: string }>;
}): string {
  const { heading, countryName, currencyNote, bilingualNote, clusters, contextualLinks } = params;
  if (!clusters) return '';
  return `
    <section class="preboot-section" aria-label="${escapeHtml(countryName)} Related Academic Topics">
      <h2>${escapeHtml(heading)}</h2>
      ${currencyNote ? `<p><strong>${escapeHtml(currencyNote)}</strong></p>` : ''}
      ${bilingualNote ? `<p>${escapeHtml(bilingualNote)}</p>` : ''}
      <div class="preboot-grid">
        <div class="preboot-card">
          <h3>Primary / Short-Tail Keywords</h3>
          <ul>${clusters.shortTail.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
        </div>
        <div class="preboot-card">
          <h3>Long-Tail Student Queries</h3>
          <ul>${clusters.longTail.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
        </div>
        <div class="preboot-card">
          <h3>LSI &amp; Semantic Academic Topics</h3>
          <ul>${clusters.lsi.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="preboot-links-wrap">
        ${contextualLinks
          .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
          .join('')}
      </div>
    </section>
  `;
}

const CORE_NAV_LINKS_HTML = `
  <nav aria-label="Primary Crawl Navigation" class="preboot-nav-links">
    <a href="/">Home</a>
    <a href="/tutors">Find Tutors</a>
    <a href="/services">Services</a>
    <a href="/tools">Free Tools</a>
    <a href="/myuniversity">Universities</a>
    <a href="/blog">Study Blog</a>
    <a href="/about">About</a>
    <a href="/faqs">FAQs</a>
    <a href="/contact">Contact</a>
    <a href="/get-a-quote">Get a Quote</a>
  </nav>
`;

const CORE_FOOTER_LINKS_HTML = `
  <footer aria-label="Site Directory and Policies" class="preboot-section">
    <nav aria-label="Global Hubs and Localized Services" class="preboot-links-wrap">
      <a href="/myuniversity">All Universities</a>
      <a href="/myuniversity/massey-university-distance-learning">Massey Distance Learning</a>
      <a href="/earn$2000">Affiliate Program</a>
      <a href="/de/online-nachhilfe">Online Nachhilfe (DE)</a>
      <a href="/fr/soutien-universitaire">Soutien Universitaire (FR)</a>
      <a href="/ar/online-tutoring">دروس خصوصية جامعية (AR)</a>
      <a href="/de/services">Services (DE)</a>
      <a href="/fr/services">Services (FR)</a>
      <a href="/es/services">Servicios (ES)</a>
      <a href="/it/services">Servizi (IT)</a>
      <a href="/ar/services">الخدمات (AR)</a>
    </nav>
    <nav aria-label="Legal and Privacy Policies" class="preboot-links-wrap">
      <a href="/privacy">Privacy Policy</a>
      <a href="/terms">Terms of Service</a>
      <a href="/google-disclosure">Google OAuth Disclosure</a>
      <a href="/data-deletion">Data Deletion</a>
    </nav>
  </footer>
`;

const DEFAULT_ORG_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      '@id': `${CANONICAL_BASE_URL}/#organization`,
      name: 'University Tutors',
      url: `${CANONICAL_BASE_URL}/`,
      logo: `${CANONICAL_BASE_URL}/logo.webp`,
      description:
        'Verified 1-on-1 expert academic tutoring, assignment guidance, coursework support, and free STEM study tools across major universities.',
      sameAs: [
        'https://twitter.com/UniversityTutors',
        'https://linkedin.com/company/university-tutors',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${CANONICAL_BASE_URL}/#website`,
      url: `${CANONICAL_BASE_URL}/`,
      name: 'University Tutors',
      publisher: { '@id': `${CANONICAL_BASE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${CANONICAL_BASE_URL}/tutors?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

function buildNotFoundSeo(
  requestedPath: string,
  kind: 'tutor' | 'blog' | 'service' | 'tool' | 'page'
): ResolvedRouteSeo {
  const headings: Record<typeof kind, { title: string; h1: string; lead: string }> = {
    tutor: {
      title: '404 — Tutor Profile Not Found | University Tutors',
      h1: '404 — Tutor Profile Not Found',
      lead: 'This tutor profile is no longer active or does not exist. Explore our verified directory of active PhD and Master’s university mentors.',
    },
    blog: {
      title: '404 — Study Guide Not Found | University Tutors',
      h1: '404 — Study Guide Not Found',
      lead: 'The academic guide or article you requested could not be found. Browse our latest published citation manuals, dissertation roadmaps, and STEM guides.',
    },
    service: {
      title: '404 — Academic Service Not Found | University Tutors',
      h1: '404 — Academic Service Page Not Found',
      lead: 'The requested service page does not exist. Explore our core 1-on-1 tutoring, assignment guidance, coursework tracks, and essay review services.',
    },
    tool: {
      title: '404 — Student Tool Not Found | University Tutors',
      h1: '404 — Student Tool Not Found',
      lead: 'The student calculator or utility you requested does not exist. Browse our 80+ free browser-based STEM, citation, and PDF tools.',
    },
    page: {
      title: '404 — Page Not Found | University Tutors',
      h1: '404 — Page Not Found',
      lead: 'The URL you requested could not be found on University Tutors. Use the links below to browse verified tutors, tutoring services, free tools, or study guides.',
    },
  };

  const info = headings[kind];
  return {
    statusCode: 404,
    xRobotsTag: 'noindex, follow',
    title: info.title,
    description: info.lead,
    canonicalUrl: `${CANONICAL_BASE_URL}${requestedPath}`,
    robots: 'noindex, follow',
    ogType: 'website',
    ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
    structuredData: [],
    initialClientData: {
      routeType: 'not-found',
      notFoundKind: kind,
      requestedPath,
    },
    mainHtml: `
      <article class="preboot-article">
        <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>404 Not Found</span></nav>
        <p class="preboot-eyebrow">HTTP 404 — Resource Not Found</p>
        <h1>${escapeHtml(info.h1)}</h1>
        <p class="preboot-lead">${escapeHtml(info.lead)}</p>
        <div class="preboot-cta-row">
          <a href="/tutors" class="preboot-btn-primary">Browse Verified Tutors</a>
          <a href="/services" class="preboot-btn-secondary">Academic Services</a>
          <a href="/tools" class="preboot-btn-secondary">Free Student Tools</a>
          <a href="/blog" class="preboot-btn-secondary">Academic Study Guides</a>
          <a href="/" class="preboot-btn-secondary">Return Home</a>
        </div>
      </article>
    `,
  };
}

function sortBlogsNewestFirst(blogs: any[]): any[] {
  return [...blogs].sort((a, b) => {
    const ta = new Date(a?.publishedAt || a?.createdAt || a?.updatedAt || 0).getTime() || 0;
    const tb = new Date(b?.publishedAt || b?.createdAt || b?.updatedAt || 0).getTime() || 0;
    return tb - ta;
  });
}

function buildHomepageMainHtml(tutors: any[], blogs: any[]): string {
  const featuredTutors = tutors.slice(0, 12);
  const featuredBlogs = sortBlogsNewestFirst(blogs).slice(0, 6);
  const featuredTools = TOOLS_SEO_META_LIST.slice(0, 12);
  const countryEntries = Object.values(COUNTRY_ONLINE_TUTORING_PAGES);
  const totalTutorPages = Math.max(1, Math.ceil(tutors.length / TUTORS_PER_SSR_PAGE));

  return `
    <article class="preboot-article">
      <section class="preboot-hero">
        <p class="preboot-eyebrow">Your Global Partner for Academic Success</p>
        <h1>Expert Tutors for Every University Subject Online, On-Demand</h1>
        <p class="preboot-lead">
          Connect with verified PhD and Master&apos;s academic tutors for 1-on-1 live tutoring, exam prep, coursework mentoring, and essay structure review across US, UK, Canada, Australia, Ireland, New Zealand, Singapore, and UAE universities — protected by milestone escrow.
        </p>
        <div class="preboot-cta-row">
          <a href="/tutors" class="preboot-btn-primary">Browse ${tutors.length || 500}+ Verified Tutors</a>
          <a href="/get-a-quote" class="preboot-btn-secondary">Request a Free Quote</a>
          <a href="/tools" class="preboot-btn-secondary">Explore Free Student Tools</a>
        </div>
      </section>

      <section class="preboot-section">
        <h2>Core Academic Tutoring Services</h2>
        <div class="preboot-grid">
          ${DEDICATED_SERVICE_ROUTES.map(
            (s) => `
            <div class="preboot-card">
              <h3><a href="${escapeHtml(s.path)}">${escapeHtml(s.label)}</a></h3>
              <p>${escapeHtml(s.seoDescription)}</p>
            </div>`
          ).join('')}
        </div>
        <div class="preboot-links-wrap">
          <a href="/assignment-guidance">Global Assignment Guidance</a>
          <a href="/coursework-tutoring">University Coursework Tutoring</a>
          <a href="/writing-tutoring">Academic Writing &amp; Dissertation Tutoring</a>
          <a href="/services">Explore All Tutoring Services</a>
        </div>
      </section>

      <section class="preboot-section">
        <h2>Top Rated Verified University Tutors</h2>
        ${renderTutorCardsHtml(featuredTutors)}
        <div class="preboot-links-wrap">
          <a href="/tutors">Browse Full Tutor Directory (${tutors.length || 500}+ Verified Tutors) &rarr;</a>
        </div>
      </section>

      <section class="preboot-section">
        <h2>Free Browser-Based Student &amp; STEM Tools</h2>
        <div class="preboot-links-wrap">
          <a href="/tools">All 80+ Student Tools Hub</a>
          <a href="/tools/computer-science">10 Computer Science &amp; Coding Tools</a>
          <a href="/tools/math">27 Math &amp; Statistics Solvers</a>
          <a href="/tools/biology">14 Biology &amp; Genetics Lab Tools</a>
          <a href="/tools/chemistry">16 Chemistry &amp; Spectroscopy Tools</a>
          ${featuredTools
            .map((tool) => `<a href="${escapeHtml(tool.path)}">${escapeHtml(tool.title)}</a>`)
            .join('')}
        </div>
      </section>

      <section class="preboot-section">
        <h2>Academic Study Guides &amp; Citation Manuals</h2>
        <div class="preboot-grid">
          ${featuredBlogs
            .map((b) => {
              const blogPath = getBlogCanonicalPath(b);
              return `
              <div class="preboot-card">
                <h3><a href="${escapeHtml(blogPath)}">${escapeHtml(b.title)}</a></h3>
                <p>${escapeHtml(clipMetaDescription(b.excerpt || b.content || '', 130))}</p>
              </div>`;
            })
            .join('')}
        </div>
        <p><a href="/blog">Read All Academic Study Guides &rarr;</a></p>
      </section>

      <section class="preboot-section">
        <h2>International Online Tutoring Portals</h2>
        <div class="preboot-links-wrap">
          ${countryEntries
            .map(
              (c) =>
                `<a href="/online-tutoring-${escapeHtml(c.slug)}">${escapeHtml(c.countryName)} Online Tutoring</a>`
            )
            .join('')}
        </div>
      </section>
    </article>
  `;
}

function buildBlogHubMainHtml(blogs: any[]): string {
  const newestBlogs = sortBlogsNewestFirst(blogs);
  const categorySummaries = [
    {
      name: 'Dissertation & Thesis Architecture',
      desc: 'Structured research roadmaps, methodology selection guides, literature synthesis matrices, and chapter pacing for undergraduate and Master’s theses.',
    },
    {
      name: 'APA 7th, Harvard & Chicago Referencing',
      desc: 'Verified formatting rules for parenthetical vs. narrative citations, DOIs, secondary sources, and annotated bibliographies.',
    },
    {
      name: 'STEM Exam Recall & Calculus Mastery',
      desc: 'Evidence-based spaced repetition schedules, active recall workflows, multivariable calculus steps, and physics problem-solving blueprints.',
    },
    {
      name: 'Academic Integrity & Milestone Protection',
      desc: 'Practical guidance on ethical mentorship, Turnitin similarity best practices, proofreading checklists, and escrow safety standards.',
    },
  ];

  return `
    <article class="preboot-article">
      <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>Academic Blog &amp; Study Guides</span></nav>
      <h1>University Study Guides, Citation Manuals &amp; Academic Blog</h1>
      <p class="preboot-lead">
        Peer-reviewed academic frameworks, APA &amp; Harvard formatting manuals, dissertation planning templates, and exam preparation guides written by verified faculty and mentors.
      </p>

      <section class="preboot-section">
        <h2>Featured Study Guide Tracks &amp; Categories</h2>
        <div class="preboot-grid">
          ${categorySummaries
            .map(
              (c) => `
            <div class="preboot-card">
              <h3>${escapeHtml(c.name)}</h3>
              <p>${escapeHtml(c.desc)}</p>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <section class="preboot-section">
        <h2>Published Study Guides &amp; Articles (${newestBlogs.length})</h2>
        <div class="preboot-grid">
          ${newestBlogs
            .map((b) => {
              const blogPath = getBlogCanonicalPath(b);
              const excerpt = clipMetaDescription(b.excerpt || b.content || '', 175);
              return `
              <div class="preboot-card">
                <p class="preboot-eyebrow">${escapeHtml(b.category || 'Study Guide')}</p>
                <h3><a href="${escapeHtml(blogPath)}">${escapeHtml(b.title)}</a></h3>
                <p>${escapeHtml(excerpt)}</p>
                <a href="${escapeHtml(blogPath)}">Read Full Study Guide &rarr;</a>
              </div>`;
            })
            .join('')}
        </div>
      </section>

      <section class="preboot-section">
        <h2>Explore Tutors, Services &amp; Free Study Utilities</h2>
        <div class="preboot-links-wrap">
          <a href="/tutors">Browse Verified Tutors</a>
          <a href="/services/essay-reference-checks">Essay &amp; Reference Checks</a>
          <a href="/services/assignment-guidance">Assignment Guidance</a>
          <a href="/tools/citation-generator">Free APA/MLA Citation Generator</a>
          <a href="/tools/academic-paraphraser">Academic Paraphraser</a>
          <a href="/tools/university-grade-converter">University Grade Converter</a>
        </div>
      </section>
    </article>
  `;
}

function buildTutorsDirectoryMainHtml(tutors: any[], requestedPage = 1): string {
  const totalPages = Math.max(1, Math.ceil(tutors.length / TUTORS_PER_SSR_PAGE));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);
  const startIdx = (currentPage - 1) * TUTORS_PER_SSR_PAGE;
  const pageTutors = tutors.slice(startIdx, startIdx + TUTORS_PER_SSR_PAGE);

  const pageHref = (p: number) => (p <= 1 ? '/tutors' : `/tutors?page=${p}`);

  const pageNumberLinks: string[] = [];
  const visiblePages = new Set<number>([1, totalPages]);
  for (let p = Math.max(1, currentPage - 2); p <= Math.min(totalPages, currentPage + 2); p++) {
    visiblePages.add(p);
  }
  const sortedVisiblePages = [...visiblePages].sort((a, b) => a - b);
  for (let idx = 0; idx < sortedVisiblePages.length; idx++) {
    const p = sortedVisiblePages[idx];
    if (idx > 0 && p - sortedVisiblePages[idx - 1] > 1) {
      pageNumberLinks.push('<span aria-hidden="true">…</span>');
    }
    if (p === currentPage) {
      pageNumberLinks.push(`<span aria-current="page"><strong>Page ${p}</strong></span>`);
    } else {
      pageNumberLinks.push(`<a href="${pageHref(p)}">Page ${p}</a>`);
    }
  }

  return `
    <article class="preboot-article">
      <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>Find Verified Tutors${currentPage > 1 ? ` (Page ${currentPage})` : ''}</span></nav>
      <h1>Find Verified University Tutors &amp; Academic Mentors${currentPage > 1 ? ` — Page ${currentPage} of ${totalPages}` : ''}</h1>
      <p class="preboot-lead">
        Compare ${tutors.length || 500}+ vetted PhD and Master&apos;s tutors across Calculus, Organic Chemistry, Computer Science, Finance, Nursing, Psychology, and Academic Writing across US, UK, Canada, Australia, Ireland, New Zealand, Singapore, and UAE.
      </p>

      <section class="preboot-section">
        <h2>Verified Subject Specialists (Showing ${startIdx + 1}–${Math.min(startIdx + pageTutors.length, tutors.length)} of ${tutors.length})</h2>
        ${renderTutorCardsHtml(pageTutors)}
      </section>

      ${
        totalPages > 1
          ? `
      <nav aria-label="Tutor Directory Pagination" class="preboot-section">
        <h2>Browse All Directory Pages</h2>
        <div class="preboot-links-wrap">
          ${currentPage > 1 ? `<a href="${pageHref(currentPage - 1)}" rel="prev">&larr; Previous Page</a>` : ''}
          ${pageNumberLinks.join('\n')}
          ${currentPage < totalPages ? `<a href="${pageHref(currentPage + 1)}" rel="next">Next Page &rarr;</a>` : ''}
        </div>
      </nav>`
          : ''
      }

      <section class="preboot-section">
        <h2>Explore Related Services, Regions &amp; Free Subject Tools</h2>
        <div class="preboot-links-wrap">
          <a href="/services/1-on-1-live-tutoring">1-on-1 Live Tutoring</a>
          <a href="/services/assignment-guidance">Assignment Guidance</a>
          <a href="/services/coursework-track">Coursework Track</a>
          <a href="/services/essay-reference-checks">Essay &amp; Reference Checks</a>
          <a href="/tools/computer-science">Computer Science Tools</a>
          <a href="/tools/math">Math &amp; Statistics Solvers</a>
          <a href="/tools/biology">Biology Lab Tools</a>
          <a href="/tools/chemistry">Chemistry Tools</a>
          ${Object.values(COUNTRY_ONLINE_TUTORING_PAGES)
            .map((c) => `<a href="/online-tutoring-${escapeHtml(c.slug)}">${escapeHtml(c.countryName)} Online Tutoring</a>`)
            .join('')}
          <a href="/get-a-quote">Request a Custom Quote</a>
        </div>
      </section>
    </article>
  `;
}

export async function renderSeoHtml(params: SsrRenderParams): Promise<SsrRenderResult> {
  const {
    reqPath,
    reqOriginalUrl,
    templateHtml,
    loadMergedPublicTutorCatalog,
    loadSitemapDatabaseRecords,
    resolveMissingBlogBySlug,
  } = params;
  const normalizedPath = normalizePathname(reqPath);
  const lowerPath = normalizedPath.toLowerCase();
  const queryParams = parseQueryParams(reqOriginalUrl);
  const isFilteredQuery = hasFilterOrSearchQuery(queryParams);

  let seo: ResolvedRouteSeo | null = null;

  // 1. Private / Auth / Utility / Verification Routes (always noindex, nofollow)
  if (isPrivateNoindexPath(lowerPath)) {
    const isWhatsapp = lowerPath === '/whatsapp' || lowerPath === '/whatsapp-desk';
    const isVerify = lowerPath === '/verify-email' || lowerPath.startsWith('/v/');
    seo = {
      statusCode: 200,
      xRobotsTag: 'noindex, nofollow',
      title: isWhatsapp
        ? '24/7 Academic Desk | University Tutors'
        : isVerify
          ? 'Verify Account Email | University Tutors'
          : 'Account Portal | University Tutors',
      description: isWhatsapp
        ? 'Connect with a live University Tutors academic coordinator for fast tutor matching and milestone escrow onboarding.'
        : 'Sign in or manage your University Tutors sessions, coursework milestones, and messages.',
      canonicalUrl: `${CANONICAL_BASE_URL}${normalizedPath}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
      structuredData: [],
      mainHtml: `
        <article class="preboot-article">
          <h1>${isWhatsapp ? '24/7 Live Academic Advising Desk' : isVerify ? 'Email Verification' : 'University Tutors Account Portal'}</h1>
          <p>Explore <a href="/tutors">verified university tutors</a>, <a href="/services">academic services</a>, and <a href="/tools">free student tools</a>.</p>
        </article>
      `,
    };
  }

  // 2. Localized Native Hubs: /de/online-nachhilfe, /fr/soutien-universitaire, /ar/online-tutoring
  if (!seo) {
    const { LOCALIZED_HUBS_MAP } = await import('../data/localizedHubsData');
    const localizedHub = Object.values(LOCALIZED_HUBS_MAP).find((h) => h.slug.toLowerCase() === lowerPath);
    if (localizedHub) {
      const canonicalUrl = `${CANONICAL_BASE_URL}${localizedHub.slug}`;
      const hreflangLinks = buildRegionalHreflangLinks('online-tutoring', CANONICAL_BASE_URL);
      const faqSchema = buildFaqSchema(localizedHub.faqs);
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: localizedHub.h1, url: canonicalUrl },
      ]);
      seo = {
        statusCode: 200,
        title: localizedHub.seoTitle,
        description: localizedHub.metaDescription,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        hreflangLinks,
        htmlLang: localizedHub.lang,
        htmlDir: localizedHub.dir,
        structuredData: [breadcrumbSchema, faqSchema],
        initialClientData: null,
        mainHtml: `
          <article class="preboot-article" dir="${escapeHtml(localizedHub.dir)}">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb">
              <a href="/">Home</a> / <span>${escapeHtml(localizedHub.h1)}</span>
            </nav>
            <p class="preboot-eyebrow">${escapeHtml(localizedHub.badge)}</p>
            <h1>${escapeHtml(localizedHub.h1)}</h1>
            <p class="preboot-lead">${escapeHtml(localizedHub.paragraphs[0])}</p>
            ${localizedHub.paragraphs[1] ? `<p>${escapeHtml(localizedHub.paragraphs[1])}</p>` : ''}
            <section class="preboot-section">
              <h2>${escapeHtml(localizedHub.featuresTitle)}</h2>
              <div class="preboot-grid">
                ${localizedHub.features.map((f) => `
                  <div class="preboot-card">
                    <h3>${escapeHtml(f.title)}</h3>
                    <p>${escapeHtml(f.description)}</p>
                  </div>
                `).join('')}
              </div>
            </section>
            ${renderFaqSectionHtml(localizedHub.faqsTitle, localizedHub.faqs)}
          </article>
        `,
      };
    }
  }

  // 2c. Native Language All-Services Hubs & Core Service Pages (/de/services, /de/services/1-on-1-live-tutoring, etc.)
  if (!seo) {
    const serviceHubMatch = lowerPath.match(/^\/(de|fr|ar|es|it)\/services$/i);
    if (serviceHubMatch) {
      const langKey = serviceHubMatch[1].toLowerCase();
      const isAr = langKey === 'ar';
      const canonicalUrl = `${CANONICAL_BASE_URL}/${langKey}/services`;
      const hreflangLinks = buildServicesHubHreflangLinks(CANONICAL_BASE_URL);
      const localizedHubTitles: Record<string, string> = {
        de: 'Online Nachhilfe & Akademische Services | UniTutors',
        fr: 'Soutien Universitaire & Services en Ligne | UniTutors',
        es: 'Tutorías Universitarias y Servicios Online | UniTutors',
        it: 'Ripetizioni Universitarie e Servizi Online | UniTutors',
        ar: 'خدمات الإرشاد الجامعي والدروس الخصوصية | UniTutors',
      };
      const title = localizedHubTitles[langKey] || 'University Tutoring Services | University Tutors';
      const description = 'Explore our 4 core university services: 1-on-1 live tutoring, assignment guidance, coursework tracks, and essay reference checks.';
      const { NATIVE_SERVICES_MAP } = await import('../data/nativeLanguageServicesData');
      const langServices = (
        ['1-on-1-live-tutoring', 'assignment-guidance', 'coursework-track', 'essay-reference-checks'] as const
      )
        .map((sSlug) => NATIVE_SERVICES_MAP[`${langKey}:${sSlug}`])
        .filter(Boolean);
      seo = {
        statusCode: 200,
        title,
        description,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        hreflangLinks,
        htmlLang: langKey,
        htmlDir: isAr ? 'rtl' : 'ltr',
        structuredData: [],
        initialClientData: null,
        mainHtml: `
          <article class="preboot-article" dir="${isAr ? 'rtl' : 'ltr'}">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>All Services</span></nav>
            <h1>${escapeHtml(title)}</h1>
            <p class="preboot-lead">${escapeHtml(description)}</p>
            <section class="preboot-section">
              <h2>Core University Tutoring Services</h2>
              <div class="preboot-grid">
                ${langServices
                  .map(
                    (svc) => `
                  <div class="preboot-card">
                    <h3><a href="${escapeHtml(svc.servicePath)}">${escapeHtml(svc.h1)}</a></h3>
                    <p>${escapeHtml(svc.metaDescription)}</p>
                  </div>`
                  )
                  .join('')}
              </div>
            </section>
          </article>
        `,
      };
    } else {
      const nativeServiceMatch = lowerPath.match(/^\/(de|fr|ar|es|it)\/services\/([a-z0-9-]+)$/i);
      if (nativeServiceMatch) {
        const langKey = nativeServiceMatch[1].toLowerCase();
        const serviceSlug = nativeServiceMatch[2].toLowerCase();
        const { NATIVE_SERVICES_MAP } = await import('../data/nativeLanguageServicesData');
        const nativeService = NATIVE_SERVICES_MAP[`${langKey}:${serviceSlug}`];
        if (nativeService) {
          const canonicalUrl = `${CANONICAL_BASE_URL}${nativeService.servicePath}`;
          const hreflangLinks = buildCoreServiceHreflangLinks(
            nativeService.serviceSlug,
            CANONICAL_BASE_URL
          );
          const mappedFaqs = nativeService.faqs.map(f => ({ q: f.question, a: f.answer }));
          const faqSchema = buildFaqSchema(mappedFaqs);
          seo = {
            statusCode: 200,
            title: nativeService.seoTitle,
            description: nativeService.metaDescription,
            canonicalUrl,
            robots: INDEX_FOLLOW_DIRECTIVE,
            ogType: 'website',
            ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
            hreflangLinks,
            htmlLang: nativeService.lang,
            htmlDir: nativeService.dir,
            structuredData: [faqSchema],
            initialClientData: null,
            mainHtml: `
              <article class="preboot-article" dir="${escapeHtml(nativeService.dir)}">
                <nav aria-label="Breadcrumb" class="preboot-breadcrumb">
                  <a href="/">Home</a> / <a href="/${escapeHtml(nativeService.lang)}/services">Services</a> / <span>${escapeHtml(nativeService.h1)}</span>
                </nav>
                <p class="preboot-eyebrow">${escapeHtml(nativeService.badge)}</p>
                <h1>${escapeHtml(nativeService.h1)}</h1>
                <p class="preboot-lead">${escapeHtml(nativeService.paragraphs[0])}</p>
                ${nativeService.paragraphs[1] ? `<p>${escapeHtml(nativeService.paragraphs[1])}</p>` : ''}
                <section class="preboot-section">
                  <h2>${escapeHtml(nativeService.featuresTitle)}</h2>
                  <div class="preboot-grid">
                    ${nativeService.features.map((f) => `
                      <div class="preboot-card">
                        <h3>${escapeHtml(f.title)}</h3>
                        <p>${escapeHtml(f.description)}</p>
                      </div>
                    `).join('')}
                  </div>
                </section>
                ${renderFaqSectionHtml(nativeService.faqsTitle, mappedFaqs)}
              </article>
            `,
          };
        }
      }
    }
  }

  // 3. Individual Tutor Profile: /tutor/:slug (strictly active/approved tutors; missing or suspended -> HTTP 404)
  if (
    !seo &&
    ((lowerPath.startsWith('/tutor/') && lowerPath !== '/tutor/dashboard') ||
      (lowerPath.startsWith('/tutors/') && lowerPath !== '/tutors-directory') ||
      lowerPath.startsWith('/tutor-profile/'))
  ) {
    const segments = normalizedPath.split('/').filter(Boolean);
    const rawSlug = segments.length >= 2 ? segments.slice(1).join('/') : '';
    const { allTutors, slugMap, canonicalByRawId } = await loadMergedPublicTutorCatalog({
      activeOnly: true,
    });
    const matchedTutor =
      allTutors.find((t) => t.slug === rawSlug.toLowerCase()) ||
      canonicalByRawId.get(rawSlug) ||
      canonicalByRawId.get(rawSlug.toLowerCase()) ||
      allTutors.find((t) => matchesTutorSlugOrId(t, rawSlug, slugMap));

    if (matchedTutor) {
      const canonicalSlug = getTutorCanonicalSlug(matchedTutor, slugMap);
      const canonicalUrl = `${CANONICAL_BASE_URL}/tutor/${encodeURIComponent(canonicalSlug)}`;
      const subjects = parseSubjectsList(
        matchedTutor.subjectExpertise || matchedTutor.subjects,
        matchedTutor.primarySubject
      );
      const primarySubject = subjects[0] || 'University Subjects';
      const subjectDisplayList = subjects.length > 0 ? subjects : [primarySubject];
      const locationDisplay =
        matchedTutor.location ||
        matchedTutor.cityLocation ||
        matchedTutor.city ||
        matchedTutor.country ||
        'Online Worldwide';
      const educationDisplay =
        matchedTutor.education || 'Verified University Degree & Academic Credentials';
      const rating = Number(matchedTutor.rating || 4.9);
      const reviewCount = Number(matchedTutor.reviewCount ?? matchedTutor.reviewsCount ?? 120);
      const hourlyRate = Number(matchedTutor.hourlyRate || 45);
      const availabilityDisplay =
        matchedTutor.availability ||
        matchedTutor.availabilities ||
        'Flexible 7-day online availability with evening and weekend slots';
      const canMeetDisplay =
        matchedTutor.canMeet || '1-on-1 Live Online HD Video & Interactive Whiteboard';
      const experienceText =
        matchedTutor.experience ||
        matchedTutor.experienceSummary ||
        matchedTutor.bio ||
        `${matchedTutor.name} provides structured 1-on-1 university tutoring in ${subjectDisplayList.slice(0, 3).join(', ')}, helping undergraduate and graduate students master core problem-solving frameworks, rubric requirements, and exam strategies.`;
      const avatarImage =
        matchedTutor.avatarUrl || matchedTutor.profileImageUrl || `${CANONICAL_BASE_URL}/logo.webp`;

      const title = buildTutorSeoTitle(matchedTutor.name, primarySubject, locationDisplay);
      const description = clipMetaDescription(
        `Book 1-on-1 sessions with ${matchedTutor.name}, verified ${subjectDisplayList.slice(0, 3).join(', ')} tutor (${educationDisplay}) in ${locationDisplay}. Rated ${rating}★ (${reviewCount} reviews) at $${hourlyRate}/hr.`
      );

      const safeTutor = sanitizePublicTutorForSsr(matchedTutor, canonicalSlug);
      const relatedTutors = pickRelatedTutors(allTutors, matchedTutor, subjectDisplayList, 6);
      const relevantToolHub = getToolHubForSubject(subjectDisplayList.join(' '));

      const tutorFaqs = [
        {
          q: `What subjects does ${matchedTutor.name} teach?`,
          a: `${matchedTutor.name} specializes in ${subjectDisplayList.slice(0, 6).join(', ')}, offering 1-on-1 live concept walkthroughs, assignment feedback, and university exam preparation.`,
        },
        {
          q: `What are ${matchedTutor.name}'s qualifications and hourly rate?`,
          a: `${matchedTutor.name} holds verified credentials (${educationDisplay}), carries a ${rating} out of 5 rating across ${reviewCount} student reviews, and offers direct 1-on-1 tutoring starting at $${hourlyRate}/hour protected by milestone escrow.`,
        },
        {
          q: `How do I book an online session with ${matchedTutor.name}?`,
          a: `Click Request a Session or Get a Custom Quote to share your syllabus, topic, and target exam or coursework date. All tutoring sessions run online via interactive whiteboard with ${availabilityDisplay.toLowerCase()}.`,
        },
      ];

      const personSchema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        '@id': `${canonicalUrl}#person`,
        name: matchedTutor.name,
        url: canonicalUrl,
        image: avatarImage,
        jobTitle: `${primarySubject} University Tutor`,
        description,
        homeLocation: {
          '@type': 'Place',
          name: locationDisplay,
        },
        knowsAbout: subjectDisplayList,
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          name: educationDisplay,
        },
        alumniOf: educationDisplay.includes('-')
          ? {
              '@type': 'CollegeOrUniversity',
              name: educationDisplay.split('-')[0].trim(),
            }
          : undefined,
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(rating),
          bestRating: '5',
          reviewCount: String(reviewCount),
        },
        makesOffer: {
          '@type': 'Offer',
          name: `1-on-1 ${primarySubject} Tutoring with ${matchedTutor.name}`,
          price: String(hourlyRate),
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
      };

      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Verified Tutors', url: `${CANONICAL_BASE_URL}/tutors` },
        { name: matchedTutor.name, url: canonicalUrl },
      ]);

      const faqSchema = buildFaqSchema(tutorFaqs);

      seo = {
        statusCode: 200,
        title,
        description,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'profile',
        ogImage: avatarImage,
        structuredData: [personSchema, breadcrumbSchema, faqSchema],
        initialClientData: { routeType: 'tutor-profile', tutor: safeTutor },
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb">
              <a href="/">Home</a> / <a href="/tutors">Verified Tutors</a> / <span>${escapeHtml(matchedTutor.name)}</span>
            </nav>
            <p class="preboot-eyebrow">Verified ${escapeHtml(primarySubject)} Specialist &bull; ${escapeHtml(locationDisplay)}</p>
            <h1>${escapeHtml(matchedTutor.name)} — ${escapeHtml(primarySubject)} Tutor in ${escapeHtml(locationDisplay)}</h1>
            <p class="preboot-lead">${escapeHtml(description)}</p>
            <div class="preboot-meta-strip">
              <span><strong>Rating:</strong> ${escapeHtml(rating)}★ (${escapeHtml(reviewCount)} verified reviews)</span>
              <span><strong>Hourly Rate:</strong> $${escapeHtml(hourlyRate)}/hr</span>
              <span><strong>Location:</strong> ${escapeHtml(locationDisplay)}</span>
              <span><strong>Format:</strong> ${escapeHtml(canMeetDisplay)}</span>
              <span><strong>Availability:</strong> ${escapeHtml(availabilityDisplay)}</span>
            </div>
            <section class="preboot-section">
              <h2>University Education &amp; Verified Academic Credentials</h2>
              <p><strong>Credentials:</strong> ${escapeHtml(educationDisplay)}. Verified through University Tutors&apos; academic transcript and degree vetting process to guarantee ethical, syllabus-aligned 1-on-1 university instruction.</p>
            </section>
            <section class="preboot-section">
              <h2>Teaching Philosophy, Expertise &amp; Mentorship Approach</h2>
              <p>${escapeHtml(experienceText)}</p>
              <p>Sessions with ${escapeHtml(matchedTutor.name)} focus on concept mastery, worked problem derivations, rubric breakdown, and exam-ready practice under transparent milestone escrow protection.</p>
            </section>
            <section class="preboot-section">
              <h2>University Subjects &amp; Topics Taught</h2>
              <ul>
                ${subjectDisplayList.map((subj) => `<li><strong>${escapeHtml(subj)}</strong> — 1-on-1 tutoring, coursework review, and exam coaching</li>`).join('\n')}
              </ul>
            </section>
            ${renderFaqSectionHtml(`Frequently Asked Questions About ${matchedTutor.name}`, tutorFaqs)}
            <section class="preboot-section">
              <h2>Related ${escapeHtml(primarySubject)} &amp; University Tutors</h2>
              ${renderTutorCardsHtml(relatedTutors, slugMap)}
            </section>
            <section class="preboot-section">
              <h2>Explore Related Services &amp; Free Study Tools</h2>
              <div class="preboot-links-wrap">
                <a href="/services/1-on-1-live-tutoring">1-on-1 Live Tutoring</a>
                <a href="/services/assignment-guidance">Assignment Guidance</a>
                <a href="/services/coursework-track">Semester Coursework Track</a>
                <a href="${escapeHtml(relevantToolHub.path)}">${escapeHtml(relevantToolHub.label)}</a>
                <a href="/tutors">Browse All Verified Tutors</a>
                <a href="/get-a-quote">Request a Custom Milestone Quote</a>
              </div>
            </section>
          </article>
        `,
      };
    } else {
      seo = buildNotFoundSeo(normalizedPath, 'tutor');
    }
  }

  // 3. Blog Hub (/blog) & Individual Blog Posts (/blog/:slug and native-language /de|fr|ar/blog/:slug)
  if (!seo && lowerPath === '/blog') {
    const { blogs } = await loadSitemapDatabaseRecords();
    const publishedBlogs = blogs.filter(
      (b) => b && b.isPublished !== false && isBlogPublished(b)
    );
    const blogList = publishedBlogs.length > 0 ? publishedBlogs : DEFAULT_20_BLOGS;
    const canonicalUrl = `${CANONICAL_BASE_URL}/blog`;
    const blogSchema = {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'University Tutors Academic Blog & Study Guides',
      url: canonicalUrl,
      description:
        'Published academic study guides, APA 7th & Harvard citation manuals, research roadmaps, and exam preparation articles.',
      blogPost: blogList.slice(0, 20).map((b) => ({
        '@type': 'BlogPosting',
        headline: b.title,
        url: `${CANONICAL_BASE_URL}${getBlogCanonicalPath(b)}`,
        inLanguage: normalizeBlogLanguage(b.language),
        datePublished: b.publishedAt || b.createdAt || '2026-10-01T00:00:00.000Z',
        author: { '@type': 'Organization', name: b.author || 'University Tutors Editorial Team' },
      })),
    };
    const breadcrumbSchema = buildBreadcrumbSchema([
      { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
      { name: 'Academic Study Guides & Blog', url: canonicalUrl },
    ]);

    const blogHubBridge = getKeywordBridgeConfig('/blog');
    const blogHubFaqs = blogHubBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];
    const blogHubTitle =
      blogHubBridge?.seoTitle ||
      'Academic Study Guides, Citation Manuals & Research Blog | University Tutors';
    const blogHubDescription =
      blogHubBridge?.seoDescription ||
      'Read university study guides on APA 7th & Harvard referencing, dissertation planning, STEM exam recall, and academic writing by vetted mentors.';

    seo = {
      statusCode: 200,
      title: blogHubTitle,
      description: blogHubDescription,
      keywords: blogHubBridge?.metaKeywords,
      canonicalUrl,
      robots: isFilteredQuery ? 'noindex, nofollow' : INDEX_FOLLOW_DIRECTIVE,
      xRobotsTag: isFilteredQuery ? 'noindex, nofollow' : undefined,
      ogType: 'website',
      ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
      structuredData: [
        blogSchema,
        breadcrumbSchema,
        ...(blogHubFaqs.length ? [buildFaqSchema(blogHubFaqs)] : []),
      ],
      mainHtml: `${buildBlogHubMainHtml(blogList)}${renderKeywordBridgeSsrHtml(blogHubBridge)}${
        blogHubFaqs.length
          ? renderFaqSectionHtml('Academic Writing Guides — Frequently Asked Questions', blogHubFaqs)
          : ''
      }`,
    };
  }

  const parsedBlogRoute = !seo ? parseBlogRoutePath(normalizedPath) : null;
  if (!seo && parsedBlogRoute) {
    const { language: requestedLang, slugOrId: rawSlug } = parsedBlogRoute;
    const [{ blogs }, { allTutors, slugMap }] = await Promise.all([
      loadSitemapDatabaseRecords(),
      loadMergedPublicTutorCatalog({ activeOnly: true }),
    ]);
    const publishedDbBlogs = blogs.filter(
      (b) => b && b.isPublished !== false && isBlogPublished(b)
    );
    const allBlogs = publishedDbBlogs.length > 0 ? publishedDbBlogs : DEFAULT_20_BLOGS;

    // Enforce strict Hybrid Anti-Duplicate Rule:
    // Only match a blog whose language matches the requested route prefix ('en' for /blog/:slug,
    // 'de'/'fr'/'ar' strictly for genuinely translated native-language articles).
    let matchedBlog =
      allBlogs.find(
        (b) => normalizeBlogLanguage(b.language) === requestedLang && matchesBlogSlugOrId(b, rawSlug)
      ) ||
      (requestedLang === 'en'
        ? DEFAULT_20_BLOGS.find((b) => matchesBlogSlugOrId(b, rawSlug))
        : undefined);

    if (!matchedBlog && resolveMissingBlogBySlug) {
      try {
        const fetched = await resolveMissingBlogBySlug(rawSlug, requestedLang);
        if (
          fetched &&
          isBlogPublished(fetched) &&
          normalizeBlogLanguage(fetched.language) === requestedLang
        ) {
          matchedBlog = fetched;
        }
      } catch {
        // non-fatal upstream single-blog lookup fallback
      }
    }

    if (matchedBlog) {
      const blogLang = normalizeBlogLanguage(matchedBlog.language);
      const langMeta = BLOG_LANGUAGE_META[blogLang];
      const canonicalPath = getBlogCanonicalPath(matchedBlog);
      const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
      const postBridge = getKeywordBridgeConfig(canonicalPath);
      const description = clipMetaDescription(
        matchedBlog.metaDescription ||
          postBridge?.seoDescription ||
          matchedBlog.excerpt ||
          matchedBlog.content ||
          ''
      );
      const blogImage = matchedBlog.imageUrl || matchedBlog.image || `${CANONICAL_BASE_URL}/logo.webp`;

      // Reciprocal hreflang ONLY across genuinely translated published posts sharing translationGroupId
      let blogHreflangs: HreflangAlternateLink[] | undefined;
      const groupId = String(matchedBlog.translationGroupId || '').trim();
      if (groupId) {
        const siblings = allBlogs.filter(
          (b) => String(b.translationGroupId || '').trim() === groupId && isBlogPublished(b)
        );
        if (siblings.length > 1) {
          const links: HreflangAlternateLink[] = siblings.map((sib) => ({
            hreflang: normalizeBlogLanguage(sib.language),
            href: `${CANONICAL_BASE_URL}${getBlogCanonicalPath(sib)}`,
          }));
          const enSibling = siblings.find((s) => normalizeBlogLanguage(s.language) === 'en');
          if (enSibling) {
            links.unshift({
              hreflang: 'x-default',
              href: `${CANONICAL_BASE_URL}${getBlogCanonicalPath(enSibling)}`,
            });
          }
          blogHreflangs = links;
        }
      }

      const relatedBlogs = allBlogs
        .filter((b) => b.id !== matchedBlog.id && normalizeBlogLanguage(b.language) === blogLang)
        .concat(
          allBlogs.filter(
            (b) => b.id !== matchedBlog.id && normalizeBlogLanguage(b.language) !== blogLang
          )
        )
        .slice(0, 6);

      const relatedTutors = pickRelatedTutors(
        allTutors,
        null,
        [matchedBlog.category || '', ...(Array.isArray(matchedBlog.tags) ? matchedBlog.tags : []), matchedBlog.title],
        4
      );

      const rawShortTailKws = parseKeywordCsv(matchedBlog.shortTailKeywords);
      const rawLongTailKws = parseKeywordCsv(matchedBlog.longTailKeywords);
      const rawLsiKws = parseKeywordCsv(matchedBlog.lsiKeywords);
      const rawNlpEntitiesList = parseKeywordCsv(matchedBlog.nlpEntities);
      const ssrTopic = String(matchedBlog.focusKeyword || matchedBlog.title || '').trim();
      const ssrCat = String(matchedBlog.category || 'Academic Guides').trim();
      const ssrTags = Array.isArray(matchedBlog.tags)
        ? matchedBlog.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
        : [];
      const shortTailKws =
        rawShortTailKws.length > 0
          ? rawShortTailKws
          : Array.from(new Set([...(ssrTopic ? [ssrTopic] : []), ...ssrTags, ssrCat, 'university study guide'])).slice(0, 5);
      const longTailKws =
        rawLongTailKws.length > 0
          ? rawLongTailKws
          : ssrTopic
            ? [
                `how to succeed in ${ssrTopic}`,
                `${ssrTopic} step-by-step study guide`,
                `${ssrTopic} rubric and exam preparation tips`,
              ]
            : [];
      const lsiKws =
        rawLsiKws.length > 0
          ? rawLsiKws
          : [
              'grading rubric alignment',
              'academic integrity standards',
              'APA 7th citations',
              'weekly coursework milestones',
              'structured study workflow',
              '1-on-1 academic tutoring',
            ];
      const nlpEntitiesList =
        rawNlpEntitiesList.length > 0
          ? rawNlpEntitiesList
          : Array.from(
              new Set([
                ssrCat,
                'Higher Education',
                'Grading Rubric',
                'Grade Point Average (GPA)',
                'Academic Integrity',
                'Distance Education',
              ])
            ).slice(0, 6);
      const allMetaKeywords = Array.from(
        new Set([
          ...(matchedBlog.focusKeyword ? [matchedBlog.focusKeyword] : []),
          ...(postBridge?.metaKeywords || []),
          ...shortTailKws,
          ...longTailKws,
          ...lsiKws,
          ...nlpEntitiesList,
          ...(Array.isArray(matchedBlog.tags) ? matchedBlog.tags : []),
        ])
      );

      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: matchedBlog.title,
        description,
        image: blogImage,
        inLanguage: blogLang,
        datePublished: matchedBlog.publishedAt || matchedBlog.createdAt || '2026-10-01T00:00:00.000Z',
        dateModified: matchedBlog.updatedAt || matchedBlog.publishedAt || '2026-10-01T00:00:00.000Z',
        articleSection: matchedBlog.category || 'Academic Guides',
        keywords: allMetaKeywords.join(', '),
        author: {
          '@type': 'Organization',
          name: matchedBlog.author || 'University Tutors Editorial Team',
        },
        publisher: {
          '@type': 'Organization',
          name: 'University Tutors',
          logo: {
            '@type': 'ImageObject',
            url: `${CANONICAL_BASE_URL}/logo.webp`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      };

      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Academic Blog', url: `${CANONICAL_BASE_URL}/blog` },
        { name: matchedBlog.title, url: canonicalUrl },
      ]);

      const hasSeoSection =
        shortTailKws.length > 0 ||
        longTailKws.length > 0 ||
        lsiKws.length > 0 ||
        nlpEntitiesList.length > 0;

      const postBridgeFaqs =
        postBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];

      seo = {
        statusCode: 200,
        title: matchedBlog.seoTitle
          ? String(matchedBlog.seoTitle).trim()
          : postBridge?.seoTitle || `${matchedBlog.title} | University Tutors`,
        description,
        keywords: allMetaKeywords.length > 0 ? allMetaKeywords : undefined,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'article',
        ogImage: blogImage,
        hreflangLinks: blogHreflangs,
        htmlLang: blogLang,
        htmlDir: langMeta.dir,
        structuredData: [
          articleSchema,
          breadcrumbSchema,
          ...(postBridgeFaqs.length ? [buildFaqSchema(postBridgeFaqs)] : []),
        ],
        initialClientData: { routeType: 'blog-post', blog: matchedBlog, language: blogLang },
        mainHtml: `
          <article class="preboot-article" lang="${escapeHtml(blogLang)}" dir="${escapeHtml(langMeta.dir)}">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb">
              <a href="/">Home</a> / <a href="/blog">Academic Blog</a> / <span>${escapeHtml(matchedBlog.category || 'Study Guide')}</span>
            </nav>
            <p class="preboot-eyebrow">${escapeHtml(matchedBlog.category || 'Study Guide')} &bull; ${escapeHtml(langMeta.nativeLabel)} &bull; ${escapeHtml(matchedBlog.author || 'University Tutors Editorial Team')}</p>
            <h1>${escapeHtml(matchedBlog.title)}</h1>
            <div class="preboot-prose">
              ${markdownToSimpleHtml(matchedBlog.content || '')}
            </div>
            ${renderKeywordBridgeSsrHtml(postBridge)}
            ${
              postBridgeFaqs.length
                ? renderFaqSectionHtml('Frequently Asked Questions', postBridgeFaqs)
                : ''
            }
            ${
              hasSeoSection
                ? `
            <section class="preboot-section" aria-label="Article SEO Keywords and Semantic Entities">
              <h2>Related Academic Topics &amp; Semantic Concepts</h2>
              <div class="preboot-grid">
                ${shortTailKws.length ? `<div class="preboot-card"><h3>Short-Tail Keywords</h3><ul>${shortTailKws.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul></div>` : ''}
                ${longTailKws.length ? `<div class="preboot-card"><h3>Long-Tail Keywords</h3><ul>${longTailKws.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul></div>` : ''}
                ${lsiKws.length ? `<div class="preboot-card"><h3>LSI Keywords</h3><ul>${lsiKws.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul></div>` : ''}
                ${nlpEntitiesList.length ? `<div class="preboot-card"><h3>NLP Academic Entities</h3><ul>${nlpEntitiesList.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul></div>` : ''}
              </div>
            </section>`
                : ''
            }
            <aside class="preboot-section" aria-label="Related Study Guides">
              <h2>Related Academic Study Guides</h2>
              <div class="preboot-links-wrap">
                ${relatedBlogs
                  .map(
                    (rb) =>
                      `<a href="${escapeHtml(getBlogCanonicalPath(rb))}">${escapeHtml(rb.title)}</a>`
                  )
                  .join('')}
                <a href="/blog">All Study Guides</a>
                <a href="/services/essay-reference-checks">Essay &amp; Reference Checks</a>
                <a href="/tools/citation-generator">Free Citation Generator</a>
              </div>
            </aside>
            <section class="preboot-section">
              <h2>Connect with Verified Subject Tutors</h2>
              ${renderTutorCardsHtml(relatedTutors, slugMap)}
            </section>
          </article>
        `,
      };
    } else {
      seo = buildNotFoundSeo(normalizedPath, 'blog');
    }
  }

  // 4. Tutors Directory (/tutors with HTML pagination /tutors?page=N; filtered query states -> noindex, nofollow)
  if (!seo && lowerPath === '/tutors') {
    const { allTutors } = await loadMergedPublicTutorCatalog({ activeOnly: true });
    const rawPageParam = Number.parseInt(queryParams.get('page') || '1', 10);
    const totalPages = Math.max(1, Math.ceil(allTutors.length / TUTORS_PER_SSR_PAGE));
    const requestedPage =
      Number.isFinite(rawPageParam) && rawPageParam >= 1 ? Math.min(rawPageParam, totalPages) : 1;
    const startIdx = (requestedPage - 1) * TUTORS_PER_SSR_PAGE;
    const pageSlice = allTutors.slice(startIdx, startIdx + TUTORS_PER_SSR_PAGE);
    const canonicalUrl =
      requestedPage > 1 && !isFilteredQuery
        ? `${CANONICAL_BASE_URL}/tutors?page=${requestedPage}`
        : `${CANONICAL_BASE_URL}/tutors`;

    const listSchema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name:
        requestedPage > 1
          ? `Verified University Tutors Directory — Page ${requestedPage}`
          : 'Verified University Tutors Directory',
      url: canonicalUrl,
      description: 'Browse verified university tutors across STEM, essays, coursework, and test prep.',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: pageSlice.map((t, idx) => ({
          '@type': 'ListItem',
          position: startIdx + idx + 1,
          url: `${CANONICAL_BASE_URL}/tutor/${encodeURIComponent(t.slug || getTutorCanonicalSlug(t))}`,
          name: t.name,
        })),
      },
    };
    const breadcrumbSchema = buildBreadcrumbSchema([
      { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
      { name: 'Find Verified Tutors', url: `${CANONICAL_BASE_URL}/tutors` },
    ]);

    const directoryRobots = isFilteredQuery ? 'noindex, nofollow' : INDEX_FOLLOW_DIRECTIVE;
    const directoryXRobots = isFilteredQuery ? 'noindex, nofollow' : undefined;
    const paginationLinks = isFilteredQuery
      ? undefined
      : {
          prev:
            requestedPage > 1
              ? requestedPage === 2
                ? `${CANONICAL_BASE_URL}/tutors`
                : `${CANONICAL_BASE_URL}/tutors?page=${requestedPage - 1}`
              : undefined,
          next:
            requestedPage < totalPages
              ? `${CANONICAL_BASE_URL}/tutors?page=${requestedPage + 1}`
              : undefined,
        };

    seo = {
      statusCode: 200,
      title:
        requestedPage > 1
          ? `Verified University Tutors — Page ${requestedPage} of ${totalPages}`
          : 'Find Verified University Tutors (500+ Experts)',
      description:
        'Browse 500+ vetted PhD and Master’s university tutors across Calculus, Organic Chemistry, Coding, Nursing & Essay Writing with transparent rates.',
      canonicalUrl,
      preserveCanonicalQuery: requestedPage > 1 && !isFilteredQuery,
      paginationLinks,
      robots: directoryRobots,
      xRobotsTag: directoryXRobots,
      ogType: 'website',
      ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
      structuredData: [listSchema, breadcrumbSchema],
      mainHtml: buildTutorsDirectoryMainHtml(allTutors, requestedPage),
    };
  }

  // 5. Country Online Tutoring Pages (/online-tutoring-<slug>)
  if (!seo && lowerPath.startsWith('/online-tutoring-')) {
    const slug = lowerPath.replace('/online-tutoring-', '');
    const pageData = COUNTRY_ONLINE_TUTORING_PAGES[slug];
    if (pageData) {
      const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
      const regionalTutors = pickRelatedTutors(
        allTutors,
        null,
        [pageData.countryName, ...(pageData.citiesList || []).slice(0, 6)],
        6
      );
      const canonicalUrl = `${CANONICAL_BASE_URL}/online-tutoring-${slug}`;
      const description = clipMetaDescription(pageData.paragraphs?.[0] || pageData.h1 || '');
      const countryFaqs = [
        {
          q: `Are University Tutors aligned with ${pageData.countryName} university curricula and grading standards?`,
          a: `Yes. Our verified mentors support ${pageData.countryName} university modules, lab reports, citations, and exam rubrics with 1-on-1 live guidance tailored to local degree standards.`,
        },
        {
          q: `Which cities and campuses in ${pageData.countryName} are covered?`,
          a: `Students across ${pageData.countryName}${pageData.citiesList?.length ? ` including ${pageData.citiesList.slice(0, 8).join(', ')}` : ''} connect 100% online with live whiteboards and flexible local time-zone scheduling.`,
        },
        {
          q: `How does milestone escrow work for ${pageData.countryName} students?`,
          a: `Every tutoring package and coursework milestone is held securely in escrow and only released after you confirm satisfaction with your session or academic feedback.`,
        },
      ];
      const serviceSchema = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: pageData.h1,
        description,
        provider: {
          '@type': 'EducationalOrganization',
          name: 'University Tutors',
          url: `${CANONICAL_BASE_URL}/`,
        },
        areaServed: pageData.countryName,
        url: canonicalUrl,
      };
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Services', url: `${CANONICAL_BASE_URL}/services` },
        { name: `${pageData.countryName} Online Tutoring`, url: canonicalUrl },
      ]);

      seo = {
        statusCode: 200,
        title: pageData.seoTitle || `${pageData.h1} | University Tutors`,
        description,
        keywords: [
          ...pageData.seoKeywords.shortTail,
          ...pageData.seoKeywords.lsi,
        ],
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        hreflangLinks: buildRegionalHreflangLinks('online-tutoring', CANONICAL_BASE_URL),
        structuredData: [serviceSchema, breadcrumbSchema, buildFaqSchema(countryFaqs)],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/services">Services</a> / <span>${escapeHtml(pageData.countryName)} Online Tutoring</span></nav>
            <h1>${escapeHtml(pageData.h1)}</h1>
            <p class="preboot-lead">${escapeHtml(pageData.pathwaysTitle || description)}</p>
            ${(pageData.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
            ${
              pageData.citiesList?.length
                ? `<section class="preboot-section"><h2>University Cities Supported Across ${escapeHtml(pageData.countryName)}</h2><p>${escapeHtml(pageData.citiesList.join(' · '))}</p></section>`
                : ''
            }
            <section class="preboot-section">
              <h2>Featured Verified Tutors Serving ${escapeHtml(pageData.countryName)}</h2>
              ${renderTutorCardsHtml(regionalTutors, slugMap)}
            </section>
            ${renderFaqSectionHtml(`${pageData.countryName} Online Tutoring FAQs`, countryFaqs)}
            ${renderRegionalSeoKeywordsSsrHtml({
              heading: `Related Academic Search Topics & Study Resources in ${pageData.countryName}`,
              countryName: pageData.countryName,
              currencyNote: `${pageData.currencyCode} Pricing • ${pageData.hourlyRateDisplay}`,
              bilingualNote: pageData.bilingualSupportNote,
              clusters: pageData.seoKeywords,
              contextualLinks: [
                { label: `Assignment Guidance ${pageData.countryName}`, href: `/assignment-guidance-${slug}` },
                { label: `Coursework Tutoring ${pageData.countryName}`, href: `/coursework-tutoring-${slug}` },
                { label: `Writing Tutoring ${pageData.countryName}`, href: `/writing-tutoring-${slug}` },
                { label: 'Browse All Verified Tutors', href: '/tutors' },
                { label: 'Free Citation Generator', href: '/tools/citation-generator' },
                { label: 'University Grade & GPA Converter', href: '/tools/university-grade-converter' },
              ],
            })}
            <section class="preboot-section">
              <h2>Explore Specialized ${escapeHtml(pageData.countryName)} Services &amp; Global Portals</h2>
              <div class="preboot-links-wrap">
                <a href="/assignment-guidance-${escapeHtml(slug)}">Assignment Guidance ${escapeHtml(pageData.countryName)}</a>
                <a href="/coursework-tutoring-${escapeHtml(slug)}">Coursework Tutoring ${escapeHtml(pageData.countryName)}</a>
                <a href="/writing-tutoring-${escapeHtml(slug)}">Writing Tutoring ${escapeHtml(pageData.countryName)}</a>
                <a href="/tutors">Browse All Verified Tutors</a>
                <a href="/get-a-quote">Get a Custom Quote</a>
                ${Object.values(COUNTRY_ONLINE_TUTORING_PAGES)
                  .filter((c) => c.slug !== slug)
                  .map((c) => `<a href="/online-tutoring-${escapeHtml(c.slug)}">${escapeHtml(c.countryName)} Online Tutoring</a>`)
                  .join('')}
              </div>
            </section>
          </article>
        `,
      };
    } else {
      seo = buildNotFoundSeo(normalizedPath, 'service');
    }
  }

  // 6. Services Hub, Dedicated Services (/services/*), and Specialized Services
  if (!seo && lowerPath === '/services') {
    const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
    const canonicalUrl = `${CANONICAL_BASE_URL}/services`;
    const servicesBridge = getKeywordBridgeConfig('/services');
    const servicesFaqs = servicesBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];
    const breadcrumbSchema = buildBreadcrumbSchema([
      { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
      { name: 'Academic Tutoring Services', url: canonicalUrl },
    ]);
    seo = {
      statusCode: 200,
      title: servicesBridge?.seoTitle || 'Academic Tutoring Services Hub | University Tutors',
      description:
        servicesBridge?.seoDescription ||
        'Explore 1-on-1 live tutoring, assignment guidance, 14-week coursework tracks, and essay citation review backed by milestone escrow.',
      keywords: servicesBridge?.metaKeywords,
      canonicalUrl,
      robots: INDEX_FOLLOW_DIRECTIVE,
      ogType: 'website',
      ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
      hreflangLinks: buildServicesHubHreflangLinks(CANONICAL_BASE_URL),
      structuredData: [
        DEFAULT_ORG_SCHEMA,
        breadcrumbSchema,
        ...(servicesFaqs.length ? [buildFaqSchema(servicesFaqs)] : []),
      ],
      mainHtml: `
        <article class="preboot-article">
          <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>Academic Services</span></nav>
          <h1>University Tutoring &amp; Academic Support Services</h1>
          <p class="preboot-lead">Double-vetted native academic mentorship aligned with university syllabus, rubric, and citation standards under milestone escrow protection.</p>
          <section class="preboot-section">
            <h2>Core Academic Tracks</h2>
            <div class="preboot-grid">
              ${DEDICATED_SERVICE_ROUTES.map(
                (s) => `<div class="preboot-card"><h3><a href="${escapeHtml(s.path)}">${escapeHtml(s.label)}</a></h3><p>${escapeHtml(s.seoDescription)}</p><a href="${escapeHtml(s.path)}">Explore ${escapeHtml(s.label)} &rarr;</a></div>`
              ).join('')}
            </div>
          </section>
          ${renderKeywordBridgeSsrHtml(servicesBridge)}
          ${servicesFaqs.length ? renderFaqSectionHtml('University Tutoring Services — FAQs', servicesFaqs) : ''}
          <section class="preboot-section">
            <h2>Specialized Global &amp; Regional Programs</h2>
            <div class="preboot-links-wrap">
              <a href="/assignment-guidance">Assignment Guidance</a>
              <a href="/coursework-tutoring">Coursework Tutoring</a>
              <a href="/writing-tutoring">Academic Writing &amp; Dissertation Tutoring</a>
              ${Object.values(COUNTRY_ONLINE_TUTORING_PAGES)
                .map((c) => `<a href="/online-tutoring-${escapeHtml(c.slug)}">${escapeHtml(c.countryName)} Online Tutoring</a>`)
                .join('')}
            </div>
          </section>
          <section class="preboot-section">
            <h2>Featured Verified Subject Mentors</h2>
            ${renderTutorCardsHtml(allTutors.slice(0, 6), slugMap)}
          </section>
        </article>
      `,
    };
  }

  if (!seo && lowerPath.startsWith('/services/')) {
    const dedicated = resolveDedicatedServiceRoute(lowerPath);
    if (dedicated) {
      const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
      const matchingTutors = pickRelatedTutors(allTutors, null, [dedicated.label], 6);
      const canonicalUrl = `${CANONICAL_BASE_URL}${dedicated.path}`;
      const svcBridge = getKeywordBridgeConfig(dedicated.path);
      const baseServiceFaqs = [
        {
          q: `How does ${dedicated.label} work at University Tutors?`,
          a: `Share your university syllabus, learning objectives, and schedule to get matched with a credential-verified PhD or Master's tutor for structured 1-on-1 live guidance.`,
        },
        {
          q: `Is ${dedicated.label} compliant with university academic integrity policies?`,
          a: `Yes. Every session focuses on ethical instruction, conceptual mastery, worked examples, rubric coaching, and citation accuracy so students produce authentic work with confidence.`,
        },
        {
          q: `How are payments protected for ${dedicated.label}?`,
          a: `All sessions and multi-week milestones are protected by administrator-monitored escrow, releasing funds only when you approve completed mentoring milestones.`,
        },
      ];
      const serviceFaqs = [
        ...(svcBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || []),
        ...baseServiceFaqs,
      ];
      const serviceSchema = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: dedicated.label,
        description: svcBridge?.seoDescription || dedicated.seoDescription,
        provider: {
          '@type': 'EducationalOrganization',
          name: 'University Tutors',
          url: `${CANONICAL_BASE_URL}/`,
        },
        url: canonicalUrl,
      };
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Services', url: `${CANONICAL_BASE_URL}/services` },
        { name: dedicated.label, url: canonicalUrl },
      ]);

      seo = {
        statusCode: 200,
        title: svcBridge?.seoTitle || dedicated.seoTitle,
        description: svcBridge?.seoDescription || dedicated.seoDescription,
        keywords: svcBridge?.metaKeywords,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        hreflangLinks: buildCoreServiceHreflangLinks(dedicated.path, CANONICAL_BASE_URL),
        structuredData: [serviceSchema, breadcrumbSchema, buildFaqSchema(serviceFaqs)],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/services">Services</a> / <span>${escapeHtml(dedicated.label)}</span></nav>
            <p class="preboot-eyebrow">Verified University Academic Support</p>
            <h1>${escapeHtml(dedicated.label)}</h1>
            <p class="preboot-lead">${escapeHtml(svcBridge?.seoDescription || dedicated.seoDescription)}</p>
            <section class="preboot-section">
              <h2>What Is Included in ${escapeHtml(dedicated.label)}</h2>
              <ul>
                <li><strong>Direct 1-on-1 Faculty Matching:</strong> Work with vetted PhD and Master&apos;s specialists matched to your exact course code and syllabus.</li>
                <li><strong>Interactive Whiteboard &amp; Worked Blueprints:</strong> Step-by-step concept walkthroughs, problem derivations, and rubric alignment.</li>
                <li><strong>Milestone Escrow Protection:</strong> Transparent pricing with escrow safeguards before any tuition is disbursed.</li>
              </ul>
            </section>
            ${renderKeywordBridgeSsrHtml(svcBridge)}
            <section class="preboot-section">
              <h2>Featured Tutors for ${escapeHtml(dedicated.label)}</h2>
              ${renderTutorCardsHtml(matchingTutors, slugMap)}
            </section>
            ${renderFaqSectionHtml(`${dedicated.label} — Frequently Asked Questions`, serviceFaqs)}
            <section class="preboot-section">
              <h2>Explore Related Services &amp; Free Tools</h2>
              <div class="preboot-links-wrap">
                ${DEDICATED_SERVICE_ROUTES.filter((s) => s.path !== dedicated.path)
                  .map((s) => `<a href="${escapeHtml(s.path)}">${escapeHtml(s.label)}</a>`)
                  .join('')}
                <a href="/assignment-guidance">Assignment Guidance</a>
                <a href="/coursework-tutoring">Coursework Tutoring</a>
                <a href="/writing-tutoring">Writing Tutoring</a>
                <a href="/tutors">Browse All Verified Tutors</a>
                <a href="/tools">Free Student Calculators &amp; Tools</a>
                <a href="/get-a-quote">Request a Custom Quote</a>
              </div>
            </section>
          </article>
        `,
      };
    } else {
      seo = buildNotFoundSeo(normalizedPath, 'service');
    }
  }

  if (!seo) {
    const specPage =
      SPECIALIZED_SERVICE_PAGES_MAP[lowerPath.slice(1)] ||
      SPECIALIZED_SERVICE_PAGES_MAP[lowerPath];
    if (specPage) {
      const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
      const matchingTutors = pickRelatedTutors(
        allTutors,
        null,
        [specPage.h1, specPage.countryName || '', specPage.category || ''],
        6
      );
      const canonicalPath = specPage.path || lowerPath;
      const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
      const description = clipMetaDescription(specPage.summary || specPage.h1 || '');
      const specFaqs = [
        {
          q: `Who is ${specPage.h1} designed for?`,
          a: `${specPage.h1} supports undergraduate, Master's, and doctoral students seeking structured 1-on-1 guidance, rubric review, and academic mentorship aligned with university honor codes.`,
        },
        {
          q: `Can I choose my own subject specialist for ${specPage.h1}?`,
          a: `Yes. You can review verified tutor profiles, academic degrees, hourly rates, and student reviews before booking or requesting a custom milestone quote.`,
        },
      ];
      const serviceSchema = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: specPage.h1,
        description,
        provider: {
          '@type': 'EducationalOrganization',
          name: 'University Tutors',
          url: `${CANONICAL_BASE_URL}/`,
        },
        ...(specPage.countryName ? { areaServed: specPage.countryName } : {}),
        url: canonicalUrl,
      };
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Services', url: `${CANONICAL_BASE_URL}/services` },
        { name: specPage.h1, url: canonicalUrl },
      ]);

      seo = {
        statusCode: 200,
        title: specPage.seoTitle || `${specPage.h1} | University Tutors`,
        description,
        keywords: [
          ...(specPage.seoKeywords?.shortTail || []),
          ...(specPage.seoKeywords?.lsi || []),
        ],
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        hreflangLinks: buildRegionalHreflangLinks(specPage.category, CANONICAL_BASE_URL),
        structuredData: [serviceSchema, breadcrumbSchema, buildFaqSchema(specFaqs)],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/services">Services</a> / <span>${escapeHtml(specPage.h1)}</span></nav>
            <h1>${escapeHtml(specPage.h1)}</h1>
            <p class="preboot-lead">${escapeHtml(specPage.summary || description)}</p>
            <section class="preboot-section">
              <h2>Program Highlights &amp; Academic Deliverables</h2>
              <div class="preboot-grid">
                ${(specPage.features || [])
                  .map(
                    (f) =>
                      `<div class="preboot-card"><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.description)}</p></div>`
                  )
                  .join('\n')}
              </div>
            </section>
            <section class="preboot-section">
              <h2>Verified Subject Tutors Available Now</h2>
              ${renderTutorCardsHtml(matchingTutors, slugMap)}
            </section>
            ${renderFaqSectionHtml(`Frequently Asked Questions — ${specPage.h1}`, specFaqs)}
            ${renderRegionalSeoKeywordsSsrHtml({
              heading: `Related ${specPage.badge} Topics, Queries & Student Tools`,
              countryName: specPage.countryName,
              currencyNote:
                specPage.currencyCode && specPage.hourlyRateDisplay
                  ? `${specPage.currencyCode} Pricing • ${specPage.hourlyRateDisplay}`
                  : undefined,
              bilingualNote: specPage.bilingualSupportNote,
              clusters: specPage.seoKeywords,
              contextualLinks: [
                ...(specPage.parentCountryHub
                  ? [{ label: specPage.parentCountryHub.name, href: specPage.parentCountryHub.path }]
                  : []),
                ...(specPage.siblingServices || []).map((s) => ({ label: s.name, href: s.path })),
                { label: 'Browse All Verified Tutors', href: '/tutors' },
                { label: 'Free Citation Generator', href: '/tools/citation-generator' },
                { label: 'University Grade Converter', href: '/tools/university-grade-converter' },
              ],
            })}
            <section class="preboot-section">
              <h2>Explore Related Services &amp; Regional Portals</h2>
              <div class="preboot-links-wrap">
                ${
                  specPage.parentCountryHub
                    ? `<a href="/online-tutoring-${escapeHtml(specPage.parentCountryHub.slug)}">${escapeHtml(specPage.parentCountryHub.name)}</a>`
                    : ''
                }
                ${(specPage.siblingServices || [])
                  .map((link) => `<a href="${escapeHtml(link.path)}">${escapeHtml(link.name)}</a>`)
                  .join('')}
                ${(specPage.countryExpansions || [])
                  .map(
                    (c) =>
                      `<a href="/${escapeHtml(specPage.category)}-${escapeHtml(c.slug)}">${escapeHtml(specPage.category.replace(/-/g, ' '))} ${escapeHtml(c.name)}</a>`
                  )
                  .join('')}
                <a href="/tutors">Browse All Verified Tutors</a>
                <a href="/get-a-quote">Request a Custom Quote</a>
              </div>
            </section>
          </article>
        `,
      };
    }
  }

  // 6b. Exact CSV Keyword Landing Pages (52 dedicated homework, assignment, coursework, essay/tool & writing guide pages)
  if (!seo) {
    const kwPage = getCsvKeywordPage(lowerPath);
    if (kwPage) {
      const canonicalUrl = `${CANONICAL_BASE_URL}${kwPage.path}`;
      const kwFaqs = kwPage.faqs.map((f) => ({ q: f.question, a: f.answer }));
      const guidePublishedIso = '2026-09-15T00:00:00.000Z';
      const guideModifiedIso = '2026-12-29T00:00:00.000Z';
      const mainSchema =
        kwPage.pageKind === 'guide'
          ? {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: kwPage.h1,
              description: kwPage.seoDescription,
              url: canonicalUrl,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': canonicalUrl,
              },
              image: [`${CANONICAL_BASE_URL}/logo.webp`],
              datePublished: guidePublishedIso,
              dateModified: guideModifiedIso,
              author: {
                '@type': 'Organization',
                name: 'University Tutors Editorial Team',
                url: `${CANONICAL_BASE_URL}/`,
              },
              publisher: {
                '@type': 'Organization',
                name: 'University Tutors',
                url: `${CANONICAL_BASE_URL}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${CANONICAL_BASE_URL}/logo.webp`,
                },
              },
            }
          : {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: kwPage.h1,
              description: kwPage.seoDescription,
              url: canonicalUrl,
              provider: {
                '@type': 'EducationalOrganization',
                name: 'University Tutors',
                url: `${CANONICAL_BASE_URL}/`,
              },
            };
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: kwPage.parentHub.label, url: `${CANONICAL_BASE_URL}${kwPage.parentHub.href}` },
        { name: kwPage.h1, url: canonicalUrl },
      ]);
      const relatedLinks = kwPage.relatedSlugs
        .map((s) => getCsvKeywordPage(s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      seo = {
        statusCode: 200,
        title: kwPage.seoTitle,
        description: kwPage.seoDescription,
        keywords: [kwPage.primaryKeyword, ...kwPage.secondaryKeywords],
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: kwPage.pageKind === 'guide' ? 'article' : 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        structuredData: [mainSchema, breadcrumbSchema, buildFaqSchema(kwFaqs)],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="${escapeHtml(kwPage.parentHub.href)}">${escapeHtml(kwPage.parentHub.label)}</a> / <span>${escapeHtml(kwPage.h1)}</span></nav>
            <h1>${escapeHtml(kwPage.h1)}</h1>
            ${
              kwPage.pageKind === 'guide'
                ? `<p class="preboot-meta-strip"><span>Published <time datetime="2026-09-15">September 15, 2026</time></span><span>Updated <time datetime="2026-12-29">December 29, 2026</time></span><span>By University Tutors Editorial Team</span></p>`
                : ''
            }
            ${kwPage.heroIntro.map((p) => `<p class="preboot-lead">${escapeHtml(p)}</p>`).join('\n')}
            <section class="preboot-section">
              <h2>${escapeHtml(kwPage.overviewHeading)}</h2>
              ${kwPage.overviewParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
            </section>
            <section class="preboot-section">
              <h2>${escapeHtml(kwPage.topicsHeading)}</h2>
              <div class="preboot-grid">
                ${kwPage.topics
                  .map(
                    (t) =>
                      `<div class="preboot-card"><h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.detail)}</p></div>`
                  )
                  .join('\n')}
              </div>
            </section>
            ${
              kwPage.exampleBox
                ? `<section class="preboot-section">
                    <h2>${escapeHtml(kwPage.exampleBox.title)}</h2>
                    <ul>
                      ${kwPage.exampleBox.items
                        .map(
                          (item) =>
                            `<li><strong>${escapeHtml(item.tag)}:</strong> ${escapeHtml(item.text)}</li>`
                        )
                        .join('\n')}
                    </ul>
                  </section>`
                : ''
            }
            <section class="preboot-section">
              <h2>${escapeHtml(kwPage.stepsHeading)}</h2>
              <ol>
                ${kwPage.steps
                  .map(
                    (s) =>
                      `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`
                  )
                  .join('\n')}
              </ol>
              <p>${escapeHtml(kwPage.integrityNote)}</p>
            </section>
            ${renderFaqSectionHtml(`Frequently Asked Questions — ${kwPage.h1}`, kwFaqs)}
            <section class="preboot-section">
              <h2>Related Guides &amp; Tutoring Hubs</h2>
              <div class="preboot-links-wrap">
                <a href="${escapeHtml(kwPage.parentHub.href)}">${escapeHtml(kwPage.parentHub.label)}</a>
                ${
                  kwPage.toolLink
                    ? `<a href="${escapeHtml(kwPage.toolLink.href)}">${escapeHtml(kwPage.toolLink.label)}</a>`
                    : ''
                }
                ${relatedLinks
                  .map((rel) => `<a href="${escapeHtml(rel.path)}">${escapeHtml(rel.h1)}</a>`)
                  .join('')}
                <a href="/online-tutoring-usa">USA Online Tutoring</a>
                <a href="/online-tutoring-uk">UK Online Tutoring</a>
                <a href="/online-tutoring-australia">Australia Online Tutoring</a>
                <a href="/get-a-quote">Request a Custom Quote</a>
              </div>
            </section>
          </article>
        `,
      };
    }
  }

  // 7. Tools Hub, Category Hubs, and Individual Tool Pages (/tools/*; unknown /tools/* -> HTTP 404)
  if (!seo && (lowerPath === '/tools' || lowerPath.startsWith('/tools/'))) {
    if (lowerPath === '/tools') {
      const canonicalUrl = `${CANONICAL_BASE_URL}/tools`;
      const toolsHubBridge = getKeywordBridgeConfig('/tools');
      const toolsHubFaqs = toolsHubBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Free Student Tools', url: canonicalUrl },
      ]);
      seo = {
        statusCode: 200,
        title:
          toolsHubBridge?.seoTitle ||
          'Free Online Student Tools Suite — PDF, Citations, STEM & GPA | University Tutors',
        description:
          toolsHubBridge?.seoDescription ||
          'Free, 100% private browser-based academic & STEM calculators for university students: Computer Science, Math solvers, Biology & Chemistry labs, PDF tools, Citations & GPA.',
        keywords: toolsHubBridge?.metaKeywords,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        structuredData: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Free University Student Tools Suite',
            url: canonicalUrl,
            description: `${TOOLS_SEO_META_LIST.length} free 100% browser-local academic utilities and STEM calculators.`,
          },
          breadcrumbSchema,
          ...(toolsHubFaqs.length ? [buildFaqSchema(toolsHubFaqs)] : []),
        ],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>Free Student Tools</span></nav>
            <h1>Free Online Student Tools &amp; STEM Calculators Suite (${TOOLS_SEO_META_LIST.length} Tools)</h1>
            <p class="preboot-lead">100% client-side, instant academic calculators for Grammar Check &amp; Academic Paraphrasing, Computer Science, Mathematics, Biology, Chemistry, Citations, PDFs, and University Grade Conversion.</p>
            <div class="preboot-links-wrap">
              <a href="/tools/academic-paraphraser">Free Grammar Check &amp; Academic Paraphraser</a>
              <a href="/tools/computer-science">Computer Science &amp; Programming Suite (10 Tools)</a>
              <a href="/tools/math">University Math &amp; Statistics Suite (27 Tools)</a>
              <a href="/tools/biology">Biology &amp; Genetics Calculators (14 Tools)</a>
              <a href="/tools/chemistry">Chemistry &amp; Spectroscopy Solvers (16 Tools)</a>
            </div>
            ${renderKeywordBridgeSsrHtml(toolsHubBridge)}
            <section class="preboot-section">
              <h2>Complete Directory of Free Student Tools</h2>
              <div class="preboot-grid">
                ${TOOLS_SEO_META_LIST.map(
                  (t) => `<div class="preboot-card"><h3><a href="${escapeHtml(t.path)}">${escapeHtml(t.title)}</a></h3><p>${escapeHtml(t.summary)}</p></div>`
                ).join('')}
              </div>
            </section>
            ${toolsHubFaqs.length ? renderFaqSectionHtml('Free Student Tools — Frequently Asked Questions', toolsHubFaqs) : ''}
            <section class="preboot-section">
              <h2>Need 1-on-1 Help With Your Coursework?</h2>
              <div class="preboot-links-wrap">
                <a href="/tutors">Browse Verified STEM &amp; Writing Tutors</a>
                <a href="/services/1-on-1-live-tutoring">1-on-1 Live Tutoring</a>
                <a href="/services/assignment-guidance">Assignment Guidance</a>
                <a href="/blog">Academic Study Guides</a>
              </div>
            </section>
          </article>
        `,
      };
    } else if (
      lowerPath === '/tools/computer-science' ||
      lowerPath === '/tools/math' ||
      lowerPath === '/tools/biology' ||
      lowerPath === '/tools/chemistry'
    ) {
      const catLabel = lowerPath.endsWith('/computer-science')
        ? 'Computer Science'
        : lowerPath.endsWith('/math')
          ? 'Mathematics'
          : lowerPath.endsWith('/biology')
            ? 'Biology'
            : 'Chemistry';
      const titleMap: Record<string, string> = {
        '/tools/computer-science': 'Free Computer Science & Programming Student Tools (10 Tools) | University Tutors',
        '/tools/math': 'Free University Mathematics & Statistics Calculators (27 Tools) | University Tutors',
        '/tools/biology': 'Free Biology, Genetics & Molecular Lab Calculators (14 Tools) | University Tutors',
        '/tools/chemistry': 'Free Chemistry, Stoichiometry & Spectroscopy Calculators (16 Tools) | University Tutors',
      };
      const descMap: Record<string, string> = {
        '/tools/computer-science':
          '10 free 100% browser-based Computer Science tools: SQL Query Playground, Boolean Truth Table & Logic Gates, Binary/IEEE 754 Converter, Sorting & BST Visualizers, CIDR Subnet Calculator, Regex Debugger, Big-O Analyzer, Diff Checker & JWT Inspector.',
        '/tools/math':
          '27 free interactive browser-based Mathematics & Statistics solvers: Calculus derivatives, Riemann integrals, Matrix RREF, Eigenvalues, Hypothesis Testing & ODEs.',
        '/tools/biology':
          '14 free interactive browser-based Biology calculators: Punnett Square, DNA/RNA/Protein Translator, PCR Master Mix, CRISPR gRNA & Agarose Gel Simulator.',
        '/tools/chemistry':
          '16 free interactive browser-based Chemistry calculators: Periodic Table, Molar Mass, Equation Balancer, Limiting Reagent, Buffer pH & IR/NMR Lookup.',
      };
      const matchingTools =
        lowerPath === '/tools/computer-science'
          ? TOOLS_SEO_META_LIST.filter((t) => t.category === 'Computer Science')
          : TOOLS_SEO_META_LIST.filter((t) => t.path.startsWith(lowerPath + '/'));
      const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
      const subjectTutors = pickRelatedTutors(allTutors, null, [catLabel], 6);
      const hubKeywords = lowerPath === '/tools/computer-science' ? CS_HUB_KEYWORDS : undefined;
      const canonicalUrl = `${CANONICAL_BASE_URL}${lowerPath}`;
      const breadcrumbSchema = buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
        { name: 'Free Student Tools', url: `${CANONICAL_BASE_URL}/tools` },
        { name: `${catLabel} Tools`, url: canonicalUrl },
      ]);

      seo = {
        statusCode: 200,
        title: titleMap[lowerPath],
        description: descMap[lowerPath],
        keywords: hubKeywords,
        canonicalUrl,
        robots: INDEX_FOLLOW_DIRECTIVE,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        structuredData: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: titleMap[lowerPath],
            url: canonicalUrl,
            description: descMap[lowerPath],
            ...(hubKeywords ? { keywords: hubKeywords.join(', ') } : {}),
          },
          breadcrumbSchema,
        ],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/tools">Free Tools</a> / <span>${escapeHtml(catLabel)}</span></nav>
            <h1>Free University ${escapeHtml(catLabel)} Calculators &amp; Lab Simulators</h1>
            <p class="preboot-lead">${escapeHtml(descMap[lowerPath])}</p>
            <div class="preboot-grid">
              ${matchingTools
                .map(
                  (t) => `<div class="preboot-card"><h2><a href="${escapeHtml(t.path)}">${escapeHtml(t.title)}</a></h2><p>${escapeHtml(t.summary)}</p></div>`
                )
                .join('')}
            </div>
            <section class="preboot-section">
              <h2>Verified ${escapeHtml(catLabel)} University Tutors</h2>
              ${renderTutorCardsHtml(subjectTutors, slugMap)}
            </section>
            ${
              hubKeywords?.length
                ? `<section class="preboot-section"><h2>Popular ${escapeHtml(catLabel)} Student Search Topics</h2><div class="preboot-links-wrap">${hubKeywords
                    .map((kw) => `<span>${escapeHtml(kw)}</span>`)
                    .join(' · ')}</div></section>`
                : ''
            }
          </article>
        `,
      };
    } else {
      const toolMeta = TOOLS_SEO_META_BY_PATH[lowerPath];
      if (toolMeta) {
        const canonicalUrl = `${CANONICAL_BASE_URL}${toolMeta.path}`;
        const related = TOOLS_SEO_META_LIST.filter(
          (t) => t.path !== toolMeta.path && t.category === toolMeta.category
        ).slice(0, 8);
        const { allTutors, slugMap } = await loadMergedPublicTutorCatalog({ activeOnly: true });
        const subjectTutors = pickRelatedTutors(allTutors, null, [toolMeta.category, toolMeta.title], 4);
        const categoryHub = getToolHubForSubject(toolMeta.category);
        const breadcrumbSchema = buildBreadcrumbSchema([
          { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
          { name: 'Free Student Tools', url: `${CANONICAL_BASE_URL}/tools` },
          ...(categoryHub.path !== '/tools'
            ? [{ name: `${toolMeta.category} Tools`, url: `${CANONICAL_BASE_URL}${categoryHub.path}` }]
            : []),
          { name: toolMeta.title, url: canonicalUrl },
        ]);

        const toolH1 = toolMeta.h1 || toolMeta.title;
        const toolLead = toolMeta.valueProp || toolMeta.seoDescription;
        const toolBridge = getKeywordBridgeConfig(toolMeta.path);
        const mappedFaqs = toolMeta.faqs?.length
          ? toolMeta.faqs.map((f) => ({ q: f.question, a: f.answer }))
          : [];
        const toolStructuredData: Record<string, any>[] = [
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: toolH1,
            url: canonicalUrl,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'All',
            description: toolMeta.seoDescription,
            ...(toolMeta.keywords?.length ? { keywords: toolMeta.keywords.join(', ') } : {}),
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          breadcrumbSchema,
          ...(mappedFaqs.length ? [buildFaqSchema(mappedFaqs)] : []),
        ];

        seo = {
          statusCode: 200,
          title: toolMeta.seoTitle,
          description: clipMetaDescription(toolMeta.seoDescription),
          keywords: toolMeta.keywords,
          canonicalUrl,
          robots: INDEX_FOLLOW_DIRECTIVE,
          ogType: 'website',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: toolStructuredData,
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/tools">Free Tools</a>${categoryHub.path !== '/tools' ? ` / <a href="${escapeHtml(categoryHub.path)}">${escapeHtml(toolMeta.category)}</a>` : ''} / <span>${escapeHtml(toolMeta.title)}</span></nav>
              <h1>${escapeHtml(toolH1)}</h1>
              <p class="preboot-lead">${escapeHtml(toolLead)}</p>
              ${renderKeywordBridgeSsrHtml(toolBridge)}
              ${
                mappedFaqs.length
                  ? renderFaqSectionHtml('Frequently Asked Questions', mappedFaqs)
                  : `<p>${escapeHtml(toolMeta.summary)}</p>`
              }
              ${
                toolMeta.serviceCta
                  ? `<section class="preboot-section"><h2>${escapeHtml(toolMeta.serviceCta.heading)}</h2><p>${escapeHtml(toolMeta.serviceCta.subtext)}</p><p><a href="${escapeHtml(toolMeta.serviceCta.href)}">${escapeHtml(toolMeta.serviceCta.buttonLabel)}</a></p></section>`
                  : ''
              }
              ${
                toolMeta.keywords?.length
                  ? `<section class="preboot-section"><h2>Relevant Search Topics</h2><p>${toolMeta.keywords.map((k) => escapeHtml(k)).join(' · ')}</p></section>`
                  : ''
              }
              <section class="preboot-section">
                <h2>Related ${escapeHtml(toolMeta.category)} Tools &amp; Services</h2>
                <div class="preboot-links-wrap">
                  <a href="/tools">All Student Tools</a>
                  <a href="${escapeHtml(categoryHub.path)}">${escapeHtml(categoryHub.label)}</a>
                  <a href="/services/1-on-1-live-tutoring">1-on-1 Live Tutoring</a>
                  <a href="/services/assignment-guidance">Assignment Guidance</a>
                  <a href="/tutors">Find a ${escapeHtml(toolMeta.category)} Tutor</a>
                  ${related.map((r) => `<a href="${escapeHtml(r.path)}">${escapeHtml(r.title)}</a>`).join('')}
                </div>
              </section>
              <section class="preboot-section">
                <h2>Verified ${escapeHtml(toolMeta.category)} Tutors</h2>
                ${renderTutorCardsHtml(subjectTutors, slugMap)}
              </section>
            </article>
          `,
        };
      } else {
        seo = buildNotFoundSeo(normalizedPath, 'tool');
      }
    }
  }

  // 8. Canonical Public Static Pages
  if (!seo) {
    const staticRoutes: Record<
      string,
      { canonicalPath: string; title: string; description: string; h1: string; body: string }
    > = {
      '/about': {
        canonicalPath: '/about',
        title: 'About University Tutors — Ethical Academic Mentorship',
        description:
          'Learn how University Tutors connects students with vetted Oxford, Ivy League & global faculty for 1-on-1 ethical mentorship protected by escrow.',
        h1: 'About University Tutors: Ethical Global Academic Mentorship',
        body: 'Founded by university advisors and graduate mentors, University Tutors ensures transparent transcript verification, 1-on-1 live guidance, and milestone escrow safety.',
      },
      '/faqs': {
        canonicalPath: '/faqs',
        title: 'Frequently Asked Questions (FAQs) | University Tutors',
        description:
          'Answers on tutor credential verification, milestone escrow payments, ethical tutoring policies, revisions, and scheduling on University Tutors.',
        h1: 'Frequently Asked Questions — University Tutors',
        body: 'Everything students and parents need to know about transcript vetting, milestone escrow payments, academic integrity standards, and refund guarantees.',
      },
      '/contact': {
        canonicalPath: '/contact',
        title: 'Contact 24/7 Academic Advising Team | University Tutors',
        description:
          'Reach our 24/7 human academic advising desk for syllabus consultations, custom tutor matching, escrow support, or institutional questions.',
        h1: 'Contact Our 24/7 Human Academic Advising Team',
        body: 'Email support@university-tutors.com for round-the-clock syllabus consultations, verified tutor matching, and milestone escrow support.',
      },
      '/get-a-quote': {
        canonicalPath: '/get-a-quote',
        title: 'Get a Free Tutoring & Coursework Quote | University Tutors',
        description:
          'Request a custom milestone quote from vetted PhD and Master’s university tutors with zero upfront fees and 100% escrow protection.',
        h1: 'Request a Custom University Tutoring Milestone Quote',
        body: 'Submit your syllabus, subject, and timeline to receive fair, customized quotes directly from qualified mentors under milestone escrow protection.',
      },
      '/earn$2000': {
        canonicalPath: '/earn$2000',
        title: 'Affiliate Program — Earn $2,000/Mo | University Tutors',
        description:
          'Share your personal University Tutors referral link with classmates. They get 10% off their first booking, and you earn up to 15% recurring commission.',
        h1: 'Earn Up to $2,000/Month as a University Tutors Partner',
        body: 'Join the University Tutors Affiliate & Referral Program for free, calculate your monthly recurring commissions, and track payouts in real time.',
      },
      '/myuniversity': {
        canonicalPath: '/myuniversity',
        title: 'Universities Directory: Coursework Help & Tutoring',
        description:
          'Find your university for 1-on-1 coursework help, tutoring & assignment support across 54+ online universities, Canvas, Blackboard & Moodle courses.',
        h1: 'Online Universities: Coursework Help, Tutoring & Assignment Support',
        body: 'Dedicated 1-on-1 tutoring and milestone guidance tailored to students enrolled in accelerated 5-, 6-, and 8-week online university degree programs.',
      },
      '/privacy': {
        canonicalPath: '/privacy',
        title: 'Privacy Policy & GDPR Data Disclosure | University Tutors',
        description:
          'Read how University Tutors protects student and tutor personal data, encryption standards, GDPR compliance, and confidentiality.',
        h1: 'Privacy Policy & GDPR Data Compliance',
        body: 'University Tutors enforces strict data minimization, TLS/SSL encryption, and GDPR/CCPA rights across all tutoring sessions and document uploads.',
      },
      '/terms': {
        canonicalPath: '/terms',
        title: 'Terms of Service & Escrow Agreement | University Tutors',
        description:
          'Review our Terms of Service, milestone escrow payment guarantee, academic integrity policy, and student refund protections.',
        h1: 'Terms of Service & Milestone Escrow Guarantee',
        body: 'All tuition payments are held safely in administrator-monitored escrow and only disbursed after student approval.',
      },
      '/google-disclosure': {
        canonicalPath: '/google-disclosure',
        title: 'Google OAuth & API Data Usage Disclosure | University Tutors',
        description:
          'Transparent disclosure of how University Tutors handles Google Sign-In identity verification and Google API user data compliance.',
        h1: 'Google OAuth & User Data Protection Disclosure',
        body: 'Details on limited Google profile data used strictly for authenticated sign-in, session security, and account ownership verification.',
      },
      '/data-deletion': {
        canonicalPath: '/data-deletion',
        title: 'User Data Deletion Instructions | University Tutors',
        description:
          'Step-by-step instructions to request permanent deletion of your University Tutors account and personal records under GDPR & Meta standards.',
        h1: 'User Account & Data Deletion Instructions',
        body: 'Follow these transparent instructions to submit an immediate, verifiable data deletion request to our privacy compliance team.',
      },
    };

    const staticMatch = staticRoutes[lowerPath];
    if (staticMatch) {
      const canonicalUrl = `${CANONICAL_BASE_URL}${staticMatch.canonicalPath}`;
      const staticBridge = getKeywordBridgeConfig(staticMatch.canonicalPath);
      const staticFaqs = staticBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];
      const isUniVariantQuery =
        lowerPath === '/myuniversity' && hasUniversityDuplicateQueryParams(queryParams);
      const isNoindexQuery = isFilteredQuery || isUniVariantQuery;
      const breadcrumbSchema =
        lowerPath === '/myuniversity'
          ? buildUniversityBreadcrumbSchema({})
          : buildBreadcrumbSchema([
              { name: 'Home', url: `${CANONICAL_BASE_URL}/` },
              { name: staticMatch.h1, url: canonicalUrl },
            ]);
      seo = {
        statusCode: 200,
        title: staticBridge?.seoTitle || staticMatch.title,
        description: staticBridge?.seoDescription || staticMatch.description,
        keywords: staticBridge?.metaKeywords,
        canonicalUrl,
        robots: isNoindexQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
        xRobotsTag: isNoindexQuery ? 'noindex, follow' : undefined,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        structuredData: [
          {
            '@context': 'https://schema.org',
            '@type': lowerPath === '/faqs' ? 'FAQPage' : 'WebPage',
            name: staticMatch.h1,
            url: canonicalUrl,
            description: staticBridge?.seoDescription || staticMatch.description,
          },
          breadcrumbSchema,
          ...(staticFaqs.length ? [buildFaqSchema(staticFaqs)] : []),
        ],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <span>${escapeHtml(lowerPath === '/myuniversity' ? 'Universities' : staticMatch.h1)}</span></nav>
            <h1>${escapeHtml(staticMatch.h1)}</h1>
            <p class="preboot-lead">${escapeHtml(staticBridge?.seoDescription || staticMatch.description)}</p>
            <p>${escapeHtml(staticMatch.body)}</p>
            ${
              lowerPath === '/myuniversity'
                ? `<section class="preboot-section">
                    <h2>Supported Online Universities</h2>
                    <div class="preboot-links-wrap">
                      <a href="/myuniversity/massey-university-distance-learning">Massey University Distance Learning</a>
                      ${UNIVERSITIES_DATA.map(
                        (u) => `<a href="/myuniversity/${escapeHtml(u.slug)}">${escapeHtml(u.name)}</a>`
                      ).join('')}
                    </div>
                  </section>`
                : ''
            }
            ${renderKeywordBridgeSsrHtml(staticBridge)}
            ${staticFaqs.length ? renderFaqSectionHtml('Frequently Asked Questions', staticFaqs) : ''}
            <div class="preboot-cta-row">
              <a href="/tutors" class="preboot-btn-primary">Browse Verified Tutors</a>
              <a href="/services" class="preboot-btn-secondary">Academic Services</a>
              <a href="/blog" class="preboot-btn-secondary">Read Study Guides</a>
              <a href="/tools" class="preboot-btn-secondary">Free Student Tools</a>
            </div>
          </article>
        `,
      };
    }

    const isUniDuplicateQuery =
      isFilteredQuery || hasUniversityDuplicateQueryParams(queryParams);

    // 8a-ii. Dedicated Massey University Distance Learning landing page
    if (!seo && lowerPath === MASSEY_DISTANCE_SEO.path) {
      const canonicalPath = MASSEY_DISTANCE_SEO.path;
      const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
      const breadcrumbSchema = buildUniversityBreadcrumbSchema({
        universityName: 'Massey University Distance Learning',
        universitySlug: 'massey-university-distance-learning',
      });
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: MASSEY_DISTANCE_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      };
      seo = {
        statusCode: 200,
        title: MASSEY_DISTANCE_SEO.title,
        description: MASSEY_DISTANCE_SEO.description,
        canonicalUrl,
        robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
        xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
        ogType: 'website',
        ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
        structuredData: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: MASSEY_DISTANCE_SEO.h1,
            url: canonicalUrl,
            description: MASSEY_DISTANCE_SEO.description,
            about: {
              '@type': 'CollegeOrUniversity',
              name: 'Massey University',
            },
          },
          breadcrumbSchema,
          faqSchema,
        ],
        mainHtml: `
          <article class="preboot-article">
            <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <span>Massey University Distance Learning</span></nav>
            <h1>${escapeHtml(MASSEY_DISTANCE_SEO.h1)}</h1>
            <p class="preboot-lead">${escapeHtml(MASSEY_DISTANCE_SEO.lead)}</p>
            ${renderUniversityHelpCtaHtml({
              contextLabel: 'Massey University Distance Learning',
              universityName: 'Massey University',
              sourcePath: canonicalPath,
            })}
            <h2>Common Massey Distance Learning Papers</h2>
            <ul>
              ${MASSEY_DISTANCE_PAPERS.map(
                (p) =>
                  `<li><a href="${escapeHtml(p.href || '/myuniversity/massey-university')}">${escapeHtml(p.code)} — ${escapeHtml(p.title)}</a> (${escapeHtml(p.college)}): ${escapeHtml(p.deliverables)}</li>`
              ).join('')}
            </ul>
            <h2>Free Study Tools for Massey Distance Students</h2>
            <ul>
              <li><a href="/tools/university-grade-converter">University Grade &amp; GPA Converter</a></li>
              <li><a href="/tools/citation-generator">APA 7th Citation Generator</a></li>
              <li><a href="/tools/math/hypothesis-testing-suite">Hypothesis Testing Suite</a></li>
              <li><a href="/tools/chemistry/equivalent-concentration-calculator">Equivalent Concentration Calculator</a></li>
              <li><a href="/tools/chemistry/molarity-to-ppm-calculator">Molarity to ppm Calculator</a></li>
              <li><a href="/tools/chemistry/tris-buffer-calculator">Tris Buffer Calculator</a></li>
            </ul>
            <h2>Frequently Asked Questions</h2>
            ${MASSEY_DISTANCE_FAQS.map(
              (f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`
            ).join('')}
            <div class="preboot-cta-row">
              <a href="/services/1-on-1-live-tutoring" class="preboot-btn-primary">Book a 1-on-1 Massey Tutor</a>
              <a href="/myuniversity/massey-university" class="preboot-btn-secondary">Full Massey Course Hub</a>
              <a href="/get-a-quote" class="preboot-btn-secondary">Request a Coursework Quote</a>
            </div>
          </article>
        `,
      };
    }

    // 8b. Dynamic 54-University Hub Pages (/myuniversity/{slug}, including university-of-phoenix)
    if (!seo && /^\/myuniversity\/([a-z0-9-]+)$/.test(lowerPath)) {
      const uniSlug = lowerPath.slice('/myuniversity/'.length);
      const hubProfile = getUniversityHubProfile(uniSlug);
      if (hubProfile) {
        const u = hubProfile.university;
        const canonicalPath = `/myuniversity/${u.slug}`;
        const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
        const hubSeo = buildUniversityHubSeoMeta({
          universityName: u.name,
          shortName: u.shortName,
          lmsPlatform: u.lmsPlatform,
          totalSupportedCourses: u.totalSupportedCourses,
          popularCourseCodes: u.popularCourses.map((c) => c.code),
        });
        const h1 = `${u.name} Coursework Help, Tutoring & Assignment Support`;
        const breadcrumbSchema = buildUniversityBreadcrumbSchema({
          universityName: u.name,
          universitySlug: u.slug,
        });
        seo = {
          statusCode: 200,
          title: hubSeo.title,
          description: hubSeo.description,
          canonicalUrl,
          robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
          xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
          ogType: 'website',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: h1,
              url: canonicalUrl,
              description: hubSeo.description,
              about: {
                '@type': 'CollegeOrUniversity',
                name: u.name,
              },
            },
            breadcrumbSchema,
          ],
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <span>${escapeHtml(u.name)}</span></nav>
              <h1>${escapeHtml(h1)}</h1>
              <p class="preboot-lead">${escapeHtml(hubSeo.description)}</p>
              ${renderUniversityHelpCtaHtml({
                contextLabel: u.name,
                universityName: u.name,
                sourcePath: canonicalPath,
              })}
              <p>${escapeHtml(hubProfile.overviewParagraphs[0])}</p>
              ${
                u.slug === 'university-of-phoenix'
                  ? `<section class="preboot-section">
                      <h2>University of Phoenix (UOPX) Services, Programs, Courses &amp; Guides</h2>
                      <ul>
                        ${UOPX_PAGES_LIST.filter((p) => p.slug !== '')
                          .map(
                            (p) =>
                              `<li><a href="${escapeHtml(p.path)}">${escapeHtml(p.h1)}</a></li>`
                          )
                          .join('')}
                      </ul>
                    </section>`
                  : ''
              }
              ${
                u.slug === 'massey-university'
                  ? `<section class="preboot-section">
                      <h2>Massey University Distance Learning Support</h2>
                      <div class="preboot-links-wrap">
                        <a href="/myuniversity/massey-university-distance-learning">Massey University Distance Learning Guide &amp; Paper Help</a>
                      </div>
                    </section>`
                  : ''
              }
              <div class="preboot-cta-row">
                <a href="/myuniversity" class="preboot-btn-primary">Browse All ${UNIVERSITIES_DATA.length} Universities</a>
                <a href="/services/1-on-1-live-tutoring" class="preboot-btn-secondary">1-on-1 Live Tutoring</a>
                <a href="/services/coursework-track" class="preboot-btn-secondary">Coursework Management</a>
              </div>
            </article>
          `,
        };
      }
    }

    // 8c. Tier-2 University of Phoenix Course Pages (/myuniversity/university-of-phoenix/{courseSlug}, incl. ldr-531)
    if (!seo && /^\/myuniversity\/university-of-phoenix\/([a-z0-9-]+)$/.test(lowerPath)) {
      const courseSlug = lowerPath.slice('/myuniversity/university-of-phoenix/'.length);
      if (courseSlug === 'ldr-531') {
        const canonicalPath = '/myuniversity/university-of-phoenix/ldr-531';
        const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
        const courseSeo = buildUniversityCourseSeoMeta({
          universityName: 'University of Phoenix',
          courseCode: 'LDR/531',
          courseTitle: 'Organizational Leadership',
          lmsPlatform: 'Blackboard Ultra',
        });
        const h1 = 'University of Phoenix LDR/531 Organizational Leadership Coursework Help & Tutoring';
        const breadcrumbSchema = buildUniversityBreadcrumbSchema({
          universityName: 'University of Phoenix',
          universitySlug: 'university-of-phoenix',
          courseLabel: 'LDR/531 Organizational Leadership',
          courseSlug: 'ldr-531',
        });
        seo = {
          statusCode: 200,
          title: courseSeo.title,
          description: courseSeo.description,
          canonicalUrl,
          robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
          xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
          ogType: 'website',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: 'LDR/531: Organizational Leadership',
              courseCode: 'LDR/531',
              description: courseSeo.description,
              url: canonicalUrl,
              provider: {
                '@type': 'CollegeOrUniversity',
                name: 'University of Phoenix',
              },
            },
            breadcrumbSchema,
          ],
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="/myuniversity/university-of-phoenix">University of Phoenix</a> / <span>LDR/531 Organizational Leadership</span></nav>
              <h1>${escapeHtml(h1)}</h1>
              <p class="preboot-lead">${escapeHtml(courseSeo.description)}</p>
              ${renderUniversityHelpCtaHtml({
                contextLabel: 'University of Phoenix LDR/531',
                universityName: 'University of Phoenix',
                sourcePath: canonicalPath,
                courseCode: 'LDR/531',
                courseTitle: 'Organizational Leadership',
              })}
              <p>Master all 6 weeks of LDR/531 (Organizational Leadership) with vetted MBA mentors covering DISC assessments, leadership comparisons, Kotter’s 8-step change model, and final exam review.</p>
              <section class="preboot-section">
                <h2>LDR/531 Assignment, Assessment &amp; Final Exam Guides</h2>
                <div class="preboot-links-wrap">
                  ${LDR_531_SUBPAGES.map(
                    (sub) =>
                      `<a href="/myuniversity/university-of-phoenix/ldr-531/${escapeHtml(sub.slug)}">${escapeHtml(sub.title)}</a>`
                  ).join('')}
                </div>
              </section>
            </article>
          `,
        };
      } else {
        const uopCourse = getUopTier2Course(courseSlug);
        if (uopCourse) {
          const canonicalPath = `/myuniversity/university-of-phoenix/${uopCourse.slug}`;
          const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
          const courseSeo = buildUniversityCourseSeoMeta({
            universityName: 'University of Phoenix',
            courseCode: uopCourse.code,
            courseTitle: uopCourse.title,
            lmsPlatform: 'Blackboard Ultra',
          });
          const h1 = `University of Phoenix ${uopCourse.code} ${uopCourse.title} Coursework Help & Tutoring`;
          const breadcrumbSchema = buildUniversityBreadcrumbSchema({
            universityName: 'University of Phoenix',
            universitySlug: 'university-of-phoenix',
            courseLabel: `${uopCourse.code} ${uopCourse.title}`,
            courseSlug: uopCourse.slug,
          });
          const faqSchema = buildFaqSchema(uopCourse.faqs);
          seo = {
            statusCode: 200,
            title: courseSeo.title,
            description: courseSeo.description,
            canonicalUrl,
            robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
            xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
            ogType: 'website',
            ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
            structuredData: [
              {
                '@context': 'https://schema.org',
                '@type': 'Course',
                name: `${uopCourse.code}: ${uopCourse.title}`,
                courseCode: uopCourse.code,
                description: courseSeo.description,
                url: canonicalUrl,
                provider: {
                  '@type': 'CollegeOrUniversity',
                  name: 'University of Phoenix',
                },
              },
              breadcrumbSchema,
              faqSchema,
            ],
            mainHtml: `
              <article class="preboot-article">
                <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="/myuniversity/university-of-phoenix">University of Phoenix</a> / <span>${escapeHtml(uopCourse.code)} ${escapeHtml(uopCourse.title)}</span></nav>
                <h1>${escapeHtml(h1)}</h1>
                <p class="preboot-lead">${escapeHtml(uopCourse.heroSubcopy)}</p>
                ${renderUniversityHelpCtaHtml({
                  contextLabel: `University of Phoenix ${uopCourse.code}`,
                  universityName: 'University of Phoenix',
                  sourcePath: canonicalPath,
                  courseCode: uopCourse.code,
                  courseTitle: uopCourse.title,
                })}
                <p>${escapeHtml(uopCourse.overviewParagraph1)}</p>
                <section class="preboot-section">
                  <h2>${escapeHtml(uopCourse.code)} Assignment, Lab &amp; Exam Guides</h2>
                  <div class="preboot-links-wrap">
                    ${uopCourse.subpages
                      .map(
                        (sub) =>
                          `<a href="/myuniversity/university-of-phoenix/${escapeHtml(uopCourse.slug)}/${escapeHtml(sub.slug)}">${escapeHtml(sub.title)}</a>`
                      )
                      .join('')}
                  </div>
                </section>
                ${renderFaqSectionHtml(`FAQs for University of Phoenix ${uopCourse.code} Students`, uopCourse.faqs)}
              </article>
            `,
          };
        }
      }
    }

    // 8d. Tier-3 University of Phoenix Deliverable Subpages (/myuniversity/university-of-phoenix/{courseSlug}/{deliverableSlug})
    if (!seo && /^\/myuniversity\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/.test(lowerPath)) {
      const m = lowerPath.match(/^\/myuniversity\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/)!;
      const cSlug = m[1];
      const dSlug = m[2];
      const subpage = getUopDeliverableSubpage(cSlug, dSlug);
      if (subpage) {
        const parentCourse = getUopTier2Course(cSlug);
        const parentCode = cSlug === 'ldr-531' ? 'LDR/531' : parentCourse?.code || cSlug.toUpperCase();
        const parentTitle = cSlug === 'ldr-531' ? 'Organizational Leadership' : parentCourse?.title || parentCode;
        const canonicalPath = `/myuniversity/university-of-phoenix/${cSlug}/${dSlug}`;
        const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
        const delSeo = buildUniversityDeliverableSeoMeta({
          universityName: 'University of Phoenix',
          courseCode: parentCode,
          courseTitle: parentTitle,
          deliverableShortTitle: subpage.shortTitle,
          lmsPlatform: 'Blackboard Ultra',
        });
        const breadcrumbSchema = buildUniversityBreadcrumbSchema({
          universityName: 'University of Phoenix',
          universitySlug: 'university-of-phoenix',
          courseLabel: parentCode,
          courseSlug: cSlug,
          deliverableLabel: subpage.shortTitle,
          deliverableSlug: dSlug,
        });
        const faqSchema = buildFaqSchema(subpage.faqs);
        seo = {
          statusCode: 200,
          title: delSeo.title,
          description: delSeo.description,
          canonicalUrl,
          robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
          xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
          ogType: 'article',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: subpage.title,
              description: delSeo.description,
              url: canonicalUrl,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': canonicalUrl,
              },
              image: [`${CANONICAL_BASE_URL}/logo.webp`],
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              author: {
                '@type': 'Organization',
                name: 'University Tutors Academic Team',
                url: `${CANONICAL_BASE_URL}/`,
              },
              publisher: {
                '@type': 'Organization',
                name: 'University Tutors',
                url: `${CANONICAL_BASE_URL}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${CANONICAL_BASE_URL}/logo.webp`,
                },
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: subpage.title,
              description: delSeo.description,
              url: canonicalUrl,
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              educationalLevel: 'Graduate',
              learningResourceType: subpage.deliverableType,
            },
            breadcrumbSchema,
            faqSchema,
          ],
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="/myuniversity/university-of-phoenix">University of Phoenix</a> / <a href="/myuniversity/university-of-phoenix/${escapeHtml(cSlug)}">${escapeHtml(parentCode)}</a> / <span>${escapeHtml(subpage.shortTitle)}</span></nav>
              <h1>${escapeHtml(subpage.title)}</h1>
              <p class="preboot-meta-strip"><span>Published <time datetime="2026-09-15">September 15, 2026</time></span><span>Updated <time datetime="2026-12-29">December 29, 2026</time></span><span>By University Tutors Academic Team</span></p>
              <p class="preboot-lead">${escapeHtml(subpage.heroSummary)}</p>
              ${renderUniversityHelpCtaHtml({
                contextLabel: `University of Phoenix ${parentCode} ${subpage.shortTitle}`,
                universityName: 'University of Phoenix',
                sourcePath: canonicalPath,
                courseCode: parentCode,
                courseTitle: parentTitle,
              })}
              <section class="preboot-section">
                <h2>Step-by-Step Completion Walkthrough</h2>
                <div class="preboot-grid">
                  ${subpage.stepByStepGuide
                    .map(
                      (s) => `
                    <div class="preboot-card">
                      <h3>${escapeHtml(s.step)}: ${escapeHtml(s.title)}</h3>
                      <p>${escapeHtml(s.detail)}</p>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>
              ${renderFaqSectionHtml(`FAQs About ${parentCode} ${subpage.shortTitle}`, subpage.faqs)}
            </article>
          `,
        };
      }
    }

    // 8d-uopx. Dedicated University of Phoenix (UOPX) Service, Subject, Course & Guide Subpages
    if (!seo) {
      const uopxSsr = resolveUopxSsrRoute(lowerPath, isUniDuplicateQuery);
      if (uopxSsr) {
        seo = uopxSsr;
      }
    }

    // 8e. Global Tier-3A University Course Pages (/myuniversity/{uniSlug}/{courseSlug})
    if (!seo && /^\/myuniversity\/([a-z0-9-]+)\/([a-z0-9-]+)$/.test(lowerPath)) {
      const m = lowerPath.match(/^\/myuniversity\/([a-z0-9-]+)\/([a-z0-9-]+)$/)!;
      const uSlug = m[1];
      const cSlug = m[2];
      const gCourse = getGlobalUniCourse(uSlug, cSlug);
      if (gCourse) {
        const u = gCourse.university;
        const canonicalPath = `/myuniversity/${u.slug}/${gCourse.slug}`;
        const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
        const pageDesc = clipMetaDescription(gCourse.metaDescription);
        const h1 = `${u.name} ${gCourse.code} ${gCourse.title} Coursework Help & Tutoring`;
        const breadcrumbSchema = buildUniversityBreadcrumbSchema({
          universityName: u.name,
          universitySlug: u.slug,
          courseLabel: `${gCourse.code} ${gCourse.title}`,
          courseSlug: gCourse.slug,
        });
        const faqSchema = buildFaqSchema(gCourse.faqs);
        seo = {
          statusCode: 200,
          title: gCourse.seoTitle,
          description: pageDesc,
          canonicalUrl,
          robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
          xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
          ogType: 'website',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: `${gCourse.code}: ${gCourse.title}`,
              courseCode: gCourse.code,
              description: pageDesc,
              url: canonicalUrl,
              provider: {
                '@type': 'CollegeOrUniversity',
                name: u.name,
              },
            },
            breadcrumbSchema,
            faqSchema,
          ],
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="/myuniversity/${escapeHtml(u.slug)}">${escapeHtml(u.name)}</a> / <span>${escapeHtml(gCourse.code)} ${escapeHtml(gCourse.title)}</span></nav>
              <h1>${escapeHtml(h1)}</h1>
              <p class="preboot-lead">${escapeHtml(gCourse.heroSubcopy)}</p>
              ${renderUniversityHelpCtaHtml({
                contextLabel: `${u.name} ${gCourse.code}`,
                universityName: u.name,
                sourcePath: canonicalPath,
                courseCode: gCourse.code,
                courseTitle: gCourse.title,
                department: gCourse.department,
              })}
              <p>${escapeHtml(gCourse.overviewParagraph1)}</p>
              <section class="preboot-section">
                <h2>${escapeHtml(gCourse.code)} Assignment, Lab &amp; Exam Guides</h2>
                <div class="preboot-links-wrap">
                  ${gCourse.subpages
                    .map(
                      (sub) =>
                        `<a href="/myuniversity/${escapeHtml(u.slug)}/${escapeHtml(gCourse.slug)}/${escapeHtml(sub.slug)}">${escapeHtml(sub.title)}</a>`
                    )
                    .join('')}
                </div>
              </section>
              ${renderFaqSectionHtml(`FAQs for ${u.name} ${gCourse.code} Students`, gCourse.faqs)}
            </article>
          `,
        };
      }
    }

    // 8f. Global Tier-3B Deliverable Subpages (/myuniversity/{uniSlug}/{courseSlug}/{deliverableSlug})
    if (!seo && /^\/myuniversity\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/.test(lowerPath)) {
      const m = lowerPath.match(/^\/myuniversity\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/)!;
      const uSlug = m[1];
      const cSlug = m[2];
      const dSlug = m[3];
      const gCourse = getGlobalUniCourse(uSlug, cSlug);
      const gSub = getGlobalUniDeliverable(uSlug, cSlug, dSlug);
      if (gCourse && gSub) {
        const u = gCourse.university;
        const canonicalPath = `/myuniversity/${u.slug}/${gCourse.slug}/${gSub.slug}`;
        const canonicalUrl = `${CANONICAL_BASE_URL}${canonicalPath}`;
        const pageDesc = clipMetaDescription(gSub.metaDescription);
        const breadcrumbSchema = buildUniversityBreadcrumbSchema({
          universityName: u.name,
          universitySlug: u.slug,
          courseLabel: gCourse.code,
          courseSlug: gCourse.slug,
          deliverableLabel: gSub.shortTitle,
          deliverableSlug: gSub.slug,
        });
        const faqSchema = buildFaqSchema(gSub.faqs);
        seo = {
          statusCode: 200,
          title: gSub.seoTitle,
          description: pageDesc,
          canonicalUrl,
          robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
          xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
          ogType: 'article',
          ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
          structuredData: [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: gSub.title,
              description: pageDesc,
              url: canonicalUrl,
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': canonicalUrl,
              },
              image: [`${CANONICAL_BASE_URL}/logo.webp`],
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              author: {
                '@type': 'Organization',
                name: 'University Tutors Academic Team',
                url: `${CANONICAL_BASE_URL}/`,
              },
              publisher: {
                '@type': 'Organization',
                name: 'University Tutors',
                url: `${CANONICAL_BASE_URL}/`,
                logo: {
                  '@type': 'ImageObject',
                  url: `${CANONICAL_BASE_URL}/logo.webp`,
                },
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: gSub.title,
              description: pageDesc,
              url: canonicalUrl,
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              educationalLevel: 'Higher Education',
              learningResourceType: gSub.deliverableType,
            },
            breadcrumbSchema,
            faqSchema,
          ],
          mainHtml: `
            <article class="preboot-article">
              <nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="/myuniversity/${escapeHtml(u.slug)}">${escapeHtml(u.name)}</a> / <a href="/myuniversity/${escapeHtml(u.slug)}/${escapeHtml(gCourse.slug)}">${escapeHtml(gCourse.code)}</a> / <span>${escapeHtml(gSub.shortTitle)}</span></nav>
              <h1>${escapeHtml(gSub.title)}</h1>
              <p class="preboot-meta-strip"><span>Published <time datetime="2026-09-15">September 15, 2026</time></span><span>Updated <time datetime="2026-12-29">December 29, 2026</time></span><span>By University Tutors Academic Team</span></p>
              <p class="preboot-lead">${escapeHtml(gSub.heroSummary)}</p>
              ${renderUniversityHelpCtaHtml({
                contextLabel: `${u.name} ${gCourse.code} ${gSub.shortTitle}`,
                universityName: u.name,
                sourcePath: canonicalPath,
                courseCode: gCourse.code,
                courseTitle: gCourse.title,
                department: gCourse.department,
              })}
              <section class="preboot-section">
                <h2>Step-by-Step Completion Walkthrough</h2>
                <div class="preboot-grid">
                  ${gSub.stepByStepGuide
                    .map(
                      (s) => `
                    <div class="preboot-card">
                      <h3>${escapeHtml(s.step)}: ${escapeHtml(s.title)}</h3>
                      <p>${escapeHtml(s.detail)}</p>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>
              ${renderFaqSectionHtml(`FAQs About ${u.shortName} ${gCourse.code} ${gSub.shortTitle}`, gSub.faqs)}
            </article>
          `,
        };
      }
    }
  }

  // 9. Exact Homepage ('/') ONLY; any other unmatched path returns a true HTTP 404 (never Soft 404)
  if (!seo && lowerPath === '/') {
    const [{ allTutors }, { blogs }] = await Promise.all([
      loadMergedPublicTutorCatalog({ activeOnly: true }),
      loadSitemapDatabaseRecords(),
    ]);
    const publishedBlogs = blogs.filter(
      (b) =>
        b &&
        b.isPublished !== false &&
        !['draft', 'archived', 'deleted', 'unpublished'].includes(String(b.status || '').toLowerCase())
    );
    const homeBridge = getKeywordBridgeConfig('/');
    const homeFaqs = homeBridge?.faqs.map((f) => ({ q: f.question, a: f.answer })) || [];
    seo = {
      statusCode: 200,
      title:
        homeBridge?.seoTitle ||
        'University Tutors | 1-on-1 Online Tutoring, Exam Prep & Tools',
      description:
        homeBridge?.seoDescription ||
        'Connect with vetted 1-on-1 university tutors for STEM, essays, coursework & exam prep, plus 80+ free student calculators and academic tools.',
      keywords: homeBridge?.metaKeywords,
      canonicalUrl: `${CANONICAL_BASE_URL}/`,
      robots: INDEX_FOLLOW_DIRECTIVE,
      ogType: 'website',
      ogImage: `${CANONICAL_BASE_URL}/logo.webp`,
      hreflangLinks: buildRegionalHreflangLinks('online-tutoring', CANONICAL_BASE_URL),
      structuredData: [
        DEFAULT_ORG_SCHEMA,
        ...(homeFaqs.length ? [buildFaqSchema(homeFaqs)] : []),
      ],
      mainHtml: `${buildHomepageMainHtml(
        allTutors,
        publishedBlogs.length > 0 ? publishedBlogs : DEFAULT_20_BLOGS
      )}${renderKeywordBridgeSsrHtml(homeBridge)}${
        homeFaqs.length ? renderFaqSectionHtml('Frequently Asked Questions', homeFaqs) : ''
      }`,
    };
  }

  if (!seo) {
    seo = buildNotFoundSeo(normalizedPath, 'page');
  }

  // Strip any existing default head SEO tags in templateHtml so zero conflicting canonical/meta tags remain
  let outHtml = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']keywords["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']robots["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']alternate["']\s+hreflang=["'][^"']*["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']alternate["']\s+type=["']application\/rss\+xml["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:(?:type|url|title|description|image|site_name)["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']article:(?:published_time|modified_time)["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:(?:card|site|title|description|image)["'][^>]*>/gi, '')
    .replace(/<!--\s*Canonical URL[\s\S]*?-->/gi, '')
    .replace(/<!--\s*Hreflang Alternate Regional Links\s*-->/gi, '')
    .replace(/<!--\s*OpenGraph Social Cards\s*-->/gi, '')
    .replace(/<!--\s*Twitter Social Cards\s*-->/gi, '')
    .replace(
      /<!--\s*Schema\.org JSON-LD Structured Data\s*-->[\s\S]*?<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
      ''
    );

  const resolvedHtmlLang = seo.htmlLang || 'en';
  const resolvedHtmlDir = seo.htmlDir || (resolvedHtmlLang === 'ar' ? 'rtl' : 'ltr');
  outHtml = outHtml.replace(
    /<html\b[^>]*>/i,
    `<html lang="${escapeHtml(resolvedHtmlLang)}"${resolvedHtmlDir === 'rtl' ? ' dir="rtl"' : ''}>`
  );

  // Enforce strict absolute apex canonical URL: https://university-tutors.com{clean_path}
  // Preserves clean pagination query (?page=N) only when explicitly flagged via preserveCanonicalQuery.
  const strictCanonicalUrl = (() => {
    const rawCandidate = String(seo.canonicalUrl || '').trim();
    let pathnameOnly = '/';
    let preservedSearch = '';
    try {
      const parsed = new URL(rawCandidate, CANONICAL_BASE_URL);
      pathnameOnly = parsed.pathname || '/';
      if (seo.preserveCanonicalQuery && parsed.search) {
        preservedSearch = parsed.search;
      }
    } catch {
      const [beforeHash] = rawCandidate.split('#');
      const qIdx = beforeHash.indexOf('?');
      pathnameOnly = (qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash) || '/';
      if (seo.preserveCanonicalQuery && qIdx >= 0) {
        preservedSearch = beforeHash.slice(qIdx);
      }
    }
    let cleanPath = pathnameOnly.replace(/\/{2,}/g, '/');
    if (!cleanPath.startsWith('/')) cleanPath = `/${cleanPath}`;
    if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
      cleanPath = cleanPath.slice(0, -1);
    }
    const baseCanonical = cleanPath === '/' ? `${CANONICAL_BASE_URL}/` : `${CANONICAL_BASE_URL}${cleanPath}`;
    return preservedSearch ? `${baseCanonical}${preservedSearch}` : baseCanonical;
  })();

  const finalTitle = fitSeoTitle(seo.title);
  const articleDateNode =
    seo.ogType === 'article'
      ? (seo.structuredData || []).find(
          (item) =>
            item &&
            (typeof item.datePublished === 'string' || typeof item.dateModified === 'string')
        )
      : null;
  const articlePublishedTime =
    seo.ogType === 'article'
      ? (typeof articleDateNode?.datePublished === 'string' && articleDateNode.datePublished) ||
        '2026-09-15T00:00:00.000Z'
      : '';
  const articleModifiedTime =
    seo.ogType === 'article'
      ? (typeof articleDateNode?.dateModified === 'string' && articleDateNode.dateModified) ||
        articlePublishedTime
      : '';

  const headInjections = [
    `<title>${escapeHtml(finalTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    seo.keywords?.length
      ? `<meta name="keywords" content="${escapeHtml(seo.keywords.join(', '))}" />`
      : '',
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(strictCanonicalUrl)}" id="canonical-url" data-ssr-seo="1" />`,
    `<link rel="alternate" type="application/rss+xml" title="University Tutors Academic Blog RSS" href="${CANONICAL_BASE_URL}/blog/rss.xml" />`,
    seo.paginationLinks?.prev
      ? `<link rel="prev" href="${escapeHtml(seo.paginationLinks.prev)}" />`
      : '',
    seo.paginationLinks?.next
      ? `<link rel="next" href="${escapeHtml(seo.paginationLinks.next)}" />`
      : '',
    renderHreflangTagsHtml(seo.hreflangLinks),
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    articlePublishedTime
      ? `<meta property="article:published_time" content="${escapeHtml(articlePublishedTime)}" />`
      : '',
    articleModifiedTime
      ? `<meta property="article:modified_time" content="${escapeHtml(articleModifiedTime)}" />`
      : '',
    `<meta property="og:site_name" content="University Tutors" />`,
    `<meta property="og:url" content="${escapeHtml(strictCanonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(finalTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@UniversityTutors" />`,
    `<meta name="twitter:title" content="${escapeHtml(finalTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    ...seo.structuredData.map(
      (schema, idx) =>
        `<script type="application/ld+json"${idx === 0 ? ' id="dynamic-route-jsonld"' : ''}>${safeJsonScript(schema)}</script>`
    ),
    seo.initialClientData
      ? `<script>window.__INITIAL_SSR_DATA__=${safeJsonScript(seo.initialClientData)};</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  outHtml = outHtml.replace('</head>', `    ${headInjections}\n  </head>`);

  // Replace empty preboot-main with rich route-specific semantic HTML + primary nav & footer links
  outHtml = outHtml.replace(
    /<main class="preboot-main">[\s\S]*?<\/main>/i,
    `<main class="preboot-main">${CORE_NAV_LINKS_HTML}\n${seo.mainHtml}\n${CORE_FOOTER_LINKS_HTML}\n</main>`
  );

  return {
    html: outHtml,
    statusCode: seo.statusCode ?? 200,
    xRobotsTag: seo.xRobotsTag,
  };
}
