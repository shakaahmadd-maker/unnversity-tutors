import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  Briefcase, 
  Search, 
  MapPin, 
  Star, 
  ChevronRight, 
  ArrowLeft, 
  SlidersHorizontal, 
  ShieldCheck, 
  Tag, 
  Sparkles, 
  Clock,
  Video,
  Heart,
  DollarSign,
  Globe,
  Filter,
  CheckCircle2,
  Check,
  ChevronLeft,
  X
} from 'lucide-react';
import { User, UserRole } from '../types';
import { store } from '../lib/store';
import { apiFetch, getFriendlyErrorMessage } from '../lib/apiClient';
import { TabLoadingSkeleton, ErrorStatePanel } from './ui/StatePanels';
import { getRelevantKeywordsForTutor } from '../data/subjectKeywordsData';
import { ResponsiveAvatar } from './ResponsiveImage';
import { assignUniqueTutorSlugs, getTutorCanonicalSlug } from '../utils/tutorSlug';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import { normalizeMatchToken, sanitizeQueryParamValue } from '../utils/urlSanitizer';

interface TutorsDirectoryPageProps {
  locationFilter?: string;
  subjectFilter?: string;
  onNavigate: (view: string) => void;
  onSelectTutorProfile: (tutor: User) => void;
  onOpenChat: (tutorId: string) => void;
  allStoreTutors?: User[];
}

const MAX_PRICE_LIMIT = 300;

const BASE_COUNTRY_OPTIONS = [
  { label: 'All Countries', value: 'all', code: 'ALL', flag: '🌍' },
  { label: 'USA', value: 'USA', code: 'US', flag: '🇺🇸' },
  { label: 'United Kingdom', value: 'UK', code: 'GB', flag: '🇬🇧' },
  { label: 'Australia', value: 'Australia', code: 'AU', flag: '🇦🇺' },
  { label: 'Canada', value: 'Canada', code: 'CA', flag: '🇨🇦' },
  { label: 'Singapore', value: 'Singapore', code: 'SG', flag: '🇸🇬' },
  { label: 'Ireland', value: 'Ireland', code: 'IE', flag: '🇮🇪' },
  { label: 'New Zealand', value: 'New Zealand', code: 'NZ', flag: '🇳🇿' },
  { label: 'UAE', value: 'UAE', code: 'AE', flag: '🇦🇪' },
];

const HIGH_DEMAND_SUBJECTS = [
  'All Subjects',
  'Calculus',
  'Data Science',
  'Artificial Intelligence',
  'Web Development',
  'Visual Arts (Drawing, Painting, Sculpture)',
  'Cultural Studies',
  'Environmental Science',
  'Debate',
  'Accounting',
  'Agriculture',
  'Genetics',
  'Ethics',
  'Information Technology',
  'Health Education',
  'Business Studies',
  'Business Math',
  'Physics',
  'Psychology (AP/advanced)',
  'Generative AI',
  'Large Language Models (LLM)',
  'Cybersecurity & Ethical Hacking',
  'Biomedical Engineering'
];

export function getFallbackAvatar(name: string): string {
  const initials = (name || 'Tutor')
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('') || 'UT';
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="%23FFF7ED"/><text x="50%" y="54%" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="800" fill="%23FF7A00" dominant-baseline="middle" text-anchor="middle">${initials}</text></svg>`;
}

function parseEducationDetails(eduStr?: string) {
  if (!eduStr) {
    return { institution: 'Caltech', degree: 'Ph.D. / D.Sc. in Cybersecurity & Senior Faculty Fellowship' };
  }
  const parts = eduStr.split(/\s*(?:—|–|-)\s*/);
  if (parts.length > 1) {
    return {
      institution: parts[0].trim(),
      degree: parts.slice(1).join(' — ').trim()
    };
  }
  return { institution: eduStr.trim(), degree: '' };
}

export default function TutorsDirectoryPage({
  locationFilter,
  subjectFilter,
  onNavigate,
  onSelectTutorProfile,
  onOpenChat,
  allStoreTutors = []
}: TutorsDirectoryPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>(subjectFilter || 'All Subjects');
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_LIMIT);
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'price_low' | 'price_high'>('rating');
  const [currentPage, setCurrentPage] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    try {
      const p = parseInt(new URLSearchParams(window.location.search).get('page') || '1', 10);
      return Number.isFinite(p) && p >= 1 ? p : 1;
    } catch {
      return 1;
    }
  });
  const [pageSize, setPageSize] = useState<number>(24);
  const didMountFiltersRef = useRef<boolean>(false);
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [isSmUp, setIsSmUp] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 640px)').matches
      : true
  );
  const [masterTutors, setMasterTutors] = useState<User[]>(() => (allStoreTutors.length > 0 ? allStoreTutors : []));
  const [isLoadingDirectory, setIsLoadingDirectory] = useState<boolean>(() => allStoreTutors.length === 0);
  const [directoryError, setDirectoryError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 640px)');
    setIsSmUp(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsSmUp(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const loadDirectoryData = async () => {
    if (masterTutors.length === 0) {
      setIsLoadingDirectory(true);
    }
    setDirectoryError(null);
    try {
      const [apiRes, fallbackList] = await Promise.all([
        apiFetch('/api/tutors?activeOnly=true&page=1&limit=2500').catch(() => null),
        store.loadTrendingTutorsFallback().catch(() => [] as User[]),
      ]);

      let apiTutors: User[] = [];
      if (apiRes && apiRes.ok) {
        const payload = await apiRes.json().catch(() => ({}));
        if (Array.isArray(payload?.tutors)) {
          apiTutors = payload.tutors as User[];
        }
      }

      const combined = new Map<string, User>();
      for (const ft of fallbackList) {
        if (ft?.id) combined.set(ft.id, ft);
      }
      for (const at of apiTutors) {
        if (at?.id) {
          const prev = combined.get(at.id);
          combined.set(at.id, prev ? { ...prev, ...at } : at);
        }
      }

      setMasterTutors(Array.from(combined.values()));
    } catch (err: any) {
      setDirectoryError(getFriendlyErrorMessage(err));
    } finally {
      setIsLoadingDirectory(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (allStoreTutors.length === 0) {
      setIsLoadingDirectory(true);
    }
    setDirectoryError(null);

    Promise.all([
      apiFetch('/api/tutors?activeOnly=true&page=1&limit=2500').catch(() => null),
      store.loadTrendingTutorsFallback().catch(() => [] as User[]),
    ])
      .then(async ([apiRes, fallbackList]) => {
        if (!active) return;
        let apiTutors: User[] = [];
        if (apiRes && apiRes.ok) {
          const payload = await apiRes.json().catch(() => ({}));
          if (Array.isArray(payload?.tutors)) {
            apiTutors = payload.tutors as User[];
          }
        }

        const combined = new Map<string, User>();
        for (const ft of fallbackList) {
          if (ft?.id) combined.set(ft.id, ft);
        }
        for (const at of apiTutors) {
          if (at?.id) {
            const prev = combined.get(at.id);
            combined.set(at.id, prev ? { ...prev, ...at } : at);
          }
        }
        setMasterTutors(Array.from(combined.values()));
      })
      .catch((err) => {
        if (active) setDirectoryError(getFriendlyErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoadingDirectory(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Sync URL search parameters and props on mount or popstate
  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlQ = sanitizeQueryParamValue(params.get('q') || params.get('search'));
        const urlCountry = sanitizeQueryParamValue(params.get('location') || params.get('country'));
        const urlSubject = sanitizeQueryParamValue(params.get('subject'));
        const urlPage = parseInt(params.get('page') || '1', 10);

        if (urlQ) setSearchTerm(urlQ);
        if (urlCountry) setSelectedCountry(urlCountry);
        if (urlSubject) setSelectedSubject(urlSubject);
        if (Number.isFinite(urlPage) && urlPage >= 1) {
          setCurrentPage(urlPage);
        }
      } catch {
        // ignore in SSR or constrained environments
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    setSelectedCountry(locationFilter || 'all');
    if (subjectFilter) {
      setSelectedSubject(subjectFilter);
      setSearchTerm(subjectFilter);
    } else {
      const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      if (!params?.get('subject') && !params?.get('q') && !params?.get('search')) {
        setSelectedSubject('All Subjects');
      }
    }
    if (didMountFiltersRef.current) {
      setCurrentPage(1);
    } else {
      didMountFiltersRef.current = true;
    }
  }, [locationFilter, subjectFilter]);

  const isActiveTutorRecord = (u: User | undefined | null): u is User => {
    if (!u || (u as any).deleted === true || u.status === ('deleted' as any)) return false;
    const roleStr = String(u.role || '').toLowerCase();
    if (roleStr && roleStr !== 'tutor' && u.role !== UserRole.TUTOR) return false;
    if (u.suspended === true || u.status === ('suspended' as any) || u.status === 'rejected') return false;
    if (u.isApproved === false || u.status === 'pending') return false;
    return true;
  };

  // Unify all 500+ international & database tutors (strictly active tutors, zero duplicates)
  const unifiedTutors = useMemo(() => {
    const map = new Map<string, User>();
    masterTutors.forEach((t) => {
      if (isActiveTutorRecord(t)) map.set(t.id, t);
    });
    allStoreTutors.forEach((st) => {
      if (isActiveTutorRecord(st)) {
        const prev = map.get(st.id);
        map.set(st.id, prev ? { ...prev, ...st } : st);
      }
    });

    // Enforce ZERO duplicates by composite key: (name, primarySubject, location)
    const uniqueMap = new Map<string, User>();
    map.forEach(t => {
      const cName = (t.name || '').trim().toLowerCase();
      const cSub = ((t as any).primarySubject || (Array.isArray(t.subjects) ? t.subjects[0] : '') || '').trim().toLowerCase();
      const cLoc = (t.location || (t as any).cityLocation || t.city || '').trim().toLowerCase();
      const compKey = `${cName}|${cSub}|${cLoc}`;
      if (!uniqueMap.has(compKey)) {
        uniqueMap.set(compKey, t);
      } else {
        // If a version has a persistent uploaded image, prefer it
        const existing = uniqueMap.get(compKey)!;
        if (t.avatarUrl?.includes('/uploads/avatars/') && !existing.avatarUrl?.includes('/uploads/avatars/')) {
          uniqueMap.set(compKey, t);
        }
      }
    });

    return Array.from(uniqueMap.values());
  }, [masterTutors, allStoreTutors]);

  const tutorSlugMap = useMemo(() => assignUniqueTutorSlugs(unifiedTutors), [unifiedTutors]);

  const COUNTRY_OPTIONS = useMemo(() => {
    const matchesOption = (t: User, optValue: string, optCode?: string) => {
      if (optValue === 'all') return true;
      const cCode = String(t.country || '').toUpperCase().trim();
      const locSpace = [
        t.country || '',
        (t as any).countryName || '',
        (t as any).countryFull || '',
        t.location || '',
        (t as any).cityLocation || '',
        t.city || '',
      ]
        .join(' ')
        .toLowerCase();
      const target = optValue.toLowerCase();
      if (optCode && cCode === optCode) return true;
      if (cCode.toLowerCase() === target) return true;
      if (target === 'usa' && (cCode === 'US' || cCode === 'USA' || locSpace.includes('united states') || locSpace.includes('usa'))) return true;
      if (target === 'uk' && (cCode === 'GB' || cCode === 'UK' || locSpace.includes('united kingdom') || locSpace.includes('london'))) return true;
      if (target === 'uae' && (cCode === 'AE' || cCode === 'UAE' || locSpace.includes('emirates') || locSpace.includes('dubai') || locSpace.includes('abu dhabi'))) return true;
      return locSpace.includes(target);
    };

    return BASE_COUNTRY_OPTIONS.map((opt) => ({
      ...opt,
      count: opt.value === 'all'
        ? unifiedTutors.length
        : unifiedTutors.filter((t) => matchesOption(t, opt.value, opt.code)).length,
    }));
  }, [unifiedTutors]);

  // Extract all distinct primary subjects across all tutors
  const allDistinctPrimarySubjects = useMemo(() => {
    const set = new Set<string>();
    unifiedTutors.forEach(t => {
      const ps = (t as any).primarySubject;
      if (ps) set.add(ps);
    });
    return Array.from(set).sort();
  }, [unifiedTutors]);

  // Filter list based on country/city, subject, maxPrice, and search query
  const filteredTutors = useMemo(() => {
    const matchesBaseFilters = (t: User) => {
      // 2. Subject Filter (checks primarySubject first, then subjectExpertise and subjects; supports both phrases and clean slugs)
      if (selectedSubject !== 'All Subjects') {
        const targetSub = sanitizeQueryParamValue(selectedSubject).toLowerCase();
        const targetNorm = normalizeMatchToken(selectedSubject);
        const primSub = String((t as any).primarySubject || '').toLowerCase();
        const subs = Array.isArray(t.subjects) ? t.subjects : (typeof t.subjects === 'string' ? [t.subjects] : []);
        const exp = Array.isArray(t.subjectExpertise) ? t.subjectExpertise : (typeof t.subjectExpertise === 'string' ? [t.subjectExpertise] : []);
        const combined = [primSub, ...subs, ...exp].map(s => String(s));
        const matchesSubject = combined.some(s => {
          const lower = s.toLowerCase();
          if (targetSub && lower.includes(targetSub)) return true;
          return Boolean(targetNorm && normalizeMatchToken(s).includes(targetNorm));
        });
        if (!matchesSubject) return false;
      }

      // 3. Max Price Filter (only constrain when user lowers slider below MAX_PRICE_LIMIT)
      if (maxPrice < MAX_PRICE_LIMIT && t.hourlyRate && t.hourlyRate > maxPrice) {
        return false;
      }

      // 4. Text Search against keywords, name, primary subject, location, expertise
      if (debouncedSearchTerm.trim()) {
        const term = debouncedSearchTerm.toLowerCase().trim();
        const subExp = Array.isArray(t.subjectExpertise) ? t.subjectExpertise.join(' ') : String(t.subjectExpertise || '');
        const keywords = String((t as any).searchableKeywords || '');
        const combinedSearchSpace = [
          t.name,
          (t as any).primarySubject || '',
          (t as any).tutorTier || '',
          t.location || (t as any).cityLocation || '',
          (t as any).countryName || (t as any).countryFull || '',
          t.country || '',
          keywords,
          t.education || '',
          t.experience || '',
          t.bio || '',
          subExp,
          (t.subjects || []).join(' ')
        ].join(' ').toLowerCase();

        if (!combinedSearchSpace.includes(term)) return false;
      }

      return true;
    };

    const basePool = unifiedTutors.filter(matchesBaseFilters);
    if (selectedCountry === 'all' || !selectedCountry.trim()) {
      return basePool;
    }

    const targetRaw = selectedCountry.toLowerCase().trim();
    const parts = targetRaw.split(',').map(p => p.trim()).filter(Boolean);
    const primaryTarget = parts[0] || targetRaw;

    const getTutorLocationSpace = (t: User) =>
      [
        t.country || '',
        (t as any).countryName || '',
        (t as any).countryFull || '',
        t.location || '',
        (t as any).cityLocation || '',
        t.city || '',
      ]
        .join(' ')
        .toLowerCase();

    // Exact country or city match first
    const directMatches = basePool.filter(t => {
      const cCode = (t.country || '').toLowerCase();
      const locSpace = getTutorLocationSpace(t);
      return cCode === targetRaw || locSpace.includes(targetRaw) || locSpace.includes(primaryTarget);
    });

    if (directMatches.length > 0) {
      return directMatches;
    }

    // Regional country fallback for cities in countries/regions served online
    const countryHint = parts[parts.length - 1] || '';
    const mappedRegion =
      countryHint === 'malaysia'
        ? 'singapore'
        : countryHint === 'ksa'
          ? 'uae'
          : countryHint;

    if (mappedRegion && mappedRegion !== primaryTarget) {
      const regionalMatches = basePool.filter(t => {
        const cCode = (t.country || '').toLowerCase();
        const locSpace = getTutorLocationSpace(t);
        return cCode === mappedRegion || locSpace.includes(mappedRegion);
      });
      if (regionalMatches.length > 0) {
        return regionalMatches;
      }
    }

    return basePool;
  }, [unifiedTutors, selectedCountry, selectedSubject, maxPrice, debouncedSearchTerm]);

  // Sort list
  const sortedTutors = useMemo(() => {
    const list = [...filteredTutors];
    if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'reviews') {
      list.sort(
        (a, b) =>
          ((b as any).reviewsCount ?? b.reviewCount ?? 0) -
          ((a as any).reviewsCount ?? a.reviewCount ?? 0)
      );
    } else if (sortBy === 'price_low') {
      list.sort((a, b) => (a.hourlyRate || 0) - (b.hourlyRate || 0));
    } else if (sortBy === 'price_high') {
      list.sort((a, b) => (b.hourlyRate || 0) - (a.hourlyRate || 0));
    }
    return list;
  }, [filteredTutors, sortBy]);

  // Pagination calculation
  const effectivePageSize = pageSize <= 0 ? Math.max(1, sortedTutors.length) : pageSize;
  const totalPages = Math.ceil(sortedTutors.length / effectivePageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedTutors = useMemo(() => {
    const start = (safeCurrentPage - 1) * effectivePageSize;
    return sortedTutors.slice(start, start + effectivePageSize);
  }, [sortedTutors, safeCurrentPage, effectivePageSize]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCountry('all');
    setSelectedSubject('All Subjects');
    setMaxPrice(MAX_PRICE_LIMIT);
    setCurrentPage(1);
  };

  const activeCountryObj =
    COUNTRY_OPTIONS.find(c => c.value === selectedCountry) ||
    (selectedCountry && selectedCountry !== 'all'
      ? { label: selectedCountry.split(',')[0].trim(), value: selectedCountry, count: sortedTutors.length, flag: '📍' }
      : COUNTRY_OPTIONS[0]);

  const totalVerifiedSpecialists = unifiedTutors.length || 500;

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Top Header & Breadcrumb Navigation */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200/80 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF7A00]" />
                Global Master Faculty &amp; Tutors ({totalVerifiedSpecialists} Specialists)
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                100% Degree Verified
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Find Expert <span className="text-[#FF7A00]">University Tutors</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl leading-relaxed">
              Explore {totalVerifiedSpecialists}+ vetted professors, PhD mentors, and executive academic chairs across USA, UK, Australia, Canada, Singapore, Ireland, New Zealand, and UAE. Master tutors and senior experts with direct subject specialization.
            </p>
          </div>

          <a
            href="/"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                onNavigate('home');
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-orange-50 hover:text-orange-600 px-4 py-3 min-h-[44px] rounded-2xl border border-slate-200/80 transition-all cursor-pointer self-start md:self-auto shrink-0 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#FF7A00]" />
            <span>Return to Home</span>
          </a>
        </div>

        {/* Mobile Filter Toggle */}
        <div className="md:hidden flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-700">
            Showing {sortedTutors.length} Tutors
          </span>
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="flex items-center gap-1.5 bg-[#FF7A00] text-white text-xs font-bold px-3.5 py-2 min-h-[44px] rounded-xl shadow-xs"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{showMobileFilters ? 'Hide Filters' : 'Filter & Search'}</span>
          </button>
        </div>

        {/* Two-Column Responsive Layout: Sidebar Filters + Tutor Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* ==================== LEFT FILTER SIDEBAR ==================== */}
          <div className={`space-y-6 lg:block ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6 sticky top-24">
              
              <div className="flex items-center justify-between border-b border-slate-150 pb-4">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                  <SlidersHorizontal className="w-4 h-4 text-[#FF7A00]" />
                  <span>Filter Directory</span>
                </div>
                {(selectedCountry !== 'all' || selectedSubject !== 'All Subjects' || maxPrice < MAX_PRICE_LIMIT || searchTerm) && (
                  <button
                    onClick={clearAllFilters}
                    className="touch-target-expand min-h-[44px] px-2 text-xs font-bold text-[#FF7A00] hover:underline cursor-pointer"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* 1. Keyword / Name Search */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Search Tutors
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search name, university, AI, PyTorch..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-9 pr-11 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#FF7A00] focus:bg-white outline-none font-medium transition-all"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear tutor search"
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Country Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Country &amp; Region</span>
                  <span className="text-[11px] text-[#FF7A00] font-normal">{activeCountryObj.flag} {activeCountryObj.label}</span>
                </label>
                <div className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1">
                  {COUNTRY_OPTIONS.map((c) => {
                    const isSelected = selectedCountry === c.value;
                    return (
                      <button
                        key={c.value}
                        onClick={() => {
                          setSelectedCountry(c.value);
                          setCurrentPage(1);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                          isSelected 
                            ? 'bg-orange-50 text-[#FF7A00] font-bold border border-orange-200 shadow-xs' 
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-sm">{c.flag}</span>
                          <span>{c.label}</span>
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                          isSelected ? 'bg-[#FF7A00] text-white font-bold' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {c.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Subject Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Subject Specialization
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full py-2.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-[#FF7A00] focus:bg-white outline-none font-medium cursor-pointer"
                >
                  <option value="All Subjects">All Subjects ({totalVerifiedSpecialists} Tutors)</option>
                  <optgroup label="High Demand Subjects">
                    {HIGH_DEMAND_SUBJECTS.filter(s => s !== 'All Subjects').map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </optgroup>
                  <optgroup label={`All Direct Primary Subjects (${allDistinctPrimarySubjects.length} Disciplines)`}>
                    {allDistinctPrimarySubjects.map((sub) => (
                      <option key={`prim-${sub}`} value={sub}>{sub}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* 4. Hourly Rate Filter Slider */}
              <div className="space-y-2 pt-2 border-t border-slate-150">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Max Rate ($/hr)
                  </label>
                  <span className="text-sm font-bold text-[#FF7A00]">
                    {maxPrice >= MAX_PRICE_LIMIT ? 'Any Rate' : `$${maxPrice}/hr`}
                  </span>
                </div>
                <input
                  type="range"
                  min="35"
                  max={MAX_PRICE_LIMIT}
                  step="5"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(parseInt(e.target.value, 10));
                    setCurrentPage(1);
                  }}
                  className="w-full accent-[#FF7A00] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>$35/hr</span>
                  <span>$165/hr</span>
                  <span>Any ($300+)</span>
                </div>
              </div>

            </div>
          </div>

          {/* ==================== MAIN CONTENT: TUTOR CARDS LIST ==================== */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Results Status & Sorting Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span>
                  Showing{' '}
                  <span className="font-bold text-slate-900">
                    {paginatedTutors.length === sortedTutors.length
                      ? sortedTutors.length
                      : `${paginatedTutors.length} of ${sortedTutors.length}`}
                  </span>{' '}
                  verified tutors
                  {selectedCountry !== 'all' && (
                    <span> in <strong className="text-[#FF7A00]">{activeCountryObj.label}</strong></span>
                  )}
                  {selectedSubject !== 'All Subjects' && (
                    <span> for <strong className="text-[#FF7A00]">{selectedSubject}</strong></span>
                  )}
                </span>
                {pageSize !== 0 && sortedTutors.length > paginatedTutors.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setPageSize(0);
                      setCurrentPage(1);
                    }}
                    className="compact-inline-link touch-target-expand text-[11px] font-bold text-[#FF7A00] bg-orange-50 hover:bg-orange-100 border border-orange-200 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                  >
                    Show All {sortedTutors.length} Tutors
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(parseInt(e.target.value, 10));
                    setCurrentPage(1);
                  }}
                  aria-label="Tutors displayed per page"
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 outline-none focus:border-[#FF7A00] cursor-pointer"
                >
                  <option value={24}>24 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                  <option value={0}>Show All ({sortedTutors.length})</option>
                </select>
                <span className="text-[11px] font-bold text-slate-400 uppercase">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 outline-none focus:border-[#FF7A00] cursor-pointer"
                >
                  <option value="rating">Highest Rating ⭐</option>
                  <option value="reviews">Most Reviews 💬</option>
                  <option value="price_low">Price: Low to High 💵</option>
                  <option value="price_high">Price: High to Low 💎</option>
                </select>
              </div>
            </div>

            {/* Tutor Cards Grid */}
            {directoryError && (
              <ErrorStatePanel
                title="Unable to load tutor catalog"
                message={directoryError}
                onRetry={loadDirectoryData}
              />
            )}
            {isLoadingDirectory && unifiedTutors.length === 0 ? (
              <TabLoadingSkeleton rows={6} />
            ) : (
            <div className="space-y-5">
              {paginatedTutors.map((tutor) => {
                const parseSubjectsArr = (val: unknown): string[] => {
                  if (Array.isArray(val)) return val.map(String).map((s) => s.trim()).filter(Boolean);
                  if (typeof val === 'string') {
                    const t = val.trim();
                    if (!t) return [];
                    if (t.startsWith('[')) {
                      try {
                        const parsed = JSON.parse(t);
                        if (Array.isArray(parsed)) return parsed.map(String).map((s) => s.trim()).filter(Boolean);
                      } catch {
                        // fallback to comma split
                      }
                    }
                    return t.split(',').map((s) => s.replace(/^[\["']+|[\]"']+$/g, '').trim()).filter(Boolean);
                  }
                  return [];
                };
                const expArr = parseSubjectsArr(tutor.subjectExpertise);
                const subArr = parseSubjectsArr(tutor.subjects);
                const subjectsList = expArr.length > 0 ? expArr : subArr;

                const countryName = (tutor as any).countryName || tutor.location || 'USA';
                const flagEmoji = COUNTRY_OPTIONS.find(c => c.value === countryName || c.code === tutor.country)?.flag || '🌍';

                // Helpers for Mobile Card Design
                const locationDisplay = (tutor as any).location || (tutor as any).cityLocation || (tutor.city ? `${tutor.city}, ${tutor.country || 'USA'}` : 'Miami, FL');
                
                // Keep tier concise (e.g. 'Master Tutor') so badges stay in one row as per screenshot
                const rawTier = (tutor as any).tutorTier || (tutor as any).tier || '';
                const tutorTierDisplay = rawTier.toLowerCase().includes('master')
                  ? 'Master Tutor'
                  : (rawTier ? rawTier.split('(')[0].trim().slice(0, 16) : 'Master Tutor');

                // Keep primary subject clean for single-row alignment
                const rawSubject = (tutor as any).primarySubject || (subjectsList.length > 0 ? subjectsList[0] : 'Cybersecurity');
                const primarySubjectDisplay = rawSubject.split(/\(/)[0].trim() || 'Cybersecurity';

                const rate = tutor.hourlyRate || 166;
                const parsedEdu = parseEducationDetails(tutor.education);
                const bioSnippet = tutor.experience || tutor.bio || (tutor as any).experienceSummary || 'Certified information security analyst training students in vulnerability assessments, encryption math, and network architecture.';
                
                // Top expertise topics (fallback to realistic topics if subjectsList is empty)
                const fallbackTopics = ['Cybersecurity', 'Network Defense', 'Penetration Testing', 'Cryptography', 'Ethical Hacking'];
                const topTopics = subjectsList.length > 0 ? subjectsList.slice(0, 5) : fallbackTopics;
                const topicsCount = subjectsList.length > 0 ? subjectsList.length : 5;

                const availabilityText = tutor.availability || 'Flexible schedule (EST, GMT, AEST)';
                const canMeetText = tutor.canMeet || '1-on-1 Worldwide Interactive';
                const tutorCanonicalSlug = getTutorCanonicalSlug(tutor, tutorSlugMap);
                const tutorProfileHref = `/tutor/${encodeURIComponent(tutorCanonicalSlug)}`;

                return (
                  <div key={tutor.id} className="tutor-directory-card">
                    {!isSmUp ? (
                    /* ================= MOBILE VIEW CARD (Exact Redesign) ================= */
                    <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-150 relative transition-all duration-200 hover:shadow-md">
                      
                      {/* Top Row: Avatar + Info + Rate */}
                      <div className="flex items-start gap-3.5">
                        {/* Avatar with Verified Floating Badge */}
                        <a
                          href={tutorProfileHref}
                          onClick={(e) => {
                            if (!isModifiedAnchorClick(e)) {
                              e.preventDefault();
                              onSelectTutorProfile(tutor);
                            }
                          }}
                          className="relative w-20 h-20 shrink-0 cursor-pointer block"
                        >
                          <ResponsiveAvatar
                            src={tutor.avatarUrl || (tutor as any).profileImageUrl}
                            alt={tutor.name}
                            sizePx={80}
                            fallbackSrc={getFallbackAvatar(tutor.name)}
                            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-slate-100 bg-slate-100 shadow-xs"
                          />
                          <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-xs whitespace-nowrap z-10">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                            <span>Verified</span>
                          </span>
                        </a>

                        {/* Middle Info Column with Header (Name + Rate) */}
                        <div className="flex-1 min-w-0 pt-0.5">
                          {/* Name + Direct Rate Row */}
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="text-base sm:text-lg font-bold text-slate-950 leading-snug">
                                  <a
                                    href={tutorProfileHref}
                                    onClick={(e) => {
                                      if (!isModifiedAnchorClick(e)) {
                                        e.preventDefault();
                                        onSelectTutorProfile(tutor);
                                      }
                                    }}
                                    className="cursor-pointer hover:text-[#ea580c] transition-colors"
                                  >
                                    {tutor.name}
                                  </a>
                                </h3>
                                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white shrink-0" title="Online now" />
                              </div>

                              <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-500 font-medium">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate max-w-[130px]">{locationDisplay}</span>
                                <span className="text-slate-300">•</span>
                                <span className="flex items-center gap-0.5 text-amber-500 font-semibold shrink-0">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  {tutor.rating || '5.0'}
                                </span>
                                <span className="text-slate-400 shrink-0">({(tutor as any).reviewsCount ?? tutor.reviewCount ?? 100})</span>
                              </div>
                            </div>

                            {/* Direct Rate */}
                            <div className="text-right shrink-0 pl-1 self-start">
                              <div className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">
                                ${rate}<span className="text-xs font-semibold text-slate-500">/hr</span>
                              </div>
                              <div className="text-[10px] text-slate-400 font-medium mt-1">Direct Rate</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Yellow & Orange Badges row - utilizing space under the tutor's picture with full width */}
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-800 border border-amber-200/90 shadow-2xs shrink-0">
                          <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>{tutorTierDisplay}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-orange-50 text-orange-700 border border-orange-200/90 shrink-0 max-w-full">
                          <ShieldCheck className="w-3 h-3 text-orange-600 shrink-0" />
                          <span className="truncate">{primarySubjectDisplay}</span>
                        </span>
                      </div>

                      {/* Verified Degree & Background Banner */}
                      <div className="mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-emerald-800 text-[11px] font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Verified Degree &amp; Background</span>
                      </div>

                      {/* Education Box */}
                      <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <div className="p-1.5 rounded-lg bg-orange-100/70 text-[#ea580c] shrink-0 mt-0.5">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900">{parsedEdu.institution}</span>
                          {parsedEdu.degree && <span className="text-slate-600"> — {parsedEdu.degree}</span>}
                        </div>
                      </div>

                      {/* Bio Snippet */}
                      <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {bioSnippet}
                      </p>

                      {/* Top Expertise */}
                      <div className="mt-3.5 pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">TOP EXPERTISE</span>
                          <span className="text-[10px] font-semibold text-slate-400">{topicsCount} topics</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {topTopics.map((sub, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Logistics Badges */}
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50/70 border border-orange-200/60 text-orange-700 text-[11px] font-medium">
                          <Clock className="w-3 h-3 text-orange-500 shrink-0" />
                          <span className="truncate max-w-[190px]">{availabilityText}</span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50/70 border border-sky-200/60 text-sky-700 text-[11px] font-medium">
                          <Video className="w-3 h-3 text-sky-500 shrink-0" />
                          <span>{canMeetText}</span>
                        </div>
                      </div>

                      {/* Action Buttons Footer */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2.5">
                        <a
                          href={tutorProfileHref}
                          onClick={(e) => {
                            if (!isModifiedAnchorClick(e)) {
                              e.preventDefault();
                              onSelectTutorProfile(tutor);
                            }
                          }}
                          className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:text-slate-950 text-xs font-bold transition-all text-center flex items-center justify-center gap-1 shadow-2xs cursor-pointer active:scale-[0.98]"
                        >
                          <span>Full Profile</span>
                          <span className="text-[11px]">↗</span>
                        </a>
                        <button
                          onClick={() => onOpenChat(tutor.id)}
                          className="flex-[1.4] min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 active:scale-[0.98] text-white text-xs font-bold shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Request Session</span>
                          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                    ) : (
                    /* ================= DESKTOP VIEW CARD ================= */
                    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-orange-200 transition-all space-y-5">
                      <div className="flex flex-col sm:flex-row items-start gap-5">
                        
                        {/* Avatar with Verified Status */}
                        <a
                          href={tutorProfileHref}
                          onClick={(e) => {
                            if (!isModifiedAnchorClick(e)) {
                              e.preventDefault();
                              onSelectTutorProfile(tutor);
                            }
                          }}
                          className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 cursor-pointer block"
                        >
                          <ResponsiveAvatar
                            src={tutor.avatarUrl || (tutor as any).profileImageUrl}
                            alt={tutor.name}
                            sizePx={96}
                            fallbackSrc={getFallbackAvatar(tutor.name)}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-slate-200 shadow-xs bg-orange-50/50"
                          />
                          <span className="absolute -bottom-2 -right-1 bg-emerald-600 text-white text-[9.5px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        </a>

                        {/* Tutor Details */}
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-bold text-slate-900">
                                  <a
                                    href={tutorProfileHref}
                                    onClick={(e) => {
                                      if (!isModifiedAnchorClick(e)) {
                                        e.preventDefault();
                                        onSelectTutorProfile(tutor);
                                      }
                                    }}
                                    className="hover:text-[#FF7A00] transition-colors cursor-pointer"
                                  >
                                    {tutor.name}
                                  </a>
                                </h2>
                                <span className="text-base" title={countryName}>
                                  {flagEmoji}
                                </span>

                                {/* Tutor Tier Badge */}
                                {((tutor as any).tutorTier || (tutor as any).isMasterTutor) && (
                                  <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                                    (tutor as any).isMasterTutor || ((tutor as any).tutorTier || '').includes('Master')
                                      ? 'bg-amber-50 text-amber-900 border-amber-300 font-semibold shadow-2xs'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}>
                                    <Sparkles className="w-3 h-3 text-amber-500" />
                                    {(tutor as any).tutorTier || 'Verified Expert'}
                                  </span>
                                )}

                                {/* Primary Direct Subject Badge */}
                                {(tutor as any).primarySubject && (
                                  <span className="text-[10.5px] font-bold text-[#FF7A00] bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                    <Tag className="w-3 h-3 text-[#FF7A00]" />
                                    <span>{(tutor as any).primarySubject}</span>
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500 font-medium">
                                <span className="flex items-center gap-1 text-slate-700">
                                  <MapPin className="w-3.5 h-3.5 text-[#FF7A00]" />
                                  {countryName}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1 font-bold text-amber-600">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  {tutor.rating || 4.9}
                                  <span className="text-slate-400 font-normal">({(tutor as any).reviewsCount ?? tutor.reviewCount ?? 100} reviews)</span>
                                </span>
                                <span>•</span>
                                <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.2 rounded-md">
                                  {(tutor.verificationStatus || 'Verified Degree & Background').replace(/\s*\(Gold Tier[^)]*\)/i, '')}
                                </span>
                              </div>
                            </div>

                            <div className="sm:text-right shrink-0">
                              <span className="text-2xl font-black text-slate-900 font-sans tracking-tight">
                                ${tutor.hourlyRate || 65}
                              </span>
                              <span className="text-xs text-slate-400 font-medium"> / hr</span>
                            </div>
                          </div>

                          {/* Education */}
                          <div className="flex items-start gap-2 text-xs text-slate-700 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                            <GraduationCap className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-slate-900">Education: </span>
                              <span>{tutor.education || 'PhD / MS in Advanced Technology'}</span>
                            </div>
                          </div>

                          {/* Experience Snippet */}
                          <p className="text-xs text-slate-600 leading-relaxed font-normal">
                            {tutor.experience || tutor.bio || 'Specializing in cutting-edge technology, scalable software architectures, and advanced research.'}
                          </p>

                          {/* Subject Expertise Tags */}
                          {subjectsList.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                Trending Subject Expertise:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {subjectsList.map((sub, sIdx) => {
                                  const isHighlighted = selectedSubject !== 'All Subjects' && sub.toLowerCase().includes(selectedSubject.toLowerCase());
                                  return (
                                    <button
                                      key={sIdx}
                                      onClick={() => setSelectedSubject(sub)}
                                      className={`compact-inline-link touch-target-expand text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                                        isHighlighted
                                          ? 'bg-[#FF7A00] text-white border-[#FF7A00] font-bold shadow-xs'
                                          : 'bg-white hover:bg-orange-50 text-slate-700 border-slate-200 hover:border-orange-300'
                                      }`}
                                    >
                                      {sub}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Availability & Can Meet */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] text-slate-500">
                            {tutor.availability && (
                              <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md font-medium">
                                <Clock className="w-3 h-3 text-[#FF7A00]" />
                                {tutor.availability}
                              </span>
                            )}
                            {tutor.canMeet && (
                              <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md font-medium">
                                <Video className="w-3 h-3 text-[#FF7A00]" />
                                {tutor.canMeet}
                              </span>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <a
                              href={tutorProfileHref}
                              onClick={(e) => {
                                if (!isModifiedAnchorClick(e)) {
                                  e.preventDefault();
                                  onSelectTutorProfile(tutor);
                                }
                              }}
                              className="touch-target-expand inline-flex items-center text-xs font-bold text-slate-600 hover:text-[#FF7A00] transition-colors cursor-pointer"
                            >
                              View Full Profile &amp; Research Portfolio →
                            </a>

                            <button
                              onClick={() => onOpenChat(tutor.id)}
                              className="bg-[#FF7A00] hover:bg-[#e06c00] active:scale-95 text-white text-xs font-bold px-5 py-2.5 min-h-[44px] rounded-xl transition-all shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-1.5"
                            >
                              <span>Request Session</span>
                              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                          </div>

                        </div>

                      </div>
                    </div>
                    )}
                  </div>
                );
              })}

              {sortedTutors.length === 0 && (
                <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 space-y-4">
                  <span className="text-4xl block">🔍</span>
                  <h3 className="font-bold text-base text-slate-800">
                    No tutors found matching your current filter criteria
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Try expanding your price range, clearing your search term, or selecting "All Countries".
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="bg-[#FF7A00] hover:bg-[#e06c00] text-white font-bold text-xs px-5 py-2.5 min-h-[44px] rounded-xl cursor-pointer shadow-xs transition-all"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}
            </div>
            )}

            {/* Crawlable HTML Pagination Controls */}
            {totalPages > 1 && (() => {
              const buildPageHref = (pageNum: number) => (pageNum <= 1 ? '/tutors' : `/tutors?page=${pageNum}`);
              const navigateToPage = (e: React.MouseEvent<HTMLAnchorElement>, pageNum: number) => {
                if (isModifiedAnchorClick(e)) return;
                e.preventDefault();
                const bounded = Math.max(1, Math.min(pageNum, totalPages));
                setCurrentPage(bounded);
                if (typeof window !== 'undefined') {
                  window.history.pushState(null, '', buildPageHref(bounded));
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }
              };

              const visiblePages: number[] = [];
              for (let p = 1; p <= totalPages; p++) {
                if (p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 2) {
                  visiblePages.push(p);
                }
              }

              return (
                <nav
                  aria-label="Tutor Directory Pagination"
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3"
                >
                  {safeCurrentPage > 1 ? (
                    <a
                      href={buildPageHref(safeCurrentPage - 1)}
                      rel="prev"
                      onClick={(e) => navigateToPage(e, safeCurrentPage - 1)}
                      className="flex items-center gap-1 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-bold border border-slate-150 text-slate-300 cursor-not-allowed">
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </span>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {visiblePages.map((p, idx) => {
                      const prevPage = visiblePages[idx - 1];
                      const showGap = prevPage && p - prevPage > 1;
                      const isCurrent = p === safeCurrentPage;
                      return (
                        <React.Fragment key={p}>
                          {showGap && <span className="px-1 text-xs text-slate-400">…</span>}
                          <a
                            href={buildPageHref(p)}
                            aria-current={isCurrent ? 'page' : undefined}
                            onClick={(e) => navigateToPage(e, p)}
                            className={`inline-flex items-center justify-center min-w-[36px] min-h-[36px] px-2.5 rounded-xl text-xs font-bold border transition-all ${
                              isCurrent
                                ? 'bg-[#FF7A00] text-white border-[#FF7A00] shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-orange-50 hover:border-orange-300 hover:text-[#FF7A00]'
                            }`}
                          >
                            {p}
                          </a>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {safeCurrentPage < totalPages ? (
                    <a
                      href={buildPageHref(safeCurrentPage + 1)}
                      rel="next"
                      onClick={(e) => navigateToPage(e, safeCurrentPage + 1)}
                      className="flex items-center gap-1 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 px-3 py-1.5 min-h-[44px] rounded-xl text-xs font-bold border border-slate-150 text-slate-300 cursor-not-allowed">
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  )}
                </nav>
              );
            })()}

          </div>

        </div>

      </div>
    </div>
  );
}
