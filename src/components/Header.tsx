import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
  MessageCircle,
} from 'lucide-react';
import { User, UserRole } from '../types';
import { resolveDedicatedServiceRoute, isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import { SUPPORTED_COUNTRIES } from '../data/supportedCountries';
import {
  ServicesDropdownPanel,
  ToolsDropdownPanel,
  MobileNavigationDrawer,
} from './HeaderMenus';
import PWAInstallButton from './PWAInstallButton';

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

const NAV_LINKS = [
  { name: 'Home', view: 'home' },
  { name: 'Get a Quote', view: 'get-a-quote' },
  { name: 'About', view: 'about' },
  { name: 'FAQs', view: 'faqs' },
  { name: 'Contact', view: 'contact' },
  { name: 'Blog', view: 'blog' },
];

export default function Header({
  currentUser,
  isSessionInitialized = true,
  activeView,
  onNavigate,
  onLogout,
  studentsOnline,
  onOpenBecomeTutor,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false);
  const [isMdUp, setIsMdUp] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 768px)').matches
      : true
  );
  const [isLgUp, setIsLgUp] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mdMql = window.matchMedia('(min-width: 768px)');
    const lgMql = window.matchMedia('(min-width: 1024px)');
    setIsMdUp(mdMql.matches);
    setIsLgUp(lgMql.matches);
    const onMd = (e: MediaQueryListEvent) => setIsMdUp(e.matches);
    const onLg = (e: MediaQueryListEvent) => setIsLgUp(e.matches);
    mdMql.addEventListener('change', onMd);
    lgMql.addEventListener('change', onLg);
    return () => {
      mdMql.removeEventListener('change', onMd);
      lgMql.removeEventListener('change', onLg);
    };
  }, []);

  const handleLinkClick = (view: string) => {
    onNavigate(view);
    setIsMenuOpen(false);
    setIsServicesDropdownOpen(false);
    setIsToolsDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100/60" id="main-header">
      {/* Top Banner with Online Counter & Brand Promise */}
      <div className="bg-gray-900 text-white text-[11px] font-mono py-1.5 px-3 sm:px-4 z-50">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-4 w-full justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 overflow-x-auto no-scrollbar whitespace-nowrap">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block shrink-0"></span>
              <span>{studentsOnline} students online</span>
            </div>
            {isMdUp && (
              <>
                <span className="hidden md:inline text-gray-500 shrink-0">|</span>
                <div className="hidden md:flex items-center gap-1.5 text-gray-200 shrink-0">
                  <span className="text-gray-300">🔥 Regional Online Tutoring:</span>
                  {SUPPORTED_COUNTRIES.map((c) => (
                    <a
                      key={c.slug}
                      id={`header-country-${c.slug}`}
                      href={`/online-tutoring-${c.slug}`}
                      title={`Online Tutoring in ${c.fullName} (${c.currencyCode})`}
                      onClick={(e) => {
                        if (!isModifiedAnchorClick(e)) {
                          e.preventDefault();
                          handleLinkClick(`online-tutoring-${c.slug}`);
                        }
                      }}
                      className="hover:text-orange-400 hover:underline cursor-pointer text-[10px] font-sans px-1 shrink-0"
                    >
                      {c.countryCode === 'US' ? 'USA' : c.countryCode === 'GB' ? 'UK' : c.countryCode === 'AE' ? 'UAE' : c.countryCode} {c.flag}
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-gray-300 shrink-0 text-[10px]">
              <span>🌐 Language:</span>
              <a
                href="/"
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    handleLinkClick('home');
                  }
                }}
                className="hover:text-white underline"
              >
                EN
              </a>
              <span>|</span>
              <a
                href="/de/online-nachhilfe"
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    handleLinkClick('localized-de');
                  }
                }}
                className="hover:text-white underline"
              >
                Deutsch
              </a>
              <span>|</span>
              <a
                href="/fr/soutien-universitaire"
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    handleLinkClick('localized-fr');
                  }
                }}
                className="hover:text-white underline"
              >
                Français
              </a>
              <span>|</span>
              <a
                href="/ar/online-tutoring"
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    handleLinkClick('localized-ar');
                  }
                }}
                className="hover:text-white underline"
              >
                العربية
              </a>
            </div>

            <a
              id="header-whatsapp-fast-track-btn"
              href="/whatsapp"
              rel="nofollow"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  handleLinkClick('whatsapp');
                }
              }}
              className="touch-target-expand flex items-center gap-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 hover:text-white px-2.5 py-0.5 rounded border border-emerald-700/60 transition-colors font-sans font-semibold text-[11px] cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>WhatsApp (24/7)</span>
            </a>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-5 xl:px-8 max-w-7xl">
        <div className="flex h-16 lg:h-20 items-center justify-between gap-3 xl:gap-6">
          {/* Logo Brand Identity */}
          <a
            id="logo-home-nav"
            href="/"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                handleLinkClick('home');
              }
            }}
            className="flex items-center cursor-pointer py-1 pr-2 min-h-[44px] group select-none text-left shrink-0"
          >
            <picture className="shrink-0 block aspect-[220/84] h-9 sm:h-11 lg:h-10 xl:h-12">
              <source type="image/avif" srcSet="/logo-440.avif" />
              <source
                type="image/webp"
                srcSet="/logo-220.webp 220w, /logo-440.webp 440w"
                sizes="(max-width: 640px) 140px, 220px"
              />
              <img
                src="/logo.webp"
                alt="Uni Tutors"
                width={220}
                height={84}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="h-full w-auto aspect-[220/84] max-w-[165px] sm:max-w-[195px] lg:max-w-[165px] xl:max-w-[210px] object-contain transition-transform group-hover:scale-102"
              />
            </picture>
          </a>

          {/* Desktop Navigation Links */}
          {isLgUp && (
            <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 shrink-0">
              <a
                id="nav-home"
                href="/"
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    handleLinkClick('home');
                  }
                }}
                className={`text-[13px] xl:text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center min-h-[44px] ${
                  activeView === 'home'
                    ? 'text-orange-650 border-b-2 border-orange-650'
                    : 'text-gray-700 hover:text-orange-650'
                }`}
              >
                Home
              </a>

              {/* Services Dropdown */}
              <div
                className="relative group shrink-0"
                onMouseLeave={() => setIsServicesDropdownOpen(false)}
              >
                <button
                  type="button"
                  id="nav-services-dropdown"
                  aria-expanded={isServicesDropdownOpen}
                  aria-haspopup="menu"
                  onClick={() => setIsServicesDropdownOpen(!isServicesDropdownOpen)}
                  onMouseEnter={() => {
                    setIsServicesDropdownOpen(true);
                  }}
                  className={`text-[13px] xl:text-sm font-semibold tracking-wide transition-colors cursor-pointer flex items-center gap-1 min-h-[44px] whitespace-nowrap shrink-0 ${
                    activeView === 'services' ||
                    Boolean(resolveDedicatedServiceRoute(activeView)) ||
                    activeView === 'specialized-service' ||
                    activeView.startsWith('assignment-guidance') ||
                    activeView.startsWith('coursework-tutoring') ||
                    activeView.startsWith('writing-tutoring')
                      ? 'text-orange-650 border-b-2 border-orange-650'
                      : 'text-gray-700 hover:text-orange-650'
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>

                {isServicesDropdownOpen && (
                  <ServicesDropdownPanel
                    activeView={activeView}
                    onLinkClick={handleLinkClick}
                  />
                )}
              </div>

              {/* Free Tools Dropdown */}
              <div
                className="relative group shrink-0"
                onMouseLeave={() => setIsToolsDropdownOpen(false)}
              >
                <button
                  type="button"
                  id="nav-tools-dropdown"
                  aria-expanded={isToolsDropdownOpen}
                  aria-haspopup="menu"
                  onClick={() => setIsToolsDropdownOpen(!isToolsDropdownOpen)}
                  onMouseEnter={() => {
                    setIsToolsDropdownOpen(true);
                  }}
                  className={`text-[13px] xl:text-sm font-semibold tracking-wide transition-colors cursor-pointer flex items-center gap-1 min-h-[44px] whitespace-nowrap shrink-0 ${
                    activeView === 'tools' || activeView.startsWith('tools/')
                      ? 'text-orange-650 border-b-2 border-orange-650'
                      : 'text-gray-700 hover:text-orange-650'
                  }`}
                >
                  <span>Free Tools</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>

                {isToolsDropdownOpen && (
                  <ToolsDropdownPanel
                    activeView={activeView}
                    onLinkClick={handleLinkClick}
                  />
                )}
              </div>

              {NAV_LINKS.filter((l) => l.view !== 'home').map((link) => {
                const isActive =
                  activeView === link.view ||
                  (link.view === 'blog' && (activeView.startsWith('blog-') || activeView.startsWith('blog/')));
                return (
                  <a
                    key={link.view}
                    id={`nav-${link.view}`}
                    href={`/${link.view}`}
                    onClick={(e) => {
                      if (!isModifiedAnchorClick(e)) {
                        e.preventDefault();
                        handleLinkClick(link.view);
                      }
                    }}
                    className={`text-[13px] xl:text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center min-h-[44px] ${
                      isActive
                        ? 'text-orange-650 border-b-2 border-orange-650'
                        : 'text-gray-700 hover:text-orange-650'
                    }`}
                  >
                    {link.name}
                  </a>
                );
              })}
            </nav>
          )}

          {/* Right Action buttons */}
          {isLgUp && (
            <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0 min-w-[260px] justify-end">
              {!isSessionInitialized && !currentUser ? (
                <div
                  className="w-[260px] xl:w-[295px] h-11 rounded-xl bg-slate-100/70 animate-pulse"
                  aria-hidden="true"
                />
              ) : currentUser ? (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    id="dashboard-header-nav"
                    onClick={() => handleLinkClick('dashboard')}
                    className="bg-gray-100 hover:bg-orange-50 text-gray-800 hover:text-orange-650 flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl transition-all cursor-pointer border border-transparent hover:border-orange-100 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <UserIcon className="w-4 h-4 text-orange-650 shrink-0" />
                    <span>My Dashboard ({currentUser.role})</span>
                  </button>
                  <button
                    type="button"
                    id="logout-header-btn"
                    onClick={onLogout}
                    className="text-gray-600 hover:text-red-600 p-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl hover:bg-gray-150 transition-colors cursor-pointer shrink-0"
                    title="Logout Session"
                    aria-label="Logout Session"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
                  <button
                    type="button"
                    id="nav-join-login"
                    onClick={() => handleLinkClick('auth')}
                    className="text-xs xl:text-[13px] font-semibold text-gray-700 hover:text-orange-650 transition-colors cursor-pointer px-3 py-2 min-h-[44px] whitespace-nowrap shrink-0"
                  >
                    Sign In
                  </button>
                  <a
                    id="nav-join-find"
                    href="/tutors"
                    onClick={(e) => {
                      if (!isModifiedAnchorClick(e)) {
                        e.preventDefault();
                        handleLinkClick('tutors');
                      }
                    }}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-[11px] xl:text-xs tracking-wider uppercase px-3 xl:px-4 py-2 min-h-[44px] rounded-xl shadow-md shadow-orange-500/20 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center"
                  >
                    Find a Tutor
                  </a>
                  <button
                    type="button"
                    id="nav-become-tutor-btn"
                    onClick={() => {
                      if (onOpenBecomeTutor) onOpenBecomeTutor();
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] xl:text-xs tracking-wider uppercase px-3 xl:px-4 py-2 min-h-[44px] rounded-xl shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Become a Tutor</span>
                  </button>
                  <PWAInstallButton />
                </div>
              )}
            </div>
          )}

          {/* Mobile Hamburger toggle */}
          {!isLgUp && (
            <div className="flex lg:hidden items-center gap-2">
              <PWAInstallButton />
              {currentUser && (
                <button
                  id="mob-nav-dash"
                  onClick={() => handleLinkClick('dashboard')}
                  className="bg-orange-50 text-orange-700 px-3 py-2 rounded-xl text-xs font-semibold min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  Dash
                </button>
              )}
              <button
                id="mob-nav-menu-toggle"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-expanded={isMenuOpen}
                className="text-gray-650 p-2.5 rounded-xl hover:bg-gray-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <MobileNavigationDrawer
          activeView={activeView}
          currentUser={currentUser}
          navLinks={NAV_LINKS}
          onLinkClick={handleLinkClick}
          onLogout={onLogout}
          onCloseMenu={() => setIsMenuOpen(false)}
          onOpenBecomeTutor={onOpenBecomeTutor}
        />
      )}
    </header>
  );
}
