import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { User } from '../types';
import { apiJson, isAbortError, resolveMediaUrl } from '../lib/apiClient';
import { store } from '../lib/store';
import { ResponsiveAvatar } from './ResponsiveImage';
import { assignUniqueTutorSlugs, getTutorCanonicalSlug } from '../utils/tutorSlug';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';

interface LiveTutorRecord extends Partial<Omit<User, 'subjects' | 'subjectExpertise'>> {
  id: string;
  name: string;
  reviewsCount?: number;
  profileImageUrl?: string;
  subjectExpertise?: string[] | string;
  subjects?: string[] | string;
}

interface TutorsApiResponse {
  success?: boolean;
  tutors?: LiveTutorRecord[];
}

interface FloatingMentorCard {
  id: string;
  raw: LiveTutorRecord;
  slug: string;
  name: string;
  avatarSrc: string;
  fallbackAvatarSrc: string;
  department: string;
  subtitle: string;
  bio: string;
  ratingText: string;
  reviewCountText: string;
  subjects: string[];
}

export interface FloatingTutorProfilesMarqueeProps {
  tutors?: User[];
  onNavigate: (view: string) => void;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  subjectHint?: string;
}

// Module-level shared cache so floating tutor profiles render instantaneously across SPA routes
let cachedTutorsList: LiveTutorRecord[] = [];
let inflightTutorsPromise: Promise<LiveTutorRecord[]> | null = null;

function fetchSharedActiveTutors(): Promise<LiveTutorRecord[]> {
  if (cachedTutorsList.length > 0) {
    return Promise.resolve(cachedTutorsList);
  }
  if (!inflightTutorsPromise) {
    inflightTutorsPromise = apiJson<TutorsApiResponse>(
      '/api/tutors?activeOnly=true&page=1&limit=40'
    )
      .then((data) => {
        if (Array.isArray(data?.tutors) && data.tutors.length > 0) {
          cachedTutorsList = data.tutors;
          return cachedTutorsList;
        }
        return [];
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          // Graceful fallback to passed tutors prop
        }
        return [];
      })
      .finally(() => {
        inflightTutorsPromise = null;
      });
  }
  return inflightTutorsPromise;
}

function buildInitialsFallback(name: string): string {
  const initials =
    (name || 'UT')
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'UT';

  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#FFF7ED"/><text x="50%" y="54%" font-family="system-ui,-apple-system,sans-serif" font-size="32" font-weight="800" fill="#EA580C" dominant-baseline="middle" text-anchor="middle">${initials}</text></svg>`
  )}`;
}

function parseSubjects(tutor: LiveTutorRecord): string[] {
  const list: string[] = [];
  if (tutor.primarySubject && typeof tutor.primarySubject === 'string') {
    list.push(tutor.primarySubject.trim());
  }
  const collect = (raw: unknown) => {
    if (!raw) return;
    if (Array.isArray(raw)) {
      raw.forEach((v) => {
        if (typeof v === 'string' && v.trim()) list.push(v.trim());
      });
    } else if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) return;
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            parsed.forEach((v) => {
              if (typeof v === 'string' && v.trim()) list.push(v.trim());
            });
            return;
          }
        } catch {
          // fall through
        }
      }
      trimmed.split(',').forEach((s) => {
        if (s.trim()) list.push(s.trim());
      });
    }
  };
  collect(tutor.subjectExpertise);
  collect(tutor.subjects);
  return Array.from(new Set(list));
}

function scoreSubjectRelevance(mentor: FloatingMentorCard, subjectHint?: string): number {
  if (!subjectHint || !subjectHint.trim()) return 0;
  const stopWords = new Set([
    'help',
    'with',
    'my',
    'online',
    'free',
    'for',
    'and',
    'the',
    'services',
    'service',
    'students',
    'university',
    'guide',
    'examples',
    'format',
    'how',
    'write',
    'words',
    'word',
  ]);
  const tokens = subjectHint
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  if (tokens.length === 0) return 0;

  const haystack = `${mentor.department} ${mentor.subjects.join(' ')} ${mentor.bio} ${mentor.subtitle}`.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    if (haystack.includes(tok)) score += 2;
    if (tok === 'coding' && (haystack.includes('python') || haystack.includes('computer') || haystack.includes('java'))) score += 2;
    if (tok === 'maths' && (haystack.includes('math') || haystack.includes('calculus') || haystack.includes('stat'))) score += 2;
    if ((tok === 'essay' || tok === 'peel' || tok === 'writing' || tok === 'dissertation' || tok === 'grammar') &&
        (haystack.includes('writing') || haystack.includes('literature') || haystack.includes('english') || haystack.includes('research'))) {
      score += 2;
    }
  }
  return score;
}

export default function FloatingTutorProfilesMarquee({
  tutors = [],
  onNavigate,
  eyebrow = 'Vetted University Faculty',
  heading = 'Meet Our Verified Subject-Matter Tutors',
  subheading = 'Hover or tap any floating tutor profile to pause, inspect credentials, or match directly for 1-on-1 ethical coaching.',
  subjectHint,
}: FloatingTutorProfilesMarqueeProps) {
  const [apiTutors, setApiTutors] = useState<LiveTutorRecord[]>(cachedTutorsList);

  useEffect(() => {
    let active = true;
    void fetchSharedActiveTutors().then((list) => {
      if (active && list.length > 0) {
        setApiTutors(list);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const marqueeMentors = useMemo<FloatingMentorCard[]>(() => {
    const byId = new Map<string, LiveTutorRecord>();
    apiTutors.forEach((t) => {
      if (t && t.id && t.name && t.suspended !== true && t.isActive !== false) {
        byId.set(String(t.id), t);
      }
    });
    tutors.forEach((t) => {
      if (t && t.id && t.name && t.suspended !== true && t.isActive !== false) {
        if (!byId.has(String(t.id))) {
          byId.set(String(t.id), t);
        }
      }
    });

    const combined = Array.from(byId.values());
    if (combined.length === 0) return [];

    const slugMap = assignUniqueTutorSlugs(combined);
    const normalized: FloatingMentorCard[] = combined.map((tutor) => {
      const subjects = parseSubjects(tutor);
      const canonicalSlug = getTutorCanonicalSlug(tutor, slugMap);
      const rawAvatar = tutor.profileImageUrl || tutor.avatarUrl || '';
      const resolvedAvatar = rawAvatar ? resolveMediaUrl(rawAvatar) : '';
      const fallbackAvatar = buildInitialsFallback(tutor.name);
      const ratingNum =
        typeof tutor.rating === 'number' && tutor.rating > 0 ? tutor.rating : 4.9;
      const reviewsNum =
        typeof tutor.reviewsCount === 'number' && tutor.reviewsCount > 0
          ? tutor.reviewsCount
          : typeof tutor.reviewCount === 'number' && tutor.reviewCount > 0
            ? tutor.reviewCount
            : 25;

      return {
        id: String(tutor.id),
        raw: tutor,
        slug: canonicalSlug,
        name: tutor.name,
        avatarSrc: resolvedAvatar || fallbackAvatar,
        fallbackAvatarSrc: fallbackAvatar,
        department: tutor.primarySubject || subjects[0] || 'Academic Mentorship',
        subtitle:
          tutor.education ||
          tutor.location ||
          tutor.cityLocation ||
          tutor.city ||
          'Verified University Tutor',
        bio:
          (tutor.bio && tutor.bio.trim()) ||
          (tutor.experience && tutor.experience.trim()) ||
          (subjects.length > 0
            ? `1-on-1 university academic coaching across ${subjects.slice(0, 4).join(', ')}.`
            : 'Structured 1-on-1 university mentoring, rubric alignment, and academic support.'),
        ratingText: ratingNum.toFixed(ratingNum % 1 === 0 ? 1 : 2).replace(/\.00$/, '.0'),
        reviewCountText: `${reviewsNum} verified ${reviewsNum === 1 ? 'review' : 'reviews'}`,
        subjects,
      };
    });

    const sorted = subjectHint
      ? [...normalized].sort(
          (a, b) => scoreSubjectRelevance(b, subjectHint) - scoreSubjectRelevance(a, subjectHint)
        )
      : normalized;

    const base = sorted.slice(0, 20);
    if (base.length >= 6) return base;
    const padded: FloatingMentorCard[] = [];
    while (padded.length < 8) {
      padded.push(...base);
    }
    return padded.slice(0, 8);
  }, [apiTutors, tutors, subjectHint]);

  const handleOpenProfile = (
    e: React.MouseEvent<HTMLAnchorElement>,
    mentor: FloatingMentorCard
  ) => {
    if (isModifiedAnchorClick(e)) return;
    e.preventDefault();
    store.upsertTutorPreview(mentor.raw);
    onNavigate(`/tutor/${encodeURIComponent(mentor.slug)}`);
  };

  const renderCard = (mentor: FloatingMentorCard, keyPrefix: string, ariaHidden: boolean) => {
    const profileHref = `/tutor/${encodeURIComponent(mentor.slug)}`;
    return (
      <article
        key={`${keyPrefix}-${mentor.id}`}
        aria-hidden={ariaHidden}
        className="w-72 sm:w-80 shrink-0 bg-white rounded-2xl border border-orange-200/80 p-5 shadow-xs hover:shadow-md hover:border-orange-300 transition-all flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-3 mb-3">
            <a
              href={profileHref}
              tabIndex={ariaHidden ? -1 : 0}
              onClick={(e) => handleOpenProfile(e, mentor)}
              className="shrink-0 rounded-full focus:outline-none"
              aria-label={`View ${mentor.name} profile`}
            >
              <ResponsiveAvatar
                src={mentor.avatarSrc}
                fallbackSrc={mentor.fallbackAvatarSrc}
                alt={ariaHidden ? '' : mentor.name}
                sizePx={48}
                width={48}
                height={48}
                loading="lazy"
                className="w-12 h-12 rounded-full object-cover border-2 border-orange-200 shrink-0"
              />
            </a>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 block truncate">
                {mentor.department}
              </span>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug flex items-center gap-1 min-w-0">
                <a
                  href={profileHref}
                  tabIndex={ariaHidden ? -1 : 0}
                  onClick={(e) => handleOpenProfile(e, mentor)}
                  className="hover:text-orange-600 transition-colors truncate"
                >
                  {mentor.name}
                </a>
                <CheckCircle2
                  className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
              </h3>
              <span className="text-[11px] text-slate-500 block truncate">
                {mentor.subtitle}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed text-left break-words mb-3 line-clamp-3">
            {mentor.bio}
          </p>
        </div>

        <div className="pt-3 border-t border-orange-100 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 truncate">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
            <span>{mentor.ratingText}</span>
            <span className="text-slate-500 font-normal">({mentor.reviewCountText})</span>
          </span>
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={profileHref}
              tabIndex={ariaHidden ? -1 : 0}
              onClick={(e) => handleOpenProfile(e, mentor)}
              className="text-xs font-semibold text-slate-600 hover:text-orange-600 transition-colors"
            >
              Profile
            </a>
            <a
              href="/get-a-quote"
              tabIndex={ariaHidden ? -1 : 0}
              onClick={(e) => {
                if (isModifiedAnchorClick(e)) return;
                e.preventDefault();
                store.upsertTutorPreview(mentor.raw);
                onNavigate('get-a-quote');
              }}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
            >
              Match →
            </a>
          </div>
        </div>
      </article>
    );
  };

  if (marqueeMentors.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={heading}
      className="py-12 sm:py-16 bg-orange-50/55 border-t border-b border-orange-100/90 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
              {eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {subheading}
            </p>
          </div>
          <a
            href="/tutors"
            onClick={(e) => {
              if (isModifiedAnchorClick(e)) return;
              e.preventDefault();
              onNavigate('tutors');
            }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-700 hover:text-orange-800 underline underline-offset-4 shrink-0 self-start sm:self-auto"
          >
            <span>Browse All 500+ Verified Tutors</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Mathematically Seamless Infinite Floating Tutor Marquee (LTR-locked for RTL compatibility) */}
      <div dir="ltr" className="tutor-marquee-wrapper relative w-full overflow-hidden py-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-16 bg-gradient-to-r from-orange-50/95 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-16 bg-gradient-to-l from-orange-50/95 to-transparent"
        />
        <div
          dir="ltr"
          className="tutor-marquee-track flex w-max animate-marquee-rtl"
          style={
            {
              '--marquee-duration': `${Math.max(36, Math.round(marqueeMentors.length * 3.5))}s`,
            } as React.CSSProperties
          }
        >
          <div className="flex shrink-0 gap-4 sm:gap-5 pr-4 sm:pr-5">
            {marqueeMentors.map((mentor, idx) => renderCard(mentor, `primary-${idx}`, false))}
          </div>
          <div className="flex shrink-0 gap-4 sm:gap-5 pr-4 sm:pr-5" aria-hidden="true">
            {marqueeMentors.map((mentor, idx) => renderCard(mentor, `clone-${idx}`, true))}
          </div>
        </div>
      </div>
    </section>
  );
}
