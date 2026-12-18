import React, { useState, useRef } from 'react';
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
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';

interface WeeklyModule {
  week: string;
  deliverables: string;
  title: string;
  subpageSlug: string;
  description: React.ReactNode;
}

const WEEKLY_MODULES: WeeklyModule[] = [
  {
    week: 'Week 1',
    deliverables: 'DISC Assessment, Quiz & Discussion',
    title: 'Evaluating Self and Others',
    subpageSlug: 'disc-behavioral-assessment',
    description: (
      <>
        Introduces core leadership vs. management principles within modern organizations. Students complete the{' '}
        <strong className="font-semibold text-slate-900">DISC Behavioral Assessment</strong> to analyze personal
        communication tendencies, pass the Week 1 foundational quiz, and participate in substantive class discussions.
      </>
    ),
  },
  {
    week: 'Week 2',
    deliverables: 'Mentorship Form, Worksheet & Team Reflection',
    title: 'Theories of Leadership & Learning Team Chartering',
    subpageSlug: 'mentorship-learning-team-charter',
    description: (
      <>
        Requires submitting the{' '}
        <strong className="font-semibold text-slate-900">Mentorship Agreement Form</strong>,{' '}
        <strong className="font-semibold text-slate-900">Mentorship Meeting Worksheet</strong>, and a{' '}
        <strong className="font-semibold text-slate-900">Learning Team Reflection</strong>. Teams design a structured
        skills-gap and career-resource assessment plan evaluating each member’s strengths and growth areas.
      </>
    ),
  },
  {
    week: 'Week 3',
    deliverables: 'Individual Leadership Style Paper',
    title: 'Communication and Group Behavior',
    subpageSlug: 'leadership-style-comparison-paper',
    description: (
      <>
        Students author an analytical APA paper evaluating their personal leadership style, benchmarking it against an
        admired executive or historical leader, and outlining an actionable development plan informed by mentor
        feedback.
      </>
    ),
  },
  {
    week: 'Week 4',
    deliverables: '3-Scenario Conflict Resolution Paper',
    title: 'Motivation, Satisfaction & Conflict Resolution',
    subpageSlug: 'conflict-resolution-scenarios',
    description: (
      <>
        Focuses on communication barriers, motivation theories, and negotiation frameworks across three workplace
        conflict scenarios. For each case, students diagnose communication breakdowns and justify specific
        conflict-resolution strategies.
      </>
    ),
  },
  {
    week: 'Week 5',
    deliverables: 'Mentor Interview & Performance Plan',
    title: 'Opportunities for Strategic Change',
    subpageSlug: 'mentor-interview-performance-plan',
    description: (
      <>
        Students interview their chosen mentor and build an applied departmental motivation and performance plan
        tailored to their Learning Team members’ behavioral profiles as if operating inside the mentor’s organization.
      </>
    ),
  },
  {
    week: 'Week 6',
    deliverables: 'Kotter 8-Step Change Paper & Final Exam',
    title: 'Leading Organizational Change & Final Assessment',
    subpageSlug: 'kotter-8-step-change-final-exam',
    description: (
      <>
        Culminates in the <strong className="font-semibold text-slate-900">LDR/531 Final Examination</strong> plus a
        two-part <strong className="font-semibold text-slate-900">Failure Analysis &amp; Change Strategy Paper</strong>{' '}
        applying organizational behavior theory to diagnose company failure and executing a turnaround roadmap using{' '}
        <strong className="font-semibold text-slate-900">John Kotter’s 8-Step Change Model</strong>.
      </>
    ),
  },
];

const RELATED_UOP_COURSES = [
  {
    code: 'QRB/501',
    slug: 'qrb-501',
    label: 'Quantitative Reasoning',
    value: 'University of Phoenix - QRB/501 Quantitative Reasoning for Business',
  },
  {
    code: 'HRM/531',
    slug: 'hrm-531',
    label: 'Human Capital Mgmt',
    value: 'University of Phoenix - HRM/531 Human Capital Management',
  },
  {
    code: 'LAW/531',
    slug: 'law-531',
    label: 'Business Law',
    value: 'University of Phoenix - LAW/531 Business Law',
  },
  {
    code: 'OPS/571',
    slug: 'ops-571',
    label: 'Operations Mgmt',
    value: 'University of Phoenix - OPS/571 Operations Management',
  },
  {
    code: 'FIN/571',
    slug: 'fin-571',
    label: 'Corporate Finance',
    value: 'University of Phoenix - FIN/571 Corporate Finance',
  },
  {
    code: 'MKT/571',
    slug: 'mkt-571',
    label: 'Marketing',
    value: 'University of Phoenix - MKT/571 Marketing',
  },
  {
    code: 'ECO/561',
    slug: 'eco-561',
    label: 'Economics',
    value: 'University of Phoenix - ECO/561 Economics',
  },
  {
    code: 'QNT/561',
    slug: 'qnt-561',
    label: 'Business Statistics',
    value: 'University of Phoenix - QNT/561 Applied Business Research & Statistics',
  },
  {
    code: 'ACC/561',
    slug: 'acc-561',
    label: 'Accounting',
    value: 'University of Phoenix - ACC/561 Accounting',
  },
  {
    code: 'CIS/505',
    slug: 'cis-505',
    label: 'Enterprise Architecture',
    value: 'University of Phoenix - CIS/505 Information Systems & Enterprise Architecture',
  },
  {
    code: 'STR/581',
    slug: 'str-581',
    label: 'MBA Capstone',
    value: 'University of Phoenix - STR/581 Strategic Planning & Implementation',
  },
  {
    code: 'RES/710',
    slug: 'res-710',
    label: 'Doctoral SPSS Methods',
    value: 'University of Phoenix - RES/710 Statistical Research Methods & SPSS',
  },
];

const OTHER_US_COURSES = [
  {
    label: 'Northeastern: PJM 5900 Project Management',
    value: 'Northeastern University - PJM 5900 Foundations of Project Management',
  },
  {
    label: 'Georgia Tech: CS 6515 Algorithms',
    value: 'Georgia Tech - CS 6515 Graduate Algorithms',
  },
  {
    label: 'UIUC: MBA 500 Issues in Business',
    value: 'UIUC iMBA - MBA 500 Issues in Business',
  },
  {
    label: 'WGU: C949 Data Structures',
    value: 'WGU - C949 Data Structures and Algorithms I',
  },
  {
    label: 'BUS 540 Organizational Behavior',
    value: 'BUS 540 Organizational Behavior',
  },
  {
    label: 'BUS 550 Financial Management',
    value: 'BUS 550 Financial Management',
  },
  {
    label: 'NR 707 DNP Project & Practicum III',
    value: 'NR 707 DNP Project & Practicum III',
  },
];

const KEYWORD_GROUPS: Array<{
  heading: string;
  items: Array<{ label: string; value: string; href?: string; view?: string }>;
}> = [
  {
    heading: 'LDR/531 Weekly Deliverables',
    items: [
      {
        label: 'LDR/531 DISC Behavioral Assessment',
        value: 'LDR/531 Week 1 DISC Behavioral Assessment',
        href: '/myuniversity/university-of-phoenix/ldr-531/disc-behavioral-assessment',
        view: 'uop-deliverable:ldr-531/disc-behavioral-assessment',
      },
      {
        label: 'LDR/531 Learning Team Reflection',
        value: 'LDR/531 Week 2 Mentorship & Learning Team Reflection',
        href: '/myuniversity/university-of-phoenix/ldr-531/mentorship-learning-team-charter',
        view: 'uop-deliverable:ldr-531/mentorship-learning-team-charter',
      },
      {
        label: 'Leadership Style Comparison Paper',
        value: 'LDR/531 Week 3 Leadership Style Comparison Paper',
        href: '/myuniversity/university-of-phoenix/ldr-531/leadership-style-comparison-paper',
        view: 'uop-deliverable:ldr-531/leadership-style-comparison-paper',
      },
      {
        label: '3-Scenario Conflict Resolution Paper',
        value: 'LDR/531 Week 4 Conflict Resolution Paper',
        href: '/myuniversity/university-of-phoenix/ldr-531/conflict-resolution-scenarios',
        view: 'uop-deliverable:ldr-531/conflict-resolution-scenarios',
      },
      {
        label: 'Mentor Interview & Performance Plan',
        value: 'LDR/531 Week 5 Mentor Interview Performance Plan',
        href: '/myuniversity/university-of-phoenix/ldr-531/mentor-interview-performance-plan',
        view: 'uop-deliverable:ldr-531/mentor-interview-performance-plan',
      },
      {
        label: 'Kotter’s 8-Step Change Paper & Exam',
        value: 'LDR/531 Week 6 Kotter 8-Step Change Paper',
        href: '/myuniversity/university-of-phoenix/ldr-531/kotter-8-step-change-final-exam',
        view: 'uop-deliverable:ldr-531/kotter-8-step-change-final-exam',
      },
    ],
  },
  {
    heading: 'LDR/531 Coursework & Exam Prep',
    items: [
      { label: 'LDR/531 Organizational Leadership Help', value: 'LDR/531 Organizational Leadership Coursework Help' },
      {
        label: 'LDR/531 30-Question Final Exam Prep',
        value: 'LDR/531 30-Question Final Exam Prep',
        href: '/myuniversity/university-of-phoenix/ldr-531/kotter-8-step-change-final-exam',
        view: 'uop-deliverable:ldr-531/kotter-8-step-change-final-exam',
      },
      { label: 'University of Phoenix LDR/531 Study Guide', value: 'University of Phoenix LDR/531 Study Guide' },
      { label: 'LDR/531 APA 7th Paper Formatting', value: 'LDR/531 APA 7th Edition Paper Formatting' },
      {
        label: 'Failure Analysis & Change Strategy Paper',
        value: 'LDR/531 Failure Analysis & Change Strategy',
        href: '/myuniversity/university-of-phoenix/ldr-531/kotter-8-step-change-final-exam',
        view: 'uop-deliverable:ldr-531/kotter-8-step-change-final-exam',
      },
    ],
  },
  {
    heading: 'Related UoP MBA Courses',
    items: [
      {
        label: 'QRB/501 Quantitative Reasoning',
        value: 'University of Phoenix - QRB/501 Quantitative Reasoning',
        href: '/myuniversity/university-of-phoenix/qrb-501',
        view: 'uop-course:qrb-501',
      },
      {
        label: 'HRM/531 Human Capital Management',
        value: 'University of Phoenix - HRM/531 Human Capital Management',
        href: '/myuniversity/university-of-phoenix/hrm-531',
        view: 'uop-course:hrm-531',
      },
      {
        label: 'LAW/531 Business Law',
        value: 'University of Phoenix - LAW/531 Business Law',
        href: '/myuniversity/university-of-phoenix/law-531',
        view: 'uop-course:law-531',
      },
      {
        label: 'FIN/571 Corporate Finance',
        value: 'University of Phoenix - FIN/571 Corporate Finance',
        href: '/myuniversity/university-of-phoenix/fin-571',
        view: 'uop-course:fin-571',
      },
      {
        label: 'OPS/571 Operations Management',
        value: 'University of Phoenix - OPS/571 Operations Management',
        href: '/myuniversity/university-of-phoenix/ops-571',
        view: 'uop-course:ops-571',
      },
      {
        label: 'MKT/571 Marketing',
        value: 'University of Phoenix - MKT/571 Marketing',
        href: '/myuniversity/university-of-phoenix/mkt-571',
        view: 'uop-course:mkt-571',
      },
    ],
  },
];

const QUICK_TAGS = [
  { label: 'LDR/531 DISC Reflection', value: 'LDR/531 Week 1 DISC Reflection' },
  { label: 'Mentorship Worksheet', value: 'LDR/531 Mentorship Agreement Worksheet' },
  { label: 'Kotter’s 8-Step Change Model', value: 'LDR/531 Kotter 8-Step Change Model' },
  { label: 'UoP MBA Leadership', value: 'University of Phoenix MBA Leadership Coursework' },
  { label: 'Blackboard Ultra LDR/531', value: 'LDR/531 Blackboard Ultra Weekly Help' },
];

export default function UniversityOfPhoenixLdr531Page({
  onNavigate,
}: {
  onNavigate?: (view: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState('LDR/531 Organizational Leadership');
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');
  const [workingImgError, setWorkingImgError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const courseInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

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
    window.clearTimeout((window as unknown as { __utLdrToast?: number }).__utLdrToast);
    (window as unknown as { __utLdrToast?: number }).__utLdrToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  const handleSelectCourse = (courseTitle: string) => {
    setSubject(courseTitle);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      courseInputRef.current?.focus();
    }, 380);
    showNotification(`Selected: ${courseTitle} — enter your deadline to get matched.`);
  };

  const handleRequestOutline = () => {
    setSubject('LDR/531 Week 6 Kotter 8-Step Change Outline (APA 7th)');
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 380);
    showNotification('Sample Rubric Outline requested — enter your email in the top form to receive a copy.');
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneSuffix = phoneFull ? ` (${phoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: '/myuniversity/university-of-phoenix/ldr-531',
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject,
      deadline: deadline || undefined,
      query: `University of Phoenix LDR/531 Form | Subject: ${subject} | Deadline: ${deadline || 'Upcoming Deadline'}`,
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
    sourcePage: '/myuniversity/university-of-phoenix/ldr-531',
    formName: 'Get Assignment Instantly',
  });

  const handleOpenWhatsApp = () => {
    showNotification(`Opening WhatsApp (+1 917-809-4906) pre-filled for ${subject}.`);
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: '/myuniversity/university-of-phoenix/ldr-531',
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) on UoP LDR/531 page for ${subject}`,
      });
    }
  };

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
            <li className="font-semibold text-slate-900">LDR/531 Organizational Leadership</li>
          </ol>
          <a
            href="#instant-intake"
            className="text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 transition-colors whitespace-nowrap"
          >
            Get Instant Course Guidance ↓
          </a>
        </div>
      </nav>

      {/* 2. Clean Editorial Split Hero (Site-Aligned Fonts, Colors & Quote Form) */}
      <header className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white border-b border-slate-100">
        <div className="pointer-events-none absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[560px] h-[560px] rounded-full bg-orange-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6 Cols: Editorial Headline, Subcopy, Trust Metrics & Guarantees */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />
                <span>University of Phoenix</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>College of Business &amp; Information Technology</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.14] text-balance">
                University of Phoenix <span className="text-orange-650">LDR/531</span> Organizational Leadership
                Coursework &amp; Tutoring Help
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Struggling to balance a full-time or part-time job with weekly DISC reflections, Learning Team
                worksheets, and Kotter’s 8-Step Change papers? Work 1-on-1 with MBA and PhD leadership specialists who
                understand every rubric in the 6-week{' '}
                <strong className="font-semibold text-slate-900">LDR/531</strong> curriculum.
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
                      htmlFor="ldrEmailField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      ref={emailInputRef}
                      type="email"
                      id="ldrEmailField"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="ldrPhoneField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="ldrPhoneField"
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
                      htmlFor="ldrCourseField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Subject
                    </label>
                    <input
                      ref={courseInputRef}
                      type="text"
                      id="ldrCourseField"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter Subject"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="ldrDeadlineField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Deadline
                    </label>
                    <input
                      type={deadlineInputType}
                      id="ldrDeadlineField"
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
              contextLabel="University of Phoenix LDR/531"
              universityName="University of Phoenix"
              sourcePath="/myuniversity/university-of-phoenix/ldr-531"
              courseCode="LDR/531"
              courseTitle="Organizational Leadership"
              department="Leadership & Management"
              onNavigate={onNavigate}
            />

            {/* Jump-Link Table of Contents ("Key Topics") */}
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
                    <span>LDR/531 Course Overview &amp; Purpose</span>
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
                    href="#final-exam-structure"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Structure of the LDR/531 Final Exam</span>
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
                    href="#other-universities"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Popular Courses at Other U.S. Universities</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#enrollment-steps"
                    className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>How to Enroll in LDR/531 Online</span>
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

            {/* Section 1: Course Overview & Purpose */}
            <section id="course-overview" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                01. Course Overview &amp; Purpose
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                University of Phoenix LDR/531: Organizational Leadership Overview
              </h2>
              <p>
                <strong className="font-semibold text-slate-900">LDR/531 (Organizational Leadership)</strong> is a
                foundational <strong className="font-semibold text-slate-900">3-credit graduate course</strong> offered
                in the MBA and Master of Management programs at{' '}
                <a
                  href="/myuniversity/university-of-phoenix"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-hub', '/myuniversity/university-of-phoenix');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  University of Phoenix
                </a>
                . Condensed into an accelerated{' '}
                <strong className="font-semibold text-slate-900">6-week online format</strong>, the course examines how
                effective leaders diagnose organizational culture, motivate diverse teams, resolve workplace conflict,
                and execute structured change initiatives.
              </p>
              <p>
                <strong className="font-semibold text-slate-900">Purpose &amp; Career Relevance:</strong> Beyond
                academic theory, LDR/531 bridges self-assessment (such as DISC behavioral profiling) with real-world
                executive mentorship. Graduates apply these frameworks directly to team management, operations
                supervision, HR leadership, and cross-functional project delivery.
              </p>

              {/* Editorial Vector Graphic 1: DISC Behavioral Model & LDR/531 Pillars */}
              <div className="bg-orange-50/40 border border-orange-200/80 rounded-2xl p-4 sm:p-6 my-3 shadow-xs">
                <svg
                  viewBox="0 0 760 280"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="LDR/531 DISC Behavioral Profiling and Leadership Pillars Diagram"
                >
                  <rect width="760" height="280" rx="16" fill="#FFFFFF" />
                  <rect x="20" y="16" width="720" height="38" rx="10" fill="#0F172A" />
                  <circle cx="40" cy="35" r="6" fill="#EA580C" />
                  <text
                    x="54"
                    y="39"
                    fill="#FFFFFF"
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="Inter, sans-serif"
                  >
                    LDR/531 CORE FRAMEWORK: DISC BEHAVIORAL PROFILE &amp; EXECUTIVE MENTORSHIP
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
                    WEEKS 1–6
                  </text>

                  <g transform="translate(20, 70)">
                    <rect width="168" height="132" rx="12" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.6" />
                    <circle cx="30" cy="30" r="14" fill="#EA580C" />
                    <text
                      x="30"
                      y="35"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="800"
                      fontFamily="Inter, sans-serif"
                    >
                      D
                    </text>
                    <text x="52" y="34" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      Dominance
                    </text>
                    <text x="16" y="62" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Results &amp; Decisive Action
                    </text>
                    <text x="16" y="80" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Direct Communication
                    </text>
                    <text x="16" y="98" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Strategic Turnarounds
                    </text>
                    <rect x="16" y="110" width="136" height="12" rx="4" fill="#FFEDD5" />
                  </g>

                  <g transform="translate(204, 70)">
                    <rect width="168" height="132" rx="12" fill="#FEFCE8" stroke="#D97706" strokeWidth="1.6" />
                    <circle cx="30" cy="30" r="14" fill="#D97706" />
                    <text
                      x="30"
                      y="35"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="800"
                      fontFamily="Inter, sans-serif"
                    >
                      I
                    </text>
                    <text x="52" y="34" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      Influence
                    </text>
                    <text x="16" y="62" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Team Motivation &amp; Vision
                    </text>
                    <text x="16" y="80" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Collaborative Persuasion
                    </text>
                    <text x="16" y="98" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • High-Energy Alignment
                    </text>
                    <rect x="16" y="110" width="136" height="12" rx="4" fill="#FEF08A" />
                  </g>

                  <g transform="translate(388, 70)">
                    <rect width="168" height="132" rx="12" fill="#ECFDF5" stroke="#059669" strokeWidth="1.6" />
                    <circle cx="30" cy="30" r="14" fill="#059669" />
                    <text
                      x="30"
                      y="35"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="800"
                      fontFamily="Inter, sans-serif"
                    >
                      S
                    </text>
                    <text x="52" y="34" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      Steadiness
                    </text>
                    <text x="16" y="62" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Trust &amp; Psychological Safety
                    </text>
                    <text x="16" y="80" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Conflict De-escalation
                    </text>
                    <text x="16" y="98" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Consistent Team Support
                    </text>
                    <rect x="16" y="110" width="136" height="12" rx="4" fill="#D1FAE5" />
                  </g>

                  <g transform="translate(572, 70)">
                    <rect width="168" height="132" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
                    <circle cx="30" cy="30" r="14" fill="#2563EB" />
                    <text
                      x="30"
                      y="35"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="800"
                      fontFamily="Inter, sans-serif"
                    >
                      C
                    </text>
                    <text x="52" y="34" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      Conscientious
                    </text>
                    <text x="16" y="62" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Data &amp; Quality Standards
                    </text>
                    <text x="16" y="80" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Root-Cause Failure Audit
                    </text>
                    <text x="16" y="98" fill="#475569" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                      • Structured Risk Control
                    </text>
                    <rect x="16" y="110" width="136" height="12" rx="4" fill="#DBEAFE" />
                  </g>

                  <rect x="20" y="216" width="720" height="48" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
                  <text x="36" y="244" fill="#0F172A" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                    Applied Outcome:
                  </text>
                  <text x="142" y="244" fill="#475569" fontSize="10.5" fontWeight="500" fontFamily="Inter, sans-serif">
                    Wk 1 Self-Audit → Wk 2 Mentor Charter → Wk 4 Conflict Cases → Wk 6 Kotter 8-Step Change Turnaround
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
                        <span className="font-mono font-semibold text-orange-700">LDR/531</span> — Organizational
                        Leadership
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Credit Value &amp; Duration</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700 tabular-nums">
                        3 Graduate Credits · 6 Accelerated Weeks
                      </td>
                    </tr>
                    <tr className="bg-slate-50">
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Core Deliverables</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700">
                        DISC Assessment, Mentorship Worksheets, Learning Team Reflections, Conflict &amp; Kotter Change
                        Papers, 30-Question Final Exam
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 sm:py-3 px-4 font-semibold text-slate-900">Citation Standard</th>
                      <td className="py-2.5 sm:py-3 px-4 text-slate-700">APA 7th Edition Formatting</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 2: Week-by-Week Assignment Breakdown */}
            <section id="weekly-breakdown" className="space-y-5 scroll-mt-20">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  02. Complete 6-Week Syllabus Map
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  LDR/531 Course Details: Every Week’s Assignments Explained
                </h2>
                <p className="text-slate-600">
                  Because University of Phoenix runs LDR/531 in a fast-paced 6-week block, each week introduces
                  distinct individual papers, mentor interviews, and Learning Team deliverables:
                </p>
              </div>

              <div className="space-y-4">
                {WEEKLY_MODULES.map((mod) => {
                  const subHref = `/myuniversity/university-of-phoenix/ldr-531/${mod.subpageSlug}`;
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
                      <p className="text-sm sm:text-[15px] text-slate-600 mt-2 leading-relaxed">{mod.description}</p>
                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <a
                          href={subHref}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo(`uop-deliverable:ldr-531/${mod.subpageSlug}`, subHref);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-650 hover:text-orange-700 transition-colors"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>Open Dedicated {mod.week} Rubric &amp; Walkthrough Guide</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleSelectCourse(`LDR/531 ${mod.week}: ${mod.title}`)}
                          className="text-xs font-semibold text-slate-600 hover:text-orange-650 transition-colors cursor-pointer"
                        >
                          Request Help →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Final Exam Structure */}
            <section id="final-exam-structure" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">03. Exam Prep Guide</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                Structure of the LDR/531 Final Examination
              </h2>

              <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800">
                <svg
                  viewBox="0 0 760 250"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Kotter 8-Step Change Model and 30-Question Final Exam Breakdown"
                >
                  <rect width="760" height="250" rx="14" fill="#0F172A" />
                  <text x="24" y="34" fill="#FB923C" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">
                    WEEK 6 CULMINATING ASSESSMENT &amp; KOTTER’S 8-STEP CHANGE ROADMAP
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
                    OPEN-BOOK · SINGLE ATTEMPT
                  </text>

                  <g transform="translate(24, 52)">
                    <rect width="215" height="176" rx="12" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                    <text x="18" y="30" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="Inter, sans-serif">
                      LDR/531 Final Exam
                    </text>

                    <rect x="18" y="46" width="179" height="32" rx="8" fill="#0F172A" />
                    <text x="30" y="66" fill="#FB923C" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      30 Questions
                    </text>
                    <text
                      x="185"
                      y="66"
                      textAnchor="end"
                      fill="#CBD5E1"
                      fontSize="10"
                      fontFamily="Inter, sans-serif"
                    >
                      Multiple Choice
                    </text>

                    <rect x="18" y="88" width="179" height="32" rx="8" fill="#0F172A" />
                    <text x="30" y="108" fill="#38BDF8" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      180 Minutes
                    </text>
                    <text
                      x="185"
                      y="108"
                      textAnchor="end"
                      fill="#CBD5E1"
                      fontSize="10"
                      fontFamily="Inter, sans-serif"
                    >
                      Strict Timer
                    </text>

                    <rect x="18" y="130" width="179" height="32" rx="8" fill="#0F172A" />
                    <text x="30" y="150" fill="#34D399" fontSize="12" fontWeight="800" fontFamily="Inter, sans-serif">
                      Case Logic
                    </text>
                    <text
                      x="185"
                      y="150"
                      textAnchor="end"
                      fill="#CBD5E1"
                      fontSize="10"
                      fontFamily="Inter, sans-serif"
                    >
                      Applied Scenarios
                    </text>
                  </g>

                  <g transform="translate(256, 52)">
                    <rect width="480" height="176" rx="12" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                    <text x="18" y="28" fill="#FDBA74" fontSize="11.5" fontWeight="800" fontFamily="Inter, sans-serif">
                      KOTTER’S 8-STEP CHANGE MODEL (WEEK 6 SIGNATURE PAPER)
                    </text>

                    <rect x="18" y="44" width="104" height="52" rx="8" fill="#0F172A" stroke="#EA580C" strokeWidth="1.2" />
                    <text x="28" y="63" fill="#FB923C" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 01
                    </text>
                    <text x="28" y="80" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Create Urgency
                    </text>

                    <rect x="131" y="44" width="104" height="52" rx="8" fill="#0F172A" stroke="#EA580C" strokeWidth="1.2" />
                    <text x="141" y="63" fill="#FB923C" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 02
                    </text>
                    <text x="141" y="80" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Form Coalition
                    </text>

                    <rect x="244" y="44" width="104" height="52" rx="8" fill="#0F172A" stroke="#EA580C" strokeWidth="1.2" />
                    <text x="254" y="63" fill="#FB923C" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 03
                    </text>
                    <text x="254" y="80" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Change Vision
                    </text>

                    <rect x="357" y="44" width="104" height="52" rx="8" fill="#0F172A" stroke="#EA580C" strokeWidth="1.2" />
                    <text x="367" y="63" fill="#FB923C" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 04
                    </text>
                    <text x="367" y="80" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Enlist Volunteer
                    </text>

                    <rect x="18" y="108" width="104" height="52" rx="8" fill="#0F172A" stroke="#10B981" strokeWidth="1.2" />
                    <text x="28" y="127" fill="#34D399" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 05
                    </text>
                    <text x="28" y="144" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Remove Barriers
                    </text>

                    <rect x="131" y="108" width="104" height="52" rx="8" fill="#0F172A" stroke="#10B981" strokeWidth="1.2" />
                    <text x="141" y="127" fill="#34D399" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 06
                    </text>
                    <text x="141" y="144" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Short-Term Wins
                    </text>

                    <rect x="244" y="108" width="104" height="52" rx="8" fill="#0F172A" stroke="#10B981" strokeWidth="1.2" />
                    <text x="254" y="127" fill="#34D399" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 07
                    </text>
                    <text x="254" y="144" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Sustain Change
                    </text>

                    <rect x="357" y="108" width="104" height="52" rx="8" fill="#0F172A" stroke="#10B981" strokeWidth="1.2" />
                    <text x="367" y="127" fill="#34D399" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                      STEP 08
                    </text>
                    <text x="367" y="144" fill="#FFFFFF" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                      Anchor Culture
                    </text>
                  </g>
                </svg>
              </div>

              <p>
                The Week 6 LDR/531 Final Exam is an individual, open-book online assessment consisting of{' '}
                <strong className="font-semibold text-slate-900">30 multiple-choice questions</strong> with a strict{' '}
                <strong className="font-semibold text-slate-900">3-hour time limit</strong> and a{' '}
                <strong className="font-semibold text-slate-900">single attempt</strong>. Rather than simple vocabulary
                recall, questions test three applied competencies:
              </p>

              <ul className="space-y-3 pl-1">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <div>
                    <strong className="font-semibold text-slate-900">Real-World Concept Applications:</strong> Applying
                    leadership and organizational behavior theories to multi-layered workplace scenarios.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <div>
                    <strong className="font-semibold text-slate-900">Quantitative &amp; Strategic Trade-Offs:</strong>{' '}
                    Evaluating operational equilibrium shifts, resource allocations, and organizational performance
                    metrics.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    3
                  </span>
                  <div>
                    <strong className="font-semibold text-slate-900">
                      Critical Problem-Solving &amp; Argument Evaluation:
                    </strong>{' '}
                    Identifying unstated managerial assumptions, spotting reasoning flaws, and weighing strategic
                    alternatives.
                  </div>
                </li>
              </ul>
            </section>

            {/* Section 4: How University-Tutors Helps Working Adults */}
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
                    How University-Tutors Supports Working Adults in LDR/531
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    Most University of Phoenix learners juggle full-time jobs, family shifts, and weekly Learning Team
                    deadlines simultaneously. Our leadership specialists help you stay on schedule without sacrificing
                    work-life balance:
                  </p>
                </div>

                <div className="md:col-span-5">
                  <div className="bg-white rounded-2xl p-2.5 border border-orange-200/80 shadow-xs overflow-hidden">
                    {!workingImgError ? (
                      <img
                        src="https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0303245370.firebasestorage.app/o/Gemini_Generated_Image_y8pn5ry8pn5ry8pn.jfif?alt=media&token=9e58732b-6753-4138-b4cb-483022c8b7e3"
                        alt="Working professional studying online LDR/531 coursework with mentor support"
                        referrerPolicy="no-referrer"
                        onError={() => setWorkingImgError(true)}
                        className="w-full h-48 sm:h-52 object-cover rounded-xl"
                      />
                    ) : (
                      <div className="w-full h-48 sm:h-52 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-400">
                            LDR/531 SUPPORT
                          </span>
                          <GraduationCap className="w-5 h-5 text-orange-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-display text-base font-bold leading-snug">
                            Evening &amp; Weekend MBA Mentorship
                          </p>
                          <p className="text-xs text-slate-300">
                            Built for working adults across all 6 weeks of Organizational Leadership.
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
                    1-on-1 Concept &amp; Exam Coaching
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
                    to review Kotter’s 8-step change framework, organizational behavior models, and timed practice
                    questions before your final attempt.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    6-Week Milestone &amp; Rubric Tracking
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Stay ahead of weekly discussion posts, mentor worksheets, and Learning Team deadlines through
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
                  <h3 className="font-display font-bold text-slate-900 text-base">Case Study &amp; Paper Outlining</h3>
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
                    structuring your Week 3 leadership comparison, Week 4 conflict scenarios, and Week 6 failure
                    analysis.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    APA 7th Citation &amp; Originality Polish
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Ensure every paper includes peer-reviewed scholarly citations and clean APA formatting with{' '}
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

            {/* Section 5: Cross-Course Internal Linking */}
            <section id="phoenix-courses" className="space-y-6 scroll-mt-20">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  05. Related Courses &amp; Directory
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  Other Popular University of Phoenix Online Courses We Support
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Click any course code below to load its curriculum guide or request specialist support:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                {RELATED_UOP_COURSES.map((course) => {
                  const href = `/myuniversity/university-of-phoenix/${course.slug}`;
                  return (
                    <a
                      key={course.code}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(`uop-course:${course.slug}`, href);
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 font-semibold text-slate-900 transition-colors flex items-center justify-between text-left"
                    >
                      <span className="truncate">
                        <strong className="font-mono text-orange-700 mr-1.5">{course.code}</strong>
                        <span>{course.label}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-orange-600 shrink-0 ml-2" />
                    </a>
                  );
                })}
              </div>

              <div id="other-universities" className="pt-5 border-t border-slate-200 space-y-3 scroll-mt-20">
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Popular Online Courses Across Other U.S. Universities
                </h3>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {OTHER_US_COURSES.map((course) => (
                    <button
                      key={course.label}
                      type="button"
                      onClick={() => handleSelectCourse(course.value)}
                      className="bg-slate-100 hover:bg-orange-100 text-slate-800 hover:text-orange-800 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      {course.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 6: How to Enroll in LDR/531 Online (Onboarding SVG Roadmap) */}
            <section
              id="enrollment-steps"
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-5 scroll-mt-20"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  06. Online Enrollment Roadmap
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                  How to Enroll in LDR/531 Online
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 space-y-3 text-sm sm:text-[15px] text-slate-600">
                  <p>
                    University of Phoenix launches new MBA and Master of Management cohorts nearly every month, making
                    it straightforward for working professionals to register for{' '}
                    <strong className="font-semibold text-slate-900">LDR/531</strong> without waiting for a fall or
                    spring semester.
                  </p>
                  <p>
                    Once your bachelor’s transcripts and financial aid or employer tuition benefits are verified, your
                    enrollment advisor opens your Blackboard Ultra shell ahead of Day 1 so you can review the Week 1
                    DISC assessment and Learning Team roster early.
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
                      aria-label="University of Phoenix 5-Step Online Enrollment Portal Roadmap"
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
                      <text
                        x="42"
                        y="74"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                      >
                        1
                      </text>
                      <rect x="64" y="56" width="296" height="28" rx="7" fill="#FFF7ED" />
                      <text x="76" y="74" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Submit Online Graduate Application
                      </text>

                      <circle cx="42" cy="109" r="11" fill="#EA580C" />
                      <text
                        x="42"
                        y="113"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                      >
                        2
                      </text>
                      <rect x="64" y="95" width="296" height="28" rx="7" fill="#F8FAFC" />
                      <text x="76" y="113" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Verify Bachelor’s Transcripts &amp; Credits
                      </text>

                      <circle cx="42" cy="148" r="11" fill="#EA580C" />
                      <text
                        x="42"
                        y="152"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                      >
                        3
                      </text>
                      <rect x="64" y="134" width="296" height="28" rx="7" fill="#FFF7ED" />
                      <text x="76" y="152" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Select Monthly LDR/531 Cohort Start
                      </text>

                      <circle cx="42" cy="187" r="11" fill="#EA580C" />
                      <text
                        x="42"
                        y="191"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                      >
                        4
                      </text>
                      <rect x="64" y="173" width="296" height="28" rx="7" fill="#F8FAFC" />
                      <text x="76" y="191" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                        Confirm Employer Tuition / FAFSA Aid
                      </text>

                      <circle cx="42" cy="226" r="11" fill="#059669" />
                      <text
                        x="42"
                        y="230"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Inter, sans-serif"
                      >
                        ✓
                      </text>
                      <rect x="64" y="212" width="296" height="28" rx="7" fill="#ECFDF5" />
                      <text x="76" y="230" fill="#065F46" fontSize="10.5" fontWeight="800" fontFamily="Inter, sans-serif">
                        Launch Blackboard Ultra &amp; Week 1 DISC
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 7: Interactive Course FAQs */}
            <section id="course-faqs" className="space-y-4 scroll-mt-20">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                07. Frequently Asked Questions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                FAQs for University of Phoenix LDR/531 Students
              </h2>

              <div className="space-y-3">
                <details
                  className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5"
                  open
                >
                  <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-slate-900 text-base cursor-pointer flex items-center justify-between gap-4">
                    <span>Can you do my coursework?</span>
                    <Plus className="w-4 h-4 text-orange-650 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                    Yes, our leadership specialists can handle your full LDR/531 coursework—including weekly DISC
                    reflections, Learning Team worksheets, APA papers, and final exam prep—on your schedule.
                  </p>
                </details>

                <details
                  className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5"
                  open
                >
                  <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-slate-900 text-base cursor-pointer flex items-center justify-between gap-4">
                    <span>Do you complete assignments for online classes?</span>
                    <Plus className="w-4 h-4 text-orange-650 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                    Yes, you can hire one of our experts to complete your assignments related to your online classes.
                  </p>
                </details>

                <details className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5">
                  <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-slate-900 text-base cursor-pointer flex items-center justify-between gap-4">
                    <span>
                      I am doing a part-time job and am not able to attend my LDR/531 online classes. Will you do it
                      for me?
                    </span>
                    <Plus className="w-4 h-4 text-orange-650 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                    Yes, we will do your LDR/531 online class on your behalf. Just share your course details and
                    deadlines, and our specialist will manage the weekly milestones for you.
                  </p>
                </details>

                <details className="group bg-orange-50/45 border border-orange-200/70 rounded-2xl p-5">
                  <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-slate-900 text-base cursor-pointer flex items-center justify-between gap-4">
                    <span>Do you also help with Learning Team reflections and Kotter’s 8-Step Change paper?</span>
                    <Plus className="w-4 h-4 text-orange-650 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                    Yes. Our tutors cover individual sections of your Week 2 Learning Team charter, Week 5
                    mentor-interview performance plan, and Week 6 organizational failure analysis using Kotter’s 8-step
                    change framework and APA 7th citations.
                  </p>
                </details>
              </div>
            </section>

            {/* Section 8: Organized Relevant LDR/531 Coursework Keywords */}
            <section
              id="ldr531-related-keywords"
              className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200/80 space-y-6"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                  08. Related Coursework Topics
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Popular LDR/531 Assignments &amp; Related UoP Coursework
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-[13px]">
                {KEYWORD_GROUPS.map((group) => (
                  <div key={group.heading} className="space-y-2.5">
                    <h3 className="font-display font-bold uppercase tracking-wider text-slate-900 text-xs border-b border-slate-200 pb-2">
                      {group.heading}
                    </h3>
                    <ul className="space-y-2 text-slate-600 font-medium">
                      {group.items.map((item) => (
                        <li key={item.label}>
                          {item.href && item.view ? (
                            <a
                              href={item.href}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateTo(item.view!, item.href!);
                              }}
                              className="hover:text-orange-650 transition-colors"
                            >
                              {item.label}
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSelectCourse(item.value)}
                              className="text-left hover:text-orange-650 transition-colors cursor-pointer"
                            >
                              {item.label}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Compact Tag Buttons */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-500 mr-1">Quick Tags:</span>
                {QUICK_TAGS.map((tag) => (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => handleSelectCourse(tag.value)}
                    className="bg-white hover:bg-orange-650 text-slate-800 hover:text-white border border-slate-200 hover:border-orange-650 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </section>
          </article>

          {/* Right 4 Cols: Sticky Student Trust, Sample Preview & Quick Action Sidebar */}
          <aside className="lg:col-span-4 min-w-0 w-full space-y-6 lg:sticky lg:top-24">
            {/* Student Review Card */}
            <div className="bg-orange-50/50 rounded-2xl p-6 border border-orange-200/70">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-700">
                  Verified Student Feedback
                </span>
                <span className="text-amber-500 text-sm font-bold tabular-nums">★★★★★ 4.9</span>
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">
                “Working 45 hours a week while taking LDR/531 was overwhelming until I matched with a tutor here. They
                walked me through Kotter’s 8-step paper rubric and APA formatting step by step.”
              </p>
              <p className="text-xs font-bold text-slate-900 mt-3">— Amell R., Working MBA Student</p>
            </div>

            {/* Sample Rubric & Study Guide Preview Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md">
                Recent Reference Guide
              </span>
              <h3 className="font-display font-bold text-slate-900 text-base leading-snug">
                Kotter’s 8-Step Organizational Change Framework (APA 7th Outline)
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-500 block">Length</span>
                  <span className="font-bold text-slate-900 tabular-nums">1,850 Words</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Course Fit</span>
                  <span className="font-bold text-slate-900">LDR/531 Week 6</span>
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
              <h3 className="font-display font-bold text-lg tracking-tight">Need Urgent LDR/531 Help?</h3>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                Upload your weekly prompt or rubric and get paired with an Organizational Leadership tutor in minutes.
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
