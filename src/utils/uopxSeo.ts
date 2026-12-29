import {
  UOPX_CANONICAL_BASE,
  UOPX_HUB_PATH,
  UopxPageData,
} from '../data/uopxPagesData';

/**
 * Shared JSON-LD builders for all 23 University of Phoenix (UOPX) pages.
 * Used identically on Express SSR and client-side navigation.
 */
export function buildUopxBreadcrumbSchema(page: UopxPageData): Record<string, any> {
  const items: Record<string, any>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${UOPX_CANONICAL_BASE}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Universities',
      item: `${UOPX_CANONICAL_BASE}/myuniversity`,
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'University of Phoenix',
      item: `${UOPX_CANONICAL_BASE}${UOPX_HUB_PATH}`,
    },
  ];

  if (page.slug) {
    items.push({
      '@type': 'ListItem',
      position: 4,
      name: page.breadcrumbLabel,
      item: page.canonicalUrl,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildUopxFaqSchema(page: UopxPageData): Record<string, any> | null {
  if (!page.faqs || page.faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildUopxStructuredData(page: UopxPageData): Record<string, any>[] {
  const schemas: Record<string, any>[] = [];

  if (page.type === 'course' && page.courseMeta) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: `University of Phoenix ${page.courseMeta.code}: ${page.courseMeta.officialName}`,
      courseCode: page.courseMeta.code,
      description: page.metaDescription,
      url: page.canonicalUrl,
      educationalLevel: page.courseMeta.degreeLevel,
      provider: {
        '@type': 'EducationalOrganization',
        name: 'University Tutors',
        url: UOPX_CANONICAL_BASE,
      },
      about: {
        '@type': 'CollegeOrUniversity',
        name: 'University of Phoenix',
      },
    });
  } else if (page.type === 'guide') {
    const publishedIso = '2026-09-15T00:00:00.000Z';
    const modifiedIso = page.lastmod
      ? `${page.lastmod}T00:00:00.000Z`
      : '2026-12-29T00:00:00.000Z';
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: page.h1,
      description: page.metaDescription,
      url: page.canonicalUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': page.canonicalUrl,
      },
      image: [`${UOPX_CANONICAL_BASE}/logo.webp`],
      datePublished: publishedIso,
      dateModified: modifiedIso,
      author: {
        '@type': 'Organization',
        name: 'University Tutors Editorial Team',
        url: `${UOPX_CANONICAL_BASE}/`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'University Tutors',
        url: `${UOPX_CANONICAL_BASE}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${UOPX_CANONICAL_BASE}/logo.webp`,
        },
      },
    });
    if (page.guideSteps && page.guideSteps.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: page.h1,
        description: page.metaDescription,
        url: page.canonicalUrl,
        step: page.guideSteps.map((s) => ({
          '@type': 'HowToStep',
          position: s.stepNumber,
          name: s.title,
          text: `${s.summary} ${s.actionItems.join(' ')}`,
        })),
      });
    }
  } else if (page.type === 'service' || page.type === 'subject') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.h1,
      serviceType: `University of Phoenix ${page.breadcrumbLabel}`,
      description: page.metaDescription,
      url: page.canonicalUrl,
      provider: {
        '@type': 'EducationalOrganization',
        name: 'University Tutors',
        url: UOPX_CANONICAL_BASE,
      },
      areaServed: 'US',
    });
  } else {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.h1,
      description: page.metaDescription,
      url: page.canonicalUrl,
      about: {
        '@type': 'CollegeOrUniversity',
        name: 'University of Phoenix',
      },
    });
  }

  schemas.push(buildUopxBreadcrumbSchema(page));

  const faqSchema = buildUopxFaqSchema(page);
  if (faqSchema) {
    schemas.push(faqSchema);
  }

  return schemas;
}
