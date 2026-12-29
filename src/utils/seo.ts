/**
 * Production SEO & Metadata Manager for university-tutors.com
 * Handles dynamic canonical URL normalization, parameter URL stripping,
 * OpenGraph synchronization, <html lang/dir>, and dynamic hreflang management.
 */

import { fitSeoTitle } from './seoTitle';

export const BASE_CANONICAL_DOMAIN = 'https://university-tutors.com';

export interface HreflangLinkEntry {
  hreflang: string;
  href: string;
}

interface SeoMetadataOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  robots?: string;
  structuredData?: Record<string, any> | Record<string, any>[] | null;
  hreflangLinks?: HreflangLinkEntry[] | null;
  htmlLang?: string;
  htmlDir?: 'ltr' | 'rtl';
}

/**
 * Strips hostnames (including www. / api.), tracking parameters, query strings, hashes,
 * duplicate slashes, and trailing slashes on non-root paths to return a strict apex canonical URL:
 * https://university-tutors.com{clean_path}
 */
export function getCleanCanonicalUrl(pathname?: string): string {
  const raw = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
  let rawPath = String(raw || '/').trim();
  if (/^https?:\/\//i.test(rawPath)) {
    try {
      rawPath = new URL(rawPath).pathname || '/';
    } catch {
      rawPath = rawPath.replace(/^https?:\/\/[^/]+/i, '') || '/';
    }
  }
  const withoutQuery = rawPath
    .split('?')[0]
    .split('#')[0]
    .replace(/[\x00-\x1F\x7F\u2028\u2029\\]+/g, '')
    .trim();
  let normalizedPath = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  normalizedPath = normalizedPath.replace(/\/{2,}/g, '/');
  if (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
    normalizedPath = normalizedPath.slice(0, -1);
  }
  return `${BASE_CANONICAL_DOMAIN}${normalizedPath || '/'}`;
}

/**
 * Dynamically updates or inserts the canonical <link> tag in the document <head>.
 */
export function updateCanonicalTag(customCanonicalUrl?: string): void {
  if (typeof document === 'undefined') return;

  const targetUrl = getCleanCanonicalUrl(customCanonicalUrl);

  let linkTag = document.querySelector<HTMLLinkElement>("link[rel='canonical']");
  if (!linkTag) {
    linkTag = document.createElement('link');
    linkTag.setAttribute('rel', 'canonical');
    linkTag.id = 'canonical-url';
    document.head.appendChild(linkTag);
  }

  linkTag.setAttribute('href', targetUrl);

  let ogUrlTag = document.querySelector<HTMLMetaElement>("meta[property='og:url']");
  if (!ogUrlTag) {
    ogUrlTag = document.createElement('meta');
    ogUrlTag.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrlTag);
  }
  ogUrlTag.setAttribute('content', targetUrl);
}

/**
 * Clears any stale <link rel="alternate" hreflang="..."> tags and inserts fresh ones
 * on SPA navigation so pages without regional/translated equivalents never retain stale hreflang.
 */
export function updateHreflangTags(links?: HreflangLinkEntry[] | null): void {
  if (typeof document === 'undefined') return;

  document
    .querySelectorAll<HTMLLinkElement>("link[rel='alternate'][hreflang]")
    .forEach((node) => node.remove());

  if (!links || links.length === 0) return;

  const seen = new Set<string>();
  for (const item of links) {
    if (!item.hreflang || !item.href) continue;
    const key = `${item.hreflang.toLowerCase()}|${item.href}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', item.hreflang);
    link.setAttribute('href', item.href);
    link.setAttribute('data-seo-hreflang', 'true');
    document.head.appendChild(link);
  }
}

/**
 * Updates full page SEO meta elements, robots directives, hreflang alternates,
 * <html lang/dir>, and JSON-LD across client-side transitions.
 */
export function updatePageSeo(options: SeoMetadataOptions): void {
  if (typeof document === 'undefined') return;

  const {
    title,
    description,
    keywords,
    canonicalPath,
    ogImage,
    ogType,
    robots,
    structuredData,
    hreflangLinks,
    htmlLang,
    htmlDir,
  } = options;

  // Always keep <html lang> and dir accurate across English & native-language blog routes
  const resolvedLang = htmlLang || 'en';
  const resolvedDir = htmlDir || (resolvedLang.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', resolvedLang);
  document.documentElement.setAttribute('dir', resolvedDir);

  if (title) {
    const fittedTitle = fitSeoTitle(title);
    document.title = fittedTitle;
    const ogTitle = document.querySelector<HTMLMetaElement>("meta[property='og:title']");
    if (ogTitle) ogTitle.setAttribute('content', fittedTitle);
    const twTitle = document.querySelector<HTMLMetaElement>("meta[name='twitter:title']");
    if (twTitle) twTitle.setAttribute('content', fittedTitle);
  }

  if (description) {
    let metaDesc = document.querySelector<HTMLMetaElement>("meta[name='description']");
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    const ogDesc = document.querySelector<HTMLMetaElement>("meta[property='og:description']");
    if (ogDesc) ogDesc.setAttribute('content', description);
    const twDesc = document.querySelector<HTMLMetaElement>("meta[name='twitter:description']");
    if (twDesc) twDesc.setAttribute('content', description);
  }

  if (keywords && keywords.length > 0) {
    let metaKw = document.querySelector<HTMLMetaElement>("meta[name='keywords']");
    if (!metaKw) {
      metaKw = document.createElement('meta');
      metaKw.setAttribute('name', 'keywords');
      document.head.appendChild(metaKw);
    }
    metaKw.setAttribute('content', keywords.join(', '));
  }

  if (ogType) {
    const ogTypeTag = document.querySelector<HTMLMetaElement>("meta[property='og:type']");
    if (ogTypeTag) ogTypeTag.setAttribute('content', ogType);
  }

  const syncArticleTimeMeta = (property: 'article:published_time' | 'article:modified_time', value: string | null) => {
    let tag = document.querySelector<HTMLMetaElement>(`meta[property='${property}']`);
    if (!value) {
      if (tag) tag.remove();
      return;
    }
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('property', property);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', value);
  };

  if (ogType === 'article') {
    const schemasList = Array.isArray(structuredData)
      ? structuredData
      : structuredData
        ? [structuredData]
        : [];
    const articleNode = schemasList.find(
      (s) => s && (typeof s.datePublished === 'string' || typeof s.dateModified === 'string')
    );
    const pubTime =
      (articleNode && typeof articleNode.datePublished === 'string' && articleNode.datePublished) ||
      '2026-09-15T00:00:00.000Z';
    const modTime =
      (articleNode && typeof articleNode.dateModified === 'string' && articleNode.dateModified) ||
      pubTime;
    syncArticleTimeMeta('article:published_time', pubTime);
    syncArticleTimeMeta('article:modified_time', modTime);
  } else {
    syncArticleTimeMeta('article:published_time', null);
    syncArticleTimeMeta('article:modified_time', null);
  }

  const targetRobots =
    robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  let robotsTag = document.querySelector<HTMLMetaElement>("meta[name='robots']");
  if (!robotsTag) {
    robotsTag = document.createElement('meta');
    robotsTag.setAttribute('name', 'robots');
    document.head.appendChild(robotsTag);
  }
  robotsTag.setAttribute('content', targetRobots);

  const cleanCanonical = getCleanCanonicalUrl(canonicalPath);
  updateCanonicalTag(cleanCanonical);

  // Always clear or set hreflang tags on every client navigation
  updateHreflangTags(hreflangLinks ?? null);

  if (ogImage) {
    const ogImg = document.querySelector<HTMLMetaElement>("meta[property='og:image']");
    if (ogImg) ogImg.setAttribute('content', ogImage);
    const twImg = document.querySelector<HTMLMetaElement>("meta[name='twitter:image']");
    if (twImg) twImg.setAttribute('content', ogImage);
  }

  if (structuredData !== undefined) {
    let jsonLdScript = document.querySelector<HTMLScriptElement>('script#dynamic-route-jsonld');
    if (structuredData === null) {
      if (jsonLdScript) jsonLdScript.remove();
    } else {
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = 'dynamic-route-jsonld';
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(structuredData);
    }
  }
}
