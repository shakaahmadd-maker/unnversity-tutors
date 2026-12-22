import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { User, Blog, FAQ } from '../types';
import hero1on1Img from '../assets/images/hero_1on1_tutoring_1787387369345.jpg';
import { ResponsiveAvatar, ResponsivePicture } from './ResponsiveImage';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import { getKeywordBridgeConfig } from '../data/seoKeywordBridgeRegistry';
import SeoKeywordBridgeSection from './SeoKeywordBridgeSection';
import HowItWorksSection from './HowItWorksSection';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const HomeFourPillarsCards = lazyWithRetry(() => import('./HomeFourPillarsCards'));
const HomePillarsMobileShowcase = lazyWithRetry(() => import('./HomePillarsMobileShowcase'));
const HomePillarsDesktopShowcase = lazyWithRetry(() => import('./HomePillarsDesktopShowcase'));
const PillarBookingModal = lazyWithRetry(() => import('./PillarBookingModal'));
const HomeBelowFoldSections = lazyWithRetry(() => import('./HomeBelowFoldSections'));
const MarketingSubpages = lazyWithRetry(() => import('./MarketingSubpages'));

interface MarketingPagesProps {
  activeView: string;
  tutors: User[];
  blogs: Blog[];
  faqs: FAQ[];
  onNavigate: (view: string) => void;
  onTutorSelect: (tutor: User) => void;
  onSelectTutorProfile?: (tutor: User) => void;
  onRaisedConsult: (msg: string) => void;
  onGoogleConnect?: () => void;
}

function useMediaQuery(query: string, defaultMatches = true): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return defaultMatches;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, [query]);

  return matches;
}

function MarketingPages({
  activeView,
  tutors,
  blogs,
  faqs,
  onNavigate,
  onTutorSelect,
  onRaisedConsult,
}: MarketingPagesProps) {
  const isSmUp = useMediaQuery('(min-width: 640px)', true);
  const isMdUp = useMediaQuery('(min-width: 768px)', true);

  const [pillarBookingService, setPillarBookingService] = useState<string | null>(null);
  const [pillarBookingToast, setPillarBookingToast] = useState<boolean>(false);

  const [quoteEmail, setQuoteEmail] = useState('');
  const [quoteCountryIso, setQuoteCountryIso] = useState('US');
  const [quotePhone, setQuotePhone] = useState('');
  const [quotePhoneFull, setQuotePhoneFull] = useState('');
  const [quoteSubject, setQuoteSubject] = useState('University of Phoenix - LDR/531');
  const [quoteDeadline, setQuoteDeadline] = useState('24h');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToastMsg = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contactSuffix = quotePhoneFull ? ` (${quotePhoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: '/',
      studentEmail: quoteEmail,
      whatsappNumber: quotePhoneFull || quotePhone,
      subject: quoteSubject,
      deadline: quoteDeadline,
      query: `Home Hero Form | Course/Subject: ${quoteSubject} | Deadline: ${quoteDeadline}${contactSuffix}`,
    });
    showToastMsg(`Quote request sent for ${quoteSubject}${contactSuffix}`);
    onNavigate('get-a-quote');
  };

  const heroWhatsAppUrl = buildWhatsAppPrefillUrl({
    subject: quoteSubject,
    deadline: quoteDeadline,
    email: quoteEmail,
    phone: quotePhoneFull || quotePhone,
    sourcePage: '/',
    formName: 'Get Assignment Instantly',
  });

  const handleHeroWhatsAppClick = () => {
    showToastMsg(`Opening WhatsApp chat (+1 917-809-4906) pre-filled for ${quoteSubject}`);
    if (quoteEmail.trim() || quotePhoneFull.trim() || quotePhone.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: '/',
        studentEmail: quoteEmail,
        whatsappNumber: quotePhoneFull || quotePhone,
        subject: quoteSubject,
        deadline: quoteDeadline,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) for ${quoteSubject} (Deadline: ${quoteDeadline})`,
      });
    }
  };

  // Viewport-gated mount for below-the-fold pillars & lower homepage sections
  const pillarsSentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadPillars, setShouldLoadPillars] = useState(false);

  const belowFoldSentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadBelowFold, setShouldLoadBelowFold] = useState(false);

  useEffect(() => {
    if (activeView !== 'home' || shouldLoadPillars) return;
    const node = pillarsSentinelRef.current;
    let timerId: number | null = null;
    let idleId: number | null = null;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => setShouldLoadPillars(true);
    const scheduleIdle = () => {
      timerId = window.setTimeout(() => {
        if (typeof w.requestIdleCallback === 'function') {
          idleId = w.requestIdleCallback(mount, { timeout: 2000 });
        } else {
          mount();
        }
      }, 1200);
    };

    if (document.readyState === 'complete') {
      scheduleIdle();
    } else {
      window.addEventListener('load', scheduleIdle, { once: true });
    }

    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            mount();
            observer?.disconnect();
          }
        },
        { rootMargin: '850px 0px' }
      );
      observer.observe(node);
    }

    return () => {
      window.removeEventListener('load', scheduleIdle);
      if (timerId !== null) window.clearTimeout(timerId);
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
      observer?.disconnect();
    };
  }, [activeView, shouldLoadPillars]);

  useEffect(() => {
    if (activeView !== 'home' || shouldLoadBelowFold) return;
    const node = belowFoldSentinelRef.current;
    let timerId: number | null = null;
    let idleId: number | null = null;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => setShouldLoadBelowFold(true);
    const scheduleIdle = () => {
      timerId = window.setTimeout(() => {
        if (typeof w.requestIdleCallback === 'function') {
          idleId = w.requestIdleCallback(mount, { timeout: 2000 });
        } else {
          mount();
        }
      }, 1800);
    };

    if (document.readyState === 'complete') {
      scheduleIdle();
    } else {
      window.addEventListener('load', scheduleIdle, { once: true });
    }

    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            mount();
            observer?.disconnect();
          }
        },
        { rootMargin: '750px 0px' }
      );
      observer.observe(node);
    }

    return () => {
      window.removeEventListener('load', scheduleIdle);
      if (timerId !== null) window.clearTimeout(timerId);
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
      observer?.disconnect();
    };
  }, [activeView, shouldLoadBelowFold]);

  const handleOpenBooking = useCallback((service: string) => {
    setPillarBookingService(service);
  }, []);

  const handleSubmitPillarConsult = useCallback(
    (msg: string) => {
      onRaisedConsult(msg);
      setPillarBookingToast(true);
      setPillarBookingService(null);
      window.setTimeout(() => setPillarBookingToast(false), 4000);
    },
    [onRaisedConsult]
  );

  return (
    <div id="marketing-pages-view" className="bg-white font-sans text-gray-800">
      {/* ==================== 1. HOME PAGE ==================== */}
      {activeView === 'home' && (
        <div id="home-section">
          {/* Hero Section */}
          <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white pt-10 pb-20 lg:pt-16 lg:pb-24 border-b border-gray-100">
            {/* Subtle Background Accent */}
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[600px] h-[600px] bg-orange-100/40 rounded-full blur-3xl pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                
                {/* LEFT COLUMN: Copy & Conversion */}
                <div className="lg:col-span-6 space-y-6 text-left">
                  {/* Editorial 4-Line H1 */}
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] xl:text-[58px] font-extrabold text-slate-950 tracking-[-0.03em] leading-[1.07]">
                    Expert Tutors for
                    <br />
                    Every
                    <br />
                    <span className="text-[#BA3C0B]">University Subject</span>
                    <br />
                    Online, On-Demand
                  </h1>

                  {/* Subtitle */}
                  <p className="text-base sm:text-[17px] text-slate-600 leading-[1.65] max-w-[540px] font-normal">
                    Get ethical{' '}
                    <a href="/homework-help-services" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">1-on-1 homework help</strong>
                    </a>
                    , a vetted{' '}
                    <a href="/university-assignment-help" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">university assignment helper</strong>
                    </a>
                    ,{' '}
                    <a href="/online-class-helper" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">online class helper</strong>
                    </a>
                    , and{' '}
                    <a href="/essay-writing-help" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">academic essay editing</strong>
                    </a>{' '}
                    across{' '}
                    <a href="/python-homework-help" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">Python</strong>
                    </a>
                    ,{' '}
                    <a href="/accounting-homework-help" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">accounting</strong>
                    </a>
                    ,{' '}
                    <a href="/nursing-homework-help" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">nursing &amp; STEM</strong>
                    </a>
                    —plus our{' '}
                    <a href="/grammar-checker-free" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">free online grammar check</strong>
                    </a>{' '}
                    and{' '}
                    <a href="/tools/citation-generator" className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 hover:text-[#EA580C] transition-colors">
                      <strong className="font-semibold">citation tools</strong>
                    </a>
                    , backed by PCI-protected escrow.
                  </p>

                  {/* Dual Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <a
                      href="/tutors"
                      onClick={(e) => {
                        if (!isModifiedAnchorClick(e)) {
                          e.preventDefault();
                          onNavigate('tutors');
                        }
                      }}
                      className="inline-flex items-center justify-center bg-[#BA3C0B] hover:bg-[#9E3108] text-white font-extrabold text-xs sm:text-[13px] tracking-[0.06em] uppercase px-7 sm:px-8 py-3 sm:py-3.5 rounded-xl shadow-sm transition cursor-pointer"
                    >
                      FIND A TUTOR
                    </a>
                    <a
                      href="/get-a-quote"
                      onClick={(e) => {
                        if (!isModifiedAnchorClick(e)) {
                          e.preventDefault();
                          onNavigate('get-a-quote');
                        }
                      }}
                      className="inline-flex items-center justify-center bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-extrabold text-xs sm:text-[13px] tracking-[0.06em] uppercase px-7 sm:px-8 py-3 sm:py-3.5 rounded-xl transition cursor-pointer"
                    >
                      GET A FREE QUOTE
                    </a>
                  </div>

                  {/* Trust / Social Proof Strip */}
                  <div className="pt-6 border-t border-slate-100 flex items-center gap-4">
                    <div className="flex items-center -space-x-2.5 shrink-0">
                      {[
                        {
                          src: tutors[0]?.avatarUrl,
                          fallback:
                            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=96&auto=format&fit=crop&q=75',
                          alt: 'University student portrait 1',
                        },
                        {
                          src: tutors[1]?.avatarUrl,
                          fallback:
                            'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=96&auto=format&fit=crop&q=75',
                          alt: 'University student portrait 2',
                        },
                        {
                          src: tutors[2]?.avatarUrl,
                          fallback:
                            'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=96&auto=format&fit=crop&q=75',
                          alt: 'University student portrait 3',
                        },
                        {
                          src: tutors[3]?.avatarUrl,
                          fallback:
                            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&auto=format&fit=crop&q=75',
                          alt: 'University student portrait 4',
                        },
                      ].map((avatar, idx) => (
                        <ResponsiveAvatar
                          key={idx}
                          src={avatar.src || avatar.fallback}
                          fallbackSrc={avatar.fallback}
                          alt={avatar.alt}
                          sizePx={36}
                          width={36}
                          height={36}
                          loading="eager"
                          className="w-9 h-9 rounded-full object-cover ring-2 ring-white bg-slate-100"
                        />
                      ))}
                    </div>
                    <div>
                      <p className="text-xs sm:text-[13px] font-extrabold text-slate-950 leading-snug">
                        Trusted by 10,000+ university students
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 mt-0.5 leading-snug">
                        98% satisfaction score across 500+ tutors
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Get Assignment Instantly Form Card */}
                <div className="lg:col-span-6 relative">
                  <div className="relative mx-auto max-w-md bg-white rounded-3xl p-5 sm:p-7 shadow-2xl shadow-orange-950/10 border border-orange-100 text-left">
                    
                    {/* Card Heading */}
                    <div className="text-center mb-6">
                      <span className="inline-block px-3 py-1 rounded-full bg-orange-100/70 text-orange-700 text-[11px] font-extrabold uppercase tracking-widest mb-2">
                        Priority Match Guarantee
                      </span>
                      <h2 className="text-2xl sm:text-[28px] font-extrabold text-slate-950 tracking-tight">
                        Get Assignment Instantly
                      </h2>
                    </div>

                    {/* Form (Centered Layout) */}
                    <form onSubmit={handleQuoteSubmit} className="max-w-sm mx-auto space-y-4">
                      
                      {/* Email Field */}
                      <div className="text-left space-y-1.5">
                        <label htmlFor="quote-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Your University Email
                        </label>
                        <input 
                          id="quote-email"
                          type="email" 
                          required
                          value={quoteEmail}
                          onChange={(e) => setQuoteEmail(e.target.value)}
                          placeholder="you@university.edu" 
                          className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                        />
                      </div>

                      {/* Phone / WhatsApp Field */}
                      <div className="text-left space-y-1.5">
                        <label htmlFor="quote-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Phone / WhatsApp Number
                        </label>
                        <CountryCodePhoneInput
                          id="quote-phone"
                          countryIso={quoteCountryIso}
                          value={quotePhone}
                          onChange={(local, full, country) => {
                            setQuotePhone(local);
                            setQuotePhoneFull(full);
                            setQuoteCountryIso(country.iso);
                          }}
                          onCountryChange={(country, full) => {
                            setQuoteCountryIso(country.iso);
                            setQuotePhoneFull(full);
                          }}
                          placeholder="WhatsApp or phone number"
                          size="md"
                          variant="slate"
                        />
                      </div>

                      {/* Subject Field */}
                      <div className="text-left space-y-1.5">
                        <label htmlFor="quote-subject" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Course / Subject Name
                        </label>
                        <input 
                          id="quote-subject"
                          type="text" 
                          required
                          value={quoteSubject}
                          onChange={(e) => setQuoteSubject(e.target.value)}
                          placeholder="Enter Course or Subject" 
                          className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                        />
                      </div>

                      {/* Deadline Field */}
                      <div className="text-left space-y-1.5">
                        <label htmlFor="quote-deadline" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                          Required Deadline
                        </label>
                        <div className="relative">
                          <select 
                            id="quote-deadline"
                            required
                            value={quoteDeadline}
                            onChange={(e) => setQuoteDeadline(e.target.value)}
                            className="w-full appearance-none bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-800 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition cursor-pointer"
                          >
                            <option value="" disabled>Select Deadline</option>
                            <option value="6h">Within 6 Hours (Urgent)</option>
                            <option value="12h">Within 12 Hours</option>
                            <option value="24h">Within 24 Hours</option>
                            <option value="2d">2 Days</option>
                            <option value="3d">3 - 5 Days</option>
                            <option value="7d">1 Week+</option>
                          </select>
                          <svg className="w-4 h-4 text-slate-400 pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="m6 9 6 6 6-6"/>
                          </svg>
                        </div>
                      </div>

                      {/* Centered Action Buttons */}
                      <div className="pt-3 space-y-3">
                        <button 
                          type="submit" 
                          className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-bold text-xs sm:text-sm tracking-wider uppercase py-3 sm:py-3.5 px-6 rounded-xl shadow-lg shadow-orange-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          GET FREE PRICE QUOTE
                          <span className="text-base leading-none">&rsaquo;</span>
                        </button>

                        <a
                          href={heroWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleHeroWhatsAppClick}
                          className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-bold text-xs sm:text-sm py-2.5 sm:py-3 px-5 rounded-xl border border-emerald-300 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                        >
                          <svg className="w-4 h-4 text-emerald-700 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                            <path d="M8 12h.01M12 12h.01M16 12h.01"/>
                          </svg>
                          Instant WhatsApp Pre-Filled Chat
                        </a>
                      </div>

                    </form>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* Responsive University Trust Bar (Mounts only active viewport variant) */}
          {!isSmUp ? (
            <div className="py-3 sm:py-3.5 bg-white border-t border-b border-slate-100 overflow-hidden">
              <div className="text-center mb-3 px-4">
                <span className="text-[9px] font-bold tracking-widest text-slate-600 uppercase block mb-0.5">
                  Global Academic Excellence
                </span>
                <h2 className="text-[11px] font-bold text-slate-800 tracking-tight leading-snug">
                  TRUSTED BY STUDENTS FROM LEADING UNIVERSITIES
                </h2>
              </div>

              <div dir="ltr" className="relative w-full overflow-hidden py-1">
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
                <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

                <div className="animate-marquee space-x-2 px-2">
                  {[0, 1].map((dupIdx) => (
                    <React.Fragment key={dupIdx}>
                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-sm">
                          🏛️
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Oxford</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">UK University</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center text-sm">
                          🎓
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Harvard</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">USA College</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center text-sm">
                          🏫
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Toronto</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">Canada</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm">
                          🏛️
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Sydney</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">Australia</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center text-sm">
                          🏫
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Dublin Trinity</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">Ireland</p>
                        </div>
                      </div>

                      <div className="shrink-0 w-36 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center space-x-2.5 shadow-sm">
                        <div className="w-7 h-7 shrink-0 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center text-sm">
                          🎓
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight">Auckland</p>
                          <p className="text-[8px] font-medium text-slate-600 truncate leading-tight">New Zealand</p>
                        </div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <section className="bg-gray-50 py-8 border-b border-gray-100 px-4">
              <div className="container mx-auto max-w-7xl text-center">
                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest block mb-4">
                  Trusted by high-achieving students from the world&apos;s leading universities
                </span>
                <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 text-xs text-gray-600 font-bold font-sans">
                  <span>🏛️ OXFORD UNIVERSITY</span>
                  <span>🏛️ HARVARD COLLEGE</span>
                  <span>🏛️ TORONTO CANADA</span>
                  <span>🏛️ SYDNEY UNIVERSITY</span>
                  <span>🏛️ DUBLIN TRINITY</span>
                  <span>🏛️ AUCKLAND NZ</span>
                </div>
              </div>
            </section>
          )}

          {/* Below-the-fold Pillars & Showcases (Viewport-gated lazy chunks) */}
          <div ref={pillarsSentinelRef}>
            {shouldLoadPillars ? (
              <>
                <React.Suspense
                  fallback={
                    <section
                      id="how-it-works-section"
                      className="min-h-[840px] md:min-h-[720px] bg-white border-b border-gray-100"
                      aria-hidden="true"
                    />
                  }
                >
                  <HowItWorksSection onNavigate={onNavigate} />
                </React.Suspense>

                <React.Suspense
                  fallback={
                    <section
                      id="four-pillars-section"
                      className="min-h-[720px] md:min-h-[600px] bg-white border-b border-gray-100"
                      aria-hidden="true"
                    />
                  }
                >
                  <HomeFourPillarsCards onNavigate={onNavigate} />
                </React.Suspense>
              </>
            ) : (
              <>
                <section
                  id="how-it-works-section"
                  className="min-h-[840px] md:min-h-[720px] bg-white border-b border-gray-100"
                  aria-hidden="true"
                />
                <section
                  id="four-pillars-section"
                  className="min-h-[720px] md:min-h-[600px] bg-white border-b border-gray-100"
                  aria-hidden="true"
                />
              </>
            )}
          </div>

          {/* Academic Excellence | Premium Services Showcase (Active viewport variant only) */}
          <section
            className="bg-[#fcfcfc] text-[#0a0a0a] antialiased py-10 md:py-24 border-b border-gray-100"
            id="premium-services-showcase"
          >
            <React.Suspense
              fallback={<div className="min-h-[1850px] md:min-h-[2100px]" aria-hidden="true" />}
            >
              {!isMdUp ? (
                <HomePillarsMobileShowcase
                  onNavigate={onNavigate}
                  onOpenBooking={handleOpenBooking}
                />
              ) : (
                <HomePillarsDesktopShowcase
                  onNavigate={onNavigate}
                  onOpenBooking={handleOpenBooking}
                />
              )}
            </React.Suspense>

            {pillarBookingService && (
              <React.Suspense fallback={null}>
                <PillarBookingModal
                  service={pillarBookingService}
                  onClose={() => setPillarBookingService(null)}
                  onSubmitConsult={handleSubmitPillarConsult}
                  onNavigate={onNavigate}
                />
              </React.Suspense>
            )}

            {pillarBookingToast && (
              <div className="fixed top-4 left-4 right-4 z-50 max-w-sm mx-auto bg-slate-900 text-white p-3.5 rounded-xl shadow-xl flex items-center gap-3 transition">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <strong className="block font-bold">Request Received</strong>
                  <span className="text-slate-300">An academic advisor will contact you shortly.</span>
                </div>
              </div>
            )}
          </section>

          {/* Below-the-fold sections lazy-loaded on viewport proximity */}
          <div ref={belowFoldSentinelRef}>
            {shouldLoadBelowFold ? (
              <React.Suspense
                fallback={
                  <div className="min-h-[3400px] lg:min-h-[2950px] bg-amber-50/20 border-b border-gray-100" aria-hidden="true" />
                }
              >
                <HomeBelowFoldSections
                  isMdUp={isMdUp}
                  onNavigate={onNavigate}
                  onRaisedConsult={onRaisedConsult}
                />
              </React.Suspense>
            ) : (
              <div className="min-h-[3400px] lg:min-h-[2950px] bg-amber-50/20 border-b border-gray-100" aria-hidden="true" />
            )}
          </div>

          {/* High-Value Academic Support & Free Writing Tools Hub */}
          {(() => {
            const homeBridge = getKeywordBridgeConfig('/');
            if (!homeBridge) return null;
            return (
              <SeoKeywordBridgeSection
                config={homeBridge}
                onNavigate={onNavigate}
                onRequestTopic={() => onNavigate('get-a-quote')}
                injectFaqSchema
                variant="full"
              />
            );
          })()}

          {/* Direct Academic Portals & Top Resources Internal Link Directory */}
          <section
            aria-label="Direct Academic Portals and Top Resources"
            className="bg-slate-50 border-t border-gray-200 py-10 px-4 sm:px-6 md:px-8"
          >
            <div className="container mx-auto max-w-7xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orange-700 block">
                    Direct Academic Portals &amp; Top Resources
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    Explore Verified Tutors, Study Guides &amp; Free University Calculators
                  </h2>
                </div>
                <a
                  href="/tutors"
                  onClick={(e) => {
                    if (!isModifiedAnchorClick(e)) {
                      e.preventDefault();
                      onNavigate('tutors');
                    }
                  }}
                  className="touch-target-expand text-xs font-bold text-orange-700 hover:underline shrink-0 inline-flex items-center"
                >
                  View All 500+ Tutors →
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Featured Subject Tutors</h3>
                  <ul className="space-y-1.5 text-slate-700">
                    <li><a href="/tutor/james-cook" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">James Cook — Computer Science &amp; Systems (Sydney)</a></li>
                    <li><a href="/tutor/dr-clara-stirling" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Dr. Clara Stirling — Quantitative Economics &amp; Stats</a></li>
                    <li><a href="/tutor/liam-kennedy" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Liam Kennedy, M.Sc — Applied Calculus &amp; Chemistry</a></li>
                    <li><a href="/tutor/dr-marcus-vance" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Dr. Marcus Vance — Python &amp; Machine Learning</a></li>
                    <li><a href="/tutors" className="touch-target-expand inline-block text-orange-700 font-bold hover:underline">Browse Full Tutor Directory →</a></li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Blog &amp; Academic Guides</h3>
                  <ul className="space-y-1.5 text-slate-700">
                    <li><a href="/blog" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-bold text-orange-700">Academic Knowledge Hub (/blog)</a></li>
                    <li><a href="/blog/quantitative-vs-qualitative-research-methodologies-choosing-your-thesis-paradigm" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Qualitative vs. Quantitative Methodology</a></li>
                    <li><a href="/blog/the-harvard-and-apa-7th-edition-style-manual-navigating-tricky-in-text-rules" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Harvard &amp; APA 7th Style Manual</a></li>
                    <li><a href="/blog/mastering-the-undergraduate-dissertation-5-critical-roadmap-milestones" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">5-Milestone Dissertation Roadmap</a></li>
                    <li><a href="/blog/scientific-exam-preparation-cognitive-intervals-and-active-recall-strategies" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Scientific Exam Prep &amp; Active Recall</a></li>
                    <li><a href="/blog/academic-integrity-generative-ai-and-turnitin-ethical-citation-guidelines-for-2026" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Turnitin Similarity &amp; AI Ethics Guide</a></li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Free Student Tools (70+)</h3>
                  <ul className="space-y-1.5 text-slate-700">
                    <li><a href="/tools" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-bold text-orange-700">All 70+ Free Student Tools</a></li>
                    <li><a href="/tools/academic-paraphraser" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-semibold text-slate-900">Free Grammar Check &amp; Academic Paraphraser</a></li>
                    <li><a href="/tools/math" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">27 Math &amp; Statistics Solvers</a></li>
                    <li><a href="/tools/biology" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">14 Biology &amp; Genetics Calculators</a></li>
                    <li><a href="/tools/chemistry" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">16 Chemistry &amp; Spectroscopy Tools</a></li>
                    <li><a href="/tools/citation-generator" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">APA, MLA &amp; Harvard Citation Generator</a></li>
                    <li><a href="/tools/university-grade-converter" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">GPA &amp; University Grade Converter</a></li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Global Country Portals</h3>
                  <ul className="grid grid-cols-2 gap-1.5 text-slate-700">
                    <li><a href="/online-tutoring-usa" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">USA Tutoring</a></li>
                    <li><a href="/online-tutoring-uk" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">UK Tutoring</a></li>
                    <li><a href="/online-tutoring-canada" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Canada Tutoring</a></li>
                    <li><a href="/online-tutoring-australia" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Australia Tutoring</a></li>
                    <li><a href="/online-tutoring-ireland" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Ireland Tutoring</a></li>
                    <li><a href="/online-tutoring-new-zealand" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">NZ Tutoring</a></li>
                    <li><a href="/online-tutoring-singapore" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">Singapore Tutoring</a></li>
                    <li><a href="/online-tutoring-uae" className="touch-target-expand inline-block hover:text-orange-700 hover:underline font-medium">UAE Tutoring</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== NON-HOME MARKETING SUBPAGES (LAZY CHUNK) ==================== */}
      {activeView !== 'home' && (
        <React.Suspense
          fallback={
            <div className="py-24 flex justify-center items-center text-orange-650">
              <span className="w-8 h-8 border-2 border-orange-650 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <MarketingSubpages
            activeView={activeView}
            tutors={tutors}
            blogs={blogs}
            faqs={faqs}
            onNavigate={onNavigate}
            onTutorSelect={onTutorSelect}
            onRaisedConsult={onRaisedConsult}
          />
        </React.Suspense>
      )}
    </div>
  );
}

export default React.memo(MarketingPages);
