import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  User as UserIcon,
  ChevronDown,
  ChevronRight,
  Globe,
} from 'lucide-react';
import { User, UserRole } from '../types';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import {
  ServicesDropdownPanel,
  MyUniversityMegaMenu,
  FeaturesToolsMegaMenu,
  MobileNavigationDrawer,
} from './HeaderMenus';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { submitPublicFormInquiry } from '../utils/formLeadSubmission';

interface HeaderProps {
  currentUser: User | null;
  isSessionInitialized?: boolean;
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onQuickLogin: (role: UserRole) => void;
  studentsOnline: number;
  onOpenBecomeTutor?: () => void;
}

type DesktopDropdownId = 'services' | 'universities' | 'tools' | null;

const NAV_LINKS = [
  { name: 'Home', view: 'home' },
  { name: 'Get a Quote', view: 'get-a-quote' },
  { name: 'About', view: 'about' },
  { name: 'FAQs', view: 'faqs' },
  { name: 'Contact', view: 'contact' },
  { name: 'Blog', view: 'blog' },
];

const LIVE_HEADER_TICKER_ITEMS = [
  '24/7 Academic Mentorship across UK, US, CA, AU, NZ, IE & GCC',
  '19 PhD & Master’s tutors currently active in live study rooms',
  'Avg. advisor reply time: under 2 minutes worldwide',
  'Live assignment review & instant quotation available 24/7',
];

export default function Header({
  currentUser,
  activeView,
  onNavigate,
  onLogout,
  studentsOnline,
  onOpenBecomeTutor,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DesktopDropdownId>(null);
  const [isReferModalOpen, setIsReferModalOpen] = useState(false);
  const [referCountryIso, setReferCountryIso] = useState('US');
  const [referFriendPhone, setReferFriendPhone] = useState('');
  const [referFriendPhoneFull, setReferFriendPhoneFull] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [liveStudentsOnline, setLiveStudentsOnline] = useState<number>(() =>
    Number.isFinite(studentsOnline) && studentsOnline > 0 ? studentsOnline : 84
  );
  const [tickerIndex, setTickerIndex] = useState<number>(0);
  const [isLgUp, setIsLgUp] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  const headerRef = useRef<HTMLElement | null>(null);
  const closeMenuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const lgMql = window.matchMedia('(min-width: 1024px)');
    setIsLgUp(lgMql.matches);
    const onLg = (e: MediaQueryListEvent) => setIsLgUp(e.matches);
    lgMql.addEventListener('change', onLg);
    return () => {
      lgMql.removeEventListener('change', onLg);
    };
  }, []);

  useEffect(() => {
    const stepLiveCounter = () => {
      setLiveStudentsOnline((prev) => {
        const deltas =
          prev <= 70
            ? [1, 2, 3, 4]
            : prev >= 140
            ? [-4, -3, -2, -1]
            : [-3, -2, -1, 1, 2, 3, 4];
        const delta = deltas[Math.floor(Math.random() * deltas.length)];
        return Math.max(64, Math.min(148, prev + delta));
      });
    };

    // Trigger an early update so visitors immediately see the live counter rotating
    const firstTick = window.setTimeout(stepLiveCounter, 2200);
    const countInterval = window.setInterval(stepLiveCounter, 3500);
    const tickerInterval = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_HEADER_TICKER_ITEMS.length);
    }, 5500);

    return () => {
      window.clearTimeout(firstTick);
      window.clearInterval(countInterval);
      window.clearInterval(tickerInterval);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      if (closeMenuTimerRef.current) {
        clearTimeout(closeMenuTimerRef.current);
      }
    };
  }, []);

  const cancelCloseAll = () => {
    if (closeMenuTimerRef.current) {
      clearTimeout(closeMenuTimerRef.current);
      closeMenuTimerRef.current = null;
    }
  };

  const scheduleCloseAll = () => {
    cancelCloseAll();
    closeMenuTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const openMenu = (menu: Exclude<DesktopDropdownId, null>) => {
    cancelCloseAll();
    setOpenDropdown(menu);
  };

  const toggleMenu = (menu: Exclude<DesktopDropdownId, null>) => {
    cancelCloseAll();
    setOpenDropdown((prev) => (prev === menu ? null : menu));
  };

  const closeAllDropdowns = () => {
    cancelCloseAll();
    setOpenDropdown(null);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleLinkClick = (view: string, e?: React.MouseEvent) => {
    if (e && !isModifiedAnchorClick(e)) {
      e.preventDefault();
    }
    onNavigate(view);
    setIsMenuOpen(false);
    closeAllDropdowns();
  };

  const handleReferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const friendContact = referFriendPhoneFull || referFriendPhone || 'your friend';
    void submitPublicFormInquiry({
      formName: 'Refer a Friend Form',
      studentName: currentUser?.name || 'Referrer',
      studentEmail: currentUser?.email || undefined,
      whatsappNumber: referFriendPhoneFull || referFriendPhone,
      subject: 'Header Referral Invite ($2,000 Bonus)',
      query: `Friend Phone/WhatsApp: ${friendContact}`,
    });
    setIsReferModalOpen(false);
    setReferCountryIso('US');
    setReferFriendPhone('');
    setReferFriendPhoneFull('');
    showToast(`Referral invite sent to ${friendContact}! Earn $2,000 bonus.`);
  };

  const isServicesActive =
    openDropdown === 'services' ||
    activeView === 'services' ||
    activeView.startsWith('service-');

  const isUniversitiesActive =
    openDropdown === 'universities' ||
    activeView === 'myuniversity' ||
    activeView === 'uop-hub' ||
    activeView === 'uop-ldr-531' ||
    activeView.startsWith('myuniversity-hub:') ||
    activeView.startsWith('uop-course:') ||
    activeView.startsWith('uop-subpage:') ||
    activeView.startsWith('uni-course:') ||
    activeView.startsWith('uni-subpage:');

  const isToolsActive =
    openDropdown === 'tools' ||
    activeView === 'tools' ||
    activeView.startsWith('tools/');

  const isBlogActive =
    activeView === 'blog' ||
    activeView.startsWith('blog-') ||
    activeView.startsWith('blog/');

  return (
    <>
      {/* TOP UTILITY BAR */}
      <div className="bg-slate-950 text-slate-300 text-[11px] sm:text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-between">
          {/* Live Status */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-hidden">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-white whitespace-nowrap inline-flex items-center gap-1">
              <span
                key={liveStudentsOnline}
                className="inline-block tabular-nums font-bold text-emerald-300 min-w-[2.4ch] text-right animate-fade-in"
              >
                {liveStudentsOnline}
              </span>
              <span>students online</span>
            </span>
            <span className="hidden lg:inline text-slate-600 shrink-0">|</span>
            <span
              key={tickerIndex}
              className="hidden lg:inline text-slate-400 truncate animate-fade-in"
            >
              {LIVE_HEADER_TICKER_ITEMS[tickerIndex]}
            </span>
          </div>

          {/* Direct Language Links & Account */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <nav aria-label="Language Portals" className="flex items-center gap-1 sm:gap-1.5">
              <Globe
                className="hidden sm:inline-block w-3 h-3 text-orange-400 shrink-0 mr-0.5"
                aria-hidden="true"
              />
              {[
                {
                  label: 'DE',
                  title: 'Deutsch (/de)',
                  href: '/de/online-nachhilfe',
                  view: 'localized-de',
                  activePrefixes: ['localized-de', 'services-de', 'service-de-'],
                },
                {
                  label: 'FR',
                  title: 'Français (/fr)',
                  href: '/fr/soutien-universitaire',
                  view: 'localized-fr',
                  activePrefixes: ['localized-fr', 'services-fr', 'service-fr-'],
                },
                {
                  label: 'AR',
                  title: 'العربية (/ar)',
                  href: '/ar/online-tutoring',
                  view: 'localized-ar',
                  activePrefixes: ['localized-ar', 'services-ar', 'service-ar-'],
                },
                {
                  label: 'ES',
                  title: 'Español (/es)',
                  href: '/es/services',
                  view: 'services-es',
                  activePrefixes: ['services-es', 'service-es-'],
                },
              ].map((lang) => {
                const isLangActive = lang.activePrefixes.some(
                  (p) => activeView === p || activeView.startsWith(p)
                );
                return (
                  <a
                    key={lang.label}
                    href={lang.href}
                    title={lang.title}
                    onClick={(e) => handleLinkClick(lang.view, e)}
                    className={`px-1.5 py-0.5 rounded text-[10.5px] sm:text-[11px] font-bold tracking-wide transition cursor-pointer ${
                      isLangActive
                        ? 'bg-orange-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {lang.label}
                  </a>
                );
              })}
            </nav>

            <span className="text-slate-700">|</span>

            <button
              type="button"
              onClick={() => handleLinkClick(currentUser ? 'dashboard' : 'auth')}
              className="inline-flex items-center gap-1 text-white font-semibold hover:text-orange-400 transition whitespace-nowrap cursor-pointer"
            >
              <UserIcon className="w-3 h-3 text-orange-400" />
              <span>My Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN NAVIGATION + 4-COLUMN MY UNIVERSITY MEGA-MENU */}
      <header
        ref={headerRef}
        id="main-header"
        onMouseLeave={scheduleCloseAll}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_16px_rgba(15,23,42,0.03)]"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 xl:gap-4">
          {/* 1. Brand Logo (Left) */}
          <div className="flex items-center justify-start shrink-0">
            <a
              id="logo-home-nav"
              href="/"
              onClick={(e) => handleLinkClick('home', e)}
              className="flex items-center cursor-pointer py-1 pr-1 sm:pr-2 group select-none text-left shrink-0"
            >
              <picture className="shrink-0 block aspect-[220/84] h-8 sm:h-11 lg:h-10 xl:h-12">
                <source type="image/avif" srcSet="/logo-440.avif" />
                <source
                  type="image/webp"
                  srcSet="/logo-220.webp 220w, /logo-440.webp 440w"
                  sizes="(max-width: 640px) 130px, 220px"
                />
                <img
                  src="/logo.webp"
                  alt="Uni Tutors"
                  width={220}
                  height={84}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  className="h-full w-auto aspect-[220/84] max-w-[140px] sm:max-w-[195px] lg:max-w-[165px] xl:max-w-[205px] object-contain transition-transform group-hover:scale-102"
                />
              </picture>
            </a>
          </div>

          {/* 2. Center Primary Navigation Links */}
          {isLgUp && (
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-1.5 xl:gap-3"
            >
              {/* Services Dropdown */}
              <div
                className="relative py-3 shrink-0"
                onMouseEnter={() => openMenu('services')}
              >
                <button
                  type="button"
                  id="btn-services"
                  aria-expanded={openDropdown === 'services'}
                  onClick={() => toggleMenu('services')}
                  className={`px-3 py-2 rounded-lg text-sm transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isServicesActive
                      ? 'text-[#D9531E] bg-orange-50/70 font-semibold'
                      : 'text-slate-700 font-medium hover:text-[#D9531E] hover:bg-orange-50/60'
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openDropdown === 'services'
                        ? 'rotate-180 text-[#D9531E]'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
                {openDropdown === 'services' && (
                  <ServicesDropdownPanel
                    activeView={activeView}
                    onMouseEnter={cancelCloseAll}
                    onLinkClick={(view) => handleLinkClick(view)}
                    onSwitchToUniversities={() => openMenu('universities')}
                  />
                )}
              </div>

              {/* MY UNIVERSITY 4-COLUMN MEGA-MENU TRIGGER */}
              <div
                className="static py-3 shrink-0"
                onMouseEnter={() => openMenu('universities')}
              >
                <button
                  type="button"
                  id="btn-universities"
                  aria-expanded={openDropdown === 'universities'}
                  onClick={() => toggleMenu('universities')}
                  className={`px-3 py-2 rounded-lg text-sm transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isUniversitiesActive
                      ? 'text-[#D9531E] bg-orange-50/70 font-semibold'
                      : 'text-slate-700 font-medium hover:text-[#D9531E] hover:bg-orange-50/60'
                  }`}
                >
                  <span>My University</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openDropdown === 'universities'
                        ? 'rotate-180 text-[#D9531E]'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
              </div>

              {/* FEATURES & TOOLS 4-COLUMN MEGA-MENU TRIGGER */}
              <div
                className="static py-3 shrink-0"
                onMouseEnter={() => openMenu('tools')}
              >
                <button
                  type="button"
                  id="btn-tools"
                  aria-expanded={openDropdown === 'tools'}
                  onClick={() => toggleMenu('tools')}
                  className={`px-3 py-2 rounded-lg text-sm transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isToolsActive
                      ? 'text-[#D9531E] bg-orange-50/70 font-semibold'
                      : 'text-slate-700 font-medium hover:text-[#D9531E] hover:bg-orange-50/60'
                  }`}
                >
                  <span>Features &amp; Tools</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      openDropdown === 'tools'
                        ? 'rotate-180 text-[#D9531E]'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
              </div>

              {/* Blog Link */}
              <a
                href="/blog"
                onMouseEnter={closeAllDropdowns}
                onClick={(e) => handleLinkClick('blog', e)}
                className={`px-3 py-2 rounded-lg text-sm transition whitespace-nowrap cursor-pointer ${
                  isBlogActive
                    ? 'text-[#D9531E] bg-orange-50/70 font-semibold'
                    : 'text-slate-700 font-medium hover:text-[#D9531E]'
                }`}
              >
                Blog
              </a>

              {/* Earn $2000 Pill Badge */}
              <a
                href="/earn$2000"
                onMouseEnter={closeAllDropdowns}
                onClick={(e) => handleLinkClick('earn2000', e)}
                className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold text-xs px-3.5 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Earn $2000</span>
              </a>
            </nav>
          )}

          {/* 3. Right CTA Buttons */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            {isLgUp && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    closeAllDropdowns();
                    if (onOpenBecomeTutor) onOpenBecomeTutor();
                  }}
                  className="bg-slate-100 hover:bg-slate-200/80 text-[#1B2432] font-bold text-xs xl:text-sm px-4 py-2.5 rounded-xl transition whitespace-nowrap cursor-pointer"
                >
                  Become a Tutor
                </button>
                <a
                  href="/tutors"
                  onClick={(e) => handleLinkClick('tutors', e)}
                  className="bg-[#D9531E] hover:bg-[#b84315] text-white font-bold text-xs xl:text-sm px-4 xl:px-5 py-2.5 rounded-xl shadow-sm transition inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <span>Find a Tutor</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              </>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            {!isLgUp && (
              <div className="flex lg:hidden items-center gap-1.5 sm:gap-2">
                <a
                  href="/earn$2000"
                  onClick={(e) => handleLinkClick('earn2000', e)}
                  className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer shadow-xs transition"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Earn $2000
                </a>
                <button
                  id="mob-nav-menu-toggle"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-expanded={isMenuOpen}
                  className="text-slate-750 p-2 sm:p-2.5 rounded-xl hover:bg-gray-100 transition-colors min-w-[40px] sm:min-w-[44px] min-h-[40px] sm:min-h-[44px] flex items-center justify-center cursor-pointer shadow-xs border border-slate-200 bg-white"
                  aria-label="Toggle navigation menu"
                >
                  {isMenuOpen ? (
                    <X className="w-5 h-5 sm:w-6 sm:h-6 text-[#D9531E]" />
                  ) : (
                    <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-slate-800" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FULL-WIDTH 4-COLUMN MY UNIVERSITY & COURSEWORK MEGA-MENU */}
        {isLgUp && openDropdown === 'universities' && (
          <MyUniversityMegaMenu
            onMouseEnter={cancelCloseAll}
            onLinkClick={(view) => handleLinkClick(view)}
          />
        )}

        {/* FULL-WIDTH 4-COLUMN FEATURES & TOOLS MEGA-MENU (ALL 82 FREE TOOLS) */}
        {isLgUp && openDropdown === 'tools' && (
          <FeaturesToolsMegaMenu
            activeView={activeView}
            onMouseEnter={cancelCloseAll}
            onLinkClick={(view) => handleLinkClick(view)}
          />
        )}

        {/* Mobile Drawer */}
        {isMenuOpen && !isLgUp && (
          <MobileNavigationDrawer
            activeView={activeView}
            currentUser={currentUser}
            navLinks={NAV_LINKS}
            onLinkClick={(view) => handleLinkClick(view)}
            onLogout={onLogout}
            onCloseMenu={() => setIsMenuOpen(false)}
            onOpenBecomeTutor={onOpenBecomeTutor}
          />
        )}
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Refer Your Friend Modal */}
      {isReferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-7 sm:p-8 shadow-2xl border border-slate-100 text-left">
            <button
              type="button"
              onClick={() => setIsReferModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
            >
              &times;
            </button>

            <div className="text-center mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold uppercase tracking-wide">
                Earn Up To $2,000
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
                Refer Your Friend
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Share University Tutors with classmates and earn cash rewards for every completed
                session.
              </p>
            </div>

            <form onSubmit={handleReferSubmit} className="space-y-4">
              <div className="text-center space-y-1">
                <label
                  htmlFor="refer-your-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Your Name
                </label>
                <input
                  id="refer-your-name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className="w-full text-center bg-slate-100/95 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 px-4 py-3 rounded-xl border border-transparent focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition"
                />
              </div>

              <div className="text-center space-y-1">
                <label
                  htmlFor="refer-your-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Your Email
                </label>
                <input
                  id="refer-your-email"
                  type="email"
                  required
                  placeholder="you@university.edu"
                  className="w-full text-center bg-slate-100/95 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 px-4 py-3 rounded-xl border border-transparent focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="refer-friend-phone"
                  className="block text-center text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Friend&rsquo;s Phone / WhatsApp
                </label>
                <CountryCodePhoneInput
                  id="refer-friend-phone"
                  countryIso={referCountryIso}
                  value={referFriendPhone}
                  onChange={(local, full, country) => {
                    setReferFriendPhone(local);
                    setReferFriendPhoneFull(full);
                    setReferCountryIso(country.iso);
                  }}
                  onCountryChange={(country, full) => {
                    setReferCountryIso(country.iso);
                    setReferFriendPhoneFull(full);
                  }}
                  placeholder="Friend's phone number"
                  required
                  size="md"
                  variant="emerald"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 px-5 rounded-xl shadow-md shadow-emerald-600/20 transition mt-2 cursor-pointer"
              >
                Send Referral Invite &amp; Claim Link
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
