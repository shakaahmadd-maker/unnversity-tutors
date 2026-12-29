import type { BlogLanguage, BlogStatus } from '../types';

export const SUPPORTED_BLOG_LANGUAGES: readonly BlogLanguage[] = ['en', 'de', 'fr', 'ar', 'es', 'it', 'pt', 'ga'] as const;
export const NATIVE_BLOG_LANGUAGES: readonly Exclude<BlogLanguage, 'en'>[] = ['de', 'fr', 'ar', 'es', 'it', 'pt', 'ga'] as const;

export const BLOG_LANGUAGE_META: Record<
  BlogLanguage,
  {
    code: BlogLanguage;
    label: string;
    nativeLabel: string;
    flag: string;
    dir: 'ltr' | 'rtl';
    hreflang: string;
    urlPrefix: string;
  }
> = {
  en: {
    code: 'en',
    label: 'English (Default)',
    nativeLabel: 'English',
    flag: '🌐',
    dir: 'ltr',
    hreflang: 'en',
    urlPrefix: '/blog',
  },
  de: {
    code: 'de',
    label: 'German (Deutsch)',
    nativeLabel: 'Deutsch',
    flag: '🇩🇪',
    dir: 'ltr',
    hreflang: 'de',
    urlPrefix: '/de/blog',
  },
  fr: {
    code: 'fr',
    label: 'French (Français)',
    nativeLabel: 'Français',
    flag: '🇫🇷',
    dir: 'ltr',
    hreflang: 'fr',
    urlPrefix: '/fr/blog',
  },
  ar: {
    code: 'ar',
    label: 'Arabic (العربية — RTL)',
    nativeLabel: 'العربية',
    flag: '🇸🇦',
    dir: 'rtl',
    hreflang: 'ar',
    urlPrefix: '/ar/blog',
  },
  es: {
    code: 'es',
    label: 'Spanish (Español)',
    nativeLabel: 'Español',
    flag: '🇪🇸',
    dir: 'ltr',
    hreflang: 'es',
    urlPrefix: '/es/blog',
  },
  it: {
    code: 'it',
    label: 'Italian (Italiano)',
    nativeLabel: 'Italiano',
    flag: '🇮🇹',
    dir: 'ltr',
    hreflang: 'it',
    urlPrefix: '/it/blog',
  },
  pt: {
    code: 'pt',
    label: 'Portuguese (Português)',
    nativeLabel: 'Português',
    flag: '🇵🇹',
    dir: 'ltr',
    hreflang: 'pt',
    urlPrefix: '/pt/blog',
  },
  ga: {
    code: 'ga',
    label: 'Irish (Gaeilge)',
    nativeLabel: 'Gaeilge',
    flag: '🇮🇪',
    dir: 'ltr',
    hreflang: 'ga',
    urlPrefix: '/ga/blog',
  },
};

export interface BlogSlugCandidate {
  id: string;
  title?: string | null;
  slug?: string | null;
  language?: string | null;
  status?: string | null;
}

export function normalizeBlogLanguage(lang?: string | null): BlogLanguage {
  const cleaned = String(lang || 'en').toLowerCase().trim();
  if (
    cleaned === 'de' ||
    cleaned === 'fr' ||
    cleaned === 'ar' ||
    cleaned === 'es' ||
    cleaned === 'it' ||
    cleaned === 'pt' ||
    cleaned === 'ga'
  ) {
    return cleaned;
  }
  // Friendly aliases from CSV imports (e.g. "spanish", "irish", "portuguese", "german", "arabic", "french", "italian")
  if (cleaned === 'german' || cleaned === 'deutsch') return 'de';
  if (cleaned === 'french' || cleaned === 'français' || cleaned === 'francais') return 'fr';
  if (cleaned === 'arabic' || cleaned === 'العربية') return 'ar';
  if (cleaned === 'spanish' || cleaned === 'español' || cleaned === 'espanol') return 'es';
  if (cleaned === 'italian' || cleaned === 'italiano') return 'it';
  if (cleaned === 'portuguese' || cleaned === 'português' || cleaned === 'portugues') return 'pt';
  if (cleaned === 'irish' || cleaned === 'gaeilge' || cleaned === 'ie') return 'ga';
  return 'en';
}

export function normalizeBlogStatus(status?: string | null): BlogStatus {
  return String(status || 'PUBLISHED').toUpperCase().trim() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';
}

export function isBlogPublished(blog?: { status?: string | null } | null): boolean {
  if (!blog) return false;
  return normalizeBlogStatus(blog.status) === 'PUBLISHED';
}

export function slugifyBlogTitle(title: string, fallbackId?: string): string {
  const cleaned = String(title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110)
    .replace(/-+$/g, '');

  if (cleaned) return cleaned;
  const fallback = String(fallbackId || 'article')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fallback || 'article';
}

export function getBlogCanonicalSlug(blog: BlogSlugCandidate): string {
  if (blog.slug && typeof blog.slug === 'string') {
    const cleanExplicit = blog.slug
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/^\/+|\/+$/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (cleanExplicit) return cleanExplicit;
  }
  return slugifyBlogTitle(blog.title || '', blog.id);
}

/**
 * Returns the canonical URL path for a blog post following our Hybrid URL rules:
 * - English ('en'): /blog/:slug
 * - Native German ('de'): /de/blog/:slug
 * - Native French ('fr'): /fr/blog/:slug
 * - Native Arabic ('ar'): /ar/blog/:slug
 */
export function getBlogCanonicalPath(blog: BlogSlugCandidate): string {
  const lang = normalizeBlogLanguage(blog.language);
  const slug = getBlogCanonicalSlug(blog);
  return lang === 'en' ? `/blog/${slug}` : `/${lang}/blog/${slug}`;
}

export function getBlogViewKey(blog: BlogSlugCandidate): string {
  return getBlogCanonicalPath(blog).replace(/^\//, '');
}

/**
 * Parses `/blog/:slug`, `/de/blog/:slug`, `/fr/blog/:slug`, or `/ar/blog/:slug`
 * (or view keys without leading slash).
 */
export function parseBlogRoutePath(
  input: string
): { language: BlogLanguage; slugOrId: string } | null {
  const raw = String(input || '')
    .split('?')[0]
    .split('#')[0]
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!raw) return null;

  const nativeMatch = raw.match(/^(de|fr|ar|es|it|pt|ga)\/blog\/([^/]+)$/i);
  if (nativeMatch) {
    const language = normalizeBlogLanguage(nativeMatch[1]);
    let slugOrId = nativeMatch[2];
    try {
      slugOrId = decodeURIComponent(slugOrId);
    } catch {
      // Keep raw
    }
    return { language, slugOrId: slugOrId.trim() };
  }

  const englishMatch = raw.match(/^(?:blog|our-blog)\/([^/]+)$/i);
  if (englishMatch) {
    let slugOrId = englishMatch[1];
    try {
      slugOrId = decodeURIComponent(slugOrId);
    } catch {
      // Keep raw
    }
    return { language: 'en', slugOrId: slugOrId.trim() };
  }

  return null;
}

export function matchesBlogSlugOrId(blog: BlogSlugCandidate, slugOrId: string): boolean {
  let decoded = String(slugOrId || '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw
  }
  const target = decoded
    .toLowerCase()
    .trim()
    .replace(/^\/?(?:(?:de|fr|ar|es|it|pt|ga)\/)?(?:blog|our-blog)\//, '')
    .replace(/^\/+|\/+$/g, '');
  if (!target) return false;

  if (String(blog.id || '').toLowerCase().trim() === target) {
    return true;
  }
  if (blog.slug && String(blog.slug).toLowerCase().trim() === target) {
    return true;
  }
  return getBlogCanonicalSlug(blog) === target;
}

export function parseKeywordCsv(raw?: string | null): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      String(raw)
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1)
    )
  );
}
