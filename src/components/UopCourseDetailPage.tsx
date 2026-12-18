import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  Plus,
} from 'lucide-react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import {
  getUopTier2Course,
  UOP_TIER2_COURSES,
  UopFrameworkPillar,
} from '../data/uopCoursesCatalog';
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';

const PILLAR_PALETTE: Record<
  UopFrameworkPillar['color'],
  { bg: string; stroke: string; fill: string; bar: string }
> = {
  orange: { bg: '#FFF7ED', stroke: '#EA580C', fill: '#EA580C', bar: '#FFEDD5' },
  amber: { bg: '#FEFCE8', stroke: '#D97706', fill: '#D97706', bar: '#FEF08A' },
  emerald: { bg: '#ECFDF5', stroke: '#059669', fill: '#059669', bar: '#D1FAE5' },
  blue: { bg: '#EFF6FF', stroke: '#2563EB', fill: '#2563EB', bar: '#DBEAFE' },
};

const OTHER_US_UNIVERSITY_LINKS = [
  {
    label: 'Northeastern University Online',
    slug: 'northeastern-university',
  },
  {
    label: 'Georgia Tech OMSCS / Online',
    slug: 'georgia-tech',
  },
  {
    label: 'UIUC iMBA / Online Degrees',
    slug: 'university-of-illinois-urbana-champaign',
  },
  {
    label: 'Western Governors University (WGU)',
    slug: 'western-governors-university',
  },
  {
    label: 'Southern New Hampshire University (SNHU)',
    slug: 'southern-new-hampshire-university',
  },
  {
    label: 'Arizona State University (ASU Online)',
    slug: 'arizona-state-university',
  },
];

export default function UopCourseDetailPage({
  courseSlug,
  onNavigate,
}: {
  courseSlug: string;
  onNavigate?: (view: string) => void;
}) {
  const course = getUopTier2Course(courseSlug) || UOP_TIER2_COURSES[0];

  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState(`${course.code} ${course.title}`);
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');
  const [workingImgError, setWorkingImgError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const courseInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSubject(`${course.code} ${course.title}`);
    setWorkingImgError(false);
  }, [course.code, course.title, course.slug]);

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
    window.clearTimeout((window as unknown as { __utUopCourseToast?: number }).__utUopCourseToast);
    (window as unknown as { __utUopCourseToast?: number }).__utUopCourseToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const handleSelectTopic = (topicTitle: string) => {
    setSubject(topicTitle);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      courseInputRef.current?.focus();
    }, 380);
    showNotification(`Selected: ${topicTitle} — enter your deadline to get matched.`);
  };

  const handleRequestOutline = () => {
    setSubject(`${course.code} — ${course.referenceGuideTitle}`);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 380);
    showNotification('Reference Study Outline requested — enter your email in the top form to receive a copy.');
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneSuffix = phoneFull ? ` (${phoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: `/myuniversity/university-of-phoenix/${course.slug}`,
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject,
      deadline: deadline || undefined,
      query: `University of Phoenix ${course.code} Course Form | Subject: ${subject} | Deadline: ${deadline || 'Upcoming Deadline'}`,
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
    sourcePage: `/myuniversity/university-of-phoenix/${course.slug}`,
    formName: 'Get Assignment Instantly',
  });

  const handleOpenWhatsApp = () => {
    showNotification(`Opening WhatsApp (+1 917-809-4906) pre-filled for ${subject}.`);
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: `/myuniversity/university-of-phoenix/${course.slug}`,
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) on UoP ${course.code} page for ${subject}`,
      });
    }
  };

  // Build 9 related UoP courses (always including LDR/531 + 8 peer courses)
  const peerUopCourses = [
    {
      slug: 'ldr-531',
      code: 'LDR/531',
      label: 'Organizational Leadership',
      view: 'uop-ldr-531',
    },
    ...UOP_TIER2_COURSES.filter((c) => c.slug !== course.slug)
      .slice(0, 8)
      .map((c) => ({
        slug: c.slug,
        code: c.code,
        label: c.title.replace(/\s*\([^)]*\)/g, ''),
        view: `uop-course:${c.slug}`,
      })),
  ];

  const firstDeliverableLabel = course.subpages[0]?.shortTitle || 'Week 1 Deliverable';

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-orange-600 selection:text-white">
      {/* 1. Sticky Top Breadcrumb Navigation */}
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
                href="/myuniversity/university-of-phoenix"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('uop-hub', '/myuniversity/university-of-phoenix');
                }}
                className="hover:text-orange-650 font-medium transition-colors"
              >
                University of Phoenix
              </a>
            </li>
            <li className="text-slate-300" aria-hidden="true">
              /
            </li>
            <li className="font-semibold text-slate-900">
              {course.code} {course.title}
            </li>
          </ol>
          <a
            href="#instant-intake"
            className="text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 transition-colors whitespace-nowrap"
          >
            Get Instant Course Guidance ↓
          </a>
        </div>
      </nav>

      {/* 2. Clean Editorial Split Hero */}
      <header className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white border-b border-slate-100">
        <div className="pointer-events-none absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[560px] h-[560px] rounded-full bg-orange-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6 Cols */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />
                <span>University of Phoenix</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{course.college}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.14] text-balance">
                University of Phoenix <span className="text-orange-650">{course.code}</span> {course.title} Coursework
                &amp; Tutoring Help
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                {course.heroSubcopy}
              </p>

              {/* Trust Metrics */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md pt-1">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-orange-650 tabular-nums">
                    98.2%
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Orders &amp; Reviews On Time</p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                    9 / 10
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Report Better Grades</p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                      4.9
                    </span>
                    <span className="text-amber-500 text-base leading-none" aria-hidden="true">
                      ★
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Verified Student Rating</p>
                </div>
              </div>

              {/* Clean Guarantees */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Preview Before Final Work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Plagiarism-Free Guarantee
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  24/7 Live Expert Chat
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
                      htmlFor="uopCourseEmailField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      ref={emailInputRef}
                      type="email"
                      id="uopCourseEmailField"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uopCoursePhoneField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="uopCoursePhoneField"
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
                      htmlFor="uopCourseSubjectField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Subject
                    </label>
                    <input
                      ref={courseInputRef}
                      type="text"
                      id="uopCourseSubjectField"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter Subject"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uopCourseDeadlineField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Deadline
                    </label>
                    <input
                      type={deadlineInputType}
                      id="uopCourseDeadlineField"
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

      {/* 3. Main Content-Driven Body + Sticky Sidebar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 8 Cols: Deep-Dive Editorial Content */}
          <article className="lg:col-span-8 min-w-0 w-full space-y-12 text-slate-600 text-sm sm:text-base leading-relaxed break-words">
            <UniversityHelpCtaBox
              contextLabel={`University of Phoenix ${course.code}`}
              universityName="University of Phoenix"
              sourcePath={`/myuniversity/university-of-phoenix/${course.slug}`}
              courseCode={course.code}
              courseTitle={course.title}
              department={course.department}
              onNavigate={onNavigate}
            />

            {/* Jump-Link Table of Contents */}
            <nav
              aria-label="Key Topics Covered on This Page"
              className="bg-orange-50/50 rounded-2xl p-6 sm:p-7 border border-orange-200/70"
            >
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2.5 tracking-tight">
                <BookOpen className="w-5 h-5 text-orange-650 shrink-0" />
                <span>Key Topics Covered on This Page</span>
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm sm:text-[15px] font-medium text-slate-800">
                <li>
                  <a
                    href="#course-overview"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>{course.code} Course Overview &amp; Purpose</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#weekly-breakdown"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Week 1 to Week 6 Assignment Details</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#assignment-guides"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Dedicated Assignment &amp; Lab Subpages</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#final-exam-structure"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Structure of the {course.code} Final Assessment</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#working-adult-help"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>How University-Tutors Helps Working Adults</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#phoenix-courses"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Other University of Phoenix Courses</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#enrollment-steps"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>How to Enroll in {course.code} Online</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#course-faqs"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Student FAQs (Working Professionals)</span>
                  </a>
                </li>
              </ul>
            </nav>

            {/* Section 01: Course Overview & Purpose */}
            <section id="course-overview" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                01. Course Overview &amp; Purpose
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                University of Phoenix {course.code}: {course.title} Overview
              </h2>
              <p>{course.overviewParagraph1}</p>
              <p>
                <strong className="font-semibold text-slate-900">Purpose &amp; Career Relevance:</strong>{' '}
                {course.overviewParagraph2}{' '}
                <a
                  href="/myuniversity/university-of-phoenix"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-hub', '/myuniversity/university-of-phoenix');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  View all University of Phoenix courses
                </a>
                .
              </p>

              {/* Editorial Vector Graphic 1: 4-Pillar Course Core Framework */}
              <div className="bg-orange-50/40 border border-orange-200/80 rounded-2xl p-4 sm:p-6 my-3 shadow-xs">
                <svg
                  viewBox="0 0 760 280"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`${course.code} ${course.title} Core Framework Diagram`}
                >
                  <rect width="760" height="280" rx="16" fill="#FFFFFF" />
                  <rect x="20" y="16" width="720" height="38" rx="10" fill="#0F172A" />
                  <circle cx="40" cy="35" r="6" fill="#EA580C" />
                  <text
                    x="54"
                    y="39"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="Inter, sans-serif"
                  >
                    {course.frameworkHeader}
                  </text>
                  <text
                    x="724"
                    y="39"
                    textAnchor="end"
                    fill="#FDBA74"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    {course.frameworkBadge}
                  </text>

                  {course.frameworkPillars.map((pillar, idx) => {
                    const palette = PILLAR_PALETTE[pillar.color];
                    const xOffset = 20 + idx * 184;
                    return (
                      <g key={pillar.badge + idx} transform={`translate(${xOffset}, 70)`}>
                        <rect
                          width="168"
                          height="132"
                          rx="12"
                          fill={palette.bg}
                          stroke={palette.stroke}
                          strokeWidth="1.6"
                        />
                        <circle cx="28" cy="30" r="14" fill={palette.fill} />
                        <text
                          x="28"
                          y="34"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          {pillar.badge}
                        </text>
                        <text
                          x="48"
                          y="34"
                          fill="#0F172A"
                          fontSize="11"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          {pillar.title}
                        </text>
                        <text
                          x="14"
                          y="62"
                          fill="#475569"
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          • {pillar.bullets[0]}
                        </text>
                        <text
                          x="14"
                          y="80"
                          fill="#475569"
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          • {pillar.bullets[1]}
                        </text>
                        <text
                          x="14"
                          y="98"
                          fill="#475569"
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          • {pillar.bullets[2]}
                        </text>
                        <rect x="14" y="110" width="140" height="12" rx="4" fill={palette.bar} />
                      </g>
                    );
                  })}

                  <rect
                    x="20"
                    y="216"
                    width="720"
                    height="48"
                    rx="10"
                    fill="#F8FAFC"
                    stroke="#E2E8F0"
                    strokeWidth="1.5"
                  />
                  <text x="36" y="244" fill="#0F172A" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                    Applied Outcome:
                  </text>
                  <text x="142" y="244" fill="#475569" fontSize="10.2" fontWeight="500" fontFamily="Inter, sans-serif">
                    {course.frameworkOutcome}
                  </text>
                </svg>
              </div>

              {/* Quick Course Metadata Summary Table */}
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse rounded-xl overflow-hidden border border-slate-200 text-sm">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-slate-50">
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900 w-1/3">Course Code &amp; Title</th>
                      <td className="py-2.5 sm:py-3 px-4 font-medium text-slate-700">
                        <span className="font-mono font-semibold text-orange-700">{course.code}</span> — {course.title}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Credit Value &amp; Duration</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700 tabular-nums">{course.creditsAndDuration}</td>
                    </tr>
                    <tr className="bg-slate-50">
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Core Deliverables</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700">{course.coreDeliverablesSummary}</td>
                    </tr>
                    <tr>
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Tools &amp; Citation Standard</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700">
                        {course.toolsSummary} · {course.citationStandard}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 02: Week-by-Week Assignment Breakdown */}
            <section id="weekly-breakdown" className="space-y-5 scroll-mt-20">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  02. Complete 6-Week Syllabus Map
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  {course.code} Course Details: Every Week’s Assignments Explained
                </h2>
                <p className="text-slate-600">
                  Because University of Phoenix runs {course.code} in a fast-paced accelerated block, each week
                  introduces graded technical labs, analytical briefs, or Learning Team deliverables:
                </p>
              </div>

              <div className="space-y-4">
                {course.weeklyModules.map((mod) => {
                  const subpageHref = mod.subpageSlug
                    ? `/myuniversity/university-of-phoenix/${course.slug}/${mod.subpageSlug}`
                    : null;
                  return (
                    <div
                      key={mod.week}
                      className="border border-slate-200 rounded-2xl p-5 sm:p-6 hover:border-orange-300 transition-colors bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-orange-700">
                          {mod.week}
                        </span>
                        <span className="text-xs font-medium text-slate-500">Deliverables: {mod.deliverables}</span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                        {mod.title}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-slate-600 mt-2 leading-relaxed">{mod.summary}</p>
                      {subpageHref && mod.subpageSlug && (
                        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <a
                            href={subpageHref}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(`uop-deliverable:${course.slug}/${mod.subpageSlug}`, subpageHref);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-650 hover:text-orange-700 transition-colors"
                          >
                            <FileText className="w-4 h-4 shrink-0" />
                            <span>Open Dedicated {mod.week} Rubric &amp; Walkthrough Guide</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleSelectTopic(`${course.code} ${mod.week}: ${mod.title}`)}
                            className="text-xs font-semibold text-slate-600 hover:text-orange-650 transition-colors cursor-pointer"
                          >
                            Request Help →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* High-Intent Deliverable Subpages Directory for This Course */}
            {course.subpages.length > 0 && (
              <section
                id="assignment-guides"
                className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-5 scroll-mt-20"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                    Deep-Dive Assignment, Lab &amp; Exam Guides
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Step-by-Step {course.code} Deliverable Subpages
                  </h2>
                  <p className="text-sm text-slate-600">
                    Open any high-weight {course.code} assignment or Blackboard Ultra lab below for its exact rubric
                    weights, workflow steps, and pitfalls checklist:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {course.subpages.map((sub) => {
                    const href = `/myuniversity/university-of-phoenix/${course.slug}/${sub.slug}`;
                    return (
                      <a
                        key={sub.slug}
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(`uop-deliverable:${course.slug}/${sub.slug}`, href);
                        }}
                        className="group bg-white rounded-2xl p-5 border border-slate-200 hover:border-orange-400 hover:shadow-md transition-all flex flex-col justify-between gap-3 text-left"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-700">
                              {course.code} · {sub.weekLabel}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500">{sub.deliverableType}</span>
                          </div>
                          <h3 className="font-display font-bold text-slate-900 group-hover:text-orange-650 transition-colors text-base leading-snug">
                            {sub.shortTitle}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{sub.heroSummary}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs font-bold text-orange-650">
                          <span>{sub.wordCountOrFormat}</span>
                          <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            Read Guide <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Section 03: Final Exam / Capstone Assessment Structure */}
            <section id="final-exam-structure" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                03. Exam &amp; Capstone Prep Guide
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                Structure of the {course.code} Culminating Assessment
              </h2>

              <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800">
                <svg
                  viewBox="0 0 760 250"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`${course.code} Final Exam and Culminating Assessment Breakdown`}
                >
                  <rect width="760" height="250" rx="14" fill="#0F172A" />
                  <text x="24" y="34" fill="#FB923C" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                    {course.examHeader}
                  </text>
                  <text
                    x="736"
                    y="34"
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {course.examMetaRight}
                  </text>

                  <g transform="translate(24, 52)">
                    <rect width="215" height="176" rx="12" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                    <text x="18" y="30" fill="#FFFFFF" fontSize="12.5" fontWeight="800" fontFamily="Inter, sans-serif">
                      {course.examCardTitle}
                    </text>

                    {course.examStats.map((stat, idx) => (
                      <g key={stat.metric + idx} transform={`translate(18, ${46 + idx * 42})`}>
                        <rect width="179" height="32" rx="8" fill="#0F172A" />
                        <text
                          x="12"
                          y="20"
                          fill={stat.color}
                          fontSize="11.5"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          {stat.metric}
                        </text>
                        <text
                          x="167"
                          y="20"
                          textAnchor="end"
                          fill="#CBD5E1"
                          fontSize="9.8"
                          fontFamily="Inter, sans-serif"
                        >
                          {stat.label}
                        </text>
                      </g>
                    ))}
                  </g>

                  <g transform="translate(256, 52)">
                    <rect width="480" height="176" rx="12" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                    <text x="18" y="28" fill="#FDBA74" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                      {course.examRightTitle}
                    </text>

                    {course.examSteps.slice(0, 8).map((item, idx) => {
                      const col = idx % 4;
                      const row = Math.floor(idx / 4);
                      const x = 18 + col * 113;
                      const y = 44 + row * 64;
                      const isBottom = row === 1;
                      return (
                        <g key={item.step + idx} transform={`translate(${x}, ${y})`}>
                          <rect
                            width="104"
                            height="52"
                            rx="8"
                            fill="#0F172A"
                            stroke={isBottom ? '#10B981' : '#EA580C'}
                            strokeWidth="1.2"
                          />
                          <text
                            x="10"
                            y="19"
                            fill={isBottom ? '#34D399' : '#FB923C'}
                            fontSize="9.8"
                            fontWeight="800"
                            fontFamily="Inter, sans-serif"
                          >
                            {item.step}
                          </text>
                          <text
                            x="10"
                            y="36"
                            fill="#FFFFFF"
                            fontSize="10"
                            fontWeight="700"
                            fontFamily="Inter, sans-serif"
                          >
                            {item.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              <p>{course.examSummary}</p>

              <ul className="space-y-3 pl-1">
                {course.examCompetencies.map((comp, idx) => (
                  <li key={comp.title} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <strong className="font-semibold text-slate-900">{comp.title}:</strong> {comp.detail}
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Section 04: How University-Tutors Helps Working Adults */}
            <section
              id="working-adult-help"
              className="bg-orange-50/45 rounded-3xl p-6 sm:p-8 border border-orange-200/70 space-y-6 scroll-mt-20"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                    04. Designed for Working Professionals
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                    How University-Tutors Supports Working Adults in {course.code}
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    Most University of Phoenix learners juggle full-time jobs, family shifts, and weekly Blackboard
                    Ultra deadlines simultaneously. Our {course.department} specialists help you stay ahead without
                    sacrificing work-life balance:
                  </p>
                </div>

                <div className="md:col-span-5">
                  <div className="bg-white rounded-2xl p-2.5 border border-orange-200/80 shadow-xs overflow-hidden">
                    {!workingImgError ? (
                      <img
                        src="https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0303245370.firebasestorage.app/o/Gemini_Generated_Image_y8pn5ry8pn5ry8pn.jfif?alt=media&token=9e58732b-6753-4138-b4cb-483022c8b7e3"
                        alt={`Working professional studying online ${course.code} coursework with mentor support`}
                        referrerPolicy="no-referrer"
                        onError={() => setWorkingImgError(true)}
                        className="w-full h-48 sm:h-52 object-cover rounded-xl"
                      />
                    ) : (
                      <div className="w-full h-48 sm:h-52 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-400">
                            {course.code} SUPPORT
                          </span>
                          <GraduationCap className="w-5 h-5 text-orange-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-display text-base font-bold leading-snug">
                            Evening &amp; Weekend Graduate Mentorship
                          </p>
                          <p className="text-xs text-slate-300">
                            Built for working adults across all 6 weeks of {course.title}.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    1-on-1 Concept &amp; Lab Coaching
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Book evening or weekend{' '}
                    <a
                      href="/services/1-on-1-live-tutoring"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-1on1', '/services/1-on-1-live-tutoring');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      1-on-1 Live Tutoring
                    </a>{' '}
                    to walk through {course.toolsSummary} models, case rubrics, and timed final exam prep before you
                    submit.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    6-Week Milestone &amp; Rubric Tracking
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Stay ahead of Thursday discussions, Monday assignments, and Learning Team milestones through
                    structured{' '}
                    <a
                      href="/services/coursework-track"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-coursework', '/services/coursework-track');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      Coursework Management
                    </a>
                    .
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    Workbook, Lab &amp; Paper Outlining
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Get targeted{' '}
                    <a
                      href="/services/assignment-guidance"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('service-assignment', '/services/assignment-guidance');
                      }}
                      className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700"
                    >
                      Assignment Help
                    </a>{' '}
                    structuring your {course.code} weekly labs, analytical memos, and Week 6 signature deliverable.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    APA 7th Citation &amp; Originality Polish
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Ensure every submission includes peer-reviewed scholarly citations and clean formatting with{' '}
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

            {/* Section 05: Cross-Course Internal Linking */}
            <section id="phoenix-courses" className="space-y-6 scroll-mt-20">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  05. Related Courses &amp; Directory
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  Other Popular University of Phoenix Online Courses We Support
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Explore dedicated 6-week curriculum guides and assignment walkthroughs for neighboring University of
                  Phoenix courses:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                {peerUopCourses.map((peer) => {
                  const href = `/myuniversity/university-of-phoenix/${peer.slug}`;
                  return (
                    <a
                      key={peer.slug}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(peer.view, href);
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 font-semibold text-slate-900 transition-colors flex items-center justify-between text-left"
                    >
                      <span className="truncate">
                        <strong className="font-mono text-orange-700 mr-1.5">{peer.code}</strong>
                        <span>{peer.label}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-orange-600 shrink-0 ml-2" />
                    </a>
                  );
                })}
              </div>

              <div id="other-universities" className="pt-5 border-t border-slate-200 space-y-3 scroll-mt-20">
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Popular Online Programs Across Other U.S. Universities
                </h3>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {OTHER_US_UNIVERSITY_LINKS.map((uni) => {
                    const href = `/myuniversity/${uni.slug}`;
                    return (
                      <a
                        key={uni.slug}
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(`university:${uni.slug}`, href);
                        }}
                        className="bg-slate-100 hover:bg-orange-100 text-slate-800 hover:text-orange-800 px-3.5 py-2 rounded-xl transition-colors"
                      >
                        {uni.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Section 06: How to Enroll Online */}
            <section
              id="enrollment-steps"
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-5 scroll-mt-20"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  06. Online Enrollment Roadmap
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  How to Enroll in {course.code} Online
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 space-y-3 text-sm sm:text-[15px] text-slate-600">
                  <p>
                    University of Phoenix launches new graduate and doctoral cohorts nearly every month, making it
                    straightforward for working professionals to register for{' '}
                    <strong className="font-semibold text-slate-900">{course.code}</strong> without waiting for a fall
                    or spring semester.
                  </p>
                  <p>
                    Once your prior transcripts and financial aid or employer tuition benefits are verified, your
                    academic counselor opens your Blackboard Ultra shell ahead of Day 1 so you can review the Week 1
                    syllabus, textbook portal, and {firstDeliverableLabel} early.
                  </p>
                </div>

                <div className="md:col-span-6">
                  <div className="bg-orange-50/50 rounded-2xl p-4 border border-orange-200/80 shadow-xs">
                    <svg
                      viewBox="0 0 380 260"
                      className="w-full h-auto"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      role="img"
                      aria-label={`University of Phoenix ${course.code} 5-Step Online Enrollment Portal Roadmap`}
                    >
                      <rect width="380" height="260" rx="14" fill="#FFFFFF" />
                      <rect x="16" y="14" width="348" height="32" rx="8" fill="#0F172A" />
                      <text x="30" y="34" fill="#FFFFFF" fontSize="10.5" fontWeight="800" fontFamily="Inter, sans-serif">
                        UOP ONLINE PORTAL ONBOARDING
                      </text>
                      <circle cx="346" cy="30" r="5" fill="#10B981" />

                      <line
                        x1="42"
                        y1="68"
                        x2="42"
                        y2="226"
                        stroke="#FDBA74"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                      />

                      <circle cx="42" cy="70" r="11" fill="#EA580C" />
                      <text x="42" y="74" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                        1
                      </text>
                      <rect x="64" y="56" width="296" height="28" rx="7" fill="#FFF7ED" />
                      <text x="76" y="74" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Submit Online Graduate Application
                      </text>

                      <circle cx="42" cy="109" r="11" fill="#EA580C" />
                      <text x="42" y="113" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                        2
                      </text>
                      <rect x="64" y="95" width="296" height="28" rx="7" fill="#F8FAFC" />
                      <text x="76" y="113" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Verify Prior Transcripts &amp; Prerequisites
                      </text>

                      <circle cx="42" cy="148" r="11" fill="#EA580C" />
                      <text x="42" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                        3
                      </text>
                      <rect x="64" y="134" width="296" height="28" rx="7" fill="#FFF7ED" />
                      <text x="76" y="152" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Select Monthly {course.code} Cohort Start
                      </text>

                      <circle cx="42" cy="187" r="11" fill="#EA580C" />
                      <text x="42" y="191" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                        4
                      </text>
                      <rect x="64" y="173" width="296" height="28" rx="7" fill="#F8FAFC" />
                      <text x="76" y="191" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Confirm Employer Tuition / FAFSA Aid
                      </text>

                      <circle cx="42" cy="226" r="11" fill="#059669" />
                      <text x="42" y="230" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                        ✓
                      </text>
                      <rect x="64" y="212" width="296" height="28" rx="7" fill="#ECFDF5" />
                      <text x="76" y="230" fill="#065F46" fontSize="10.5" fontWeight="800" fontFamily="Inter, sans-serif">
                        Launch Blackboard Ultra &amp; Week 1 Module
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 07: Interactive Course FAQs */}
            <section id="course-faqs" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                07. Frequently Asked Questions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                FAQs for University of Phoenix {course.code} Students
              </h2>

              <div className="space-y-3">
                {course.faqs.map((faq, idx) => (
                  <details
                    key={faq.q}
                    className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5"
                    open={idx < 2}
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

            {/* Section 08: Quick Deliverable & Coursework Links */}
            <section className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  08. Related Coursework Topics
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Popular {course.code} Deliverables &amp; Related UoP Coursework
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-[13px]">
                <div className="space-y-2.5">
                  <h3 className="font-display font-bold uppercase tracking-wider text-slate-900 text-xs border-b border-slate-200 pb-2">
                    {course.code} Subpage Guides
                  </h3>
                  <ul className="space-y-2 text-slate-600 font-medium">
                    {course.subpages.map((sub) => {
                      const href = `/myuniversity/university-of-phoenix/${course.slug}/${sub.slug}`;
                      return (
                        <li key={sub.slug}>
                          <a
                            href={href}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(`uop-deliverable:${course.slug}/${sub.slug}`, href);
                            }}
                            className="hover:text-orange-650 transition-colors"
                          >
                            {sub.weekLabel}: {sub.shortTitle}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display font-bold uppercase tracking-wider text-slate-900 text-xs border-b border-slate-200 pb-2">
                    Core Coursework Support
                  </h3>
                  <ul className="space-y-2 text-slate-600 font-medium">
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(`${course.code} Full 6-Week Coursework Guidance`)}
                        className="text-left hover:text-orange-650 transition-colors cursor-pointer"
                      >
                        {course.code} Full 6-Week Coursework Help
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(`${course.code} Final Exam & Capstone Prep`)}
                        className="text-left hover:text-orange-650 transition-colors cursor-pointer"
                      >
                        {course.code} Final Assessment Prep
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(`${course.code} APA 7th Formatting & Citation Audit`)}
                        className="text-left hover:text-orange-650 transition-colors cursor-pointer"
                      >
                        {course.code} APA 7th Formatting Review
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(`${course.code} Blackboard Ultra Weekly Discussions`)}
                        className="text-left hover:text-orange-650 transition-colors cursor-pointer"
                      >
                        Blackboard Ultra Discussion Coaching
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-display font-bold uppercase tracking-wider text-slate-900 text-xs border-b border-slate-200 pb-2">
                    Related UoP Courses
                  </h3>
                  <ul className="space-y-2 text-slate-600 font-medium">
                    {peerUopCourses.slice(0, 5).map((peer) => {
                      const href = `/myuniversity/university-of-phoenix/${peer.slug}`;
                      return (
                        <li key={peer.slug}>
                          <a
                            href={href}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(peer.view, href);
                            }}
                            className="hover:text-orange-650 transition-colors"
                          >
                            {peer.code} {peer.label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </section>
          </article>

          {/* Right 4 Cols: Sticky Sidebar */}
          <aside className="lg:col-span-4 min-w-0 w-full space-y-6 lg:sticky lg:top-24">
            {/* Student Review Card */}
            <div className="bg-orange-50/50 rounded-2xl p-6 border border-orange-200/70">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-700">
                  Verified Student Feedback
                </span>
                <span className="text-amber-500 text-sm font-bold tabular-nums">★★★★★ 4.9</span>
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">“{course.sidebarReviewQuote}”</p>
              <p className="text-xs font-bold text-slate-900 mt-3">— {course.sidebarReviewAuthor}</p>
            </div>

            {/* Reference Guide Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md">
                Recent Reference Guide
              </span>
              <h3 className="font-display font-bold text-slate-900 text-base leading-snug">
                {course.referenceGuideTitle}
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-500 block">Format</span>
                  <span className="font-bold text-slate-900 tabular-nums">{course.referenceGuideLength}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Course Fit</span>
                  <span className="font-bold text-slate-900">{course.referenceGuideFit}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRequestOutline}
                className="w-full py-3 px-4 rounded-xl border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Request Free Study Outline →
              </button>
            </div>

            {/* Sticky Direct Help Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg space-y-3">
              <h3 className="font-display font-bold text-lg tracking-tight">Need Urgent {course.code} Help?</h3>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Upload your weekly prompt, rubric, or lab dataset and get paired with a {course.code} specialist in
                minutes.
              </p>
              <a
                href="#instant-intake"
                className="block text-center bg-orange-650 hover:bg-orange-700 text-white font-bold text-xs py-3 px-4 rounded-xl transition-colors"
              >
                Submit Your Deadline ↑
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
