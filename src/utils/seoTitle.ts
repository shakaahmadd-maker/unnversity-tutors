/**
 * Centralized SEO <title> formatting helpers ensuring every indexable page
 * stays within the optimal 30–60 character search snippet range without
 * awkward mid-word cuts or trailing punctuation.
 */

export const SEO_TITLE_MAX_LENGTH = 60;

const TRAILING_DANGLING_WORD_RE =
  /\s+(?:&|and|or|for|of|in|on|to|with|by|from|the|a|an|vs\.?|at)$/i;

const TRAILING_PUNCT_RE = /[\s\-–—:|,/(&+]+$/;

function cleanTrailingBoundary(text: string): string {
  let result = text.trim();
  let prev = '';
  while (result !== prev) {
    prev = result;
    result = result.replace(TRAILING_PUNCT_RE, '').trim();
    result = result.replace(TRAILING_DANGLING_WORD_RE, '').trim();
    // Balance unclosed opening parenthesis
    const opens = (result.match(/\(/g) || []).length;
    const closes = (result.match(/\)/g) || []).length;
    if (opens > closes) {
      const lastOpen = result.lastIndexOf('(');
      if (lastOpen > 12) {
        result = result.slice(0, lastOpen).trim();
      }
    }
  }
  return result;
}

export function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const candidate = lastSpace >= Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return cleanTrailingBoundary(candidate);
}

/**
 * Fits any SEO title cleanly within `maxLen` (default 60) characters.
 * Preserves brand suffix when it fits, otherwise preserves the full topic
 * title cleanly without awkward truncation.
 */
export function fitSeoTitle(rawTitle: string, maxLen = SEO_TITLE_MAX_LENGTH): string {
  const normalized = String(rawTitle || '').replace(/\s+/g, ' ').trim();
  if (!normalized || normalized.length <= maxLen) return normalized;

  // 1. Separate trailing brand suffix if present
  const brandMatch = normalized.match(/\s*\|\s*(University[- ]Tutors(?:\.com)?)$/i);
  const baseRaw = brandMatch
    ? normalized.slice(0, normalized.length - brandMatch[0].length).trim()
    : normalized;

  // If shorter brand suffix fits with base, use it
  if (brandMatch) {
    const withBrand = `${baseRaw} | University Tutors`;
    if (withBrand.length <= maxLen) return withBrand;
    if (baseRaw.length <= maxLen) return baseRaw;
  }

  // 2. Strip verbose boilerplate phrases only when over limit
  let candidate = baseRaw
    .replace(/\s+with\s+Real-Life\s+[A-Za-z-]+\s+Examples\b/gi, '')
    .replace(/\s+with\s+Real-Life\s+Examples\b/gi, '')
    .replace(/\s+with\s+(?:Wet-Lab|Lab|Gene Therapy|Assay)\s+Examples\b/gi, '')
    .replace(/\s+with\s+(?:Examples|Cases|Diagrams)\b/gi, '')
    .replace(/\s*:\s*Coursework Help,\s*Tutoring\s*&\s*Assignment Support$/i, ' Coursework & Tutoring Help')
    .replace(/\s*:\s*Coursework Help\s*&\s*Assignment Support$/i, ' Help')
    .replace(/\s+Coursework Help,\s*Tutoring\s*&\s*Assignment Support$/i, ' Coursework Help & Tutoring')
    .replace(/\s+/g, ' ')
    .trim();

  if (candidate.length <= maxLen) return candidate;

  // 3. Remove trailing parenthetical details if that makes it fit cleanly
  const noTrailingParens = candidate.replace(/\s*\([^)]{6,}\)\s*$/, '').trim();
  if (noTrailingParens.length >= 24 && noTrailingParens.length <= maxLen) {
    return cleanTrailingBoundary(noTrailingParens);
  }

  // 4. Remove inline parentheticals if still too long
  const noParens = candidate.replace(/\s*\([^)]{6,}\)/g, '').replace(/\s+/g, ' ').trim();
  if (noParens.length >= 24 && noParens.length <= maxLen) {
    return cleanTrailingBoundary(noParens);
  }
  if (noParens.length < candidate.length && noParens.length >= 24) {
    candidate = noParens;
  }

  // 5. Try dropping leading "Free " on tool titles if it gets under limit
  if (/^Free\s+/i.test(candidate)) {
    const withoutFree = candidate.replace(/^Free\s+/i, '').trim();
    if (withoutFree.length <= maxLen) return withoutFree;
    candidate = withoutFree;
  }

  // 6. If title has a clean subtitle separator (em-dash or colon), check if keeping left side fits cleanly
  const sepIdx = Math.max(candidate.indexOf(' — '), candidate.indexOf(' – '));
  if (sepIdx >= 26 && sepIdx <= maxLen) {
    return cleanTrailingBoundary(candidate.slice(0, sepIdx));
  }

  // 7. Graceful word-boundary trim
  return trimAtWordBoundary(candidate, maxLen);
}

const SUBJECT_COMPACT_MAP: Array<[RegExp, string]> = [
  [/^Music\s*\([^)]+\)$/i, 'Music'],
  [/^Foreign Languages\s*\([^)]+\)$/i, 'Foreign Languages'],
  [/^Visual Arts\s*\([^)]+\)$/i, 'Visual Arts'],
  [/^Literature\s*\([^)]+\)$/i, 'Literature'],
  [/^Industrial Arts\s*\/.*$/i, 'Industrial Arts'],
  [/^Home Economics\s*\/.*$/i, 'Home Economics'],
  [/^Career\s*&\s*Technical Education\s*\(CTE\)$/i, 'CTE'],
  [/^Physical Education\s*\/\s*Sports$/i, 'Physical Education'],
  [/^Religious Studies\s*\/\s*Theology$/i, 'Theology'],
  [/^Biology\s*\/\s*Life Science$/i, 'Biology'],
  [/^Computer Science\s*\/\s*Coding$/i, 'Computer Science'],
  [/^Law\s*\/\s*Legal Studies$/i, 'Law'],
  [/^Earth Science\s*\/\s*Geology$/i, 'Geology'],
  [/^Drama\s*\/\s*Theater$/i, 'Drama & Theater'],
  [/^Film\s*\/\s*Media Studies$/i, 'Film & Media'],
  [/^Civics\s*\/\s*Government$/i, 'Civics'],
  [/^Public Speaking\s*\/\s*Speech$/i, 'Public Speaking'],
  [/^Journalism\s*\/\s*Yearbook$/i, 'Journalism'],
  [/^First Aid\s*\/\s*Safety$/i, 'First Aid & Safety'],
  [/^Psychology\s*\(AP\/advanced\)$/i, 'AP Psychology'],
  [/^Statistics\s*&\s*Probability$/i, 'Statistics'],
  [/^Grammar\s*&\s*Composition$/i, 'Grammar & Writing'],
  [/^Anatomy\s*&\s*Physiology$/i, 'Anatomy & Physiology'],
  [/^Financial Technology\s*\(FinTech\)$/i, 'FinTech'],
  [/^Academic Essay Writing$/i, 'Essay Writing'],
  [/^Environmental Engineering$/i, 'Environmental Eng.'],
  [/^Aerospace Engineering$/i, 'Aerospace Eng.'],
  [/^Biomedical Engineering$/i, 'Biomedical Eng.'],
  [/^Structural Engineering$/i, 'Structural Eng.'],
  [/^Chemical Engineering$/i, 'Chemical Eng.'],
  [/^Advanced Manufacturing$/i, 'Manufacturing'],
  [/^Semiconductor Technology$/i, 'Semiconductors'],
  [/^Automotive Technology$/i, 'Automotive Tech'],
  [/^Information Technology$/i, 'IT'],
  [/^Discrete Mathematics$/i, 'Discrete Math'],
  [/^Advanced Mathematics$/i, 'Mathematics'],
  [/^Environmental Science$/i, 'Environmental Sci.'],
  [/^Reading\s*&\s*Literacy$/i, 'Reading & Literacy'],
  [/^Health Occupations$/i, 'Health Sciences'],
];

function compactTutorSubject(subject: string): string {
  const clean = String(subject || 'University').replace(/\s+/g, ' ').trim();
  for (const [pattern, replacement] of SUBJECT_COMPACT_MAP) {
    if (pattern.test(clean)) return replacement;
  }
  return clean.replace(/\s*\([^)]+\)/g, '').trim() || 'University';
}

function compactTutorLocation(location: string): string {
  const clean = String(location || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Online';
  // "Singapore (Central Region)" -> "Singapore", "Boston, MA" -> "Boston"
  const noParens = clean.replace(/\s*\([^)]*\)/g, '').trim();
  const primaryCity = noParens.split(',')[0].trim();
  return primaryCity || noParens || 'Online';
}

function compactTutorName(name: string): string {
  return String(name || 'Verified Tutor')
    .replace(/,\s*(?:M\.Sc\.|M\.Ed\.|M\.A\.|M\.S\.|Ph\.D\.|MBA)(?:\s*\/\s*(?:M\.Sc\.|M\.Ed\.|M\.A\.|M\.S\.))*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a crisp, unique <= 60 character <title> for /tutor/:slug profiles.
 */
export function buildTutorSeoTitle(
  name: string,
  primarySubject: string,
  locationDisplay: string
): string {
  const fullName = String(name || 'Verified Tutor').replace(/\s+/g, ' ').trim();
  const shortName = compactTutorName(fullName);
  const subject = compactTutorSubject(primarySubject);
  const city = compactTutorLocation(locationDisplay);

  const candidates = [
    `${shortName} – ${subject} Tutor (${city}) | UT`,
    `${shortName} – ${subject} Tutor | University Tutors`,
    `${shortName} – ${subject} Tutor (${city})`,
    `${shortName.replace(/^Prof\.\s+Dr\.\s+/i, 'Prof. ')} – ${subject} Tutor (${city})`,
    `${shortName} – ${subject} Tutor`,
  ];

  for (const c of candidates) {
    if (c.length <= SEO_TITLE_MAX_LENGTH) return c;
  }
  return fitSeoTitle(`${shortName} – ${subject} Tutor`, SEO_TITLE_MAX_LENGTH);
}
