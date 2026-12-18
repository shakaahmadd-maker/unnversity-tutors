import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  Search,
} from 'lucide-react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import { getUniversityHubProfile } from '../data/universityHubProfiles';
import { UNIVERSITIES_DATA, type CountryRegion } from '../data/universities54';
import {
  getGlobalDeliverablesForCourse,
  isKnownGlobalUniCourse,
} from '../data/globalUniversityCoursesCatalog';
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';

function getDefaultPhoneIso(country: CountryRegion): string {
  switch (country) {
    case 'UK':
      return 'GB';
    case 'Canada':
      return 'CA';
    case 'Australia':
      return 'AU';
    case 'New Zealand':
      return 'NZ';
    case 'UAE':
      return 'AE';
    case 'KSA':
      return 'SA';
    case 'Germany':
      return 'DE';
    case 'Ireland':
      return 'IE';
    case 'USA':
    default:
      return 'US';
  }
}

export default function UniversityHubPage({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate?: (view: string) => void;
}) {
  const profile = useMemo(() => getUniversityHubProfile(slug), [slug]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState(() =>
    profile ? getDefaultPhoneIso(profile.university.country) : 'US'
  );
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState(() =>
    profile
      ? `${profile.university.shortName} - ${profile.university.popularCourses[0]?.code || 'Coursework'}`
      : ''
  );
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const courseInputRef = useRef<HTMLInputElement | null>(null);

  // Sync form defaults when navigating between sibling university hubs
  useEffect(() => {
    if (!profile) return;
    setSearchQuery('');
    setSelectedDept('ALL');
    setPhoneCountryIso(getDefaultPhoneIso(profile.university.country));
    setSubject(
      `${profile.university.shortName} - ${profile.university.popularCourses[0]?.code || 'Coursework'}`
    );
  }, [slug, profile]);

  const navigateTo = (target: string, fallbackPath: string) => {
    if (onNavigate) {
      onNavigate(target);
    } else {
      window.history.pushState(null, '', fallbackPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const showNotification = (message: string) => {
    setToastMessage(message);
    window.clearTimeout((window as unknown as { __utUniHubToast?: number }).__utUniHubToast);
    (window as unknown as { __utUniHubToast?: number }).__utUniHubToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const filteredCourses = useMemo(() => {
    if (!profile) return [];
    const q = searchQuery.trim().toLowerCase();
    return profile.courses.filter((c) => {
      const matchesDept = selectedDept === 'ALL' || c.dept === selectedDept;
      const matchesQuery =
        !q ||
        c.searchTokens.includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [profile, searchQuery, selectedDept]);

  if (!profile) {
    return (
      <div className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-4 py-16 text-center space-y-4">
        <GraduationCap className="w-10 h-10 text-orange-650" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          University Guide Not Found
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-md">
          Explore all {UNIVERSITIES_DATA.length} accredited online universities across 9 regions in our main directory.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('myuniversity', '/myuniversity')}
          className="px-5 py-3 rounded-xl bg-orange-650 hover:bg-orange-700 text-white text-sm font-bold transition-colors cursor-pointer"
        >
          Browse All {UNIVERSITIES_DATA.length} Universities →
        </button>
      </div>
    );
  }

  const { university: uni } = profile;

  const handleSelectCourse = (courseTitle: string) => {
    setSubject(courseTitle);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      courseInputRef.current?.focus();
    }, 400);
    showNotification(`Pre-filled quote form with: ${courseTitle}`);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneSuffix = phoneFull ? ` (${phoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: `/myuniversity/${uni.slug}`,
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject,
      deadline: deadline || undefined,
      query: `${uni.name} Hub Form | Course: ${subject} | Deadline: ${deadline || 'Upcoming Deadline'}`,
    });
    showNotification(
      `Quote request received for ${subject} (Deadline: ${deadline || 'Upcoming Deadline'}). We will reply to ${email}${phoneSuffix}.`
    );
  };

  const whatsAppPrefillUrl = buildWhatsAppPrefillUrl({
    subject,
    deadline,
    email,
    phone: phoneFull || phoneLocal,
    sourcePage: `/myuniversity/${uni.slug}`,
    formName: 'Get Assignment Instantly',
  });

  const handleOpenWhatsApp = () => {
    showNotification(`Opening WhatsApp (+1 917-809-4906) pre-filled for ${subject}.`);
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: `/myuniversity/${uni.slug}`,
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) on ${uni.name} page for ${subject}`,
      });
    }
  };

  const deptFilters = [
    { id: 'ALL', label: `All Courses (${profile.courses.length})` },
    ...profile.departments.map((dept) => ({ id: dept, label: dept })),
  ];

  const toneTextClass = (tone: 'emerald' | 'slate' | 'amber' | 'rose') => {
    if (tone === 'emerald') return 'text-emerald-700';
    if (tone === 'amber') return 'text-amber-700';
    if (tone === 'rose') return 'text-rose-700';
    return 'text-slate-900';
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-orange-600 selection:text-white">
      {/* 1. Sticky Top Breadcrumb Bar */}
      <nav
        aria-label="Breadcrumb"
        className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 relative lg:sticky lg:top-20 z-30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
          <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-slate-500">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('home', '/');
                }}
                className="hover:text-orange-650 font-medium transition-colors"
              >
                Home
              </a>
            </li>
            <li className="text-slate-300" aria-hidden="true">
              /
            </li>
            <li>
              <a
                href="/myuniversity"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('myuniversity', '/myuniversity');
                }}
                className="hover:text-orange-650 font-medium transition-colors"
              >
                Universities
              </a>
            </li>
            <li className="text-slate-300" aria-hidden="true">
              /
            </li>
            <li className="font-semibold text-slate-900">{uni.name}</li>
          </ol>
          <a
            href="#instant-intake"
            className="text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 transition-colors whitespace-nowrap"
          >
            Get {uni.shortName} Coursework Quote ↓
          </a>
        </div>
      </nav>

      {/* 2. Editorial Split Hero */}
      <header className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white border-b border-slate-100">
        <div className="pointer-events-none absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[560px] h-[560px] rounded-full bg-orange-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6 Cols */}
            <div className="lg:col-span-6 min-w-0 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl ${uni.logoAccent} text-white flex flex-col items-center justify-center shadow-xs select-none shrink-0`}
                >
                  <span className="font-display text-[11px] font-extrabold tracking-tight leading-none">
                    {uni.logoText}
                  </span>
                  <span className="text-[7px] uppercase tracking-widest opacity-80 mt-0.5">UNIV</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                  <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>{uni.country}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{uni.lmsPlatform}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{uni.termFormatBadge}</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.14] text-balance">
                {uni.name} <span className="text-orange-650">Online Tutoring</span> &amp; Coursework Help
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Step-by-step curriculum guidance, {uni.lmsPlatform} coaching, and rubric-aligned assignment support
                across{' '}
                <strong className="font-semibold text-slate-900">
                  {uni.totalSupportedCourses}+ {uni.shortName} online courses
                </strong>
                —including{' '}
                {uni.popularCourses.slice(0, 4).map((c, idx, arr) => {
                  const hasLiveCourse = isKnownGlobalUniCourse(uni.slug, c.slug);
                  const courseHref = `/myuniversity/${uni.slug}/${c.slug}`;
                  return (
                    <React.Fragment key={c.id}>
                      {hasLiveCourse ? (
                        <a
                          href={courseHref}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo(`uni-course:${uni.slug}/${c.slug}`, courseHref);
                          }}
                          className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                        >
                          {c.code}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectCourse(`${uni.name} - ${c.code} ${c.title}`)}
                          className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors cursor-pointer"
                        >
                          {c.code}
                        </button>
                      )}
                      {idx < arr.length - 2 ? ', ' : idx === arr.length - 2 ? ', and ' : '.'}
                    </React.Fragment>
                  );
                })}
              </p>

              {/* Trust Metrics */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md pt-1">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-orange-650 tabular-nums">98.2%</div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Deadlines Met On Time</p>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                    {uni.totalSupportedCourses}+
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">{uni.shortName} Courses</p>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">4.9</span>
                    <span className="text-amber-500 text-base leading-none" aria-hidden="true">
                      ★
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Student Rating</p>
                </div>
              </div>

              {/* Guarantees */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {profile.citationStandard.split('/')[0].trim()} &amp; Rubric Aligned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  100% Original Work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  24/7 Working-Adult Support
                </span>
              </div>
            </div>

            {/* Right 6 Cols: Site-Standard Get Assignment Instantly Card */}
            <div ref={formCardRef} id="instant-intake" className="lg:col-span-6">
              <div className="relative mx-auto max-w-md bg-white rounded-3xl p-5 sm:p-7 shadow-2xl shadow-orange-950/10 border border-orange-100 text-left">
                <div className="text-center mb-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-700 mb-1.5">
                    Priority Match Guarantee
                  </p>
                  <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-slate-950 tracking-tight">
                    Get Assignment Instantly
                  </h2>
                </div>

                <form onSubmit={handleQuoteSubmit} className="max-w-sm mx-auto space-y-4">
                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniHubEmail"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      type="email"
                      id="uniHubEmail"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniHubPhone"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="uniHubPhone"
                      countryIso={phoneCountryIso}
                      value={phoneLocal}
                      onChange={(local, full, country) => {
                        setPhoneLocal(local);
                        setPhoneFull(full);
                        setPhoneCountryIso(country.iso);
                      }}
                      onCountryChange={(country, full) => {
                        setPhoneCountryIso(country.iso);
                        setPhoneFull(full);
                      }}
                      placeholder="WhatsApp or phone number"
                      size="md"
                      variant="slate"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniHubCourse"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Course / Subject Name
                    </label>
                    <input
                      ref={courseInputRef}
                      type="text"
                      id="uniHubCourse"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter Course or Subject"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniHubDeadline"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Required Deadline
                    </label>
                    <input
                      type={deadlineInputType}
                      id="uniHubDeadline"
                      required
                      value={deadline}
                      onFocus={() => setDeadlineInputType('date')}
                      onBlur={() => {
                        if (!deadline) setDeadlineInputType('text');
                      }}
                      onChange={(e) => setDeadline(e.target.value)}
                      placeholder="Select Deadline"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-bold text-xs sm:text-sm tracking-wider uppercase py-3 sm:py-3.5 px-6 rounded-xl shadow-lg shadow-orange-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>GET FREE PRICE QUOTE</span>
                      <span className="text-base leading-none">&rsaquo;</span>
                    </button>
                    <a
                      href={whatsAppPrefillUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleOpenWhatsApp}
                      className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-bold text-xs sm:text-sm py-2.5 sm:py-3 px-5 rounded-xl border border-emerald-300 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <svg
                        className="w-4 h-4 text-emerald-700 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                        <path d="M8 12h.01M12 12h.01M16 12h.01" />
                      </svg>
                      <span>Instant WhatsApp Pre-Filled Chat</span>
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Main Editorial Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <UniversityHelpCtaBox
          contextLabel={uni.name}
          universityName={uni.name}
          sourcePath={`/myuniversity/${uni.slug}`}
          onNavigate={onNavigate}
        />

        {/* Quick Navigation Card */}
        <nav
          aria-label={`${uni.name} Quick Navigation`}
          className="bg-orange-50/50 rounded-2xl p-6 sm:p-7 border border-orange-200/70"
        >
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2.5 tracking-tight">
            <BookOpen className="w-5 h-5 text-orange-650 shrink-0" />
            <span>{uni.name} Quick Navigation</span>
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm sm:text-[15px] font-medium text-slate-800">
            <li>
              <a
                href="#uni-course-directory"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Complete Supported Coursework Catalog</span>
              </a>
            </li>
            <li>
              <a
                href="#uni-overview"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Academic Model &amp; {uni.termFormatBadge}</span>
              </a>
            </li>
            <li>
              <a
                href="#uni-lms-guide"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Colleges, Faculties &amp; {uni.lmsPlatform} Guide</span>
              </a>
            </li>
            <li>
              <a
                href="#uni-admissions-grading"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Admissions, Transfers &amp; Grading Scale</span>
              </a>
            </li>
            <li>
              <a
                href="#uni-working-support"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>How We Support Busy {uni.shortName} Students</span>
              </a>
            </li>
            <li>
              <a
                href="#uni-faqs"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>{uni.shortName} Student FAQs &amp; Sibling Hubs</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* SECTION 01: Supported Courses & Assignments */}
        <section id="uni-course-directory" className="space-y-6 scroll-mt-20">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              01. Exact Coursework Catalog
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Supported {uni.name} Courses &amp; Assignments
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              Browse by subject area or search any {uni.shortName} course code below. Expand{' '}
              <strong className="font-semibold text-slate-900">“View Weekly Deliverables &amp; Rubric Focus”</strong> on
              any module to inspect milestone breakdowns and required software tools.
            </p>
          </div>

          {/* Search + Department Filter Controls */}
          <div className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${uni.shortName} course code or topic (e.g., ${uni.popularCourses
                  .slice(0, 3)
                  .map((c) => c.code)
                  .join(', ')})...`}
                className="w-full text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-xl pl-10 pr-4 py-3 focus:outline-none transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {deptFilters.map((pill) => {
                const isActive = selectedDept === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSelectedDept(pill.id)}
                    className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-orange-300 hover:text-orange-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacious Course List */}
          <div className="space-y-4">
            {filteredCourses.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-medium text-slate-600">
                  No {uni.shortName} courses matched “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDept('ALL');
                  }}
                  className="text-xs font-bold bg-orange-650 text-white px-4 py-2.5 rounded-xl hover:bg-orange-700 transition-colors cursor-pointer"
                >
                  Reset Course Filters
                </button>
              </div>
            ) : (
              filteredCourses.map((course) => {
                const hasLiveCoursePage = isKnownGlobalUniCourse(uni.slug, course.slug);
                const liveCourseHref = `/myuniversity/${uni.slug}/${course.slug}`;
                const liveCourseView = `uni-course:${uni.slug}/${course.slug}`;
                const deliverableSubpages = hasLiveCoursePage
                  ? getGlobalDeliverablesForCourse(uni.slug, course.slug)
                  : [];

                return (
                  <div
                    key={course.code}
                    className={`bg-white rounded-2xl p-6 transition-colors ${
                      course.isFeatured
                        ? 'border-2 border-orange-500/70 shadow-sm'
                        : 'border border-slate-200 hover:border-orange-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`font-mono font-bold ${
                              course.isFeatured ? 'text-orange-650' : 'text-orange-700'
                            }`}
                          >
                            {course.code}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-slate-500 font-medium">{course.meta}</span>
                          {hasLiveCoursePage && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="font-semibold text-emerald-700">
                                Full Syllabus &amp; {deliverableSubpages.length}{' '}
                                {deliverableSubpages.length === 1 ? 'Guide' : 'Guides'}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                          {hasLiveCoursePage ? (
                            <a
                              href={liveCourseHref}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateTo(liveCourseView, liveCourseHref);
                              }}
                              className="hover:text-orange-650 transition-colors"
                            >
                              {course.title}
                            </a>
                          ) : (
                            course.title
                          )}
                        </h3>
                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                          {course.desc}
                        </p>
                      </div>

                      <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                        {hasLiveCoursePage && (
                          <a
                            href={liveCourseHref}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(liveCourseView, liveCourseHref);
                            }}
                            className={`text-xs font-bold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap text-center ${
                              course.isFeatured
                                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                                : 'bg-orange-650 hover:bg-orange-700 text-white'
                            }`}
                          >
                            Open Full Syllabus →
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectCourse(`${uni.name} - ${course.code} ${course.title}`)}
                          className="text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200"
                        >
                          Get {course.code} Help
                        </button>
                      </div>
                    </div>

                    <details className="mt-4 pt-3.5 border-t border-slate-100 group" open={Boolean(course.isFeatured)}>
                      <summary className="list-none [&::-webkit-details-marker]:hidden inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 cursor-pointer select-none">
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                        <span>View Weekly Deliverables, Subpage Guides &amp; Rubric Focus</span>
                      </summary>
                      <div className="mt-3.5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
                          <div className="bg-orange-50/40 rounded-xl p-4 space-y-1.5">
                            <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                              Module Deliverables
                            </p>
                            <ul className="list-disc pl-4 space-y-1.5 text-slate-700 text-[13.5px]">
                              {course.weeks.map((week, idx) => (
                                <li key={idx}>
                                  <strong className="font-semibold text-slate-900">{week.label}</strong> {week.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-4 flex flex-col justify-between space-y-3">
                            <div>
                              <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                                Grading &amp; Rubric Expectations
                              </p>
                              <p className="text-slate-600 text-[13.5px] mt-1.5">{course.rubric}</p>
                            </div>
                            <p className="text-xs font-semibold text-orange-700">Tools: {course.tools}</p>
                          </div>
                        </div>

                        {deliverableSubpages.length > 0 && (
                          <div className="bg-white border border-orange-200/70 rounded-xl p-4 space-y-2.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span>Dedicated {course.code} Assignment, Lab &amp; Exam Guides</span>
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {deliverableSubpages.map((sub) => {
                                const subHref = `/myuniversity/${uni.slug}/${course.slug}/${sub.slug}`;
                                return (
                                  <a
                                    key={sub.slug}
                                    href={subHref}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigateTo(`uni-deliverable:${uni.slug}/${course.slug}/${sub.slug}`, subHref);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-orange-50/70 hover:bg-orange-650 text-slate-800 hover:text-white border border-orange-200 hover:border-orange-650 px-3 py-1.5 rounded-lg transition-colors"
                                  >
                                    <span>{sub.shortTitle}</span>
                                    <ArrowRight className="w-3 h-3 shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </details>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* SECTION 02: University Academic Model */}
        <section
          id="uni-overview"
          className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 space-y-6 scroll-mt-20"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">02. University Overview</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              {profile.overviewHeadline}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>{profile.overviewParagraphs[0]}</p>
              <p>{profile.overviewParagraphs[1]}</p>
            </div>

            {/* Editorial Vector Graphic: Term Cadence Diagram */}
            <div className="md:col-span-5">
              <div className="bg-orange-50/50 border border-orange-200/80 rounded-2xl p-4">
                <svg
                  viewBox="0 0 420 250"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`${uni.name} Online Course Cadence Illustration`}
                >
                  <rect width="420" height="250" rx="14" fill="#FFFFFF" />
                  <rect x="20" y="18" width="380" height="36" rx="10" fill="#0F172A" />
                  <circle cx="38" cy="36" r="5" fill="#EA580C" />
                  <text
                    x="52"
                    y="40"
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="Outfit, Inter, system-ui, sans-serif"
                  >
                    {profile.cadenceHeader}
                  </text>
                  <text
                    x="386"
                    y="40"
                    textAnchor="end"
                    fill="#FED7AA"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {profile.cadenceTag}
                  </text>

                  {profile.cadencePhases.map((phase, idx) => {
                    const x = 20 + idx * 131;
                    const isLast = idx === 2;
                    return (
                      <g key={phase.label} transform={`translate(${x}, 68)`}>
                        <rect
                          width="118"
                          height="72"
                          rx="10"
                          fill={isLast ? '#FFF7ED' : '#FFFFFF'}
                          stroke={isLast ? '#EA580C' : '#FED7AA'}
                          strokeWidth={isLast ? 2 : 1.5}
                        />
                        <text
                          x="12"
                          y="22"
                          fill="#C2410C"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {phase.label}
                        </text>
                        <text
                          x="12"
                          y="39"
                          fill="#0F172A"
                          fontSize="11"
                          fontWeight="700"
                          fontFamily="Outfit, Inter, system-ui, sans-serif"
                        >
                          {phase.title}
                        </text>
                        <text x="12" y="54" fill="#64748B" fontSize="9" fontFamily="Inter, system-ui, sans-serif">
                          {phase.subtitle}
                        </text>
                      </g>
                    );
                  })}

                  <rect x="20" y="156" width="380" height="74" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
                  <text
                    x="36"
                    y="179"
                    fill="#0F172A"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="Outfit, Inter, system-ui, sans-serif"
                  >
                    {profile.rhythmHeading}
                  </text>
                  <rect x="36" y="191" width="165" height="26" rx="6" fill="#FFEDD5" />
                  <text
                    x="118"
                    y="208"
                    textAnchor="middle"
                    fill="#9A3412"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {profile.rhythmPillLeft}
                  </text>
                  <rect x="213" y="191" width="171" height="26" rx="6" fill="#DCFCE7" />
                  <text
                    x="298"
                    y="208"
                    textAnchor="middle"
                    fill="#166534"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {profile.rhythmPillRight}
                  </text>
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {profile.academicHighlights.map((item) => (
              <div key={item.eyebrow} className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/70">
                <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">{item.eyebrow}</p>
                <p className="font-display font-bold text-slate-900 text-base mt-1">{item.title}</p>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 03 & 04: Colleges & LMS Rhythm Guide */}
        <section id="uni-lms-guide" className="grid grid-cols-1 md:grid-cols-2 gap-6 scroll-mt-20">
          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">03. Colleges &amp; Degrees</p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Supported {uni.shortName} Degree Tracks
            </h2>
            <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {profile.colleges.map((col, idx) => (
                <li
                  key={col.name}
                  className={idx < profile.colleges.length - 1 ? 'pb-3.5 border-b border-slate-100' : ''}
                >
                  <strong className="font-semibold text-slate-900 block mb-0.5">{col.name}</strong>
                  {col.tracks}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">04. LMS &amp; Cadence</p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {uni.lmsPlatform} Workflow &amp; Assessment Rhythm
            </h2>
            <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {profile.lmsRhythmSteps.map((step, idx) => (
                <li
                  key={step.title}
                  className={idx < profile.lmsRhythmSteps.length - 1 ? 'pb-3.5 border-b border-slate-100' : ''}
                >
                  <strong className="font-semibold text-slate-900 block mb-0.5">{step.title}</strong>
                  {step.desc}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 05: Admissions, Transfer Credits & Regional Grading Scale */}
        <section
          id="uni-admissions-grading"
          className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 space-y-6 scroll-mt-20"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              05. Enrollment &amp; Grading Reference
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Admissions, Transfer Credits &amp; {uni.shortName} Grading Scale
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-6 min-w-0 space-y-3">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                5-Step {uni.shortName} Online Enrollment
              </h3>
              <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {profile.enrollmentSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="md:col-span-6 min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-3">
                {profile.gradingScaleHeading}
              </h3>
              <div className="w-full overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      {profile.gradingScaleColumns.map((col) => (
                        <th key={col} className="py-3 px-4 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {profile.gradingScaleRows.map((row, idx) => (
                      <tr key={row.grade} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                        <td className={`py-2.5 px-4 font-bold ${toneTextClass(row.tone)}`}>{row.grade}</td>
                        <td className="py-2.5 px-4 text-slate-700">{row.percentage}</td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 06: How University-Tutors Helps Busy Online Learners */}
        <section
          id="uni-working-support"
          className="bg-orange-50/50 rounded-3xl p-5 sm:p-7 border border-orange-100 space-y-6 scroll-mt-20"
        >
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              06. Built for Working Adults
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              How University-Tutors Supports Busy {uni.name} Students
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Whether you are balancing full-time work shifts, family commitments, or accelerated {uni.lmsPlatform}{' '}
              deadlines, our Master’s and PhD specialists fit directly around your schedule:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="/services/1-on-1-live-tutoring"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('service-1on1', '/services/1-on-1-live-tutoring');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                1-on-1 Live Concept Tutoring →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Evening &amp; weekend walkthroughs for coding labs, financial models, statistical tests, and exam prep.
              </p>
            </a>

            <a
              href="/services/coursework-track"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('service-coursework', '/services/coursework-track');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                Full-Term Coursework Management →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Structured milestone tracking aligned to {uni.lmsPlatform} calendars so you never miss a cutoff.
              </p>
            </a>

            <a
              href="/services/assignment-guidance"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('service-assignment', '/services/assignment-guidance');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                Rubric-Aligned Assignment Help →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Structured outlines, case analyses, and quantitative problem-solving aligned to your exact{' '}
                {uni.shortName} prompt.
              </p>
            </a>

            <a
              href="/services/essay-reference-checks"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('service-essay', '/services/essay-reference-checks');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                Citation &amp; Referencing Checks →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {profile.citationStandard} formatting, scholarly source verification, and originality checks before
                submission.
              </p>
            </a>
          </div>
        </section>

        {/* SECTION 07: FAQs & Sibling University Internal Links */}
        <section id="uni-faqs" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              07. Frequently Asked Questions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {uni.name} Student FAQs
            </h2>
          </div>

          <div className="space-y-3">
            {profile.faqs.map((faq, idx) => (
              <details
                key={faq.q}
                className="group bg-white border border-slate-200 rounded-2xl p-5"
                open={idx < 2}
              >
                <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-base text-slate-900 cursor-pointer flex items-center justify-between gap-4">
                  <span>{faq.q}</span>
                  <span className="text-orange-650 font-bold text-lg leading-none shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>

          {/* Sibling Universities Real Links */}
          <div className="pt-6 border-t border-slate-200 space-y-3">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Explore Related Online Universities &amp; Regional Hubs
            </h3>
            <div className="flex flex-wrap gap-2 text-xs sm:text-[13px] font-semibold">
              <a
                href={profile.regionalHub.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(profile.regionalHub.view, profile.regionalHub.href);
                }}
                className="bg-slate-900 text-white hover:bg-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                {profile.regionalHub.label}
              </a>

              {profile.siblingUniversities.map((sib) => {
                const sibPath = `/myuniversity/${sib.slug}`;
                const sibView =
                  sib.slug === 'university-of-phoenix' ? 'uop-hub' : `myuniversity-hub:${sib.slug}`;
                return (
                  <a
                    key={sib.slug}
                    href={sibPath}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(sibView, sibPath);
                    }}
                    className="bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {sib.name}
                  </a>
                );
              })}

              <a
                href="/myuniversity"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('myuniversity', '/myuniversity');
                }}
                className="bg-orange-650 text-white hover:bg-orange-700 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                View All {UNIVERSITIES_DATA.length} Universities →
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Non-blocking Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs sm:text-sm px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
          <p className="font-medium leading-snug">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}
