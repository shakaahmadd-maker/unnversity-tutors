import React, { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Layers,
  Plus,
} from 'lucide-react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import {
  getGlobalUniCourse,
  getGlobalUniDeliverable,
  getGlobalDeliverablesForCourse,
  getGlobalCoursesForUniversity,
  ALL_GLOBAL_UNI_COURSES,
} from '../data/globalUniversityCoursesCatalog';
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';

export default function UniversityDeliverableDetailPage({
  uniSlug,
  courseSlug,
  deliverableSlug,
  onNavigate,
}: {
  uniSlug: string;
  courseSlug: string;
  deliverableSlug: string;
  onNavigate?: (view: string) => void;
}) {
  const course = getGlobalUniCourse(uniSlug, courseSlug) || ALL_GLOBAL_UNI_COURSES[0];
  const subpage =
    getGlobalUniDeliverable(uniSlug, courseSlug, deliverableSlug) || course.subpages[0];
  const uni = course.university;

  const hubPath = `/myuniversity/${uni.slug}`;
  const hubView = `myuniversity-hub:${uni.slug}`;
  const parentPath = `/myuniversity/${uni.slug}/${course.slug}`;
  const parentView = `uni-course:${uni.slug}/${course.slug}`;

  const siblingSubpages = getGlobalDeliverablesForCourse(uni.slug, course.slug);
  const peerCourses = getGlobalCoursesForUniversity(uni.slug).filter((c) => c.slug !== course.slug);

  const defaultSubject = `${uni.shortName} ${course.code} — ${subpage.shortTitle}`;

  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState(course.phoneCountryIso);
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSubject(`${uni.shortName} ${course.code} — ${subpage.shortTitle}`);
    setPhoneCountryIso(course.phoneCountryIso);
  }, [uni.shortName, course.code, subpage.shortTitle, subpage.slug, course.phoneCountryIso]);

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
    window.clearTimeout((window as unknown as { __utUniSubToast?: number }).__utUniSubToast);
    (window as unknown as { __utUniSubToast?: number }).__utUniSubToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const handleRequestTemplate = () => {
    setSubject(`${uni.shortName} ${course.code} ${subpage.shortTitle} — Rubric Outline & Template`);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 380);
    showNotification('Deliverable template & rubric checklist selected — enter your email above to receive it.');
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneSuffix = phoneFull ? ` (${phoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: `/myuniversity/${uni.slug}/${course.slug}/${subpage.slug}`,
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject,
      deadline: deadline || undefined,
      query: `${uni.name} ${course.code} — ${subpage.shortTitle} | Subject: ${subject} | Deadline: ${deadline || 'Upcoming Deadline'}`,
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
    sourcePage: `/myuniversity/${uni.slug}/${course.slug}/${subpage.slug}`,
    formName: 'Get Assignment Instantly',
  });

  const handleOpenWhatsApp = () => {
    showNotification(`Opening WhatsApp (+1 917-809-4906) pre-filled for ${subject}.`);
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: `/myuniversity/${uni.slug}/${course.slug}/${subpage.slug}`,
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) for ${uni.name} ${course.code} ${subpage.shortTitle}`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-orange-600 selection:text-white">
      {/* 1. Sticky 5-Level Breadcrumb Navigation */}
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
            <li>
              <a
                href={hubPath}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(hubView, hubPath);
                }}
                className="hover:text-orange-650 font-medium transition-colors"
              >
                {uni.shortName}
              </a>
            </li>
            <li className="text-slate-300" aria-hidden="true">
              /
            </li>
            <li>
              <a
                href={parentPath}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(parentView, parentPath);
                }}
                className="hover:text-orange-650 font-medium transition-colors"
              >
                {course.code}
              </a>
            </li>
            <li className="text-slate-300" aria-hidden="true">
              /
            </li>
            <li className="font-semibold text-slate-900">{subpage.shortTitle}</li>
          </ol>
          <a
            href="#instant-intake"
            className="text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 transition-colors whitespace-nowrap"
          >
            Get Deliverable Help ↓
          </a>
        </div>
      </nav>

      {/* 2. Split Hero */}
      <header className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white border-b border-slate-100">
        <div className="pointer-events-none absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[560px] h-[560px] rounded-full bg-orange-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6 Cols */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />
                <span>{uni.name}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono">{course.code}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{subpage.weekLabel}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.15] text-balance">
                {subpage.title}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                {subpage.heroSummary}
              </p>

              {/* Deliverable Quick Metadata Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl pt-1">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-orange-700">Deliverable</div>
                  <p className="text-xs font-semibold text-slate-900 mt-1 leading-snug">{subpage.deliverableType}</p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scope &amp; Format</div>
                  <p className="text-xs font-semibold text-slate-900 mt-1 leading-snug">{subpage.wordCountOrFormat}</p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Tools &amp; LMS</div>
                  <p className="text-xs font-semibold text-slate-900 mt-1 leading-snug">{subpage.toolsRequired}</p>
                </div>
              </div>

              {/* Clean Guarantees */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {uni.lmsPlatform} Rubric Aligned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  100% Originality Verified
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {course.citationStandard.split('/')[0].trim()} Ready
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
                      htmlFor="uniSubEmailField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      ref={emailInputRef}
                      type="email"
                      id="uniSubEmailField"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniSubPhoneField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="uniSubPhoneField"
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
                      htmlFor="uniSubSubjectField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Assignment / Deliverable
                    </label>
                    <input
                      type="text"
                      id="uniSubSubjectField"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter Assignment"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uniSubDeadlineField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Deadline
                    </label>
                    <input
                      type={deadlineInputType}
                      id="uniSubDeadlineField"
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

      {/* 3. Main Content + Sticky Sidebar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 8 Cols */}
          <article className="lg:col-span-8 min-w-0 w-full space-y-12 text-slate-600 text-sm sm:text-base leading-relaxed break-words">
            <UniversityHelpCtaBox
              contextLabel={`${uni.name} ${course.code}`}
              universityName={uni.name}
              sourcePath={`/myuniversity/${uni.slug}/${course.slug}/${subpage.slug}`}
              courseCode={course.code}
              courseTitle={course.title}
              department={course.department}
              onNavigate={onNavigate}
            />

            {/* Jump-Link Navigation */}
            <nav
              aria-label="Deliverable Guide Contents"
              className="bg-orange-50/50 rounded-2xl p-6 sm:p-7 border border-orange-200/70"
            >
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2.5 tracking-tight">
                <BookOpen className="w-5 h-5 text-orange-650 shrink-0" />
                <span>Inside This {uni.shortName} {course.code} Deliverable Guide</span>
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm sm:text-[15px] font-medium text-slate-800">
                <li>
                  <a href="#rubric-breakdown" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>{uni.lmsPlatform} Rubric Weights</span>
                  </a>
                </li>
                <li>
                  <a href="#step-by-step" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>4-Step Completion Walkthrough</span>
                  </a>
                </li>
                <li>
                  <a href="#common-pitfalls" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Common Pitfalls &amp; Audit Checklist</span>
                  </a>
                </li>
                <li>
                  <a href="#tutoring-support" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Specialist Tutoring Options</span>
                  </a>
                </li>
                <li>
                  <a href="#sibling-guides" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Related {uni.shortName} Guides &amp; Courses</span>
                  </a>
                </li>
                <li>
                  <a href="#deliverable-faqs" className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors">
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Frequently Asked Questions</span>
                  </a>
                </li>
              </ul>
            </nav>

            {/* Section 01: Visual Execution Blueprint & Rubric Table */}
            <section id="rubric-breakdown" className="space-y-5 scroll-mt-20">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  01. {uni.lmsPlatform} Rubric Analysis
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  How {uni.shortName} Faculty Grade {course.code}: {subpage.shortTitle}
                </h2>
                <p>
                  {uni.name} evaluators score{' '}
                  <strong className="font-semibold text-slate-900">
                    {course.code} — {subpage.shortTitle}
                  </strong>{' '}
                  strictly against the {uni.lmsPlatform} rubric grid. Structuring your submission to mirror each graded
                  criterion maximizes marks while eliminating avoidable revision cycles:
                </p>
              </div>

              {/* 4-Phase SVG Workflow */}
              <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800">
                <svg
                  viewBox="0 0 760 190"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`${uni.shortName} ${course.code} ${subpage.shortTitle} 4-Phase Execution Workflow`}
                >
                  <rect width="760" height="190" rx="14" fill="#0F172A" />
                  <text x="24" y="34" fill="#FB923C" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                    {uni.logoText} {course.code.toUpperCase()} EXECUTION BLUEPRINT ·{' '}
                    {subpage.shortTitle.toUpperCase().slice(0, 38)}
                  </text>
                  <text
                    x="736"
                    y="34"
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {uni.lmsPlatform.toUpperCase()} READY
                  </text>

                  {[
                    { num: '01', title: 'Prompt Audit', sub: 'Map Rubric Weights', color: '#EA580C' },
                    { num: '02', title: 'Data & Sources', sub: 'Gather Evidence', color: '#D97706' },
                    { num: '03', title: 'Core Build', sub: 'Models & Analysis', color: '#2563EB' },
                    {
                      num: '04',
                      title: 'Final QA',
                      sub: course.citationStandard.split('/')[0].trim(),
                      color: '#059669',
                    },
                  ].map((phase, idx) => {
                    const x = 24 + idx * 184;
                    return (
                      <g key={phase.num} transform={`translate(${x}, 56)`}>
                        <rect
                          width="164"
                          height="108"
                          rx="12"
                          fill="#1E293B"
                          stroke={phase.color}
                          strokeWidth="1.4"
                        />
                        <circle cx="28" cy="30" r="14" fill={phase.color} />
                        <text
                          x="28"
                          y="34"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          {phase.num}
                        </text>
                        <text
                          x="16"
                          y="68"
                          fill="#FFFFFF"
                          fontSize="12"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          {phase.title}
                        </text>
                        <text
                          x="16"
                          y="88"
                          fill="#CBD5E1"
                          fontSize="10.5"
                          fontWeight="500"
                          fontFamily="Inter, sans-serif"
                        >
                          {phase.sub}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Rubric Criteria Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse rounded-xl overflow-hidden border border-slate-200 text-sm">
                  <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 sm:py-3 px-4 font-bold">Rubric Criterion</th>
                      <th className="py-2.5 sm:py-3 px-4 font-bold w-24">Weight</th>
                      <th className="py-2.5 sm:py-3 px-4 font-bold">What Earns Top Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {subpage.rubricCriteria.map((row, idx) => (
                      <tr key={row.criterion} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                        <td className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">{row.criterion}</td>
                        <td className="py-2.5 sm:py-3 px-4 font-mono font-bold text-orange-700 tabular-nums">{row.weight}</td>
                        <td className="py-2.5 sm:py-3 px-4 text-slate-600">{row.expectation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 02: Step-by-Step Walkthrough */}
            <section id="step-by-step" className="space-y-5 scroll-mt-20">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  02. Step-by-Step Walkthrough
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  How to Complete {course.code} {subpage.shortTitle} Without Missing Points
                </h2>
              </div>

              <div className="space-y-4">
                {subpage.stepByStepGuide.map((item) => (
                  <div
                    key={item.step}
                    className="border border-slate-200 rounded-2xl p-5 sm:p-6 hover:border-orange-300 transition-colors bg-white"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-md">
                        {item.step}
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-900 tracking-tight">{item.title}</h3>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 03: Common Pitfalls & Pre-Submission Audit */}
            <section
              id="common-pitfalls"
              className="bg-amber-50/60 border border-amber-200/80 rounded-3xl p-6 sm:p-8 space-y-4 scroll-mt-20"
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
                  03. Common Grading Deductions to Avoid
                </p>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Pre-Submission Pitfalls Checklist for {uni.shortName} {course.code}
              </h2>
              <ul className="space-y-3">
                {subpage.commonPitfalls.map((pitfall, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700">
                    <ClipboardCheck className="w-4 h-4 text-orange-650 shrink-0 mt-1" />
                    <span>{pitfall}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Section 04: Core Tutoring Support */}
            <section
              id="tutoring-support"
              className="bg-orange-50/45 rounded-3xl p-6 sm:p-8 border border-orange-200/70 space-y-5 scroll-mt-20"
            >
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  04. Dedicated Specialist Support
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  Get Guided Support for {uni.shortName} {course.code} {subpage.shortTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Short on time before your {uni.lmsPlatform} submission cutoff? Choose the level of support that fits
                  your schedule:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">1-on-1 Live Walkthrough</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Work through code, datasets, calculations, or outlines in a live{' '}
                    <a
                      href="/services/1-on-1-live-tutoring"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-1on1', '/services/1-on-1-live-tutoring');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      1-on-1 Tutoring Session
                    </a>
                    .
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">Rubric-Mapped Draft Coaching</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Receive structured guidance aligned to every graded section via{' '}
                    <a
                      href="/services/assignment-guidance"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-assignment', '/services/assignment-guidance');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      Assignment Guidance
                    </a>
                    .
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">Full-Term Coursework Track</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Keep every {course.code} module on schedule with continuous{' '}
                    <a
                      href="/services/coursework-track"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-coursework', '/services/coursework-track');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      Coursework Track Support
                    </a>
                    .
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    {course.citationStandard.split('/')[0].trim()} &amp; Reference Audit
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Verify tables, citations, and originality prior to submission through{' '}
                    <a
                      href="/services/essay-reference-checks"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-essay', '/services/essay-reference-checks');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      Essay &amp; Referencing Checks
                    </a>
                    .
                  </p>
                </div>
              </div>
            </section>

            {/* Section 05: Sibling Subpages & Peer Courses */}
            <section id="sibling-guides" className="space-y-5 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                    05. {uni.shortName} {course.code} Guide Series
                  </p>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                    More {course.code} Deliverables &amp; {uni.shortName} Courses
                  </h2>
                </div>
                <a
                  href={parentPath}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(parentView, parentPath);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-650 hover:text-orange-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to {course.code} Course Overview</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {siblingSubpages.map((sib) => {
                  const isCurrent = sib.slug === subpage.slug;
                  const href = `/myuniversity/${uni.slug}/${course.slug}/${sib.slug}`;
                  return (
                    <a
                      key={sib.slug}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        if (!isCurrent) {
                          navigateTo(`uni-deliverable:${uni.slug}/${course.slug}/${sib.slug}`, href);
                        }
                      }}
                      className={`rounded-2xl p-4 border transition-all flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-orange-50/70 border-orange-400 text-slate-900'
                          : 'bg-white border-slate-200 hover:border-orange-300 hover:bg-orange-50/30 text-slate-800'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-700 block">
                          {course.code} · {sib.weekLabel} {isCurrent ? '· Viewing Now' : ''}
                        </span>
                        <span className="font-display font-bold text-sm block truncate">{sib.shortTitle}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    </a>
                  );
                })}

                {peerCourses.slice(0, 4).map((peer) => {
                  const href = `/myuniversity/${uni.slug}/${peer.slug}`;
                  return (
                    <a
                      key={peer.slug}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(`uni-course:${uni.slug}/${peer.slug}`, href);
                      }}
                      className="rounded-2xl p-4 border border-slate-200 bg-white hover:border-orange-300 hover:bg-orange-50/30 text-slate-800 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                          {uni.shortName} · {peer.code}
                        </span>
                        <span className="font-display font-bold text-sm block truncate">{peer.title}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    </a>
                  );
                })}
              </div>
            </section>

            {/* Section 06: Deliverable FAQs */}
            <section id="deliverable-faqs" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                06. Frequently Asked Questions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                FAQs About {uni.shortName} {course.code} {subpage.shortTitle}
              </h2>

              <div className="space-y-3">
                {subpage.faqs.map((faq, idx) => (
                  <details
                    key={faq.q}
                    className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5"
                    open={idx === 0}
                  >
                    <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-slate-900 text-base cursor-pointer flex items-center justify-between gap-4">
                      <span>{faq.q}</span>
                      <Plus className="w-4 h-4 text-orange-650 shrink-0 transition-transform group-open:rotate-45" />
                    </summary>
                    <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </article>

          {/* Right 4 Cols: Sticky Sidebar */}
          <aside className="lg:col-span-4 min-w-0 w-full space-y-6 lg:sticky lg:top-24">
            {/* Deliverable Spec Sheet */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-700">
                <Layers className="w-4 h-4" />
                <span>Deliverable Quick Specs</span>
              </div>
              <dl className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">University</dt>
                  <dd className="font-semibold text-slate-900 text-right">{uni.shortName}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Course</dt>
                  <dd className="font-mono font-bold text-slate-900 text-right">{course.code}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Milestone</dt>
                  <dd className="font-semibold text-slate-900 text-right">{subpage.weekLabel}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Format</dt>
                  <dd className="font-semibold text-slate-900 text-right">{subpage.wordCountOrFormat}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Tools</dt>
                  <dd className="font-semibold text-slate-900 text-right">{subpage.toolsRequired}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handleRequestTemplate}
                className="w-full py-3 px-4 rounded-xl border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Request Rubric Outline &amp; Checklist →
              </button>
            </div>

            {/* Parent Course Card */}
            <div className="bg-orange-50/50 rounded-2xl p-6 border border-orange-200/70 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-700">
                <FileText className="w-4 h-4" />
                <span>Parent Course Syllabus</span>
              </div>
              <h3 className="font-display font-bold text-slate-900 text-base leading-snug">
                {course.code}: {course.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                View the complete {uni.shortName} {course.code} module breakdown, assessment guide, and all deliverable
                walkthroughs.
              </p>
              <a
                href={parentPath}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(parentView, parentPath);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-650 hover:text-orange-700 transition-colors"
              >
                <span>Open Full {course.code} Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Urgent Help CTA */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg space-y-3">
              <h3 className="font-display font-bold text-lg tracking-tight">
                Deadline Approaching for {course.code}?
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Share your {uni.lmsPlatform} prompt and rubric to get paired with a {uni.shortName} {course.code} tutor
                in minutes.
              </p>
              <a
                href="#instant-intake"
                className="block text-center bg-orange-650 hover:bg-orange-700 text-white font-bold text-xs py-3 px-4 rounded-xl transition-colors"
              >
                Get Instant Quote ↑
              </a>
            </div>
          </aside>
        </div>
      </main>

      {/* Non-blocking Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs sm:text-sm px-4 py-2.5 sm:py-3 rounded-xl shadow-xl border border-slate-700"
        >
          <p className="font-medium leading-snug">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}
