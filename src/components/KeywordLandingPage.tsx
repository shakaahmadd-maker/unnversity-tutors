import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Globe2,
  GraduationCap,
  ListChecks,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  CsvKeywordPageRecord,
  getCsvKeywordPage,
} from '../data/csvKeywordPagesData';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import { renderEditorialKeywordBold } from './SeoKeywordBridgeSection';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import {
  buildWhatsAppPrefillUrl,
  submitPublicFormInquiry,
} from '../utils/formLeadSubmission';
import { User } from '../types';
import FloatingTutorProfilesMarquee from './FloatingTutorProfilesMarquee';

interface KeywordLandingPageProps {
  page: CsvKeywordPageRecord;
  tutors?: User[];
  onNavigate: (view: string) => void;
}

const TOP_COUNTRY_PORTALS = [
  { label: 'USA Online Tutoring', href: '/online-tutoring-usa', view: 'online-tutoring-usa', flag: '🇺🇸' },
  { label: 'UK Online Tutoring', href: '/online-tutoring-uk', view: 'online-tutoring-uk', flag: '🇬🇧' },
  { label: 'Australia Online Tutoring', href: '/online-tutoring-australia', view: 'online-tutoring-australia', flag: '🇦🇺' },
  { label: 'Canada Online Tutoring', href: '/online-tutoring-canada', view: 'online-tutoring-canada', flag: '🇨🇦' },
  { label: 'Singapore Online Tutoring', href: '/online-tutoring-singapore', view: 'online-tutoring-singapore', flag: '🇸🇬' },
  { label: 'UAE Online Tutoring', href: '/online-tutoring-uae', view: 'online-tutoring-uae', flag: '🇦🇪' },
];

export default function KeywordLandingPage({
  page,
  tutors = [],
  onNavigate,
}: KeywordLandingPageProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [localPhone, setLocalPhone] = useState('');
  const [fullPhone, setFullPhone] = useState('');
  const [deadline, setDeadline] = useState('');
  const [topicNote, setTopicNote] = useState(page.h1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  // Reset form & FAQ accordion state whenever the user navigates to another CSV keyword page
  useEffect(() => {
    setOpenFaqIdx(0);
    setTopicNote(page.h1);
    setSubmitStatus('idle');
    setSubmitMessage('');
  }, [page.slug, page.h1]);

  const highlightKeywords = useMemo(() => {
    const raw = [page.primaryKeyword, ...page.secondaryKeywords]
      .map((k) => k.trim())
      .filter(Boolean);
    return Array.from(new Set(raw));
  }, [page.primaryKeyword, page.secondaryKeywords]);

  const relatedPages = useMemo(() => {
    return page.relatedSlugs
      .map((slug) => getCsvKeywordPage(slug))
      .filter((item): item is CsvKeywordPageRecord => Boolean(item));
  }, [page.relatedSlugs]);

  const handleLinkNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetView: string
  ) => {
    if (isModifiedAnchorClick(e)) return;
    e.preventDefault();
    onNavigate(targetView);
  };

  const handleQuickEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentEmail.trim() && !fullPhone.trim()) {
      setSubmitStatus('error');
      setSubmitMessage('Please enter your email or WhatsApp number so a subject tutor can reply.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');

    const res = await submitPublicFormInquiry({
      formName: `Keyword Page Quick Enquiry (${page.categoryLabel})`,
      sourcePage: page.path,
      studentName: studentName.trim() || undefined,
      studentEmail: studentEmail.trim() || undefined,
      whatsappNumber: fullPhone.trim() || undefined,
      subject: topicNote.trim() || page.h1,
      deadline: deadline.trim() || undefined,
      query: `Topic: ${topicNote.trim() || page.h1} | Primary Keyword Page: ${page.path}${deadline ? ` | Deadline: ${deadline}` : ''}`,
    });

    setIsSubmitting(false);
    if (res.ok) {
      setSubmitStatus('success');
      setSubmitMessage(
        'Enquiry received! A vetted subject coordinator will reach out shortly with a matching 1-on-1 tutor plan.'
      );
      setStudentName('');
      setStudentEmail('');
      setLocalPhone('');
      setFullPhone('');
      setDeadline('');
    } else {
      setSubmitStatus('error');
      setSubmitMessage(
        res.error || 'Could not submit right now. Please try again or reach us directly on WhatsApp.'
      );
    }
  };

  const whatsappUrl = buildWhatsAppPrefillUrl({
    subject: topicNote || page.h1,
    deadline,
    email: studentEmail,
    phone: fullPhone,
    sourcePage: page.path,
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      {/* 1. Clean Breadcrumb Bar */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-slate-200/80 bg-slate-50/70"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600">
            <li>
              <a
                href="/"
                onClick={(e) => handleLinkNav(e, 'home')}
                className="hover:text-[#EA580C] font-medium transition-colors"
              >
                Home
              </a>
            </li>
            <li aria-hidden="true" className="text-slate-400">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <a
                href={page.parentHub.href}
                onClick={(e) => handleLinkNav(e, page.parentHub.view)}
                className="hover:text-[#EA580C] font-medium transition-colors"
              >
                {page.parentHub.label}
              </a>
            </li>
            <li aria-hidden="true" className="text-slate-400">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li className="text-slate-900 font-semibold truncate max-w-[260px] sm:max-w-md" aria-current="page">
              {page.h1}
            </li>
          </ol>
        </div>
      </nav>

      {/* 2. Focused 2-Column Hero Section */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                {page.pageKind === 'tool' ? (
                  <Wrench className="w-4 h-4 shrink-0" />
                ) : page.pageKind === 'guide' ? (
                  <BookOpen className="w-4 h-4 shrink-0" />
                ) : (
                  <GraduationCap className="w-4 h-4 shrink-0" />
                )}
                <span>{page.eyebrow}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-950 leading-[1.14]">
                {page.h1}
              </h1>

              <div className="space-y-3.5 text-base sm:text-[17px] leading-relaxed text-slate-700">
                {page.heroIntro.map((paragraph, idx) => (
                  <p key={idx}>
                    {renderEditorialKeywordBold(paragraph, highlightKeywords)}
                  </p>
                ))}
              </div>

              {/* 3-Point Trust Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>Vetted Master’s &amp; PhD Tutors</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>100% Turnitin-Safe &amp; Ethical</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                  <Globe2 className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span>24/7 Global University Support</span>
                </div>
              </div>

              {/* 2 Clear CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {page.pageKind === 'tool' && page.toolLink ? (
                  <a
                    href={page.toolLink.href}
                    onClick={(e) => handleLinkNav(e, page.toolLink!.view)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white font-bold text-sm transition-colors shadow-sm"
                  >
                    <span>{page.toolLink.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                ) : (
                  <a
                    href="/get-a-quote"
                    onClick={(e) => handleLinkNav(e, 'get-a-quote')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white font-bold text-sm transition-colors shadow-sm"
                  >
                    <span>
                      {page.pageKind === 'guide'
                        ? 'Get 1-on-1 Draft & Rubric Review'
                        : 'Request 1-on-1 Tutor Match'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}

                <a
                  href={page.parentHub.href}
                  onClick={(e) => handleLinkNav(e, page.parentHub.view)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-bold text-sm transition-colors"
                >
                  <span>Explore {page.parentHub.label}</span>
                </a>
              </div>
            </div>

            {/* Right Action Box (Tailored by pageKind) */}
            <div className="lg:col-span-5">
              {page.pageKind === 'service' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-extrabold text-slate-950">
                      Quick 1-on-1 Tutor Enquiry
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Share your topic and due date to get matched with a vetted specialist—no upfront commitment.
                    </p>
                  </div>

                  {submitStatus === 'success' ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <p className="text-sm font-medium text-emerald-900">
                          {submitMessage}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Fast-Track on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmitStatus('idle')}
                          className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Send Another Request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleQuickEnquirySubmit} className="space-y-3">
                      <div>
                        <label
                          htmlFor="kw-name"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Your Name
                        </label>
                        <input
                          id="kw-name"
                          type="text"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="e.g. Alex Carter"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="kw-email"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          University or Personal Email
                        </label>
                        <input
                          id="kw-email"
                          type="email"
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          placeholder="student@university.edu"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="kw-phone"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          WhatsApp / Phone Number
                        </label>
                        <CountryCodePhoneInput
                          id="kw-phone"
                          value={localPhone}
                          onChange={(localVal, fullVal) => {
                            setLocalPhone(localVal);
                            setFullPhone(fullVal);
                          }}
                          size="sm"
                          placeholder="Phone or WhatsApp number"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="kw-deadline"
                            className="block text-xs font-bold text-slate-700 mb-1"
                          >
                            Target Deadline
                          </label>
                          <input
                            id="kw-deadline"
                            type="date"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="kw-topic"
                            className="block text-xs font-bold text-slate-700 mb-1"
                          >
                            Topic / Course
                          </label>
                          <input
                            id="kw-topic"
                            type="text"
                            value={topicNote}
                            onChange={(e) => setTopicNote(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                          />
                        </div>
                      </div>

                      {submitStatus === 'error' && submitMessage && (
                        <p className="text-xs font-semibold text-red-600">{submitMessage}</p>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>{isSubmitting ? 'Matching Tutor...' : 'Get Free Tutor Match'}</span>
                      </button>

                      <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>100% confidential &amp; ethical tutoring</span>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {page.pageKind === 'tool' && (
                <div className="bg-slate-950 text-white rounded-2xl p-6 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Free Browser Workspace — Zero Sign-Up</span>
                  </div>
                  <h2 className="text-xl font-extrabold leading-snug">
                    {page.toolLink?.label || 'Launch Free Student Tool Now'}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {page.toolLink?.desc ||
                      'Run instant, private browser-based checks and calculations directly on your device—then pair your results with optional 1-on-1 human mentor feedback.'}
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>100% free &amp; browser-private (no text stored on servers)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>Built specifically for university rubrics &amp; STEM coursework</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>Pair anytime with a vetted human academic tutor</span>
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-col gap-2.5">
                    {page.toolLink && (
                      <a
                        href={page.toolLink.href}
                        onClick={(e) => handleLinkNav(e, page.toolLink!.view)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white font-bold text-sm transition-colors"
                      >
                        <span>Open Tool Workspace Now</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <a
                      href="/get-a-quote"
                      onClick={(e) => handleLinkNav(e, 'get-a-quote')}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm transition-colors"
                    >
                      <span>Request 1-on-1 Human Editor Review</span>
                    </a>
                  </div>
                </div>
              )}

              {page.pageKind === 'guide' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                    <ListChecks className="w-4 h-4" />
                    <span>Quick Guide Roadmap</span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-950">
                    Inside This {page.categoryLabel} Page
                  </h2>
                  <nav aria-label="On this page" className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => scrollToSection('section-overview')}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] transition-colors cursor-pointer"
                    >
                      <span>1. Core Concept &amp; Rubric Strategy</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('section-topics')}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] transition-colors cursor-pointer"
                    >
                      <span>2. Key Checklist &amp; Techniques</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                    {page.exampleBox && (
                      <button
                        type="button"
                        onClick={() => scrollToSection('section-example')}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm font-semibold text-[#EA580C] bg-orange-50/70 hover:bg-orange-50 transition-colors cursor-pointer"
                      >
                        <span>3. Jump to Annotated Template &amp; Example</span>
                        <ChevronRight className="w-4 h-4 text-[#EA580C]" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => scrollToSection('section-faqs')}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] transition-colors cursor-pointer"
                    >
                      <span>{page.exampleBox ? '4.' : '3.'} Student FAQs &amp; Formatting Rules</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </nav>

                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Want a subject specialist to review your outline, paragraph flow, or APA/Harvard citations before submission?
                    </p>
                    <a
                      href="/get-a-quote"
                      onClick={(e) => handleLinkNav(e, 'get-a-quote')}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white font-bold text-sm transition-colors"
                    >
                      <span>Get 1-on-1 Tutor Review</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    {page.toolLink && (
                      <a
                        href={page.toolLink.href}
                        onClick={(e) => handleLinkNav(e, page.toolLink!.view)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-semibold text-xs transition-colors"
                      >
                        <Wrench className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>{page.toolLink.label}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Clean Editorial Body (3 H2 Blocks) */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        {/* H2 #1: Overview & Detailed Explanation */}
        <section id="section-overview" className="max-w-4xl space-y-4 scroll-mt-24">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            {page.overviewHeading}
          </h2>
          <div className="space-y-4 text-base sm:text-[17px] leading-relaxed text-slate-700">
            {page.overviewParagraphs.map((paragraph, idx) => (
              <p key={idx}>
                {renderEditorialKeywordBold(paragraph, highlightKeywords)}
              </p>
            ))}
          </div>
        </section>

        {/* H2 #2: Subtopics Checklist Grid + Optional Example / Template Box */}
        <section id="section-topics" className="space-y-6 scroll-mt-24">
          <div className="max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {page.topicsHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {page.topics.map((topic, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-950 leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {renderEditorialKeywordBold(topic.detail, highlightKeywords)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Annotated Example / Structure Template Box (for Guides & Formats) */}
          {page.exampleBox && (
            <div
              id="section-example"
              className="mt-8 rounded-2xl border border-orange-200/80 bg-orange-50/40 p-6 sm:p-7 space-y-4 scroll-mt-24"
            >
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  {page.exampleBox.label}
                </p>
                <h3 className="text-xl font-extrabold text-slate-950">
                  {page.exampleBox.title}
                </h3>
              </div>
              <div className="space-y-3">
                {page.exampleBox.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wide text-[#EA580C] sm:w-44 shrink-0 pt-0.5">
                      {item.tag}
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed flex-1">
                      {renderEditorialKeywordBold(item.text, highlightKeywords)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* H2 #3: 3-Step Ethical Coaching Workflow + Academic Integrity Note */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            {page.stepsHeading}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {page.steps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 space-y-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white font-extrabold text-sm flex items-center justify-center">
                  {idx + 1}
                </div>
                <h3 className="text-base font-bold text-slate-950">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {renderEditorialKeywordBold(step.detail, highlightKeywords)}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 px-5 py-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-950 leading-relaxed">
              {renderEditorialKeywordBold(page.integrityNote, highlightKeywords)}
            </p>
          </div>
        </section>

        {/* 4. Targeted Student FAQs Accordion */}
        <section id="section-faqs" className="space-y-5 scroll-mt-24">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            Frequently Asked Questions
          </h2>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-950">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#EA580C]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                      {renderEditorialKeywordBold(faq.answer, highlightKeywords)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Smart Internal Links Strip */}
        <section className="space-y-6 pt-4 border-t border-slate-200">
          {relatedPages.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-950">
                Related Help Pages &amp; Study Guides
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {relatedPages.map((rel) => (
                  <a
                    key={rel.slug}
                    href={rel.path}
                    onClick={(e) => handleLinkNav(e, rel.slug)}
                    className="group rounded-xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/60 hover:bg-orange-50/30 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {rel.categoryLabel}
                      </p>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-[#EA580C] mt-1 leading-snug">
                        {rel.h1}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C]">
                      <span>Open Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Parent Hub + Free Tool + Top Country Portals */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-950">
                Explore Hubs, Free Tools &amp; Country Tutoring Portals
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold">
                <a
                  href={page.parentHub.href}
                  onClick={(e) => handleLinkNav(e, page.parentHub.view)}
                  className="text-[#EA580C] hover:underline"
                >
                  {page.parentHub.label} →
                </a>
                {page.toolLink && (
                  <a
                    href={page.toolLink.href}
                    onClick={(e) => handleLinkNav(e, page.toolLink!.view)}
                    className="text-slate-800 hover:text-[#EA580C] hover:underline"
                  >
                    {page.toolLink.label} →
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {TOP_COUNTRY_PORTALS.map((portal) => (
                <a
                  key={portal.view}
                  href={portal.href}
                  onClick={(e) => handleLinkNav(e, portal.view)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#EA580C]/60 text-xs font-semibold text-slate-800 hover:text-[#EA580C] transition-colors"
                >
                  <span aria-hidden="true">{portal.flag}</span>
                  <span className="truncate">{portal.label.replace(' Online Tutoring', '')}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Floating Vetted Subject Tutors Marquee (Subject-Matched to This Keyword Page) */}
      <FloatingTutorProfilesMarquee
        tutors={tutors}
        onNavigate={onNavigate}
        eyebrow={`Verified ${page.categoryLabel} Specialists`}
        heading="Meet Vetted Tutors Available for 1-on-1 Coaching"
        subheading={`Hover or tap any floating tutor profile to pause, inspect credentials, or match directly for ethical ${page.primaryKeyword} mentorship.`}
        subjectHint={`${page.primaryKeyword} ${page.secondaryKeywords.slice(0, 3).join(' ')}`}
      />

      {/* 6. Compact Bottom CTA Strip */}
      <section className="bg-slate-950 text-white border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Ready for Personalized 1-on-1 University Support?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Match with a vetted Master’s or PhD mentor for live walkthroughs, rubric outlines, and citation checks tailored to your deadline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="/get-a-quote"
              onClick={(e) => handleLinkNav(e, 'get-a-quote')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white font-bold text-sm transition-colors"
            >
              <span>Request a Free Quote</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/tutors"
              onClick={(e) => handleLinkNav(e, 'tutors')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition-colors"
            >
              <span>Browse Verified Tutors</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
