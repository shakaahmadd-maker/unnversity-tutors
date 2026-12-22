import { CSV_COMMERCIAL_PAGES } from './csvKeywordPagesCommercial';
import { CSV_GUIDE_PAGES } from './csvKeywordPagesGuides';
import { CsvKeywordCategory, CsvKeywordPageRecord } from './csvKeywordPagesTypes';

export type {
  CsvKeywordCategory,
  CsvKeywordPageExampleBox,
  CsvKeywordPageFaq,
  CsvKeywordPageKind,
  CsvKeywordPageRecord,
  CsvKeywordPageTopic,
} from './csvKeywordPagesTypes';

/**
 * Authoritative registry of all 52 dedicated exact-CSV-keyword landing pages
 * derived from University_Tutors_Live_URL_SEO_Plan_2026_36baa468.csv.
 */
export const CSV_KEYWORD_PAGES: CsvKeywordPageRecord[] = [
  ...CSV_COMMERCIAL_PAGES,
  ...CSV_GUIDE_PAGES,
];

export const CSV_KEYWORD_PAGES_BY_SLUG: Record<string, CsvKeywordPageRecord> =
  CSV_KEYWORD_PAGES.reduce<Record<string, CsvKeywordPageRecord>>((acc, page) => {
    acc[page.slug.toLowerCase()] = page;
    return acc;
  }, {});

export function normalizeCsvKeywordSlug(pathOrSlug: string): string {
  if (!pathOrSlug) return '';
  return pathOrSlug
    .split('?')[0]
    .split('#')[0]
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '');
}

export function getCsvKeywordPage(pathOrSlug: string): CsvKeywordPageRecord | null {
  const normalized = normalizeCsvKeywordSlug(pathOrSlug);
  if (!normalized) return null;
  return CSV_KEYWORD_PAGES_BY_SLUG[normalized] || null;
}

export function isCsvKeywordPageSlug(pathOrSlug: string): boolean {
  return Boolean(getCsvKeywordPage(pathOrSlug));
}

export interface CsvKeywordCategoryGroup {
  category: CsvKeywordCategory;
  title: string;
  subtitle: string;
  pages: CsvKeywordPageRecord[];
}

export const CSV_KEYWORD_CATEGORY_GROUPS: CsvKeywordCategoryGroup[] = [
  {
    category: 'homework',
    title: 'Homework Help & Subject Tutoring',
    subtitle: '16 dedicated 1-on-1 homework help & free math software portals',
    pages: CSV_KEYWORD_PAGES.filter((p) => p.category === 'homework'),
  },
  {
    category: 'assignment',
    title: 'Assignment Helper & Guidance',
    subtitle: '10 discipline-specific university assignment coaching pages',
    pages: CSV_KEYWORD_PAGES.filter((p) => p.category === 'assignment'),
  },
  {
    category: 'coursework',
    title: 'Online Class & Coursework Support',
    subtitle: '3 weekly coursework, online class & assignment example hubs',
    pages: CSV_KEYWORD_PAGES.filter((p) => p.category === 'coursework'),
  },
  {
    category: 'essay-tool',
    title: 'Essays, Dissertations & Free Tools',
    subtitle: '11 essay word-count guides, dissertation help & free grammar/originality tools',
    pages: CSV_KEYWORD_PAGES.filter((p) => p.category === 'essay-tool'),
  },
  {
    category: 'writing-guide',
    title: 'Writing Styles, PEEL & Methodology Guides',
    subtitle: '12 step-by-step academic writing, PEEL paragraph & qualitative research guides',
    pages: CSV_KEYWORD_PAGES.filter((p) => p.category === 'writing-guide'),
  },
];
