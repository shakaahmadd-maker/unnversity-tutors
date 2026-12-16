import React, { useState, useRef } from 'react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { submitPublicFormInquiry } from '../utils/formLeadSubmission';

interface Earn2000PageProps {
  onNavigate?: (view: string) => void;
}

interface LeaderboardRow {
  id: string;
  count: number;
  earn: string;
  badge: string;
  color: string;
  rank: string;
}

const LEADERBOARD_DATA: Record<'current' | 'last', LeaderboardRow[]> = {
  current: [
    {
      id: '#UT-19383',
      count: 58,
      earn: '$1,387.34',
      badge: '🏆 No.1 Earning',
      color: 'text-amber-600',
      rank: 'Top Earner',
    },
    {
      id: '#UT-19629',
      count: 42,
      earn: '$963.50',
      badge: '🥈 No.2 Earning',
      color: 'text-slate-500',
      rank: 'Ranked No.2',
    },
    {
      id: '#UT-19619',
      count: 34,
      earn: '$745.25',
      badge: '🥉 No.3 Earning',
      color: 'text-amber-700',
      rank: 'Ranked No.3',
    },
  ],
  last: [
    {
      id: '#UT-18910',
      count: 71,
      earn: '$1,792.00',
      badge: '🏆 No.1 Earning',
      color: 'text-amber-600',
      rank: 'Top Earner',
    },
    {
      id: '#UT-19383',
      count: 52,
      earn: '$1,240.80',
      badge: '🥈 No.2 Earning',
      color: 'text-slate-500',
      rank: 'Ranked No.2',
    },
    {
      id: '#UT-19104',
      count: 39,
      earn: '$895.40',
      badge: '🥉 No.3 Earning',
      color: 'text-amber-700',
      rank: 'Ranked No.3',
    },
  ],
};

export default function Earn2000Page({ onNavigate: _onNavigate }: Earn2000PageProps) {
  // Hero signup form state
  const [heroName, setHeroName] = useState('');
  const [heroEmail, setHeroEmail] = useState('');
  const [heroCountryIso, setHeroCountryIso] = useState('US');
  const [heroPhone, setHeroPhone] = useState('');

  // Bottom signup form state
  const [bottomName, setBottomName] = useState('');
  const [bottomEmail, setBottomEmail] = useState('');
  const [bottomCountryIso, setBottomCountryIso] = useState('US');
  const [bottomPhone, setBottomPhone] = useState('');

  // Calculator state
  const [calcCount, setCalcCount] = useState<number>(100);
  const [calcRate, setCalcRate] = useState<number>(0.1);

  // Leaderboard period state
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<'current' | 'last'>('current');

  // Generated Referral Success Modal state
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [welcomePartnerText, setWelcomePartnerText] = useState(
    'Your affiliate account is active. Share your unique link below to give friends 10% off and earn up to 15% commission:'
  );
  const [generatedRefLink, setGeneratedRefLink] = useState('https://university-tutors.com/?ref=UT8842');

  // Toast notification state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const refInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3200);
  };

  const adjustReferrals = (delta: number) => {
    setCalcCount((prev) => Math.max(1, Math.min(5000, (prev || 0) + delta)));
  };

  const avgOrder = 70;
  const safeCount = Math.max(0, calcCount || 0);
  const totalOrderVal = safeCount * avgOrder;
  const monthlyEarning = Math.round(totalOrderVal * calcRate);

  const handleAffiliateSignup = (e: React.FormEvent, source: 'hero' | 'footer') => {
    e.preventDefault();
    const rawName = source === 'hero' ? heroName : bottomName;
    const rawEmail = source === 'hero' ? heroEmail : bottomEmail;
    const rawPhone = source === 'hero' ? heroPhone : bottomPhone;
    const name = rawName.trim() || 'Partner';
    const cleanCode = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'PARTNER';
    const randomNum = Math.floor(100 + Math.random() * 900);
    const refLink = `https://university-tutors.com/?ref=${cleanCode}${randomNum}`;

    void submitPublicFormInquiry({
      formName: 'Earn $2,000 Partner Signup',
      sourcePage: '/earn$2000',
      studentName: name,
      studentEmail: rawEmail,
      whatsappNumber: rawPhone,
      subject: `Affiliate Partner Signup (${source === 'hero' ? 'Hero Form' : 'Footer Form'})`,
      query: `Generated Referral Link: ${refLink}`,
    });

    setWelcomePartnerText(
      `Hi ${name}! Your university-tutors.com affiliate link is ready. Share it with classmates to give them 10% off and earn up to 15% recurring commission.`
    );
    setGeneratedRefLink(refLink);

    if (source === 'hero') {
      setHeroName('');
      setHeroEmail('');
      setHeroCountryIso('US');
      setHeroPhone('');
    } else {
      setBottomName('');
      setBottomEmail('');
      setBottomCountryIso('US');
      setBottomPhone('');
    }

    setIsSuccessModalOpen(true);
  };

  const copyReferralLink = () => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(generatedRefLink).then(
        () => showToast('Referral link copied to clipboard!'),
        () => {
          if (refInputRef.current) {
            refInputRef.current.select();
            refInputRef.current.setSelectionRange(0, 99999);
            document.execCommand('copy');
          }
          showToast('Referral link copied to clipboard!');
        }
      );
    } else if (refInputRef.current) {
      refInputRef.current.select();
      refInputRef.current.setSelectionRange(0, 99999);
      document.execCommand('copy');
      showToast('Referral link copied to clipboard!');
    }
  };

  const scrollToHeroSignup = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('hero-signup');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const leaderboardRows = LEADERBOARD_DATA[leaderboardPeriod];

  return (
    <div className="bg-white text-slate-900 antialiased selection:bg-orange-100 selection:text-orange-900">
      {/* 1. HERO SECTION */}
      <section
        id="hero-signup"
        className="relative overflow-hidden bg-gradient-to-br from-orange-50/70 via-white to-slate-100/80 pt-14 pb-20 lg:pt-20 lg:pb-24 border-b border-slate-100"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-orange-200/25 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-extrabold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
            university-tutors.com Partner Program
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 tracking-tight leading-[1.12] max-w-3xl mx-auto">
            Earn Up to <span className="text-orange-600">$2,000/Month</span> as a University Tutors Partner
          </h1>

          {/* Subtitle */}
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
            Share your personal referral link with classmates and contacts. They get{' '}
            <strong className="text-slate-900">10% off</strong> their first booking, and you earn up to{' '}
            <strong className="text-orange-600">15% recurring commission</strong>.
          </p>

          {/* Centered Slate Sign-Up Box */}
          <div className="mt-10 max-w-md mx-auto bg-slate-800/95 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl shadow-slate-900/15 border border-slate-700">
            <div className="mb-4 text-center">
              <h2 className="text-xl font-extrabold text-white tracking-tight">Become an Affiliate</h2>
              <p className="text-xs text-slate-300 mt-1">
                Create your free partner account • Get your referral link in 10 seconds
              </p>
            </div>
            <form onSubmit={(e) => handleAffiliateSignup(e, 'hero')} className="space-y-3.5">
              <div>
                <label htmlFor="hero-name" className="sr-only">
                  Enter Your Name
                </label>
                <input
                  id="hero-name"
                  type="text"
                  required
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                  placeholder="Enter Your Name"
                  className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium px-4 py-3.5 rounded-xl border border-transparent focus:border-orange-400 focus:ring-4 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="hero-email" className="sr-only">
                  Enter Email ID
                </label>
                <input
                  id="hero-email"
                  type="email"
                  required
                  value={heroEmail}
                  onChange={(e) => setHeroEmail(e.target.value)}
                  placeholder="Enter Email ID"
                  className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium px-4 py-3.5 rounded-xl border border-transparent focus:border-orange-400 focus:ring-4 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>

              {/* Country Code + Contact Number */}
              <div>
                <label htmlFor="hero-phone" className="sr-only">
                  Enter Your Contact
                </label>
                <CountryCodePhoneInput
                  id="hero-phone"
                  countryIso={heroCountryIso}
                  value={heroPhone}
                  onChange={(local, _full, country) => {
                    setHeroPhone(local);
                    setHeroCountryIso(country.iso);
                  }}
                  onCountryChange={(country) => setHeroCountryIso(country.iso)}
                  placeholder="Enter Your Contact"
                  required
                  size="md"
                  variant="default"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold text-sm tracking-wide py-3.5 px-6 rounded-xl shadow-lg shadow-orange-600/30 transition transform active:scale-[0.99] cursor-pointer"
              >
                Become an Affiliate
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. WHY BECOME AN AFFILIATE? (6-Card 2x3 Grid) */}
      <section id="benefits" className="bg-slate-50/90 py-20 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Why Become an Affiliate?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Becoming an academic affiliate with <strong className="text-slate-800">university-tutors.com</strong>{' '}
              opens unparalleled earning opportunities for you. Our processes are simple, transparent, and
              student-friendly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {/* Card 1: Lucrative Commissions */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <circle cx="12" cy="12" r="3" />
                    <path d="M6 12h.01M18 12h.01" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Lucrative Commissions</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your referral gets an instant <strong className="text-slate-800">10% discount</strong> on their first
                tutoring or assignment order, and you earn up to{' '}
                <strong className="text-orange-600">15% commission</strong> on every completed booking.
              </p>
            </div>

            {/* Card 2: It is Free */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="m16 11 2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">It is 100% Free</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                You only need to sign up and activate your affiliate partner link for{' '}
                <strong className="text-slate-800">university-tutors.com</strong>. Zero sign-up fees, zero hidden
                charges, and instant dashboard access.
              </p>
            </div>

            {/* Card 3: Easy Payments */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Easy One-Click Payments</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Request your affiliate earnings with a single click via{' '}
                <strong className="text-slate-800">PayPal, Wise, or direct bank transfer</strong> with reliable monthly
                payouts—or apply credits toward your own sessions.
              </p>
            </div>

            {/* Card 4: Multiple Channels for Referral Invites */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" x2="12" y1="2" y2="15" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Multiple Channels for Referral Invites</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Invite classmates and friends effortlessly via{' '}
                <strong className="text-slate-800">WhatsApp, social media, SMS, or email</strong>. Every click and
                conversion is tracked automatically in real time.
              </p>
            </div>

            {/* Card 5: Recurring Incomes */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Recurring Lifetime Incomes</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                If your friend books a <strong className="text-slate-800">$100 session</strong>, you earn{' '}
                <strong className="text-orange-600">$10–$15</strong>. Every single time that friend returns throughout
                their semester for more sessions, you earn again automatically.
              </p>
            </div>

            {/* Card 6: Easy Reports */}
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-200 transition">
              <div className="flex items-center gap-4 mb-3.5">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <line x1="18" x2="18" y1="20" y2="10" />
                    <line x1="12" x2="12" y1="20" y2="4" />
                    <line x1="6" x2="6" y1="20" y2="14" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Easy Real-Time Reports</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Generate detailed referral analytics and download monthly payout statements directly from your partner
                dashboard or have them emailed to you automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW AFFILIATE MARKETING PROGRAM WORKS (5-Step Zig-Zag Flow) */}
      <section id="how-it-works" className="bg-white py-20 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How Affiliate Marketing Program Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Access your referral tools from the left sidebar inside your portal — follow these 5 simple steps to start
              earning:
            </p>
          </div>

          {/* Desktop Zig-Zag 5-Step Flow */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-4 items-start relative">
            {/* Step 1 (Top) */}
            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 rounded-full bg-white border-2 border-slate-900 shadow-lg flex items-center justify-center text-orange-600 group-hover:border-orange-600 group-hover:scale-105 transition">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </div>
              <span className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">Step 01</span>
              <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug max-w-[190px]">
                Invite using phone number or email with your unique referral link.
              </p>
            </div>

            {/* Step 2 (Lowered on Desktop) */}
            <div className="flex flex-col items-center text-center md:mt-20 group relative">
              <svg
                className="hidden md:block absolute -left-12 -top-10 w-16 h-16 text-slate-400 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
              >
                <path
                  d="M4 8 C 8 42, 34 54, 56 54"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <polygon points="55,50 61,54 55,58" fill="currentColor" />
              </svg>
              <div className="w-20 h-20 rounded-full bg-white border-2 border-slate-900 shadow-lg flex items-center justify-center text-slate-900 group-hover:border-orange-600 group-hover:text-orange-600 group-hover:scale-105 transition">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <span className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">Step 02</span>
              <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug max-w-[190px]">
                Your referral signs up on university-tutors.com using your link.
              </p>
            </div>

            {/* Step 3 (Top) */}
            <div className="flex flex-col items-center text-center group relative">
              <svg
                className="hidden md:block absolute -left-12 top-12 w-16 h-16 text-slate-400 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
              >
                <path
                  d="M4 54 C 10 20, 34 8, 56 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <polygon points="55,4 61,8 55,12" fill="currentColor" />
              </svg>
              <div className="w-20 h-20 rounded-full bg-white border-2 border-slate-900 shadow-lg flex items-center justify-center text-orange-600 group-hover:border-orange-600 group-hover:scale-105 transition">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" x2="7.01" y1="7" y2="7" />
                </svg>
              </div>
              <span className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">Step 03</span>
              <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug max-w-[190px]">
                Your friend automatically gets a <strong className="text-slate-900">10% flat discount</strong>.
              </p>
            </div>

            {/* Step 4 (Lowered on Desktop) */}
            <div className="flex flex-col items-center text-center md:mt-20 group relative">
              <svg
                className="hidden md:block absolute -left-12 -top-10 w-16 h-16 text-slate-400 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
              >
                <path
                  d="M4 8 C 8 42, 34 54, 56 54"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <polygon points="55,50 61,54 55,58" fill="currentColor" />
              </svg>
              <div className="w-20 h-20 rounded-full bg-white border-2 border-slate-900 shadow-lg flex items-center justify-center text-slate-900 group-hover:border-orange-600 group-hover:text-orange-600 group-hover:scale-105 transition">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
                  <path d="M12 18V6" />
                </svg>
              </div>
              <span className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">Step 04</span>
              <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug max-w-[190px]">
                Your friend completes payment and you earn{' '}
                <strong className="text-orange-600">10%–15% commission</strong>.
              </p>
            </div>

            {/* Step 5 (Top) */}
            <div className="flex flex-col items-center text-center group relative">
              <svg
                className="hidden md:block absolute -left-12 top-12 w-16 h-16 text-slate-400 pointer-events-none"
                viewBox="0 0 64 64"
                fill="none"
              >
                <path
                  d="M4 54 C 10 20, 34 8, 56 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <polygon points="55,4 61,8 55,12" fill="currentColor" />
              </svg>
              <div className="w-20 h-20 rounded-full bg-white border-2 border-slate-900 shadow-lg flex items-center justify-center text-emerald-600 group-hover:border-orange-600 group-hover:scale-105 transition">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                  <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                </svg>
              </div>
              <span className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">Step 05</span>
              <p className="mt-1 text-sm font-semibold text-slate-700 leading-snug max-w-[205px]">
                Transfer earnings to PayPal or bank in one click monthly, or use toward your own sessions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE EARNINGS CALCULATOR */}
      <section id="calculator" className="bg-[#236477] text-white py-20 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        ></div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Check How Much Can You Earn</h2>
          <p className="mt-2 text-sm text-cyan-100/90">
            Adjust the monthly assignment &amp; tutoring referrals below to calculate your monthly recurring payout
          </p>

          {/* 3 Calculator Boxes */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            {/* Box 1: No. of Referrals Stepper */}
            <div>
              <label htmlFor="calc-count" className="block text-xs sm:text-sm font-semibold text-cyan-100 mb-2.5">
                No. of Assignments / Sessions Referred in a Month
              </label>
              <div className="flex items-stretch h-14 rounded-xl overflow-hidden border border-cyan-500/40 bg-[#1B4F5E] shadow-inner">
                <button
                  type="button"
                  onClick={() => adjustReferrals(-5)}
                  aria-label="Decrease referrals"
                  className="w-14 bg-[#16424F] hover:bg-[#113540] text-white font-extrabold text-xl transition flex items-center justify-center cursor-pointer"
                >
                  &minus;
                </button>
                <input
                  id="calc-count"
                  type="number"
                  min={1}
                  max={5000}
                  value={calcCount}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    setCalcCount(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(5000, parsed)));
                  }}
                  className="w-full bg-transparent text-center text-white font-extrabold text-lg focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustReferrals(5)}
                  aria-label="Increase referrals"
                  className="w-14 bg-[#16424F] hover:bg-[#113540] text-white font-extrabold text-xl transition flex items-center justify-center cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Box 2: Commission Tier */}
            <div>
              <label htmlFor="calc-rate" className="block text-xs sm:text-sm font-semibold text-cyan-100 mb-2.5">
                Commission Tier{' '}
                <span
                  title="10% starter tier, 15% when referring 150+ sessions/month"
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/20 text-[10px] cursor-help"
                >
                  ?
                </span>
              </label>
              <div className="h-14 rounded-xl border border-cyan-500/40 bg-[#1B4F5E] flex items-center justify-center px-4">
                <select
                  id="calc-rate"
                  value={calcRate}
                  onChange={(e) => setCalcRate(parseFloat(e.target.value) || 0.1)}
                  className="w-full bg-transparent text-center text-white font-extrabold text-lg focus:outline-none cursor-pointer"
                >
                  <option value={0.1} className="bg-slate-900">
                    10% (Standard Tier)
                  </option>
                  <option value={0.15} className="bg-slate-900">
                    15% (Pro Partner Tier)
                  </option>
                </select>
              </div>
            </div>

            {/* Box 3: Total Order Value */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-cyan-100 mb-2.5">
                Assignment Value ($70 USD avg. per order)
              </label>
              <div className="h-14 rounded-xl border border-cyan-500/40 bg-[#1B4F5E] flex items-center justify-center px-4">
                <span id="calc-total-value" className="text-lg font-extrabold text-white">
                  {totalOrderVal.toLocaleString()} USD
                </span>
              </div>
            </div>
          </div>

          {/* Result Output Display */}
          <div className="mt-10 pt-8 border-t border-white/15">
            <p className="text-sm font-semibold text-cyan-100 flex items-center justify-center gap-1.5">
              Your Monthly Earning
              <span
                title="Paid monthly via PayPal, Wise, or Bank Transfer"
                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/20 text-[10px] cursor-help"
              >
                ?
              </span>
            </p>
            <div className="mt-2 inline-block">
              <p id="calc-earning" className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                {monthlyEarning.toLocaleString()} USD
              </p>
              <div className="h-1 w-full bg-orange-500 rounded-full mt-2"></div>
            </div>

            <div className="mt-8">
              <a
                href="#hero-signup"
                onClick={scrollToHeroSignup}
                className="inline-flex items-center gap-2 bg-white hover:bg-orange-50 text-orange-600 font-extrabold text-sm sm:text-base px-8 py-4 rounded-xl shadow-xl transition"
              >
                Become an Affiliate
                <span>&rsaquo;</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TOP PARTNERS LEADERBOARD & WALLET PREVIEW */}
      <section id="leaderboard" className="bg-slate-50 py-20 border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Portal Wallet Preview Strip */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:px-8 sm:py-5 mb-12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-8 text-sm">
              <div>
                <span className="text-slate-500 font-medium">Sample Partner Total Earning:</span>
                <span className="font-extrabold text-emerald-600 ml-1">$1,767.73</span>
              </div>
              <span className="hidden sm:inline text-slate-200">|</span>
              <div>
                <span className="text-slate-500 font-medium">Wallet Balance:</span>
                <span className="font-bold text-slate-900 ml-1">$167.25</span>
              </div>
              <span className="hidden sm:inline text-slate-200">|</span>
              <div>
                <span className="text-slate-500 font-medium">Referral Balance:</span>
                <span className="font-bold text-slate-900 ml-1">$245.33</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast('Cash back & payout requests are processed within 24 hours once signed in!')
              }
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-sm transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect width="20" height="12" x="2" y="6" rx="2" />
                <circle cx="12" cy="12" r="2" />
              </svg>
              Request Cash Back
            </button>
          </div>

          {/* Leaderboard Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg shadow-slate-200/40 p-6 sm:p-10">
            <div className="text-center max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center mx-auto mb-3 shadow-sm">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                See Our Top Partners
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-500">
                Become an active member of the <strong className="text-slate-700">university-tutors.com</strong>{' '}
                affiliate program and earn monthly leaderboard bonuses.
              </p>
            </div>

            {/* Month Filter */}
            <div className="mt-6 flex justify-end">
              <select
                id="leaderboard-month"
                value={leaderboardPeriod}
                onChange={(e) => setLeaderboardPeriod(e.target.value as 'current' | 'last')}
                aria-label="Select Month"
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl focus:outline-none focus:border-orange-400 cursor-pointer"
              >
                <option value="current">Current Month</option>
                <option value="last">Last Month</option>
              </select>
            </div>

            {/* Leaderboard Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Partner ID</th>
                    <th className="py-3.5 px-4">Sessions Referred</th>
                    <th className="py-3.5 px-4">Total Earnings</th>
                    <th className="py-3.5 px-4">Top Earners Recognition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {leaderboardRows.map((row) => (
                    <tr key={`${leaderboardPeriod}-${row.id}`} className="hover:bg-orange-50/30 transition">
                      <td className="py-4 px-4 font-bold text-slate-700">{row.id}</td>
                      <td className="py-4 px-4 font-semibold text-slate-600">{row.count}</td>
                      <td className="py-4 px-4 font-extrabold text-slate-900 text-base">{row.earn}</td>
                      <td className="py-4 px-4">
                        <div className={`flex items-center gap-2 font-extrabold ${row.color}`}>
                          <span>{row.badge}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          <span className="text-orange-600 font-bold">Congratulations!</span> {row.rank} this month.
                        </p>
                        <span className="text-[11px] text-slate-400">— Team University Tutors</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM INLINE SIGN-UP CTA */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            What Are You Thinking? Sign Up and Start Referring Today
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Students across the UK, US, Canada, Australia, and GCC rely on{' '}
            <strong className="text-slate-800">university-tutors.com</strong> every day. Profit by being the one to
            introduce them to vetted 1-on-1 academic mentors.
          </p>

          {/* Horizontal 3-Input Sign-Up Form */}
          <form
            onSubmit={(e) => handleAffiliateSignup(e, 'footer')}
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-left"
          >
            <div>
              <label htmlFor="bottom-name" className="sr-only">
                Enter Your Name
              </label>
              <input
                id="bottom-name"
                type="text"
                required
                value={bottomName}
                onChange={(e) => setBottomName(e.target.value)}
                placeholder="Enter Your Name"
                className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-4 py-3.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 focus:outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="bottom-email" className="sr-only">
                Enter Email ID
              </label>
              <input
                id="bottom-email"
                type="email"
                required
                value={bottomEmail}
                onChange={(e) => setBottomEmail(e.target.value)}
                placeholder="Enter Email ID"
                className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-4 py-3.5 rounded-xl border border-slate-300 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 focus:outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="bottom-phone" className="sr-only">
                Enter Your Contact
              </label>
              <CountryCodePhoneInput
                id="bottom-phone"
                countryIso={bottomCountryIso}
                value={bottomPhone}
                onChange={(local, _full, country) => {
                  setBottomPhone(local);
                  setBottomCountryIso(country.iso);
                }}
                onCountryChange={(country) => setBottomCountryIso(country.iso)}
                placeholder="Enter Your Contact"
                required
                size="md"
                variant="default"
              />
            </div>

            <div className="md:col-span-3 text-center mt-4">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-orange-600 text-orange-600 hover:text-white border-2 border-orange-500 font-extrabold text-sm px-9 py-3.5 rounded-xl shadow-sm transition cursor-pointer"
              >
                Become an Affiliate
                <span>&rsaquo;</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Generated Referral Link Modal */}
      {isSuccessModalOpen && (
        <div
          id="referral-success-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
        >
          <div className="relative w-full max-w-md bg-white rounded-3xl p-7 sm:p-8 shadow-2xl border border-slate-100 text-center">
            <button
              type="button"
              onClick={() => setIsSuccessModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
            >
              &times;
            </button>

            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4 text-2xl">
              ✓
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Welcome to the Partner Portal!</h3>
            <p className="text-sm text-slate-600 mt-1.5">{welcomePartnerText}</p>

            <div className="mt-5 bg-slate-100 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
              <input
                ref={refInputRef}
                id="generated-ref-link"
                type="text"
                readOnly
                value={generatedRefLink}
                className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
              />
              <button
                type="button"
                onClick={copyReferralLink}
                className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shrink-0 transition cursor-pointer"
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          id="earn2000-toast"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2.5"
        >
          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
