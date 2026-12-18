import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  GraduationCap,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
  Globe,
  MessageSquare,
  ChevronDown,
  Sparkles,
  FileCheck2,
  Layers,
  X,
} from 'lucide-react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import {
  UNIVERSITIES_DATA,
  type CountryRegion,
  type ProgramFormatCategory,
  type CourseBadge,
  type UniversityItem,
} from '../data/universities54';

export type { CountryRegion, ProgramFormatCategory, CourseBadge, UniversityItem };

const COUNTRY_TABS: Array<'All Universities' | CountryRegion> = [
  'All Universities',
  'USA',
  'UK',
  'Canada',
  'Australia',
  'New Zealand',
  'UAE',
  'KSA',
  'Germany',
  'Ireland',
];

const FORMAT_FILTERS: Array<'All Formats' | ProgramFormatCategory> = [
  'All Formats',
  'Competency & Self-Paced',
  'Public Research Online',
  'Private & Graduate',
];

const FAQ_ITEMS = [
  {
    question: 'What if my specific university or course code is not listed in the directory above?',
    answer:
      'Our directory highlights 54 leading distance-learning universities across 9 regions, and our PhD and Master’s tutor network supports over 250+ accredited universities worldwide. Simply enter your university name and exact course code in the "Get Assignment Instantly" form to match with a specialist.',
  },
  {
    question: 'Are your tutors familiar with Canvas, Blackboard Ultra, D2L Brightspace, Moodle, and ZyBooks?',
    answer:
      'Yes. Our subject specialists work daily with students using Canvas, Blackboard Ultra, D2L Brightspace, Moodle, Halo Learn, iQualify, Coursera degree tracks, and interactive coding/math labs like ZyBooks and ALEKS—aligning every session with your exact grading rubric.',
  },
  {
    question: 'How does tutoring work for full-time working adults in 6-week or 8-week accelerated terms?',
    answer:
      'We schedule 1-on-1 concept walkthroughs, rubric breakdowns, and milestone reviews around your evening or weekend work shifts so you stay ahead of weekly discussion boards, labs, and capstone deadlines without burning out.',
  },
  {
    question: 'Can I request a rubric check or draft outline review before submitting my coursework?',
    answer:
      'Absolutely. You can share your prompt, rubric, and working draft for structured academic feedback, technical debugging, and APA 7th, IEEE, or Harvard referencing verification before you submit.',
  },
];

export default function UniversitiesPage({
  onNavigate,
}: {
  onNavigate?: (view: string) => void;
}) {
  const [selectedCountry, setSelectedCountry] = useState<'All Universities' | CountryRegion>('All Universities');
  const [selectedFormat, setSelectedFormat] = useState<'All Formats' | ProgramFormatCategory>('All Formats');
  const [searchQuery, setSearchQuery] = useState('');

  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState('');
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);

  const navigateTo = (view: string, fallbackPath: string) => {
    if (onNavigate) {
      onNavigate(view);
    } else {
      window.history.pushState(null, '', fallbackPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const showNotification = (message: string) => {
    setToastMessage(message);
    window.clearTimeout((window as unknown as { __utToast?: number }).__utToast);
    (window as unknown as { __utToast?: number }).__utToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const countryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'All Universities': UNIVERSITIES_DATA.length,
    };
    for (const uni of UNIVERSITIES_DATA) {
      counts[uni.country] = (counts[uni.country] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredUniversities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return UNIVERSITIES_DATA.filter((uni) => {
      const matchesCountry =
        selectedCountry === 'All Universities' || uni.country === selectedCountry;
      const matchesFormat =
        selectedFormat === 'All Formats' || uni.category === selectedFormat;

      if (!matchesCountry || !matchesFormat) return false;
      if (!q) return true;

      const inUniFields =
        uni.name.toLowerCase().includes(q) ||
        uni.shortName.toLowerCase().includes(q) ||
        uni.slug.toLowerCase().includes(q) ||
        uni.country.toLowerCase().includes(q) ||
        uni.schoolDivision.toLowerCase().includes(q) ||
        uni.lmsPlatform.toLowerCase().includes(q) ||
        uni.termFormatBadge.toLowerCase().includes(q);

      const inCourseCodes = uni.popularCourses.some(
        (course) =>
          course.code.toLowerCase().includes(q) ||
          course.title.toLowerCase().includes(q) ||
          course.slug.toLowerCase().includes(q)
      );

      return inUniFields || inCourseCodes;
    });
  }, [selectedCountry, selectedFormat, searchQuery]);

  const handlePrefillUniversity = (uniLabel: string, routeHint?: string) => {
    setSubject(uniLabel.includes('—') ? uniLabel : `${uniLabel} — Coursework Support`);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      subjectInputRef.current?.focus();
    }, 420);
    showNotification(
      routeHint
        ? `Pre-filled quote form for ${uniLabel} (${routeHint}). Enter your email & deadline.`
        : `Pre-filled quote form for ${uniLabel}. Enter your email & deadline.`
    );
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenSubject = subject.trim() || 'Online University Coursework';
    const chosenDeadline = deadline || 'Upcoming Deadline';
    const phoneSuffix = phoneFull ? ` and ${phoneFull}` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: '/myuniversity',
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject: chosenSubject,
      deadline: chosenDeadline,
      query: `My University Directory Form | Course: ${chosenSubject} | Deadline: ${chosenDeadline}`,
    });
    showNotification(
      `Quote request received for "${chosenSubject}" (Deadline: ${chosenDeadline}). Our coordinator will reply to ${email}${phoneSuffix} shortly.`
    );
  };

  const whatsAppPrefillUrl = buildWhatsAppPrefillUrl({
    subject: subject.trim() || 'Online University Coursework',
    deadline: deadline || '',
    email,
    phone: phoneFull || phoneLocal,
    sourcePage: '/myuniversity',
    formName: 'Get Assignment Instantly',
  });

  const handleWhatsAppTrigger = () => {
    const chosenSubject = subject.trim() || 'an online university course';
    showNotification(
      `Opening WhatsApp (+1 917-809-4906) pre-filled for ${chosenSubject}.`
    );
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: '/myuniversity',
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject: chosenSubject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) for ${chosenSubject}`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-orange-600 selection:text-white">
      {/* A. Breadcrumb & Editorial Split Hero */}
      <section className="relative bg-gradient-to-b from-orange-50/55 via-white to-white border-b border-slate-100 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-100/50 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 lg:pb-20">
          <nav aria-label="Breadcrumb" className="mb-8">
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
              <li className="font-semibold text-slate-900">My University ({UNIVERSITIES_DATA.length} Online Universities)</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 min-w-0 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                <Globe className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Global Distance Learning</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>USA, UK, Canada, Australia, NZ, UAE, KSA, Germany &amp; Ireland</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-slate-900 tracking-tight leading-[1.14] text-balance break-words">
                Online University Tutoring &amp;{' '}
                <span className="text-orange-650">Exact Coursework Support</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Search all{' '}
                <strong className="font-semibold text-slate-900">
                  {UNIVERSITIES_DATA.length} accredited online universities
                </strong>{' '}
                across 9 countries and 180+ core course pages. Get 1-on-1 rubric guidance, weekly module support, and
                deadline planning tailored for working adults.
              </p>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-md pt-1">
                <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs min-w-0">
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-orange-650 tabular-nums">
                    {UNIVERSITIES_DATA.length}
                  </div>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-1 leading-snug">Universities Indexed</p>
                </div>

                <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs min-w-0">
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">98.2%</div>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-1 leading-snug">On-Time Sessions</p>
                </div>

                <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs min-w-0">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">4.9</span>
                    <span className="text-amber-500 text-sm sm:text-base leading-none" aria-hidden="true">
                      ★
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-1 leading-snug">Student Rating</p>
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Full Rubric &amp; Lab Compatibility Across Leading Learning Platforms:
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-700">
                  {['Canvas', 'Blackboard Ultra', 'D2L Brightspace', 'Moodle', 'Coursera', 'ZyBooks'].map((lms) => (
                    <span key={lms} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      {lms}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Site-Standard Get Assignment Instantly Card */}
            <div ref={formCardRef} id="instant-intake" className="lg:col-span-6 min-w-0">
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
                      htmlFor="hub-email"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      id="hub-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="hub-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="hub-phone"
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
                      htmlFor="hub-subject"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      University &amp; Course Code
                    </label>
                    <input
                      ref={subjectInputRef}
                      id="hub-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., WGU C949 or UoP LDR/531"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="hub-deadline"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Required Deadline
                    </label>
                    <input
                      id="hub-deadline"
                      type={deadlineInputType}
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
                      onClick={handleWhatsAppTrigger}
                      className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 font-bold text-xs sm:text-sm py-2.5 sm:py-3 px-5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Instant WhatsApp Pre-Filled Chat</span>
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Interactive Country Filter & Live University/Course Search Bar */}
      <section className="relative lg:sticky lg:top-20 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap"
              role="tablist"
              aria-label="Filter universities by country"
            >
              {COUNTRY_TABS.map((country) => {
                const isActive = selectedCountry === country;
                const count = countryCounts[country] || 0;
                return (
                  <button
                    key={country}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCountry(country)}
                    className={`compact-pill-btn shrink-0 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-orange-50 hover:text-orange-700 border border-slate-200'
                    }`}
                  >
                    <span>{country}</span>
                    <span
                      className={`ml-1.5 tabular-nums text-[11px] ${
                        isActive ? 'text-orange-300' : 'text-slate-400'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-96 shrink-0 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${UNIVERSITIES_DATA.length} universities, LMS, or course...`}
                aria-label="Search universities or course codes"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 focus:bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-xl focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="compact-pill-btn absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1 shrink-0">
                Format:
              </span>
              {FORMAT_FILTERS.map((format) => {
                const active = selectedFormat === format;
                return (
                  <button
                    key={format}
                    type="button"
                    onClick={() => setSelectedFormat(format)}
                    className={`compact-pill-btn shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-650 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                    }`}
                  >
                    {format}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
              Showing <span className="text-slate-900 font-bold">{filteredUniversities.length}</span> of{' '}
              <span className="text-slate-900 font-bold">{UNIVERSITIES_DATA.length}</span>{' '}
              {filteredUniversities.length === 1 ? 'university' : 'universities'}
            </p>
          </div>
        </div>
      </section>

      {/* C. University Directory Grid (All 54 Hub Cards) */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                Accredited Online Curricula · 9 Regions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Browse All {UNIVERSITIES_DATA.length} Universities &amp; Core Course Codes
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Click any university hub or course code badge to open its guide or pre-fill your quote form.
            </p>
          </div>

          {filteredUniversities.length === 0 ? (
            <div className="bg-orange-50/45 border border-orange-200/70 rounded-3xl p-10 text-center space-y-4">
              <GraduationCap className="w-10 h-10 text-orange-650 mx-auto" />
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                No matching university or course code found for “{searchQuery}”
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                We still cover over 250+ online institutions and custom course codes. Reset your filters or paste your
                exact course code directly into the quote form above.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry('All Universities');
                    setSelectedFormat('All Formats');
                    setSearchQuery('');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
                <button
                  type="button"
                  onClick={() => handlePrefillUniversity(searchQuery || 'Custom University Course')}
                  className="px-5 py-2.5 rounded-xl bg-orange-650 text-white text-xs font-bold hover:bg-orange-700 transition-colors cursor-pointer"
                >
                  Request Support for “{searchQuery || 'My Course'}”
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUniversities.map((uni) => {
                const isUop = uni.slug === 'university-of-phoenix';
                const hubHref = `/myuniversity/${uni.slug}`;
                const hubView = isUop ? 'uop-hub' : `myuniversity-hub:${uni.slug}`;

                return (
                  <article
                    key={uni.id}
                    className={`flex flex-col justify-between bg-white rounded-2xl p-6 transition-all duration-200 ${
                      isUop
                        ? 'border-2 border-orange-500/70 shadow-sm hover:shadow-lg'
                        : 'border border-slate-200/90 shadow-xs hover:shadow-md hover:border-orange-300'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Country & Term Format */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-1 rounded-md">
                          {uni.country}
                        </span>
                        <span className="text-[11px] font-semibold text-orange-800 bg-orange-50 border border-orange-200/70 px-2.5 py-1 rounded-lg">
                          {uni.termFormatBadge}
                        </span>
                      </div>

                      {/* Monogram & University Name */}
                      <div className="flex items-start gap-3.5">
                        <div
                          aria-label={`${uni.name} emblem`}
                          className={`w-12 h-12 rounded-xl ${uni.logoAccent} text-white flex flex-col items-center justify-center shrink-0 shadow-xs select-none`}
                        >
                          <span className="font-display text-[11px] font-extrabold tracking-tight leading-none">
                            {uni.logoText}
                          </span>
                          <span className="text-[7px] uppercase tracking-widest opacity-80 mt-0.5">UNIV</span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug tracking-tight">
                            <a
                              href={hubHref}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateTo(hubView, hubHref);
                              }}
                              className="hover:text-orange-650 transition-colors"
                            >
                              {uni.name}
                            </a>
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{uni.schoolDivision}</p>
                        </div>
                      </div>

                      {/* LMS & Course Count */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md">
                          <Layers className="w-3 h-3 text-orange-600 shrink-0" />
                          <span>LMS: {uni.lmsPlatform}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md tabular-nums">
                          <BookOpen className="w-3 h-3 text-slate-700 shrink-0" />
                          <span>{uni.totalSupportedCourses}+ Courses</span>
                        </span>
                      </div>

                      {/* Core Course Code Badges */}
                      <div className="pt-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Core Course Codes:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {uni.popularCourses.map((course) => {
                            const isLdr531 = isUop && course.slug === 'ldr-531';
                            const courseHref = `/myuniversity/${uni.slug}/${course.slug}`;
                            const courseView = isLdr531
                              ? 'uop-ldr-531'
                              : isUop
                                ? `uop-course:${course.slug}`
                                : `uni-course:${uni.slug}/${course.slug}`;
                            return (
                              <a
                                key={course.id}
                                href={courseHref}
                                title={`${course.code}: ${course.title}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigateTo(courseView, courseHref);
                                }}
                                className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                                  isLdr531
                                    ? 'bg-orange-650 text-white border-orange-650 hover:bg-orange-700'
                                    : 'bg-orange-50/60 hover:bg-orange-650 text-slate-900 hover:text-white border-orange-200/70 hover:border-orange-650'
                                }`}
                              >
                                <span>{course.code}</span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Footer Action Row */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={hubHref}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(hubView, hubHref);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-orange-650 hover:text-orange-700 transition-colors"
                      >
                        <span>Open University Hub</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handlePrefillUniversity(uni.name, hubHref)}
                        className="compact-pill-btn text-xs font-semibold text-slate-800 hover:text-orange-700 bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Pre-fill Quote
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* D. How University-Tutors Supports Working Adults */}
      <section className="py-14 lg:py-16 bg-orange-50/40 border-y border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              Built for Working Professionals
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              How University-Tutors Supports Busy Online Students
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700">Step 01</div>
              <h3 className="font-display text-lg font-bold text-slate-900">Exact Syllabus &amp; Rubric Alignment</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every university uses unique grading rubrics—from WGU performance assessments to SNHU 8-week milestones
                and UoP Learning Teams. We map every session directly to your course syllabus.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700">Step 02</div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Flexible Off-Hour &amp; Shift-Friendly Sessions
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Juggling a 9-to-5 or hospital shift? Schedule 1-on-1 tutoring and milestone check-ins during evenings
                and weekends so you never miss a Sunday night deadline.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700">Step 03</div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Step-by-Step Technical, Case &amp; Citation Polish
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                From Python/SQL coding labs and financial models to APA 7th and IEEE citation checks, get clear
                walkthroughs before you submit your work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* E. Transversal Internal Linking & FAQ Section */}
      <section className="py-14 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="bg-slate-900 text-white rounded-3xl p-7 sm:p-10">
            <div className="max-w-2xl mb-7 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                Specialized Academic Pathways
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                Explore Dedicated Support Services
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Pair your university course guide with targeted academic mentoring across every stage of your term:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: '1-on-1 Live Tutoring',
                  href: '/services/1-on-1-live-tutoring',
                  view: 'service-1on1',
                  desc: 'Concept walkthroughs, exam prep & quantitative coaching.',
                },
                {
                  title: 'Coursework Management',
                  href: '/services/coursework-track',
                  view: 'service-coursework',
                  desc: 'Weekly module tracking for accelerated 6- and 8-week terms.',
                },
                {
                  title: 'Essay & Referencing Checks',
                  href: '/services/essay-reference-checks',
                  view: 'service-essay',
                  desc: 'APA 7th, IEEE & Harvard formatting and rubric verification.',
                },
                {
                  title: 'Assignment Guidance',
                  href: '/services/assignment-guidance',
                  view: 'service-assignment',
                  desc: 'Structured guidance on case studies, labs & capstones.',
                },
              ].map((service) => (
                <a
                  key={service.href}
                  href={service.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(service.view, service.href);
                  }}
                  className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500 rounded-2xl p-5 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-display font-bold text-base text-white group-hover:text-orange-400 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{service.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 mt-4">
                    Learn More <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                Student Questions Answered
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.question}
                    className="bg-orange-50/45 border border-orange-200/70 rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-3 sm:py-3.5 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-orange-650 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-orange-200/50 pt-3">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs sm:text-sm px-4 py-2.5 sm:py-3 rounded-2xl shadow-xl border border-slate-700 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
          <p className="font-medium leading-snug">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}
