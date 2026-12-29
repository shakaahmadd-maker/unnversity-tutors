import {
  UOPX_CANONICAL_BASE,
  UOPX_HUB_DIRECTORY_GROUPS,
  UOPX_HUB_PATH,
  UOPX_PAGES_LIST,
  UopxPageData,
  getUopxPageByPath,
  getUopxRelatedPages,
} from '../data/uopxPagesData';
import { buildUopxStructuredData } from '../utils/uopxSeo';

const INDEX_FOLLOW_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface UopxSsrMetadataEntry {
  slug: string;
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  keywords: string[];
  ogType: 'website' | 'article';
  ogImage: string;
  priority: number;
  changefreq: 'weekly' | 'monthly';
  lastmod: string;
  structuredData: Record<string, any>[];
}

export interface UopxSsrResolvedRoute {
  statusCode: number;
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  robots: string;
  xRobotsTag?: string;
  ogType: 'website' | 'article';
  ogImage: string;
  structuredData: Record<string, any>[];
  mainHtml: string;
}

/**
 * Explicit SSR metadata injection map covering all 23 University of Phoenix (UOPX) routes.
 */
export const UOPX_SSR_METADATA_MAP: Record<string, UopxSsrMetadataEntry> = Object.fromEntries(
  UOPX_PAGES_LIST.map((page) => [
    page.path,
    {
      slug: page.slug,
      path: page.path,
      canonicalUrl: page.canonicalUrl,
      title: page.title,
      description: page.metaDescription,
      keywords: page.keywords,
      ogType: page.type === 'guide' ? 'article' : 'website',
      ogImage: `${UOPX_CANONICAL_BASE}/logo.webp`,
      priority: page.priority,
      changefreq: page.changefreq,
      lastmod: page.lastmod,
      structuredData: buildUopxStructuredData(page),
    },
  ])
);

function renderUopxSsrMainHtml(page: UopxPageData): string {
  const isHub = page.slug === '';
  const related = getUopxRelatedPages(page.relatedSlugs);

  const breadcrumbNav = isHub
    ? `<nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <span>University of Phoenix</span></nav>`
    : `<nav aria-label="Breadcrumb" class="preboot-breadcrumb"><a href="/">Home</a> / <a href="/myuniversity">Universities</a> / <a href="${UOPX_HUB_PATH}">University of Phoenix</a> / <span>${escapeHtml(
        page.breadcrumbLabel
      )}</span></nav>`;

  const sectionsHtml = page.sections
    .map(
      (sec) => `
      <section>
        <h2>${escapeHtml(sec.heading)}</h2>
        ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        ${
          sec.bullets && sec.bullets.length > 0
            ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
            : ''
        }
      </section>
    `
    )
    .join('');

  const hubDirectoryHtml = isHub
    ? `
      <section>
        <h2>Complete University of Phoenix (UOPX) Support Directory</h2>
        ${UOPX_HUB_DIRECTORY_GROUPS.map(
          (grp) => `
          <div>
            <h3>${escapeHtml(grp.title)}</h3>
            <ul>
              ${grp.pages
                .map(
                  (item) =>
                    `<li><a href="${escapeHtml(item.path)}">${escapeHtml(item.h1)}</a></li>`
                )
                .join('')}
            </ul>
          </div>
        `
        ).join('')}
      </section>
    `
    : '';

  const guideStepsHtml =
    page.guideSteps && page.guideSteps.length > 0
      ? `
      <section>
        <h2>Step-by-Step Action Plan</h2>
        <ol>
          ${page.guideSteps
            .map(
              (step) => `
            <li>
              <h3>${escapeHtml(step.title)} (${escapeHtml(step.timeframe)})</h3>
              <p>${escapeHtml(step.summary)}</p>
              <ul>
                ${step.actionItems.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
              </ul>
            </li>
          `
            )
            .join('')}
        </ol>
      </section>
    `
      : '';

  const subjectCoursesHtml =
    page.subjectCourses && page.subjectCourses.length > 0
      ? `
      <section>
        <h2>Supported University of Phoenix Courses</h2>
        <ul>
          ${page.subjectCourses
            .map((c) => {
              const label = `${escapeHtml(c.code)} — ${escapeHtml(c.title)}: ${escapeHtml(c.focus)}`;
              return c.slug
                ? `<li><a href="${UOPX_HUB_PATH}/${escapeHtml(c.slug)}">${label}</a></li>`
                : `<li>${label}</li>`;
            })
            .join('')}
        </ul>
      </section>
    `
      : '';

  const tableHtml = `
    <section>
      <h2>${escapeHtml(page.breakdownTitle)}</h2>
      <p>${escapeHtml(page.breakdownIntro)}</p>
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(page.breakdownColumns[0])}</th>
            <th>${escapeHtml(page.breakdownColumns[1])}</th>
            <th>${escapeHtml(page.breakdownColumns[2])}</th>
          </tr>
        </thead>
        <tbody>
          ${page.breakdownRows
            .map(
              (r) => `
            <tr>
              <td>${escapeHtml(r.col1)}</td>
              <td>${escapeHtml(r.col2)}</td>
              <td>${escapeHtml(r.col3)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </section>
  `;

  const faqsHtml = `
    <section>
      <h2>Frequently Asked Questions</h2>
      ${page.faqs
        .map(
          (faq) => `
        <details open>
          <summary><strong>${escapeHtml(faq.question)}</strong></summary>
          <p>${escapeHtml(faq.answer)}</p>
        </details>
      `
        )
        .join('')}
    </section>
  `;

  const relatedHtml =
    related.length > 0
      ? `
      <section>
        <h2>Related University of Phoenix Resources</h2>
        <ul>
          ${
            !isHub
              ? `<li><a href="${UOPX_HUB_PATH}">University of Phoenix (UOPX) Academic Support Hub</a></li>`
              : ''
          }
          ${related
            .map(
              (item) =>
                `<li><a href="${escapeHtml(item.path)}">${escapeHtml(item.h1)}</a></li>`
            )
            .join('')}
        </ul>
      </section>
    `
      : '';

  const guideDateMetaHtml =
    page.type === 'guide'
      ? `<p class="preboot-meta-strip"><span>Published <time datetime="2026-09-15">September 15, 2026</time></span><span>Updated <time datetime="${escapeHtml(
          page.lastmod || '2026-12-29'
        )}">${escapeHtml(page.lastmod || '2026-12-29')}</time></span><span>By University Tutors Editorial Team</span></p>`
      : '';

  return `
    <article class="preboot-article">
      ${breadcrumbNav}
      <h1>${escapeHtml(page.h1)}</h1>
      ${guideDateMetaHtml}
      <p class="preboot-lead">${escapeHtml(page.heroSubtitle)}</p>
      ${hubDirectoryHtml}
      ${guideStepsHtml}
      ${subjectCoursesHtml}
      ${tableHtml}
      ${sectionsHtml}
      ${faqsHtml}
      ${relatedHtml}
    </article>
  `;
}

/**
 * Resolves any of the 23 University of Phoenix (UOPX) routes for Express SSR injection.
 */
export function resolveUopxSsrRoute(
  lowerPath: string,
  isUniDuplicateQuery: boolean
): UopxSsrResolvedRoute | null {
  const page = getUopxPageByPath(lowerPath);
  if (!page) return null;

  const meta = UOPX_SSR_METADATA_MAP[page.path];
  if (!meta) return null;

  return {
    statusCode: 200,
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    canonicalUrl: meta.canonicalUrl,
    robots: isUniDuplicateQuery ? 'noindex, follow' : INDEX_FOLLOW_DIRECTIVE,
    xRobotsTag: isUniDuplicateQuery ? 'noindex, follow' : undefined,
    ogType: meta.ogType,
    ogImage: meta.ogImage,
    structuredData: meta.structuredData,
    mainHtml: renderUopxSsrMainHtml(page),
  };
}

/**
 * Returns all 23 clean canonical University of Phoenix URLs for XML sitemap generation.
 */
export function getUopxSitemapEntries(): Array<{
  path: string;
  priority: number;
  changefreq: 'weekly' | 'monthly';
  lastmod: string;
}> {
  return UOPX_PAGES_LIST.map((page) => ({
    path: page.path,
    priority: page.priority,
    changefreq: page.changefreq,
    lastmod: page.lastmod,
  }));
}
