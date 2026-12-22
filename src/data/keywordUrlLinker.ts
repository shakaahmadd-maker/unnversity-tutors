import { CSV_KEYWORD_PAGES } from './csvKeywordPagesData';

function normalizePhrase(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Curated high-value phrase aliases mapping natural in-body phrases,
 * country-specific variants, and core hub keywords directly to their
 * exact live destination URLs.
 */
const EXPLICIT_KEYWORD_URL_MAP: Record<string, string> = {
  // Category A — Homework Help (16 exact CSV pages + live tutoring hub)
  'help me with my homework': '/help-me-with-my-homework',
  'help with my homework': '/help-me-with-my-homework',
  'help with homework': '/help-me-with-my-homework',
  'homework help': '/homework-help-services',
  'homework help services': '/homework-help-services',
  'homework online help': '/homework-help-services',
  'university homework help': '/homework-help-services',
  'verified online homework help': '/homework-help-services',
  '1-on-1 homework help': '/homework-help-services',
  '1-on-1 live online tutoring': '/services/1-on-1-live-tutoring',
  '1-on-1 academic mentorship': '/services/1-on-1-live-tutoring',
  'ethical university tutoring': '/services/1-on-1-live-tutoring',
  'coding homework help': '/coding-homework-help',
  'coding and programming homework help': '/coding-homework-help',
  'python homework help': '/python-homework-help',
  'python and java': '/python-homework-help',
  'python and java homework': '/python-homework-help',
  'java homework help': '/java-homework-help',
  'java coursework help': '/java-homework-help',
  'java coursework': '/java-homework-help',
  'programming homework help': '/programming-homework-help',
  'programming coursework help': '/programming-homework-help',
  'accounting homework help': '/accounting-homework-help',
  'accounting assignment help': '/accounting-homework-help',
  'accounting assignment solution': '/accounting-homework-help',
  'accounting assignments': '/accounting-homework-help',
  'accounting coursework help': '/accounting-homework-help',
  'accounting coursework': '/accounting-homework-help',
  'financial accounting': '/accounting-homework-help',
  'managerial accounting': '/accounting-homework-help',
  'economics homework help': '/economics-homework-help',
  'micro and macroeconomics': '/economics-homework-help',
  'mechanical engineering homework help': '/mechanical-engineering-homework-help',
  'mechanical and civil eng': '/mechanical-engineering-homework-help',
  'engineering homework help': '/mechanical-engineering-homework-help',
  'civil engineering homework help': '/civil-engineering-homework-help',
  'civil and mechanical eng': '/civil-engineering-homework-help',
  'nursing homework help': '/nursing-homework-help',
  'finance homework help': '/finance-homework-help',
  'corporate finance': '/finance-homework-help',
  'finance coursework help': '/finance-homework-help',
  'business statistics homework help': '/business-statistics-homework-help',
  'business statistics': '/business-statistics-homework-help',
  'statistics assignment experts': '/business-statistics-homework-help',
  'marketing homework help': '/marketing-homework-help',
  'business law homework help': '/business-law-homework-help',
  'business law': '/business-law-homework-help',
  'law assignment helper': '/business-law-homework-help',
  'commercial law': '/business-law-homework-help',
  'free math software for students': '/free-math-software-for-students',
  'free math software': '/free-math-software-for-students',
  'math software for students': '/free-math-software-for-students',
  'math software': '/free-math-software-for-students',

  // Category B — Assignment Help (10 exact CSV pages + assignment hub)
  'assignment helper': '/assignment-helper',
  'online assignment helper': '/assignment-helper',
  'assignment assistance online': '/assignment-helper',
  'help with python assignment': '/help-with-python-assignment',
  'python and java projects': '/help-with-python-assignment',
  'help with java assignment': '/help-with-java-assignment',
  'coding assignment help': '/coding-assignment-help',
  'coding assignment helper': '/coding-assignment-help',
  'finance assignment helper': '/finance-assignment-helper',
  'financial ratio analysis': '/finance-assignment-helper',
  'help with nursing assignment': '/help-with-nursing-assignment',
  'nursing assignment help': '/help-with-nursing-assignment',
  'maths assignment help': '/maths-assignment-help',
  'math assignment help': '/maths-assignment-help',
  'biology assignment help': '/biology-assignment-help',
  'biology projects': '/biology-assignment-help',
  'university assignment help': '/university-assignment-help',
  'university assignment helper': '/university-assignment-help',
  'help with university assignment': '/university-assignment-help',
  'university assignment format': '/university-assignment-help',
  'turnitin-safe assignment guidance': '/university-assignment-help',
  'assignment editing service': '/university-assignment-help',
  'mba assignment helper': '/university-assignment-help',
  'mba case studies': '/university-assignment-help',
  'reflective assignment help': '/reflective-assignment-help',
  'reflective essay review': '/reflective-assignment-help',
  'reflective essays': '/reflective-assignment-help',
  'reflective reports': '/reflective-assignment-help',
  'reflective writing guide': '/reflective-assignment-help',
  'assignment guidance': '/assignment-guidance',
  'lab report writing help': '/biology-assignment-help',
  'lab report structure': '/biology-assignment-help',

  // Category C — Coursework & Online Class (3 exact CSV pages + coursework hub)
  'online class helper': '/online-class-helper',
  'online coursework help': '/online-coursework-help',
  'university coursework help': '/online-coursework-help',
  'coursework assistance': '/online-coursework-help',
  'coursework help service': '/online-coursework-help',
  'professional coursework help': '/online-coursework-help',
  'weekly coursework mentoring': '/online-coursework-help',
  'weekly coursework': '/online-coursework-help',
  'online coursework support': '/online-coursework-help',
  'coursework tutoring': '/coursework-tutoring',
  'online exam preparation': '/services/coursework-track',
  'assignments examples': '/assignments-examples',
  'assignment examples': '/assignments-examples',

  // Category D — Essays, Dissertations & Free Tools (11 exact CSV pages + tools)
  'grammar checker free': '/grammar-checker-free',
  'free online grammar check': '/grammar-checker-free',
  'free online grammar check and correction': '/grammar-checker-free',
  'check for grammar': '/grammar-checker-free',
  'check grammar online free': '/grammar-checker-free',
  'grammar corrector': '/grammar-checker-free',
  'online grammar check tool': '/grammar-checker-free',
  'grammar check my paper': '/grammar-checker-free',
  'assignment grammar checker': '/grammar-checker-free',
  'fix grammar free online': '/grammar-checker-free',
  'free grammar check': '/grammar-checker-free',
  'turnitin plagiarism checker free': '/turnitin-plagiarism-checker-free',
  'turnitin free': '/turnitin-plagiarism-checker-free',
  'plagiarism checker turnitin free online': '/turnitin-plagiarism-checker-free',
  'turnitin similarity report free': '/turnitin-plagiarism-checker-free',
  'turnitin similarity report': '/turnitin-plagiarism-checker-free',
  'turnitin similarity reports': '/turnitin-plagiarism-checker-free',
  'turnitin similarity report guide': '/turnitin-plagiarism-checker-free',
  'turnitin similarity check guide': '/turnitin-plagiarism-checker-free',
  'turnitin similarity': '/turnitin-plagiarism-checker-free',
  'free turnitin report': '/turnitin-plagiarism-checker-free',
  'free similarity checker turnitin': '/turnitin-plagiarism-checker-free',
  'turnitin report online': '/turnitin-plagiarism-checker-free',
  'plagiarism check': '/turnitin-plagiarism-checker-free',
  'originality check before submission': '/turnitin-plagiarism-checker-free',
  'essay writing help': '/essay-writing-help',
  'essay helper online': '/essay-writing-help',
  'essay homework help': '/essay-writing-help',
  'academic essay editing': '/essay-writing-help',
  'academic essay coaching': '/essay-writing-help',
  'university essay coaching': '/essay-writing-help',
  'essay editing and proofreading': '/essay-writing-help',
  'essay editing': '/essay-writing-help',
  'writing tutoring': '/writing-tutoring',
  '500 word essays': '/500-word-essays',
  '500-word essays': '/500-word-essays',
  '500 word essay structure': '/500-word-essays',
  '750 word essay': '/750-word-essay',
  '750-word essay': '/750-word-essay',
  '1000 word essays': '/1000-word-essays',
  '1000-word essays': '/1000-word-essays',
  '1000 word essay structure': '/1000-word-essays',
  '1500 word essays': '/1500-word-essays',
  '1500-word essays': '/1500-word-essays',
  '1500 word essay structure': '/1500-word-essays',
  'literary analysis essay': '/literary-analysis-essay',
  'literary analysis essay help': '/literary-analysis-essay',
  'literary analysis': '/literary-analysis-essay',
  'poetic devices examples': '/poetic-devices-examples',
  'poetic devices': '/poetic-devices-examples',
  'different types of irony in literature': '/poetic-devices-examples',
  'research and dissertation help': '/research-and-dissertation-help',
  'research and dissertation': '/research-and-dissertation-help',
  'dissertation research paper': '/research-and-dissertation-help',
  'dissertation writing coaching': '/research-and-dissertation-help',
  'dissertation coaching': '/research-and-dissertation-help',
  'dissertation help usa': '/research-and-dissertation-help',
  'dissertation help australia': '/research-and-dissertation-help',
  'management dissertation help': '/research-and-dissertation-help',
  'management dissertation topics': '/research-and-dissertation-help',
  'undergraduate dissertation guide': '/research-and-dissertation-help',
  'undergraduate dissertation roadmaps': '/research-and-dissertation-help',
  'dissertation roadmap': '/research-and-dissertation-help',
  'dissertation literature review': '/research-and-dissertation-help',
  'difference between dissertation and project': '/difference-between-dissertation-and-project',
  'difference between research project and dissertation': '/difference-between-dissertation-and-project',

  // Category E — Writing Guides & Methodology (12 exact CSV pages)
  'styles of writing': '/styles-of-writing',
  'styles of writings': '/styles-of-writing',
  'types of writing styles': '/styles-of-writing',
  'writing styles': '/styles-of-writing',
  'writing style guides': '/styles-of-writing',
  'descriptive writing': '/descriptive-writing',
  'descriptive in writing': '/descriptive-writing',
  'peel paragraph': '/peel-paragraph',
  'paragraph peel': '/peel-paragraph',
  'peel method of writing': '/peel-paragraph',
  'peel paragraph method': '/peel-paragraph',
  'peel method': '/peel-paragraph',
  'peel structure': '/peel-paragraph',
  'persuasive writing techniques': '/persuasive-writing-techniques',
  'methods of persuasion in writing': '/persuasive-writing-techniques',
  'persuasion techniques in writing': '/persuasive-writing-techniques',
  'persuasion techniques': '/persuasive-writing-techniques',
  'persuasive techniques': '/persuasive-writing-techniques',
  'argumentative writing essay': '/argumentative-writing-essay',
  'argumentative writing essay review': '/argumentative-writing-essay',
  'argumentative essays': '/argumentative-writing-essay',
  'reflection paper': '/reflection-paper',
  'reflections paper': '/reflection-paper',
  'reflection paper format': '/reflection-paper',
  'reaction paper format': '/reaction-paper-format',
  'format of reaction paper sample': '/reaction-paper-format',
  'reaction paper outline': '/reaction-paper-format',
  'reaction papers': '/reaction-paper-format',
  'personal essay structure': '/personal-essay-structure',
  'personal essays': '/personal-essay-structure',
  'connecting words in an essay': '/connecting-words-in-an-essay',
  'transition and linking words': '/connecting-words-in-an-essay',
  'methodology qualitative': '/methodology-qualitative',
  'qualitative research methodology': '/methodology-qualitative',
  'qualitative analysis methodology': '/methodology-qualitative',
  'techniques of qualitative research': '/methodology-qualitative',
  'best qualitative research methods': '/methodology-qualitative',
  'qualitative research design': '/methodology-qualitative',
  'qualitative research': '/methodology-qualitative',
  'qualitative methodology': '/methodology-qualitative',
  'research methodology': '/methodology-qualitative',
  'qualitative approach examples': '/qualitative-approach-examples',
  'example of qualitative approach': '/qualitative-approach-examples',
  'example of qualitative methods': '/qualitative-approach-examples',
  'examples of qualitative studies': '/qualitative-approach-examples',
  'research approach for qualitative research': '/qualitative-approach-examples',
  'types of qualitative analysis methods': '/qualitative-approach-examples',
  'qualitative research tools examples': '/qualitative-approach-examples',
  'biological science research topics': '/biological-science-research-topics',
  'biology thesis topics': '/biological-science-research-topics',
  'biology dissertation topics': '/biological-science-research-topics',
  'biology research proposal topics': '/biological-science-research-topics',
  'biology research topics': '/biological-science-research-topics',

  // Core Interactive Student Tools & Guides
  'academic paraphraser': '/tools/academic-paraphraser',
  'sentence flow checker': '/tools/academic-paraphraser',
  'academic writing clarity tool': '/tools/academic-paraphraser',
  'ethical paraphrasing': '/tools/academic-paraphraser',
  'apa 7th citation generator': '/tools/citation-generator',
  'apa 7th citation check': '/tools/citation-generator',
  'harvard reference generator': '/tools/citation-generator',
  'harvard reference check': '/tools/citation-generator',
  'mla citation generator': '/tools/citation-generator',
  'citation generator': '/tools/citation-generator',
  'apa 7th and harvard': '/tools/citation-generator',
  'apa 7th edition': '/tools/citation-generator',
  'harvard referencing': '/tools/citation-generator',
  'mla 9th edition': '/tools/citation-generator',
  'university grade converter': '/tools/university-grade-converter',
  'free student pdf tools': '/tools',
  'computer science student tools': '/tools/computer-science',
  'sql playground': '/tools/computer-science',
  'algorithm visualizer': '/tools/computer-science',
  '27 math solvers': '/tools/math',
  '70 free tools': '/tools',
  'free student tools': '/tools',
  'quantitative vs qualitative research methodologies':
    '/blog/quantitative-vs-qualitative-research-methodologies-choosing-your-thesis-paradigm',
  'academic integrity 2026':
    '/blog/academic-integrity-generative-ai-and-turnitin-ethical-citation-guidelines-for-2026',
  'generative ai citation guidelines':
    '/blog/academic-integrity-generative-ai-and-turnitin-ethical-citation-guidelines-for-2026',
  'psychology homework help': '/homework-help-services',
  'comparative analysis essay structure': '/essay-writing-help',
  'comparative analysis paper': '/essay-writing-help',
  'explanatory synthesis essay': '/essay-writing-help',
  'comparative essay thesis statement': '/essay-writing-help',
  'creative writing exercises': '/styles-of-writing',
  'skills for technical writer': '/styles-of-writing',
  'turnitin safe assignment guidance': '/university-assignment-help',
  'milestone escrow tutoring': '/services/1-on-1-live-tutoring',
  'global university tutors': '/tutors',
};

// Auto-index EVERY primaryKeyword and secondaryKeyword from all 52 CSV keyword pages
const BUILT_KEYWORD_URL_INDEX: Record<string, string> = (() => {
  const index: Record<string, string> = {};

  // 1. Seed from all 52 CSV keyword pages (primaryKeyword takes highest precedence)
  for (const page of CSV_KEYWORD_PAGES) {
    const primaryNorm = normalizePhrase(page.primaryKeyword);
    if (primaryNorm && !index[primaryNorm]) {
      index[primaryNorm] = page.path;
    }
    const slugAsWords = normalizePhrase(page.slug.replace(/-/g, ' '));
    if (slugAsWords && !index[slugAsWords]) {
      index[slugAsWords] = page.path;
    }
  }

  for (const page of CSV_KEYWORD_PAGES) {
    for (const secondary of page.secondaryKeywords) {
      const secNorm = normalizePhrase(secondary);
      if (secNorm && !index[secNorm]) {
        index[secNorm] = page.path;
      }
    }
  }

  // 2. Apply explicit curated overrides/aliases (without clobbering exact CSV primary pages)
  for (const [rawKey, targetUrl] of Object.entries(EXPLICIT_KEYWORD_URL_MAP)) {
    const norm = normalizePhrase(rawKey);
    if (norm && !index[norm]) {
      index[norm] = targetUrl;
    }
  }

  return index;
})();

const COUNTRY_SLUGS: Array<{ names: string[]; slug: string }> = [
  { names: ['usa', 'us', 'united states', 'american'], slug: 'usa' },
  { names: ['uk', 'united kingdom', 'british'], slug: 'uk' },
  { names: ['canada', 'canadian'], slug: 'canada' },
  { names: ['australia', 'australian'], slug: 'australia' },
  { names: ['uae', 'dubai', 'abu dhabi', 'emirates'], slug: 'uae' },
  { names: ['ireland', 'irish'], slug: 'ireland' },
  { names: ['new zealand', 'nz'], slug: 'new-zealand' },
  { names: ['singapore', 'singaporean'], slug: 'singapore' },
  { names: ['germany', 'german'], slug: 'germany' },
  { names: ['france', 'french'], slug: 'france' },
  { names: ['netherlands', 'dutch'], slug: 'netherlands' },
  { names: ['saudi arabia', 'ksa', 'riyadh'], slug: 'saudi-arabia' },
  { names: ['qatar', 'doha'], slug: 'qatar' },
  { names: ['kuwait'], slug: 'kuwait' },
  { names: ['malaysia', 'kuala lumpur'], slug: 'malaysia' },
  { names: ['japan', 'tokyo'], slug: 'japan' },
  { names: ['spain', 'spanish'], slug: 'spain' },
  { names: ['italy', 'italian'], slug: 'italy' },
  { names: ['bahrain'], slug: 'bahrain' },
  { names: ['oman'], slug: 'oman' },
  { names: ['south korea', 'korea', 'seoul'], slug: 'south-korea' },
  { names: ['india', 'indian'], slug: 'india' },
  { names: ['south africa'], slug: 'south-africa' },
];

function resolveLocalizedCountryKeywordUrl(normalized: string): string | null {
  for (const country of COUNTRY_SLUGS) {
    for (const token of country.names) {
      const tokenRegex = new RegExp(`\\b${token.replace(/\s+/g, '\\s+')}\\b`, 'i');
      if (!tokenRegex.test(normalized)) continue;

      if (normalized.includes('assignment')) {
        return `/assignment-guidance-${country.slug}`;
      }
      if (normalized.includes('coursework')) {
        return `/coursework-tutoring-${country.slug}`;
      }
      if (normalized.includes('writing') || normalized.includes('essay')) {
        return `/writing-tutoring-${country.slug}`;
      }
      if (normalized.includes('tutor') || normalized.includes('homework')) {
        return `/online-tutoring-${country.slug}`;
      }
    }
  }
  return null;
}

function normalizePathname(pathname?: string): string {
  if (!pathname) return '';
  return pathname.split('?')[0].split('#')[0].trim().toLowerCase().replace(/\/+$/, '') || '/';
}

/**
 * Resolves any embedded keyword phrase to its exact live destination URL.
 * Automatically prevents self-referential links when `currentPathname` matches the target URL.
 */
export function resolveKeywordToUrl(
  phrase: string,
  currentPathname?: string
): string | null {
  const norm = normalizePhrase(phrase);
  if (!norm || norm.length < 4) return null;

  let targetUrl: string | null = BUILT_KEYWORD_URL_INDEX[norm] || null;

  if (!targetUrl) {
    targetUrl = resolveLocalizedCountryKeywordUrl(norm);
  }

  // Fallback substring match for longer localized phrases (e.g. "university assignment help in USA" -> exact CSV or country URL)
  if (!targetUrl) {
    for (const page of CSV_KEYWORD_PAGES) {
      const pk = normalizePhrase(page.primaryKeyword);
      if (pk.length >= 10 && norm.includes(pk)) {
        targetUrl = page.path;
        break;
      }
    }
  }

  if (!targetUrl) return null;

  const activePath =
    currentPathname !== undefined
      ? normalizePathname(currentPathname)
      : typeof window !== 'undefined'
        ? normalizePathname(window.location.pathname)
        : '';

  if (activePath && normalizePathname(targetUrl) === activePath) {
    return null;
  }

  return targetUrl;
}

export const KEYWORD_URL_INDEX_SIZE = Object.keys(BUILT_KEYWORD_URL_INDEX).length;
