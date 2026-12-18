import { BASE_CANONICAL_DOMAIN } from './seo';
import { OFFICIAL_WHATSAPP_NUMBER } from './formLeadSubmission';

export interface RelevantToolLink {
  label: string;
  href: string;
  view: string;
  tag: string;
}

export interface UniversityBreadcrumbItem {
  name: string;
  url: string;
}

const UNIVERSITY_VARIANT_QUERY_KEYS = new Set([
  'q',
  's',
  'search',
  'dept',
  'department',
  'course',
  'courses',
  'code',
  'subject',
  'filter',
  'category',
  'sort',
  'page',
  'p',
  'tab',
  'section',
  'level',
  'term',
  'degree',
  'program',
  'tag',
  'view',
  'type',
  'mode',
  'ref',
  'location',
  'country',
]);

/**
 * Returns true if a /myuniversity/* URL carries empty, thin, filter, search,
 * or duplicate query-parameter variants that should canonicalize cleanly back
 * to the base /myuniversity/{school} (or course) URL with noindex, follow.
 */
export function hasUniversityDuplicateQueryParams(
  input?: URLSearchParams | string | null
): boolean {
  if (!input) return false;
  let params: URLSearchParams;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed || trimmed === '?') return false;
    const raw = trimmed.includes('?') ? trimmed.slice(trimmed.indexOf('?') + 1) : trimmed;
    params = new URLSearchParams(raw.split('#')[0]);
  } else {
    params = input;
  }

  for (const [key, val] of params.entries()) {
    const lowerKey = key.toLowerCase();
    // Any empty query value (?q=, ?dept=, ?course=, ?foo=) or filter/search/pagination key
    if (String(val || '').trim().length === 0) {
      return true;
    }
    if (UNIVERSITY_VARIANT_QUERY_KEYS.has(lowerKey)) {
      return true;
    }
  }
  return false;
}

function clipSeoText(text: string, maxLen = 158): string {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Dynamic SEO <title> & <meta name="description"> builder for /myuniversity/{school}.
 * Always includes university name + "Coursework Help, Tutoring & Assignment Support".
 */
export function buildUniversityHubSeoMeta(params: {
  universityName: string;
  shortName?: string;
  lmsPlatform: string;
  totalSupportedCourses?: number;
  popularCourseCodes?: string[];
}): { title: string; description: string } {
  const uniName = params.universityName.trim();
  const title = `${uniName} Coursework Help, Tutoring & Assignment Support`;
  const courseList = (params.popularCourseCodes || []).slice(0, 3).join(', ');
  const countText =
    params.totalSupportedCourses && params.totalSupportedCourses > 0
      ? `${params.totalSupportedCourses}+`
      : 'all';
  const rawDesc = courseList
    ? `Get ${uniName} coursework help, tutoring & assignment support. ${params.lmsPlatform} rubric guidance across ${countText} courses (${courseList}) & 1-on-1 help.`
    : `Get ${uniName} coursework help, tutoring & assignment support with 1-on-1 ${params.lmsPlatform} rubric guidance, essay reviews, and exam prep.`;
  return {
    title,
    description: clipSeoText(rawDesc, 158),
  };
}

/**
 * Dynamic SEO <title> & <meta name="description"> builder for /myuniversity/{school}/{course}.
 * Always includes university name, course code, and "Coursework Help, Tutoring & Assignment Support".
 */
export function buildUniversityCourseSeoMeta(params: {
  universityName: string;
  courseCode: string;
  courseTitle: string;
  lmsPlatform: string;
}): { title: string; description: string } {
  const uniName = params.universityName.trim();
  const code = params.courseCode.trim();
  const title = `${uniName} ${code}: Coursework Help, Tutoring & Assignment Support`;
  const rawDesc = `Need ${uniName} ${code} (${params.courseTitle}) coursework help? Get 1-on-1 tutoring & assignment support with ${params.lmsPlatform} rubric guidance.`;
  return {
    title,
    description: clipSeoText(rawDesc, 158),
  };
}

/**
 * Dynamic SEO <title> & <meta name="description"> builder for /myuniversity/{school}/{course}/{deliverable}.
 */
export function buildUniversityDeliverableSeoMeta(params: {
  universityName: string;
  courseCode: string;
  courseTitle: string;
  deliverableShortTitle: string;
  lmsPlatform: string;
}): { title: string; description: string } {
  const uniName = params.universityName.trim();
  const code = params.courseCode.trim();
  const shortTitle = params.deliverableShortTitle.trim();
  const title = `${uniName} ${code} ${shortTitle}: Coursework Help & Assignment Support`;
  const rawDesc = `Get ${uniName} ${code} (${params.courseTitle}) ${shortTitle} coursework help, tutoring & assignment support with ${params.lmsPlatform} rubric steps.`;
  return {
    title,
    description: clipSeoText(rawDesc, 158),
  };
}

/**
 * Builds valid Schema.org BreadcrumbList JSON-LD following:
 * Home > Universities > [University] > [Course] (> [Deliverable])
 */
export function buildUniversityBreadcrumbSchema(params: {
  universityName?: string;
  universitySlug?: string;
  courseLabel?: string;
  courseSlug?: string;
  deliverableLabel?: string;
  deliverableSlug?: string;
}): Record<string, any> {
  const items: UniversityBreadcrumbItem[] = [
    { name: 'Home', url: `${BASE_CANONICAL_DOMAIN}/` },
    { name: 'Universities', url: `${BASE_CANONICAL_DOMAIN}/myuniversity` },
  ];

  if (params.universityName && params.universitySlug) {
    items.push({
      name: params.universityName,
      url: `${BASE_CANONICAL_DOMAIN}/myuniversity/${params.universitySlug}`,
    });
  }

  if (params.universitySlug && params.courseLabel && params.courseSlug) {
    items.push({
      name: params.courseLabel,
      url: `${BASE_CANONICAL_DOMAIN}/myuniversity/${params.universitySlug}/${params.courseSlug}`,
    });
  }

  if (
    params.universitySlug &&
    params.courseSlug &&
    params.deliverableLabel &&
    params.deliverableSlug
  ) {
    items.push({
      name: params.deliverableLabel,
      url: `${BASE_CANONICAL_DOMAIN}/myuniversity/${params.universitySlug}/${params.courseSlug}/${params.deliverableSlug}`,
    });
  }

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

/**
 * Builds a pre-filled WhatsApp chat URL addressed to Sara on the official University Tutors desk.
 */
export function buildSaraWhatsAppUrl(contextLabel: string, sourcePath: string): string {
  const msg = `Hi Sara! I need coursework help, tutoring & assignment support for ${contextLabel}.\nPage: ${BASE_CANONICAL_DOMAIN}${sourcePath}`;
  return `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

/**
 * Picks 4 high-utility /tools/* calculators tailored to the school/course discipline.
 */
export function getRelevantToolsForUniversityContext(params: {
  universityName: string;
  courseCode?: string;
  courseTitle?: string;
  department?: string;
}): RelevantToolLink[] {
  const haystack = `${params.universityName} ${params.courseCode || ''} ${params.courseTitle || ''} ${params.department || ''}`.toLowerCase();

  // Chemistry / Biochemistry / Lab Sciences
  if (/\b(chem|chemistry|organic|biochem|pharma|solution|molar|vsepr|spectro|stoich)\w*/.test(haystack)) {
    return [
      {
        label: 'Molarity to ppm & Buffer Calc',
        href: '/tools/chemistry/solution-concentration-converter',
        view: 'tools/chemistry/solution-concentration-converter',
        tag: 'Chemistry',
      },
      {
        label: '3D VSEPR Model Generator',
        href: '/tools/chemistry/vsepr-molecular-geometry-visualizer',
        view: 'tools/chemistry/vsepr-molecular-geometry-visualizer',
        tag: 'Chemistry',
      },
      {
        label: 'APA 7th Citation Generator',
        href: '/tools/citation-generator',
        view: 'tools/citation-generator',
        tag: 'Citations',
      },
      {
        label: 'University Grade & GPA Converter',
        href: '/tools/university-grade-converter',
        view: 'tools/university-grade-converter',
        tag: 'GPA',
      },
    ];
  }

  // Computer Science / Data / Discrete Math / Cryptography / Engineering
  if (/\b(cs|csc|cis|comp\w*|software|cyber\w*|data\s+struct\w*|sql|algo\w*|crypto\w*|discrete|math\w*|calc\w*|linear\s+algebra|engineering|it\d*|mis)\b/.test(haystack)) {
    return [
      {
        label: 'Eigenvalue & Eigenvector Calc',
        href: '/tools/math/eigenvalues-eigenvectors-calculator',
        view: 'tools/math/eigenvalues-eigenvectors-calculator',
        tag: 'Linear Algebra',
      },
      {
        label: 'Modular Arithmetic & RSA Calc',
        href: '/tools/math/number-theory-modular-rsa-calculator',
        view: 'tools/math/number-theory-modular-rsa-calculator',
        tag: 'Discrete Math',
      },
      {
        label: 'Hypothesis Testing Calculator',
        href: '/tools/math/hypothesis-testing-suite',
        view: 'tools/math/hypothesis-testing-suite',
        tag: 'Statistics',
      },
      {
        label: 'SQL Query Playground',
        href: '/tools/sql-playground',
        view: 'tools/sql-playground',
        tag: 'CS Lab',
      },
    ];
  }

  // Business / Operations / Finance / Accounting / Management / Statistics / MBA (e.g. MGT-655, QRB/501, FIN/571)
  if (/\b(mgt|ops|fin|acc|eco|qrb|stat\w*|bus|mba|quant\w*|analytics|supply|management|finance|accounting|operations)\b/.test(haystack)) {
    return [
      {
        label: 'Hypothesis Testing (T/Z/ANOVA)',
        href: '/tools/math/hypothesis-testing-suite',
        view: 'tools/math/hypothesis-testing-suite',
        tag: 'Quant & Stats',
      },
      {
        label: 'Regression & Forecasting Tool',
        href: '/tools/math/regression-curve-fitting-analyzer',
        view: 'tools/math/regression-curve-fitting-analyzer',
        tag: 'Analytics',
      },
      {
        label: 'APA 7th Citation Generator',
        href: '/tools/citation-generator',
        view: 'tools/citation-generator',
        tag: 'Citations',
      },
      {
        label: 'University Grade & GPA Converter',
        href: '/tools/university-grade-converter',
        view: 'tools/university-grade-converter',
        tag: 'GPA',
      },
    ];
  }

  // Education, Nursing, Leadership, Humanities & General University Hubs (e.g. Hibernia College, CSU Global, UoP)
  return [
    {
      label: 'University Grade & GPA Converter',
      href: '/tools/university-grade-converter',
      view: 'tools/university-grade-converter',
      tag: 'GPA & ECTS',
    },
    {
      label: 'APA & Harvard Citation Generator',
      href: '/tools/citation-generator',
      view: 'tools/citation-generator',
      tag: 'Citations',
    },
    {
      label: 'Hypothesis Testing Calculator',
      href: '/tools/math/hypothesis-testing-suite',
      view: 'tools/math/hypothesis-testing-suite',
      tag: 'Research Stats',
    },
    {
      label: 'Academic Paraphraser & Checker',
      href: '/tools/academic-paraphraser',
      view: 'tools/academic-paraphraser',
      tag: 'Writing',
    },
  ];
}
