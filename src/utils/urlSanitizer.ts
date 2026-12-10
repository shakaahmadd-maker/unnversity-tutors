/**
 * Shared URL, slug, and query-parameter sanitization utilities used across
 * Express routing, SSR metadata rendering, sitemap generation, and React views.
 *
 * Prevents literal/encoded newlines (\r, \n, %0A, %0D), control characters,
 * unencoded spaces, raw slashes, and double-encoded entities (%2526) from
 * appearing in generated links, browser history URLs, canonical tags, or API queries.
 */

const CONTROL_AND_LINEBREAK_RE = /[\x00-\x1F\x7F\u2028\u2029]+/g;
const ENCODED_CONTROL_RE = /%(?:0[0-9a-f]|1[0-9a-f]|7f)/gi;

/**
 * Strips literal control characters, CR/LF/tabs, and Unicode line separators,
 * collapsing consecutive whitespace into a single space.
 */
export function stripControlAndLineBreaks(input: unknown): string {
  return String(input ?? '')
    .replace(CONTROL_AND_LINEBREAK_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Safely decodes a URL query or path token (up to 2 passes to unwind accidental
 * double-encoding such as %2526 or %250A) without throwing on malformed % sequences.
 */
export function safeDecodeUriComponent(raw: unknown): string {
  let current = String(raw ?? '');
  for (let pass = 0; pass < 2; pass++) {
    const cleaned = current.replace(ENCODED_CONTROL_RE, ' ');
    try {
      const decoded = decodeURIComponent(cleaned.replace(/\+/g, ' '));
      if (decoded === current) break;
      current = decoded;
    } catch {
      current = cleaned;
      break;
    }
  }
  return stripControlAndLineBreaks(current);
}

/**
 * Sanitizes a user-supplied or database-sourced subject/location/search string
 * before querying APIs/DBs or rendering into UI state.
 */
export function sanitizeQueryParamValue(raw: unknown, maxLen = 120): string {
  const decoded = safeDecodeUriComponent(raw)
    .replace(/\\/g, ' ')
    .replace(/\s*\/\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!decoded) return '';
  return decoded.length > maxLen ? decoded.slice(0, maxLen).trim() : decoded;
}

/**
 * Converts a subject or filter label into a clean, lowercase, URL-safe slug token
 * containing only [a-z0-9-], with zero spaces, slashes, line breaks, or %26 entities.
 *
 * Examples:
 * - "Formal Mathematical \nInduction" -> "formal-mathematical-induction"
 * - "Mendelian & Population \nGenetics" -> "mendelian-population-genetics"
 * - "AP Calculus AB/BC" -> "ap-calculus-ab-bc"
 */
export function slugifyQueryToken(raw: unknown, maxLen = 96): string {
  const clean = safeDecodeUriComponent(raw)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!clean) return '';
  return clean.length > maxLen ? clean.slice(0, maxLen).replace(/-+$/g, '') : clean;
}

/**
 * Normalizes a subject/location string (whether human-readable or hyphenated slug)
 * for flexible case-insensitive matching against tutor records and API queries.
 */
export function normalizeMatchToken(raw: unknown): string {
  return safeDecodeUriComponent(raw)
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[-_/]+/g, ' ')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks whether a raw query string (e.g. "?subject=Formal%20Mathematical%0AInduction")
 * contains malformed sequences: literal/encoded CR/LF or control chars, unencoded
 * spaces/slashes inside query values, or double-encoded percent sequences.
 */
export function hasMalformedQueryString(rawQueryWithQuestion: string): boolean {
  if (!rawQueryWithQuestion) return false;
  const queryPart = rawQueryWithQuestion.startsWith('?')
    ? rawQueryWithQuestion.slice(1)
    : rawQueryWithQuestion;
  if (!queryPart) return false;

  // Literal control chars / line breaks / raw spaces / raw backslashes
  if (/[\x00-\x1F\x7F\s\\]/.test(queryPart)) return true;
  // Encoded control characters including %0A, %0D, %09, %00
  if (ENCODED_CONTROL_RE.test(queryPart)) return true;
  // Double-encoded percent sequences (e.g. %2526, %2520, %250A)
  if (/%25[0-9a-f]{2}/i.test(queryPart)) return true;
  // Raw unencoded slashes or literal %20 inside subject/location values (should be clean slug/encoded)
  const pairs = queryPart.split('&');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx < 0) continue;
    const key = pair.slice(0, eqIdx).toLowerCase();
    const rawVal = pair.slice(eqIdx + 1);
    if (key === 'subject' || key === 'location' || key === 'country') {
      if (rawVal.includes('/') || /%2f/i.test(rawVal) || /%26/i.test(rawVal) || /%20/i.test(rawVal)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Rebuilds a clean, safely encoded query string from a raw query suffix.
 * Normalizes `subject` into a clean URL-safe slug and strips control/newline characters
 * from all other parameters.
 */
export function sanitizeRawQueryString(rawQueryWithQuestion: string): {
  cleanQuery: string;
  changed: boolean;
} {
  if (!rawQueryWithQuestion) return { cleanQuery: '', changed: false };
  const rawBody = rawQueryWithQuestion.startsWith('?')
    ? rawQueryWithQuestion.slice(1)
    : rawQueryWithQuestion;
  if (!rawBody) return { cleanQuery: '', changed: false };

  const outParams = new URLSearchParams();
  const rawPairs = rawBody.split('&');
  for (const rawPair of rawPairs) {
    if (!rawPair) continue;
    const eqIdx = rawPair.indexOf('=');
    const rawKey = eqIdx >= 0 ? rawPair.slice(0, eqIdx) : rawPair;
    const rawVal = eqIdx >= 0 ? rawPair.slice(eqIdx + 1) : '';
    const cleanKey = stripControlAndLineBreaks(safeDecodeUriComponent(rawKey)).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanKey) continue;

    const lowerKey = cleanKey.toLowerCase();
    let cleanVal = '';
    if (lowerKey === 'subject') {
      cleanVal = slugifyQueryToken(rawVal);
    } else if (lowerKey === 'page') {
      const parsed = Number.parseInt(safeDecodeUriComponent(rawVal), 10);
      if (Number.isFinite(parsed) && parsed > 1) {
        cleanVal = String(parsed);
      } else {
        // Drop redundant ?page=1 or invalid ?page=abc
        continue;
      }
    } else {
      cleanVal = sanitizeQueryParamValue(rawVal);
    }

    if (cleanVal) {
      outParams.set(cleanKey, cleanVal);
    }
  }

  const serialized = outParams.toString();
  const cleanQuery = serialized ? `?${serialized}` : '';
  const originalNormalized = rawBody ? `?${rawBody}` : '';
  return {
    cleanQuery,
    changed: cleanQuery !== originalNormalized || hasMalformedQueryString(originalNormalized),
  };
}
