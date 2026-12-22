import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Home,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  UOPX_HUB_PATH,
  UopxPageData,
  getUopxRelatedPages,
} from '../../data/uopxPagesData';
import { getUopxEnrichment } from '../../data/uopxEditorialEnrichment';
import CountryCodePhoneInput from '../CountryCodePhoneInput';
import { UniversityHelpCtaBox } from '../UniversityHelpCtaBox';
import { UopxVectorIllustration } from './UopxVectorIllustration';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  buildWhatsAppPrefillUrl,
  submitPublicFormInquiry,
} from '../../utils/formLeadSubmission';

export interface UopxSignatureHelpers {
  onSelectTopic: (topic: string) => void;
  onOpenPath: (target: string) => void;
}

export interface UopxEditorialLayoutProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
  signatureSectionEyebrow: string;
  signatureSectionTitle: string;
  signatureTocLabel: string;
  renderSignatureSection: (helpers: UopxSignatureHelpers) => React.ReactNode;
}

const FLAGSHIP_COURSE_LINKS = [
  { label: 'University of Phoenix Main Hub', path: UOPX_HUB_PATH, tag: 'Hub' },
  { label: 'LDR/531 — Organizational Leadership', path: `${UOPX_HUB_PATH}/ldr-531`, tag: 'MBA' },
  { label: 'FIN/571 — Corporate Finance', path: `${UOPX_HUB_PATH}/fin-571`, tag: 'MBA' },
  { label: 'MGT/521 — Management', path: `${UOPX_HUB_PATH}/mgt-521`, tag: 'MBA' },
  { label: 'ACC/290 — Accounting Principles I', path: `${UOPX_HUB_PATH}/acc-290`, tag: 'BSBA' },
  { label: 'QNT/275 — Statistics for Decision Making', path: `${UOPX_HUB_PATH}/qnt-275`, tag: 'BSBA' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Share Your Brightspace Prompt & Due Date',
    body: 'Send your weekly rubric, syllabus prompt, or professor feedback along with your Thursday discussion or Monday night cutoff.',
  },
  {
    step: '02',
    title: 'Match With a UOPX-Experienced Specialist',
    body: 'We pair you with a tutor who knows University of Phoenix 5- and 6-week pacing, Phoenix Library sources, and APA 7th rules.',
  },
  {
    step: '03',
    title: 'Build, Verify & Walk Through Every Section',
    body: 'Work through calculations, Excel/SPSS models, nursing care plans, or structured outlines aligned directly to each rubric criterion.',
  },
  {
    step: '04',
    title: 'APA 7th Audit & Final Submission Readiness',
    body: 'Review citations, SafeAssign originality hygiene, and formatting before you submit cleanly in Brightspace—with time to spare.',
  },
];

function renderHighlightedHeadline(h1: string, highlightToken?: string): React.ReactNode {
  if (highlightToken && h1.includes(highlightToken)) {
    const idx = h1.indexOf(highlightToken);
    const before = h1.slice(0, idx);
    const after = h1.slice(idx + highlightToken.length);
    return (
      <>
        {before}
        <span className="text-orange-650">{highlightToken}</span>
        {after}
      </>
    );
  }

  const colonIdx = h1.indexOf(':');
  if (colonIdx > 4 && colonIdx < 48) {
    return (
      <>
        <span className="text-orange-650">{h1.slice(0, colonIdx + 1)}</span>
        {h1.slice(colonIdx + 1)}
      </>
    );
  }

  const phoenixIdx = h1.indexOf('University of Phoenix');
  if (phoenixIdx >= 0) {
    const before = h1.slice(0, phoenixIdx);
    const after = h1.slice(phoenixIdx + 'University of Phoenix'.length);
    return (
      <>
        {before}
        <span className="text-orange-650">University of Phoenix</span>
        {after}
      </>
    );
  }

  return h1;
}

export const UopxEditorialLayout: React.FC<UopxEditorialLayoutProps> = ({
  page,
  onNavigate,
  signatureSectionEyebrow,
  signatureSectionTitle,
  signatureTocLabel,
  renderSignatureSection,
}) => {
  const enrichment = useMemo(() => getUopxEnrichment(page.slug), [page.slug]);
  const relatedPages = useMemo(
    () => getUopxRelatedPages(page.relatedSlugs),
    [page.relatedSlugs]
  );

  // Hero instant intake form state
  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('+1');
  const [subject, setSubject] = useState(page.defaultFormSubject);
  const [deadline, setDeadline] = useState('');
  const [deadlineFocused, setDeadlineFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Interactive pre-submission rubric checklist state
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  // Non-blocking toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSubject(page.defaultFormSubject);
    setSubmitted(false);
    setSubmitError(null);
    setCheckedMap({});
  }, [page.slug, page.defaultFormSubject]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (typeof window !== 'undefined') {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
      }, 4200);
    }
  };

  const handleOpenPath = (target: string) => {
    if (onNavigate) {
      onNavigate(target);
    } else if (typeof window !== 'undefined') {
      const href = target === 'home' ? '/' : target === 'myuniversity' ? '/myuniversity' : target;
      window.history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAnchorLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    handleOpenPath(target);
  };

  const scrollToIntake = (prefillSubject?: string) => {
    if (prefillSubject) {
      setSubject(prefillSubject);
      setSubmitted(false);
      showToast(`Quote form pre-filled: ${prefillSubject}`);
    }
    if (typeof document !== 'undefined') {
      const el = document.getElementById('instant-intake');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        subjectInputRef.current?.focus();
      }, 420);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!email.trim() && !phoneLocal.trim()) {
      setSubmitError('Please enter your email address or phone/WhatsApp number so we can send your quote.');
      return;
    }

    setSubmitting(true);
    const cleanedPhone = phoneLocal.trim() ? phoneFull.trim() : undefined;
    const res = await submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: page.path,
      studentEmail: email.trim() || undefined,
      whatsappNumber: cleanedPhone,
      subject: subject.trim() || page.defaultFormSubject,
      academicLevel: page.courseMeta?.degreeLevel || 'University of Phoenix',
      deadline: deadline.trim() || undefined,
      query: `UOPX Page: ${page.breadcrumbLabel} (${page.path}) | Topic: ${subject.trim() || page.defaultFormSubject}${deadline.trim() ? ` | Deadline: ${deadline.trim()}` : ''}`,
    });
    setSubmitting(false);

    if (res.ok) {
      setSubmitted(true);
      showToast('Quote request received! A UOPX tutor coordinator will respond shortly.');
    } else {
      setSubmitError(res.error || 'Could not submit right now. Please try WhatsApp below for immediate help.');
    }
  };

  const toggleCheckItem = (idx: number) => {
    setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedChecklistCount = page.checklistItems.reduce(
    (acc, _, idx) => acc + (checkedMap[idx] ? 1 : 0),
    0
  );
  const checklistPct =
    page.checklistItems.length > 0
      ? Math.round((completedChecklistCount / page.checklistItems.length) * 100)
      : 0;

  const whatsappHref = buildWhatsAppPrefillUrl({
    subject: subject.trim() || page.defaultFormSubject,
    deadline: deadline.trim() || undefined,
    email: email.trim() || undefined,
    phone: phoneLocal.trim() ? phoneFull.trim() : undefined,
    sourcePage: page.path,
    formName: 'Get Assignment Instantly',
  });

  const leadSection = page.sections[0];
  const deepDiveSections = page.sections.slice(1);
  const isHub = page.slug === '';

  const tocItems = [
    { id: 'section-overview', num: '01', label: leadSection ? leadSection.heading : 'Overview' },
    { id: 'section-signature', num: '02', label: signatureTocLabel },
    { id: 'section-strategy', num: '03', label: 'Strategy & UOPX Challenges Solved' },
    { id: 'section-checklist', num: '04', label: 'Pre-Submission Rubric Checklist' },
    { id: 'section-workflow', num: '05', label: 'How Our Working-Adult Coaching Works' },
    { id: 'section-faqs', num: '06', label: 'Frequently Asked Questions' },
    { id: 'section-related', num: '07', label: 'Related UOPX Guides & Quick Quotes' },
  ];

  return (
    <div className="min-w-0 bg-white text-slate-800 font-sans antialiased">
      {/* Sticky Top Breadcrumb & Quick-Jump Bar */}
      <div className="relative lg:sticky lg:top-20 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="min-w-0 overflow-x-auto">
            <ol className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-500 sm:text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleAnchorLink(e, 'home')}
                  className="inline-flex items-center gap-1 text-slate-600 transition-colors hover:text-orange-650"
                >
                  <Home className="h-3.5 w-3.5 shrink-0" />
                  <span>Home</span>
                </a>
              </li>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              <li>
                <a
                  href="/myuniversity"
                  onClick={(e) => handleAnchorLink(e, 'myuniversity')}
                  className="text-slate-600 transition-colors hover:text-orange-650"
                >
                  Universities
                </a>
              </li>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              {isHub ? (
                <li aria-current="page" className="font-semibold text-slate-900">
                  University of Phoenix
                </li>
              ) : (
                <>
                  <li>
                    <a
                      href={UOPX_HUB_PATH}
                      onClick={(e) => handleAnchorLink(e, UOPX_HUB_PATH)}
                      className="text-slate-600 transition-colors hover:text-orange-650"
                    >
                      University of Phoenix
                    </a>
                  </li>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  <li aria-current="page" className="font-semibold text-slate-900">
                    {page.breadcrumbLabel}
                  </li>
                </>
              )}
            </ol>
          </nav>

          <a
            href="#instant-intake"
            onClick={(e) => {
              e.preventDefault();
              scrollToIntake();
            }}
            className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-700"
          >
            <span>Get UOPX Quote</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {/* Editorial Split Hero */}
      <header className="border-b border-slate-100 bg-gradient-to-b from-orange-50/55 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 6 Columns: Editorial Identity, H1, Metrics & Guarantees */}
            <div className="min-w-0 lg:col-span-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 font-display text-sm font-extrabold tracking-tight text-white shadow-sm">
                  UoP
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                    University of Phoenix
                  </p>
                  <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">
                    {enrichment.collegeLabel}
                  </p>
                </div>
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.14] tracking-tight text-slate-900 text-balance sm:text-4xl lg:text-[42px]">
                {renderHighlightedHeadline(page.h1, page.courseMeta?.code)}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                {page.heroSubtitle}
              </p>

              {/* 3 Crisp Metric Cards */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {page.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-500">
                      {stat.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* 3 Clean Trust Guarantees */}
              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <li className="flex items-start gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Aligned to UOPX Brightspace &amp; APA 7th</span>
                </li>
                <li className="flex items-start gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Built for 5- &amp; 6-week Tue–Mon terms</span>
                </li>
                <li className="flex items-start gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>100% confidential 1-on-1 tutoring</span>
                </li>
              </ul>

              {!isHub && (
                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-200/80 pt-5 text-sm">
                  <a
                    href={UOPX_HUB_PATH}
                    onClick={(e) => handleAnchorLink(e, UOPX_HUB_PATH)}
                    className="inline-flex items-center gap-1.5 font-semibold text-orange-650 transition-colors hover:text-orange-700"
                  >
                    <span>Explore all 22+ UOPX guides &amp; courses</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <a
                    href="#section-signature"
                    className="font-medium text-slate-600 transition-colors hover:text-slate-900"
                  >
                    Jump to {signatureTocLabel} ↓
                  </a>
                </div>
              )}
            </div>

            {/* Right 6 Columns: Site-Standard Elevated Quote Card */}
            <div id="instant-intake" className="min-w-0 lg:col-span-6">
              <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-2xl shadow-orange-950/10 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                      Free Academic Quote · Replies in ~10 Min
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                      Get Assignment Instantly
                    </h2>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="tabular-nums">4.9/5</span>
                  </div>
                </div>

                {submitted ? (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <Check className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                      Your UOPX Request Is In
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Our University of Phoenix academic coordinator received your details for{' '}
                      <span className="font-semibold text-slate-900">{subject}</span> and will
                      reach out shortly with your tailored tutoring plan.
                    </p>
                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Fast-Track on WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <span>Submit Another Topic</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="mt-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="uopx-intake-email"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        University or Personal Email
                      </label>
                      <input
                        id="uopx-intake-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.phoenix.edu or personal email"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="uopx-intake-phone"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Phone / WhatsApp Number
                      </label>
                      <div className="mt-1.5">
                        <CountryCodePhoneInput
                          id="uopx-intake-phone"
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
                          placeholder="Phone or WhatsApp number"
                          size="md"
                          variant="slate"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="uopx-intake-subject"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          UOPX Course / Assignment Topic
                        </label>
                        <input
                          ref={subjectInputRef}
                          id="uopx-intake-subject"
                          type="text"
                          required
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="e.g. ACC/290 Week 3 WileyPLUS"
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="uopx-intake-deadline"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Required Deadline
                        </label>
                        <input
                          id="uopx-intake-deadline"
                          type={deadlineFocused || deadline ? 'date' : 'text'}
                          value={deadline}
                          onFocus={() => setDeadlineFocused(true)}
                          onBlur={() => setDeadlineFocused(false)}
                          onChange={(e) => setDeadline(e.target.value)}
                          placeholder="Select deadline date"
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15"
                        />
                      </div>
                    </div>

                    {submitError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                      >
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3.5 font-display text-sm font-extrabold tracking-wide text-white shadow-lg shadow-orange-600/20 transition-all hover:from-orange-600 hover:to-orange-700 disabled:opacity-60"
                    >
                      <span>{submitting ? 'SENDING REQUEST...' : 'GET FREE PRICE QUOTE'}</span>
                      <span aria-hidden="true" className="text-base leading-none">›</span>
                    </button>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      <span>Instant WhatsApp Pre-Filled Chat</span>
                    </a>

                    <p className="text-center text-[11px] text-slate-500">
                      Direct WhatsApp support line:{' '}
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {OFFICIAL_WHATSAPP_DISPLAY}
                      </span>{' '}
                      · No obligation to book
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main 12-Column Editorial Body */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 8 Columns: Rich Structured Content */}
          <main className="min-w-0 space-y-12 lg:col-span-8">
            {/* Compact University Help & Free Tools CTA Box */}
            <UniversityHelpCtaBox
              contextLabel={
                page.courseMeta
                  ? `University of Phoenix ${page.courseMeta.code}`
                  : `University of Phoenix ${page.breadcrumbLabel}`
              }
              universityName="University of Phoenix"
              sourcePath={page.path}
              courseCode={page.courseMeta?.code}
              courseTitle={page.courseMeta?.officialName || page.breadcrumbLabel}
              department={enrichment.collegeLabel}
              onNavigate={onNavigate}
            />

            {/* Jump-Link Table of Contents */}
            <nav
              aria-label="On this page"
              className="rounded-2xl border border-orange-200/70 bg-orange-50/50 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  In This University of Phoenix Guide
                </h2>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {tocItems.length} sections
                </span>
              </div>
              <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group flex items-baseline gap-2.5 text-sm text-slate-700 transition-colors hover:text-orange-650"
                    >
                      <span className="font-mono text-xs font-bold text-orange-600 tabular-nums">
                        {item.num}
                      </span>
                      <span className="font-medium group-hover:underline">
                        {item.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* 01. Overview & Custom Vector Workflow Visual */}
            {leadSection && (
              <section id="section-overview" className="scroll-mt-36">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-bold text-orange-600">01.</span>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {leadSection.heading}
                  </h2>
                </div>

                <div className="mt-6 grid grid-cols-1 items-start gap-7 xl:grid-cols-12">
                  <div className="min-w-0 space-y-4 text-[15px] leading-7 text-slate-700 xl:col-span-7">
                    {leadSection.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <div className="min-w-0 xl:col-span-5">
                    <UopxVectorIllustration
                      theme={page.vectorTheme}
                      label={`${page.breadcrumbLabel} academic workflow illustration for University of Phoenix`}
                    />
                  </div>
                </div>

                {leadSection.bullets && leadSection.bullets.length > 0 && (
                  <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Key Takeaways for UOPX Students
                    </p>
                    <ul className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {leadSection.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* 02. Page-Type Signature Interactive Module */}
            <section id="section-signature" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                    {signatureSectionEyebrow}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-mono text-sm font-bold text-orange-600">02.</span>
                    <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {signatureSectionTitle}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {renderSignatureSection({
                  onSelectTopic: (topic) => scrollToIntake(topic),
                  onOpenPath: handleOpenPath,
                })}
              </div>
            </section>

            {/* 03. Deep-Dive Strategy & Common UOPX Bottlenecks Solved */}
            <section id="section-strategy" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-sm font-bold text-orange-600">03.</span>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Common UOPX Bottlenecks &amp; How Our Tutors Solve Them
                </h2>
              </div>

              {/* Challenge -> Solution Matrix */}
              <div className="mt-6 space-y-3.5">
                {enrichment.challenges.map((pair, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:grid-cols-12 sm:items-start"
                  >
                    <div className="min-w-0 sm:col-span-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Common UOPX Challenge
                      </p>
                      <p className="mt-1 text-sm font-bold leading-snug text-slate-900">
                        {pair.challenge}
                      </p>
                    </div>
                    <div className="min-w-0 border-t border-slate-100 pt-3 sm:col-span-7 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-orange-650">
                        University Tutors Solution
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {pair.solution}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Remaining Deep-Dive Editorial Sections */}
              {deepDiveSections.length > 0 && (
                <div className="mt-9 space-y-8">
                  {deepDiveSections.map((section) => (
                    <article
                      key={section.id}
                      id={section.id}
                      className="rounded-2xl border border-slate-200/85 bg-slate-50/50 p-6 sm:p-7"
                    >
                      <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
                        {section.heading}
                      </h3>
                      <div className="mt-3.5 space-y-3.5 text-[15px] leading-7 text-slate-700">
                        {section.paragraphs.map((para, pIdx) => (
                          <p key={pIdx}>{para}</p>
                        ))}
                      </div>
                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="mt-5 space-y-2.5 border-t border-slate-200/80 pt-4">
                          {section.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* 04. Interactive Pre-Submission Rubric Checklist */}
            <section id="section-checklist" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-bold text-orange-600">04.</span>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {page.checklistTitle}
                  </h2>
                </div>

                {completedChecklistCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedMap({})}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-orange-650"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="mt-5 rounded-2xl border border-orange-200/80 bg-orange-50/45 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-700">
                    Click each rubric verification item as you prepare your Brightspace upload:
                  </p>
                  <p className="text-xs font-bold text-orange-700 tabular-nums">
                    {completedChecklistCount} / {page.checklistItems.length} Ready ({checklistPct}%)
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-orange-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${checklistPct}%` }}
                  />
                </div>

                <ul className="mt-5 space-y-2.5">
                  {page.checklistItems.map((item, idx) => {
                    const isChecked = Boolean(checkedMap[idx]);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleCheckItem(idx)}
                          aria-pressed={isChecked}
                          className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            isChecked
                              ? 'border-emerald-200 bg-emerald-50/80 text-slate-500'
                              : 'border-white/90 bg-white text-slate-800 hover:border-orange-200'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              isChecked
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <span className={`leading-relaxed ${isChecked ? 'line-through' : ''}`}>
                            {item}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>

            {/* 05. 4-Step Working-Adult Support Workflow */}
            <section id="section-workflow" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-sm font-bold text-orange-600">05.</span>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  How We Support Working University of Phoenix Students
                </h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Every tutoring plan is built around full-time jobs, family hours, and UOPX&apos;s
                strict Thursday/Monday Brightspace submission windows.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {WORKFLOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
                  >
                    <span className="font-mono text-xs font-extrabold text-orange-600">
                      STEP {item.step}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-900 bg-slate-900 px-6 py-5 text-white">
                <div className="max-w-lg">
                  <p className="font-display text-base font-bold">
                    Facing a tight Thursday discussion or Monday 11:59 PM MST deadline?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Send your Brightspace rubric now for an instant, transparent quote with zero
                    upfront obligation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToIntake(page.defaultFormSubject)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-600"
                >
                  <span>Request Quote Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* 06. Frequently Asked Questions */}
            <section id="section-faqs" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-sm font-bold text-orange-600">06.</span>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="mt-6 space-y-3">
                {page.faqs.map((faq, idx) => (
                  <details
                    key={faq.question}
                    open={idx < 2}
                    className="group rounded-2xl border border-orange-200/70 bg-orange-50/45 p-5 transition-colors open:bg-orange-50/75"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-slate-900">
                      <span>{faq.question}</span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-orange-200 bg-white text-orange-600 transition-transform duration-200 group-open:rotate-45">
                        <Plus className="h-4 w-4" />
                      </span>
                    </summary>
                    <p className="mt-3.5 text-sm leading-7 text-slate-700 sm:text-[15px]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>

            {/* 07. Related UOPX Guides & Quick Quote Directory */}
            <section id="section-related" className="scroll-mt-36 border-t border-slate-200/80 pt-10">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-sm font-bold text-orange-600">07.</span>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Related University of Phoenix Resources
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Col 1: Related Sibling Pages */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                    Related UOPX Pages
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {relatedPages.map((rel) => (
                      <li key={rel.path}>
                        <a
                          href={rel.path}
                          onClick={(e) => handleAnchorLink(e, rel.path)}
                          className="group flex items-start justify-between gap-2 text-sm font-medium text-slate-700 transition-colors hover:text-orange-650"
                        >
                          <span className="leading-snug">{rel.breadcrumbLabel}</span>
                          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-orange-600" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 2: Quick 1-Click Quote Topics */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                    1-Click Quote Topics
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {enrichment.quickQuoteTopics.map((topic) => (
                      <li key={topic}>
                        <button
                          type="button"
                          onClick={() => scrollToIntake(topic)}
                          className="group flex w-full items-start justify-between gap-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-orange-650"
                        >
                          <span className="leading-snug">{topic}</span>
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400 transition-colors group-hover:text-orange-600" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 3: Core UOPX Hub & Flagship Courses */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                    Hub &amp; Popular Courses
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {FLAGSHIP_COURSE_LINKS.map((item) => (
                      <li key={item.path}>
                        <a
                          href={item.path}
                          onClick={(e) => handleAnchorLink(e, item.path)}
                          className="group flex items-start justify-between gap-2 text-sm font-medium text-slate-700 transition-colors hover:text-orange-650"
                        >
                          <span className="leading-snug">{item.label}</span>
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-400 group-hover:text-orange-600">
                            {item.tag}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </main>

          {/* Right 4 Columns: Sticky Editorial Sidebar */}
          <aside className="min-w-0 space-y-6 lg:col-span-4 lg:sticky lg:top-36">
            {/* Card 1: Verified UOPX Student Feedback */}
            <div className="rounded-2xl border border-orange-200/75 bg-orange-50/55 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-700">
                  Verified UOPX Feedback
                </span>
                <div className="flex items-center gap-0.5 text-amber-500" aria-label="Rated 4.9 out of 5">
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star key={starIdx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-1 text-xs font-bold text-slate-800 tabular-nums">4.9</span>
                </div>
              </div>

              <blockquote className="mt-3.5 text-sm leading-relaxed text-slate-700">
                &ldquo;{enrichment.reviewQuote}&rdquo;
              </blockquote>

              <div className="mt-4 border-t border-orange-200/70 pt-3.5">
                <p className="text-xs font-bold text-slate-900">{enrichment.reviewAuthor}</p>
                <p className="mt-0.5 text-xs font-medium text-emerald-700">
                  {enrichment.reviewOutcome}
                </p>
              </div>
            </div>

            {/* Card 2: Free Study Guide / Template Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-650">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Free UOPX Study Resource
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-bold leading-snug text-slate-900">
                    {enrichment.guideTitle}
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {enrichment.guideSummary}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <dt className="font-medium text-slate-500">Format</dt>
                  <dd className="mt-0.5 font-bold text-slate-800">{enrichment.guideFormat}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Best Fit</dt>
                  <dd className="mt-0.5 font-bold text-slate-800">{enrichment.guideFit}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => scrollToIntake(`Free Resource Request: ${enrichment.guideTitle}`)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-700 transition-colors hover:bg-orange-100"
              >
                <BookOpen className="h-4 w-4" />
                <span>Request Free Study Outline →</span>
              </button>
            </div>

            {/* Card 3: Dark Slate Urgent Help Card */}
            <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <Clock className="h-4 w-4" />
                <span>24/7 Brightspace Deadline Support</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-extrabold leading-snug">
                Need a UOPX Tutor Before Your Next Cutoff?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Whether you have a Thursday discussion post, a weekend Excel model, or a Monday
                11:59 PM MST capstone draft, our subject tutors are online now.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => scrollToIntake(page.defaultFormSubject)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-600"
                >
                  <span>Submit Your Deadline ↑</span>
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-bold text-emerald-400 transition-colors hover:bg-slate-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Private 1-on-1 coaching · No third-party sharing</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Non-Blocking Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default UopxEditorialLayout;
