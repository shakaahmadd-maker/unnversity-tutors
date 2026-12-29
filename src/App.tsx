import React, { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import Header from './components/Header';
import MarketingPages from './components/MarketingPages';
import ErrorBoundary from './components/ErrorBoundary';
import { apiFetch } from './lib/apiClient';
import type { ToastNotification } from './utils/audioNotification';
import { resolveDedicatedServiceRoute } from './data/dedicatedServiceRoutes';
import {
  matchMathRouteView,
  matchScienceRouteView,
  matchCsRouteView,
  matchStudentToolRoute,
  matchStudentToolSlug,
  isSpecializedServiceSlug,
} from './data/toolRouteMatchers';
import {
  getCsvKeywordPage,
  isCsvKeywordPageSlug,
  normalizeCsvKeywordSlug,
} from './data/csvKeywordPagesData';
import { updatePageSeo } from './utils/seo';
import {
  buildUniversityBreadcrumbSchema,
  buildUniversityCourseSeoMeta,
  buildUniversityDeliverableSeoMeta,
  buildUniversityHubSeoMeta,
  hasUniversityDuplicateQueryParams,
} from './utils/universitySeo';
import {
  MASSEY_DISTANCE_FAQS,
  MASSEY_DISTANCE_SEO,
} from './data/masseyDistanceLearningData';
import { getUniversityHubProfile, isKnownUniversitySlug } from './data/universityHubProfiles';
import {
  getUopDeliverableSubpage,
  getUopTier2Course,
  isKnownUopTier2CourseSlug,
} from './data/uopCoursesCatalog';
import {
  getUopxPageBySlug,
  isKnownUopxSubpageSlug,
} from './data/uopxPagesData';
import { buildUopxStructuredData } from './utils/uopxSeo';
import {
  getGlobalUniCourse,
  getGlobalUniDeliverable,
  isKnownGlobalUniCourse,
  isKnownGlobalUniDeliverable,
} from './data/globalUniversityCoursesCatalog';
import {
  BLOG_LANGUAGE_META,
  getBlogCanonicalPath,
  getBlogCanonicalSlug,
  getBlogViewKey,
  isBlogPublished,
  matchesBlogSlugOrId,
  normalizeBlogLanguage,
  parseBlogRoutePath,
  parseKeywordCsv,
} from './utils/blogSlug';
import {
  buildCoreServiceHreflangLinks,
  buildRegionalHreflangLinks,
  buildServicesHubHreflangLinks,
  HreflangAlternateLink,
} from './data/supportedCountries';
import { assignUniqueTutorSlugs, getTutorCanonicalSlug, matchesTutorSlugOrId } from './utils/tutorSlug';
import { sanitizeQueryParamValue, slugifyQueryToken } from './utils/urlSanitizer';
import { store } from './lib/store';
import { hasModulePermission, isStaffUser } from './lib/adminPermissions';
import { UserRole, Chat, User } from './types';
import { AlertCircle, X } from 'lucide-react';
import CoordinatorStudioWidget from './components/CoordinatorStudioWidget';
import GeoRegionBanner from './components/GeoRegionBanner';
import LocalizedHubPage from './components/LocalizedHubPage';
import LanguageSuggestionBanner from './components/LanguageSuggestionBanner';
import LocalizedAllServicesPage from './pages/LocalizedAllServicesPage';
import LocalizedCoreServicePage from './pages/LocalizedCoreServicePage';
import OfflineIndicator from './components/OfflineIndicator';

// Route-based code splitting so non-initial routes & widgets never bloat initial homepage JS
const Footer = lazy(() => import('./components/Footer'));
const FooterLocationsSubjects = lazy(() => import('./components/FooterLocationsSubjects'));
const CookieBanner = lazy(() => import('./components/CookieBanner'));

const SopModal = lazy(() => import('./components/SopModal'));
const AuthPage = lazy(() => import('./components/AuthPage'));
const AdminLoginPage = lazy(() => import('./components/AdminLoginPage'));
const DashboardPortal = lazy(() => import('./components/DashboardPortal'));
const MarketingSubpages = lazy(() => import('./components/MarketingSubpages'));
const AssignmentFormModal = lazy(() => import('./components/AssignmentFormModal'));
const BecomeTutorModal = lazy(() => import('./components/BecomeTutorModal'));
const ChatWindow = lazy(() => import('./components/ChatWindow'));
const GetQuotePage = lazy(() => import('./components/GetQuotePage'));
const TutorProfilePage = lazy(() => import('./components/TutorProfilePage'));
const TutorsDirectoryPage = lazy(() => import('./components/TutorsDirectoryPage'));
const UniversitiesPage = lazy(() => import('./components/UniversitiesPage'));
const UniversityHubPage = lazy(() => import('./components/UniversityHubPage'));
const MasseyDistanceLearningPage = lazy(() => import('./components/MasseyDistanceLearningPage'));
const UniversityOfPhoenixHubPage = lazy(() => import('./components/UniversityOfPhoenixHubPage'));
const UniversityOfPhoenixLdr531Page = lazy(() => import('./components/UniversityOfPhoenixLdr531Page'));
const UopxPageRouter = lazy(() => import('./components/uopx/UopxPageRouter'));
const UopCourseDetailPage = lazy(() => import('./components/UopCourseDetailPage'));
const UopDeliverableDetailPage = lazy(() => import('./components/UopDeliverableDetailPage'));
const UniversityCourseDetailPage = lazy(() => import('./components/UniversityCourseDetailPage'));
const UniversityDeliverableDetailPage = lazy(() => import('./components/UniversityDeliverableDetailPage'));
const Earn2000Page = lazy(() => import('./components/Earn2000Page'));

const CountryOnlineTutoringPage = lazy(() => import('./components/CountryOnlineTutoringPage'));
const SpecializedServicePage = lazy(() => import('./components/SpecializedServicePage'));
const KeywordLandingPage = lazy(() => import('./components/KeywordLandingPage'));
const FloatingTutorProfilesMarquee = lazy(() => import('./components/FloatingTutorProfilesMarquee'));
const WhatsAppPage = lazy(() => import('./components/WhatsAppPage'));
const UserDataPage = lazy(() => import('./components/UserDataPage'));
const DataDeletionPage = lazy(() => import('./components/DataDeletionPage'));
const ToolsHub = lazy(() => import('./components/tools/ToolsHub'));
const ScienceToolsRouter = lazy(() => import('./components/tools/ScienceToolsRouter'));
const MathToolsRouter = lazy(() => import('./components/tools/MathToolsRouter'));
const CsToolsRouter = lazy(() => import('./components/tools/cs/CsToolsRouter'));
const ChatNotificationToast = lazy(() => import('./components/ChatNotificationToast'));
const VerifyEmailPage = lazy(() => import('./components/VerifyEmailPage'));

function resolveInitialViewFromWindow(): string {
  if (typeof window === 'undefined') return 'home';
  const ssrInit = (window as Window & { __INITIAL_SSR_DATA__?: { routeType?: string } }).__INITIAL_SSR_DATA__;
  if (ssrInit?.routeType === 'not-found') return 'not-found';

  const rawPath = window.location.pathname;
  const decodedPath = decodeURIComponent(rawPath).toLowerCase().trim().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase().trim();

  if (!decodedPath || decodedPath === '/' || decodedPath === '/home' || hash === '#home') return 'home';
  if (decodedPath === '/de' || decodedPath === '/de/online-nachhilfe') return 'localized-de';
  if (decodedPath === '/fr' || decodedPath === '/fr/soutien-universitaire') return 'localized-fr';
  if (decodedPath === '/ar' || decodedPath === '/ar/online-tutoring') return 'localized-ar';
  if (decodedPath === '/es') return 'services-es';
  if (decodedPath === '/it') return 'services-it';
  if (decodedPath === '/how-it-works' || hash === '#how-it-works') return 'home';
  if (
    decodedPath === '/get-a-quote' ||
    decodedPath === '/get-quote' ||
    decodedPath === '/get a quote' ||
    decodedPath === '/getaquote' ||
    decodedPath === '/pricing' ||
    decodedPath === '/book' ||
    hash === '#get-a-quote' ||
    hash === '#get-quote' ||
    hash === '#pricing' ||
    hash === '#book'
  ) {
    return 'get-a-quote';
  }
  if (decodedPath === '/tools' || hash === '#tools') return 'tools';
  const mView = matchMathRouteView(decodedPath) || matchMathRouteView(hash);
  if (mView) return mView;
  const sciView = matchScienceRouteView(decodedPath) || matchScienceRouteView(hash);
  if (sciView) return sciView;
  const csView = matchCsRouteView(decodedPath) || matchCsRouteView(hash);
  if (csView) return csView;
  if (decodedPath.startsWith('/tools/') || hash.startsWith('#tools/')) {
    const matched = matchStudentToolRoute(decodedPath) || matchStudentToolRoute(hash);
    if (matched) return matched.viewKey;
  }
  const matchedService = resolveDedicatedServiceRoute(decodedPath) || resolveDedicatedServiceRoute(hash);
  if (matchedService) return matchedService.view;
  if (decodedPath === '/services' || hash === '#services') return 'services';
  if (decodedPath === '/de/services') return 'services-de';
  if (decodedPath === '/fr/services') return 'services-fr';
  if (decodedPath === '/ar/services') return 'services-ar';
  if (decodedPath === '/es/services') return 'services-es';
  if (decodedPath === '/it/services') return 'services-it';

  const nativeServiceMatch = decodedPath.match(/^\/(de|fr|ar|es|it)\/services\/([a-z0-9-]+)$/i);
  if (nativeServiceMatch) {
    return `service-${nativeServiceMatch[1].toLowerCase()}-${nativeServiceMatch[2].toLowerCase()}`;
  }
  if (decodedPath === '/about-us' || decodedPath === '/about us' || decodedPath === '/about' || hash === '#about') return 'about';
  if (decodedPath === '/faqs' || decodedPath === '/faq' || hash === '#faqs' || hash === '#faq') return 'faqs';
  if (decodedPath === '/contact' || decodedPath === '/contact-us' || decodedPath === '/contact us' || hash === '#contact') return 'contact';
  if (decodedPath === '/our-blog' || decodedPath === '/our blog' || decodedPath === '/blog' || hash === '#blog') return 'blog';
  const parsedInitBlog = parseBlogRoutePath(decodedPath) || parseBlogRoutePath(hash.replace(/^#/, '/'));
  if (parsedInitBlog) {
    return parsedInitBlog.language === 'en'
      ? `blog/${parsedInitBlog.slugOrId}`
      : `${parsedInitBlog.language}/blog/${parsedInitBlog.slugOrId}`;
  }
  if (decodedPath.startsWith('/our-blog/')) {
    const cleanSlug = decodedPath.slice('/our-blog/'.length).split('?')[0].split('#')[0].trim();
    return cleanSlug ? `blog/${cleanSlug}` : 'blog';
  }
  if (decodedPath === '/whatsapp' || decodedPath === '/whatsapp-desk' || hash === '#whatsapp') return 'whatsapp';
  if (
    decodedPath === '/myuniversity' ||
    decodedPath === '/myuniversity/' ||
    decodedPath === '/universities' ||
    hash === '#myuniversity' ||
    hash === '#universities'
  ) {
    return 'universities';
  }
  if (
    decodedPath === '/myuniversity/massey-university-distance-learning' ||
    decodedPath === '/myuniversity/massey-university-distance-learning/' ||
    decodedPath === '/universities/massey-university-distance-learning' ||
    decodedPath === '/universities/massey-university-distance-learning/' ||
    hash === '#myuniversity/massey-university-distance-learning'
  ) {
    return 'massey-distance-learning';
  }
  if (
    decodedPath === '/myuniversity/university-of-phoenix' ||
    decodedPath === '/myuniversity/university-of-phoenix/' ||
    decodedPath === '/universities/university-of-phoenix' ||
    decodedPath === '/universities/university-of-phoenix/' ||
    hash === '#myuniversity/university-of-phoenix' ||
    hash === '#universities/university-of-phoenix'
  ) {
    return 'uop-hub';
  }
  if (
    decodedPath === '/myuniversity/university-of-phoenix/ldr-531' ||
    decodedPath === '/myuniversity/university-of-phoenix/ldr-531/' ||
    decodedPath === '/universities/university-of-phoenix/ldr-531' ||
    decodedPath === '/universities/university-of-phoenix/ldr-531/' ||
    hash === '#myuniversity/university-of-phoenix/ldr-531' ||
    hash === '#universities/university-of-phoenix/ldr-531'
  ) {
    return 'uop-ldr-531';
  }
  const initUopSubMatch =
    decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
    hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (initUopSubMatch && getUopDeliverableSubpage(initUopSubMatch[1], initUopSubMatch[2])) {
    return `uop-deliverable:${initUopSubMatch[1].toLowerCase()}/${initUopSubMatch[2].toLowerCase()}`;
  }
  const initUopCourseMatch =
    decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/) ||
    hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/);
  if (initUopCourseMatch) {
    const cSlug = initUopCourseMatch[1].toLowerCase();
    if (isKnownUopTier2CourseSlug(cSlug)) {
      return cSlug === 'ldr-531' ? 'uop-ldr-531' : `uop-course:${cSlug}`;
    }
    if (isKnownUopxSubpageSlug(cSlug)) {
      return `uopx-page:${cSlug}`;
    }
  }
  const initGlobalSubMatch =
    decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
    hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (initGlobalSubMatch && isKnownGlobalUniDeliverable(initGlobalSubMatch[1], initGlobalSubMatch[2], initGlobalSubMatch[3])) {
    return `uni-deliverable:${initGlobalSubMatch[1].toLowerCase()}/${initGlobalSubMatch[2].toLowerCase()}/${initGlobalSubMatch[3].toLowerCase()}`;
  }
  const initGlobalCourseMatch =
    decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
    hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
  if (initGlobalCourseMatch && isKnownGlobalUniCourse(initGlobalCourseMatch[1], initGlobalCourseMatch[2])) {
    return `uni-course:${initGlobalCourseMatch[1].toLowerCase()}/${initGlobalCourseMatch[2].toLowerCase()}`;
  }
  const initUniHubMatch =
    decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)$/) ||
    hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)$/);
  if (initUniHubMatch && isKnownUniversitySlug(initUniHubMatch[1])) {
    const matchedSlug = initUniHubMatch[1].toLowerCase();
    return matchedSlug === 'university-of-phoenix' ? 'uop-hub' : `myuniversity-hub:${matchedSlug}`;
  }
  if (
    decodedPath === '/earn$2000' ||
    decodedPath === '/earn-2000' ||
    decodedPath === '/earn-$2000' ||
    decodedPath === '/affiliate' ||
    hash === '#earn$2000' ||
    hash === '#earn-2000'
  ) {
    return 'earn2000';
  }
  if (decodedPath === '/privacy' || decodedPath === '/privacy-policy' || hash === '#privacy') return 'privacy';
  if (decodedPath === '/terms' || decodedPath === '/terms-of-service' || hash === '#terms') return 'terms';
  if (decodedPath === '/google-disclosure' || decodedPath === '/google-oauth-disclosure' || hash === '#google-disclosure') {
    return 'google-disclosure';
  }
  if (decodedPath.startsWith('/v/') || decodedPath === '/verify-email') {
    return 'verify-email';
  }
  if (
    decodedPath === '/auth' ||
    decodedPath === '/login' ||
    decodedPath === '/signup' ||
    decodedPath === '/register' ||
    decodedPath === '/reset-password' ||
    hash === '#auth' ||
    hash === '#login' ||
    hash === '#signup' ||
    hash === '#register' ||
    hash === '#reset-password'
  ) {
    return 'auth';
  }
  if (decodedPath === '/admin-login' || hash === '#admin-login') {
    return 'admin-login';
  }
  if (
    decodedPath === '/student' ||
    decodedPath === '/student/dashboard' ||
    decodedPath === '/student/chat' ||
    decodedPath === '/chat' ||
    decodedPath === '/chats' ||
    decodedPath === '/tutor/dashboard' ||
    hash === '#student' ||
    hash === '#student/dashboard' ||
    hash === '#student/chat' ||
    hash === '#chat' ||
    hash === '#tutor/dashboard'
  ) {
    return 'dashboard';
  }
  if (
    decodedPath === '/admin' ||
    decodedPath.startsWith('/admin/') ||
    decodedPath === '/auto-blog' ||
    hash === '#admin' ||
    hash.startsWith('#admin/') ||
    hash === '#auto-blog'
  ) {
    const searchParams = new URLSearchParams(window.location.search || '');
    if (searchParams.get('reset_token') || searchParams.get('token')) {
      return 'admin-login';
    }
    const cookieStr = typeof document !== 'undefined' ? document.cookie || '' : '';
    const hasCookieHint = /(?:^|;\s*)ut_session_active=1(?:;|$)/.test(cookieStr);
    let hasStoredHint = false;
    try {
      hasStoredHint = Boolean(localStorage.getItem('ut_current_user') || localStorage.getItem('auth_token'));
    } catch {
      hasStoredHint = false;
    }
    return hasCookieHint || hasStoredHint ? 'dashboard' : 'admin-login';
  }
  if (decodedPath.startsWith('/online-tutoring-') || hash.startsWith('#online-tutoring-')) return 'country-online-tutoring';
  if (isSpecializedServiceSlug(decodedPath) || isSpecializedServiceSlug(hash)) return 'specialized-service';
  if (isCsvKeywordPageSlug(decodedPath) || isCsvKeywordPageSlug(hash)) return 'csv-keyword-page';
  if (
    decodedPath === '/tutors' ||
    decodedPath === '/tutors-directory' ||
    decodedPath === '/tutors directory' ||
    decodedPath === '/find-a-tutor' ||
    hash === '#tutors' ||
    hash === '#tutors-directory' ||
    hash === '#find-a-tutor'
  ) {
    return 'tutors-directory';
  }
  if (
    decodedPath === '/data-deletion' ||
    decodedPath === '/data-deletion-instructions' ||
    decodedPath === '/user-data-deletion' ||
    decodedPath === '/data deletion' ||
    decodedPath === '/datadeletion'
  ) {
    return 'data-deletion';
  }
  if (
    (decodedPath.startsWith('/tutor/') && decodedPath !== '/tutor/dashboard') ||
    (decodedPath.startsWith('/tutors/') && decodedPath !== '/tutors-directory') ||
    decodedPath.startsWith('/tutor-profile/')
  ) {
    return 'tutor-profile';
  }
  return 'not-found';
}

export default function App() {
  const [storeState, setStoreState] = useState({
    currentUser: store.currentUser,
    users: store.users,
    blogs: store.blogs,
    faqs: store.faqs,
    chats: store.chats,
    messages: store.messages,
    quotes: store.quotes,
    assignments: store.assignments,
    payments: store.payments,
    supportTickets: store.supportTickets,
    reviews: store.reviews,
    invoices: store.invoices,
    activityLogs: store.activityLogs,
    appNotifications: store.appNotifications,
    sops: store.sops,
    assignmentReports: store.assignmentReports,
    agreements: store.agreements,
    activeStudentsOnline: store.activeStudentsOnline,
    emails: store.emails || [],
    connectionStatus: store.connectionStatus || 'syncing',
    lastSyncTime: store.lastSyncTime || null,
    syncError: store.syncError || null,
    sessionExpiredMessage: store.sessionExpiredMessage || null,
    tabStates: store.tabStates || {},
    isLoadingMessages: store.isLoadingMessages || false,
    chatError: store.chatError || null,
    isSessionInitialized: store.isSessionInitialized,
  });

  const [activeView, setActiveView] = useState<string>(() => resolveInitialViewFromWindow());
  const [adminRoutePath, setAdminRoutePath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/admin';
    const raw = window.location.pathname.replace(/\/+$/, '');
    const lowerRaw = raw.toLowerCase();
    const lowerHash = window.location.hash.toLowerCase().replace(/\/+$/, '');
    if (lowerRaw === '/auto-blog' || lowerHash === '#auto-blog') return '/admin/auto-blog';
    if (lowerRaw.startsWith('/admin')) return raw || '/admin';
    if (lowerHash.startsWith('#admin')) return window.location.hash.replace(/^#/, '/').replace(/\/+$/, '') || '/admin';
    return '/admin';
  });
  const [activeCountryTutoringSlug, setActiveCountryTutoringSlug] = useState<string>(() => {
    if (typeof window === 'undefined') return 'usa';
    const p = decodeURIComponent(window.location.pathname).toLowerCase().replace(/\/+$/, '');
    if (p.startsWith('/online-tutoring-')) {
      return p.replace('/online-tutoring-', '').trim() || 'usa';
    }
    return 'usa';
  });
  const [activeSpecializedServiceSlug, setActiveSpecializedServiceSlug] = useState<string>(() => {
    if (typeof window === 'undefined') return 'assignment-guidance';
    const p = decodeURIComponent(window.location.pathname).toLowerCase().replace(/\/+$/, '');
    if (isSpecializedServiceSlug(p)) {
      return p.replace(/^\//, '').trim() || 'assignment-guidance';
    }
    return 'assignment-guidance';
  });
  const [activeCsvKeywordSlug, setActiveCsvKeywordSlug] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const p = decodeURIComponent(window.location.pathname).toLowerCase().replace(/\/+$/, '');
    if (isCsvKeywordPageSlug(p)) {
      return normalizeCsvKeywordSlug(p);
    }
    const h = decodeURIComponent(window.location.hash).toLowerCase().replace(/^#/, '');
    if (isCsvKeywordPageSlug(h)) {
      return normalizeCsvKeywordSlug(h);
    }
    return '';
  });
  const [verificationCodeSlug, setVerificationCodeSlug] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const match = window.location.pathname.match(/^\/v\/([^/?#]+)/i);
    if (match?.[1]) return decodeURIComponent(match[1]).trim();
    const q = new URLSearchParams(window.location.search);
    return (q.get('code') || q.get('token') || '').trim();
  });
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [subjectFilter, setSubjectFilter] = useState<string>('');
  const [selectedTutorProfile, setSelectedTutorProfile] = useState<User | null>(() => {
    if (typeof window === 'undefined' || resolveInitialViewFromWindow() !== 'tutor-profile') {
      return null;
    }
    const ssrData = (window as Window & { __INITIAL_SSR_DATA__?: { routeType?: string; tutor?: User } })
      .__INITIAL_SSR_DATA__;
    if (ssrData?.routeType === 'tutor-profile' && ssrData.tutor) {
      return store.upsertTutorPreview(ssrData.tutor);
    }
    return null;
  });
  const [isLoadingTutorProfile, setIsLoadingTutorProfile] = useState<boolean>(() => {
    if (resolveInitialViewFromWindow() !== 'tutor-profile') return false;
    if (typeof window !== 'undefined') {
      const ssrData = (window as Window & { __INITIAL_SSR_DATA__?: { routeType?: string; tutor?: User } })
        .__INITIAL_SSR_DATA__;
      if (ssrData?.routeType === 'tutor-profile' && ssrData.tutor) return false;
    }
    return true;
  });
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [isSopModalOpen, setIsSopModalOpen] = useState<boolean>(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [isBecomeTutorOpen, setIsBecomeTutorOpen] = useState<boolean>(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState<boolean>(false);
  const [hideGlobalWhatsAppForStudentUi, setHideGlobalWhatsAppForStudentUi] = useState<boolean>(false);
  const [prefilledTutorForAssign] = useState<string>('');
  const [hasUserInteracted, setHasUserInteracted] = useState<boolean>(false);

  const [activeToasts, setActiveToasts] = useState<ToastNotification[]>([]);
  const seenMessageIdsRef = useRef<Set<string>>(new Set(store.messages.map((m) => m.id)));
  const isInitialMountRef = useRef<boolean>(true);
  const lastTrackedPagePathRef = useRef<string | null>(null);
  const hasSentInitialReferrerRef = useRef<boolean>(false);
  const activeStayRef = useRef<{
    path: string | null;
    visibleStartedAt: number | null;
    accumulatedMs: number;
    hasReportedSession: boolean;
  }>({
    path: null,
    visibleStartedAt: null,
    accumulatedMs: 0,
    hasReportedSession: false,
  });
  const [isIdleWidgetsReady, setIsIdleWidgetsReady] = useState<boolean>(false);
  const [shouldRenderFooter, setShouldRenderFooter] = useState<boolean>(false);
  const footerSentinelRef = useRef<HTMLDivElement | null>(null);

  // Defer non-critical floating WhatsApp button & CookieBanner strictly until AFTER window.load + idle (or user interaction)
  useEffect(() => {
    let activated = false;
    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;

    const activate = () => {
      if (activated) return;
      activated = true;
      setIsIdleWidgetsReady(true);
    };

    const onInteract = () => {
      setHasUserInteracted(true);
      activate();
    };

    const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;
    events.forEach((evt) => window.addEventListener(evt, onInteract, { once: true, passive: true }));

    const schedulePostLoad = () => {
      timeoutHandle = setTimeout(() => {
        if (typeof ric === 'function') {
          idleHandle = ric(activate, { timeout: 2500 });
        } else {
          activate();
        }
      }, 3500);
    };

    if (document.readyState === 'complete') {
      schedulePostLoad();
    } else {
      window.addEventListener('load', schedulePostLoad, { once: true });
    }

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, onInteract));
      window.removeEventListener('load', schedulePostLoad);
      if (idleHandle !== null && typeof cic === 'function') cic(idleHandle);
      if (timeoutHandle !== null) clearTimeout(timeoutHandle);
    };
  }, []);

  // Flush active visible stay duration when visitor switches tabs or leaves the site
  useEffect(() => {
    const getClientTimezone = (): string => {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      } catch {
        return '';
      }
    };

    const flushVisibleStay = () => {
      const stay = activeStayRef.current;
      if (!stay.path) return;
      const now = Date.now();
      let totalMs = stay.accumulatedMs;
      if (stay.visibleStartedAt !== null) {
        totalMs += Math.max(0, now - stay.visibleStartedAt);
        stay.visibleStartedAt = null;
      }
      stay.accumulatedMs = 0;

      const seconds = Math.round(totalMs / 1000);
      if (seconds < 1) return;

      const isNewSession = !stay.hasReportedSession;
      stay.hasReportedSession = true;

      void apiFetch('/api/analytics/duration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: stay.path,
          durationSeconds: Math.min(1800, seconds),
          isNewSession,
          timezone: getClientTimezone(),
        }),
        keepalive: true,
      }).catch(() => {
        // Silent non-blocking analytics beacon
      });
    };

    const handleVisibilityChange = () => {
      const stay = activeStayRef.current;
      if (!stay.path) return;
      if (document.visibilityState === 'hidden') {
        flushVisibleStay();
      } else if (document.visibilityState === 'visible') {
        stay.visibleStartedAt = Date.now();
      }
    };

    const handlePageHide = () => {
      flushVisibleStay();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      flushVisibleStay();
    };
  }, []);

  // Gate lazy Footer download & DOM mount until user scrolls near bottom or browser is idle after load
  useEffect(() => {
    if (shouldRenderFooter) return;
    const el = footerSentinelRef.current;
    let timerId: number | null = null;
    let idleId: number | null = null;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mountFooter = () => setShouldRenderFooter(true);

    const scheduleIdleMount = () => {
      timerId = window.setTimeout(() => {
        if (typeof w.requestIdleCallback === 'function') {
          idleId = w.requestIdleCallback(mountFooter, { timeout: 2500 });
        } else {
          mountFooter();
        }
      }, 2200);
    };

    if (document.readyState === 'complete') {
      scheduleIdleMount();
    } else {
      window.addEventListener('load', scheduleIdleMount, { once: true });
    }

    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            mountFooter();
            observer?.disconnect();
          }
        },
        { rootMargin: '850px 0px' }
      );
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('load', scheduleIdleMount);
      if (timerId !== null) window.clearTimeout(timerId);
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
      observer?.disconnect();
    };
  }, [activeView, shouldRenderFooter]);

  // Incoming text listener: lazy-loads audio synthesizer only when real incoming messages arrive
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      seenMessageIdsRef.current = new Set(storeState.messages.map((m) => m.id));
      return;
    }

    const currentMessages = storeState.messages;
    const newArrivals = currentMessages.filter((m) => !seenMessageIdsRef.current.has(m.id));

    if (newArrivals.length > 0) {
      newArrivals.forEach((m) => {
        seenMessageIdsRef.current.add(m.id);

        if (m.senderId !== storeState.currentUser?.id && !m.isSystem) {
          const senderUser = storeState.users.find((u) => u.id === m.senderId);
          const senderName = senderUser?.name || 'Academic Advisor';
          const senderAvatar = senderUser?.avatarUrl;
          const senderRole = senderUser?.role || 'tutor';

          void import('./utils/audioNotification').then((mod) => {
            mod.audioNotifier.playReceivedSound();
          });

          const toastId = `notif_${m.id}_${Date.now()}`;
          const newToast: ToastNotification = {
            id: toastId,
            senderName,
            senderAvatar,
            senderRole,
            chatId: m.chatId || m.roomId || '',
            content: m.content,
            timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          setActiveToasts((prev) => [newToast, ...prev.slice(0, 2)]);

          setTimeout(() => {
            setActiveToasts((prev) => prev.filter((t) => t.id !== toastId));
          }, 7000);
        }
      });
    }
  }, [storeState.messages, storeState.currentUser, storeState.users]);

  // Close WhatsApp modal on page transition; only start concierge auto-open timer after real user interaction
  useEffect(() => {
    setIsWhatsAppModalOpen(false);
    if (!hasUserInteracted) return;
    const timer = setTimeout(() => {
      setIsWhatsAppModalOpen(true);
    }, 12000);
    return () => clearTimeout(timer);
  }, [activeView, selectedTutorProfile, hasUserInteracted]);

  // Automated Technical SEO: Canonicalization, parameter stripping, robots, Schema.org JSON-LD, and dynamic metadata sync
  useEffect(() => {
    let cancelled = false;
    const defaultTitle = 'University Tutors | 1-on-1 Online Tutoring, Exam Prep & Tools';
    const defaultDesc =
      'Verified 1-on-1 university tutoring, coursework guidance, dissertation feedback, and 70+ free STEM & citation tools across the US, UK, Canada, Australia & Ireland.';

    const applySeo = async () => {
      let title = defaultTitle;
      let description = defaultDesc;
      let keywords: string[] | undefined;
      let canonicalPath = '/';
      let ogType: 'website' | 'article' | 'profile' = 'website';
      let ogImage: string | undefined = 'https://university-tutors.com/logo.webp';
      let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
      let hreflangLinks: HreflangAlternateLink[] | undefined =
        activeView === 'home' ? buildRegionalHreflangLinks('online-tutoring') : undefined;
      let htmlLang = 'en';
      let htmlDir: 'ltr' | 'rtl' = 'ltr';
      let structuredData: Record<string, any> | Record<string, any>[] | null = {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: 'University Tutors',
        url: 'https://university-tutors.com',
        logo: 'https://university-tutors.com/logo.webp',
        description: defaultDesc,
      };

      if (activeView === 'country-online-tutoring') {
        const { COUNTRY_ONLINE_TUTORING_PAGES } = await import('./data/countryOnlineTutoringData');
        const pageData = COUNTRY_ONLINE_TUTORING_PAGES[activeCountryTutoringSlug];
        if (pageData) {
          title = pageData.seoTitle || pageData.h1;
          description = pageData.paragraphs?.[0] || description;
          canonicalPath = `/online-tutoring-${activeCountryTutoringSlug}`;
          hreflangLinks = buildRegionalHreflangLinks('online-tutoring');
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: pageData.h1,
            description,
            url: `https://university-tutors.com${canonicalPath}`,
            provider: { '@type': 'EducationalOrganization', name: 'University Tutors', url: 'https://university-tutors.com' },
          };
        }
      } else if (activeView === 'specialized-service') {
        const { SPECIALIZED_SERVICE_PAGES_MAP } = await import('./data/specializedTutoringServicesData');
        const sPage =
          SPECIALIZED_SERVICE_PAGES_MAP[activeSpecializedServiceSlug] ||
          SPECIALIZED_SERVICE_PAGES_MAP['/' + activeSpecializedServiceSlug];
        if (sPage) {
          title = sPage.seoTitle || sPage.h1;
          description = sPage.summary || description;
          canonicalPath = `/${activeSpecializedServiceSlug}`;
          const serviceBasePrefix = activeSpecializedServiceSlug.startsWith('assignment-guidance')
            ? ('assignment-guidance' as const)
            : activeSpecializedServiceSlug.startsWith('coursework-tutoring')
              ? ('coursework-tutoring' as const)
              : activeSpecializedServiceSlug.startsWith('writing-tutoring')
                ? ('writing-tutoring' as const)
                : null;
          if (serviceBasePrefix) {
            hreflangLinks = buildRegionalHreflangLinks(serviceBasePrefix);
          }
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: sPage.h1,
            description,
            url: `https://university-tutors.com${canonicalPath}`,
            provider: { '@type': 'EducationalOrganization', name: 'University Tutors', url: 'https://university-tutors.com' },
          };
        }
      } else if (activeView === 'csv-keyword-page') {
        const kwPage = getCsvKeywordPage(activeCsvKeywordSlug);
        if (kwPage) {
          title = kwPage.seoTitle;
          description = kwPage.seoDescription;
          canonicalPath = kwPage.path;
          ogType = kwPage.pageKind === 'guide' ? 'article' : 'website';
          const pageUrl = `https://university-tutors.com${kwPage.path}`;
          const mainSchema =
            kwPage.pageKind === 'guide'
              ? {
                  '@context': 'https://schema.org',
                  '@type': 'Article',
                  headline: kwPage.h1,
                  description: kwPage.seoDescription,
                  url: pageUrl,
                  mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
                  image: ['https://university-tutors.com/logo.webp'],
                  datePublished: '2026-09-15T00:00:00.000Z',
                  dateModified: '2026-12-29T00:00:00.000Z',
                  author: {
                    '@type': 'Organization',
                    name: 'University Tutors Editorial Team',
                    url: 'https://university-tutors.com/',
                  },
                  publisher: {
                    '@type': 'Organization',
                    name: 'University Tutors',
                    url: 'https://university-tutors.com/',
                    logo: {
                      '@type': 'ImageObject',
                      url: 'https://university-tutors.com/logo.webp',
                    },
                  },
                }
              : {
                  '@context': 'https://schema.org',
                  '@type': 'Service',
                  name: kwPage.h1,
                  description: kwPage.seoDescription,
                  url: pageUrl,
                  provider: {
                    '@type': 'EducationalOrganization',
                    name: 'University Tutors',
                    url: 'https://university-tutors.com',
                  },
                };
          const breadcrumbSchema = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://university-tutors.com/' },
              {
                '@type': 'ListItem',
                position: 2,
                name: kwPage.parentHub.label,
                item: `https://university-tutors.com${kwPage.parentHub.href}`,
              },
              { '@type': 'ListItem', position: 3, name: kwPage.h1, item: pageUrl },
            ],
          };
          const faqSchema = {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: kwPage.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          };
          structuredData = [mainSchema, breadcrumbSchema, faqSchema];
        }
      } else if (resolveDedicatedServiceRoute(activeView)) {
        const dService = resolveDedicatedServiceRoute(activeView)!;
        title = dService.seoTitle;
        description = dService.seoDescription;
        canonicalPath = dService.path;
        hreflangLinks = buildCoreServiceHreflangLinks(dService.path);
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: dService.label,
          description,
          url: `https://university-tutors.com${canonicalPath}`,
          provider: { '@type': 'EducationalOrganization', name: 'University Tutors', url: 'https://university-tutors.com' },
        };
      } else if (activeView === 'tutor-profile' && selectedTutorProfile) {
        const expArr = Array.isArray(selectedTutorProfile.subjectExpertise)
          ? selectedTutorProfile.subjectExpertise
          : [];
        const subArr = Array.isArray(selectedTutorProfile.subjects) ? selectedTutorProfile.subjects : [];
        const allSubj = Array.from(
          new Set([selectedTutorProfile.primarySubject || '', ...expArr, ...subArr].map((s) => String(s || '').trim()).filter(Boolean))
        );
        const primarySubj = allSubj[0] || 'University Subjects';
        const locationLabel =
          selectedTutorProfile.location ||
          (selectedTutorProfile as any).cityLocation ||
          selectedTutorProfile.city ||
          selectedTutorProfile.country ||
          'Online Worldwide';
        const educationLabel = selectedTutorProfile.education || 'Verified University Degree';
        const ratingVal = Number(selectedTutorProfile.rating || 4.9);
        const reviewsTotal = Number((selectedTutorProfile as any).reviewsCount ?? selectedTutorProfile.reviewCount ?? 120);
        const canonicalSlug = getTutorCanonicalSlug(selectedTutorProfile, store.getTutorSlugMap());

        canonicalPath = `/tutor/${encodeURIComponent(canonicalSlug)}`;
        const canonicalFullUrl = `https://university-tutors.com${canonicalPath}`;
        title = `${selectedTutorProfile.name} — ${primarySubj} Tutor (${locationLabel}) | University Tutors`;
        description =
          selectedTutorProfile.bio ||
          selectedTutorProfile.experienceSummary ||
          selectedTutorProfile.experience ||
          `Book 1-on-1 sessions with ${selectedTutorProfile.name}, verified ${allSubj.slice(0, 3).join(', ')} tutor (${educationLabel}) in ${locationLabel}.`;
        ogType = 'profile';
        if (selectedTutorProfile.avatarUrl) {
          ogImage = selectedTutorProfile.avatarUrl;
        }
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          '@id': `${canonicalFullUrl}#person`,
          name: selectedTutorProfile.name,
          url: canonicalFullUrl,
          image: ogImage,
          jobTitle: `${primarySubj} University Tutor`,
          description,
          homeLocation: { '@type': 'Place', name: locationLabel },
          knowsAbout: allSubj.length > 0 ? allSubj : [primarySubj],
          hasCredential: {
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: 'degree',
            name: educationLabel,
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(ratingVal),
            bestRating: '5',
            reviewCount: String(reviewsTotal),
          },
          makesOffer: {
            '@type': 'Offer',
            name: `1-on-1 ${primarySubj} Tutoring with ${selectedTutorProfile.name}`,
            price: String(Number(selectedTutorProfile.hourlyRate || 45)),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: canonicalFullUrl,
          },
        };
      } else if (activeView === 'services') {
        title = 'Academic Tutoring Services - University Tutors';
        canonicalPath = '/services';
        hreflangLinks = buildServicesHubHreflangLinks();
      } else if (activeView === 'localized-de') {
        title = 'Online Nachhilfe & Akademisches Mentoring | University Tutors';
        canonicalPath = '/de/online-nachhilfe';
        htmlLang = 'de';
        hreflangLinks = buildRegionalHreflangLinks('online-tutoring');
      } else if (activeView === 'localized-fr') {
        title = 'Soutien Universitaire & Tutorat 1-on-1 | University Tutors';
        canonicalPath = '/fr/soutien-universitaire';
        htmlLang = 'fr';
        hreflangLinks = buildRegionalHreflangLinks('online-tutoring');
      } else if (activeView === 'localized-ar') {
        title = 'دروس خصوصية جامعية وإرشاد أكاديمي أونلاين | University Tutors';
        canonicalPath = '/ar/online-tutoring';
        htmlLang = 'ar';
        htmlDir = 'rtl';
        hreflangLinks = buildRegionalHreflangLinks('online-tutoring');
      } else if (/^services-(de|fr|ar|es|it)$/i.test(activeView)) {
        const lang = activeView.replace('services-', '').toLowerCase();
        title = `University Tutoring & Academic Services (${lang.toUpperCase()}) | University Tutors`;
        canonicalPath = `/${lang}/services`;
        htmlLang = lang;
        htmlDir = lang === 'ar' ? 'rtl' : 'ltr';
        hreflangLinks = buildServicesHubHreflangLinks();
      } else if (/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i.test(activeView)) {
        const m = activeView.match(/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i)!;
        const lang = m[1].toLowerCase();
        const slug = m[2].toLowerCase();
        title = `Academic Tutoring Service (${lang.toUpperCase()}) | University Tutors`;
        canonicalPath = `/${lang}/services/${slug}`;
        htmlLang = lang;
        htmlDir = lang === 'ar' ? 'rtl' : 'ltr';
        hreflangLinks = buildCoreServiceHreflangLinks(slug);
      } else if (activeView === 'about') {
        title = 'About Us - University Tutors Founding Mission';
        canonicalPath = '/about';
      } else if (activeView === 'faqs') {
        title = 'Frequently Asked Questions - University Tutors';
        canonicalPath = '/faqs';
      } else if (activeView === 'contact') {
        title = 'Contact Advising Team - University Tutors';
        canonicalPath = '/contact';
      } else if (
        activeView === 'not-found' ||
        (activeView === 'tutor-profile' && !selectedTutorProfile && !isLoadingTutorProfile)
      ) {
        title = '404 — Page Not Found | University Tutors';
        description = 'The page you requested could not be found on University Tutors.';
        canonicalPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
        robots = 'noindex, follow';
        structuredData = null;
      } else if (activeView === 'blog') {
        title = 'Academic Study Guides, Citation Manuals & Research Blog | University Tutors';
        description =
          'Read university study guides on APA 7th & Harvard referencing, dissertation planning, STEM exam recall, and academic writing by vetted mentors.';
        canonicalPath = '/blog';
        const blogQueryParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const hasBlogFilter = Boolean(
          blogQueryParams &&
            ['q', 'search', 'category', 'tag', 'sort', 'filter'].some((k) => blogQueryParams.has(k))
        );
        if (hasBlogFilter) {
          robots = 'noindex, nofollow';
        }
        structuredData = {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'University Tutors Academic Blog & Study Guides',
          url: 'https://university-tutors.com/blog',
          description,
          blogPost: storeState.blogs
            .filter((b) => isBlogPublished(b))
            .slice(0, 12)
            .map((b) => ({
              '@type': 'BlogPosting',
              headline: b.title,
              url: `https://university-tutors.com${getBlogCanonicalPath(b)}`,
              datePublished: b.publishedAt || '2026-10-01T00:00:00.000Z',
              author: { '@type': 'Organization', name: b.author || 'University Tutors Editorial Team' },
            })),
        };
      } else if (parseBlogRoutePath(activeView)) {
        const parsedBlog = parseBlogRoutePath(activeView)!;
        const ssrData =
          typeof window !== 'undefined'
            ? (window as Window & { __INITIAL_SSR_DATA__?: { routeType?: string; blog?: any } }).__INITIAL_SSR_DATA__
            : undefined;
        const publishedBlogs = storeState.blogs.filter((b) => isBlogPublished(b));
        const matchedBlog =
          publishedBlogs.find(
            (b) => normalizeBlogLanguage(b.language) === parsedBlog.language && matchesBlogSlugOrId(b, parsedBlog.slugOrId)
          ) ||
          (ssrData?.routeType === 'blog-post' &&
          ssrData.blog &&
          isBlogPublished(ssrData.blog) &&
          normalizeBlogLanguage(ssrData.blog.language) === parsedBlog.language &&
          matchesBlogSlugOrId(ssrData.blog, parsedBlog.slugOrId)
            ? ssrData.blog
            : undefined);
        ogType = 'article';
        const langMeta = BLOG_LANGUAGE_META[parsedBlog.language];
        htmlLang = langMeta.code;
        htmlDir = langMeta.dir;
        if (matchedBlog) {
          title = matchedBlog.seoTitle
            ? String(matchedBlog.seoTitle).trim()
            : `${matchedBlog.title} | University Tutors`;
          description =
            matchedBlog.metaDescription ||
            matchedBlog.excerpt ||
            String(matchedBlog.content || '').replace(/[#*`>_]/g, '').replace(/\s+/g, ' ').trim().slice(0, 155) ||
            defaultDesc;
          canonicalPath = getBlogCanonicalPath(matchedBlog);
          const blogImg = matchedBlog.imageUrl || matchedBlog.image;
          if (blogImg) ogImage = blogImg;

          const kwList = [
            ...(matchedBlog.focusKeyword ? [matchedBlog.focusKeyword] : []),
            ...parseKeywordCsv(matchedBlog.shortTailKeywords),
            ...parseKeywordCsv(matchedBlog.longTailKeywords),
            ...parseKeywordCsv(matchedBlog.lsiKeywords),
            ...parseKeywordCsv(matchedBlog.nlpEntities),
          ];
          if (kwList.length > 0) keywords = Array.from(new Set(kwList));

          const groupId = String(matchedBlog.translationGroupId || '').trim();
          if (groupId) {
            const siblings = publishedBlogs.filter(
              (b) => String(b.translationGroupId || '').trim() === groupId
            );
            if (siblings.length > 1) {
              const seenLangs = new Set<string>();
              const altLinks: HreflangAlternateLink[] = [];
              let defaultHref = '';
              for (const sib of siblings) {
                const sLang = normalizeBlogLanguage(sib.language);
                if (seenLangs.has(sLang)) continue;
                seenLangs.add(sLang);
                const fullHref = `https://university-tutors.com${getBlogCanonicalPath(sib)}`;
                altLinks.push({ hreflang: sLang, href: fullHref });
                if (sLang === 'en') defaultHref = fullHref;
              }
              altLinks.push({
                hreflang: 'x-default',
                href: defaultHref || `https://university-tutors.com${canonicalPath}`,
              });
              hreflangLinks = altLinks;
            }
          }

          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: matchedBlog.title,
            description,
            inLanguage: parsedBlog.language,
            image: ogImage,
            datePublished: matchedBlog.publishedAt || '2026-10-01T00:00:00.000Z',
            dateModified: (matchedBlog as any).updatedAt || matchedBlog.publishedAt || '2026-10-01T00:00:00.000Z',
            articleSection: matchedBlog.category || 'Academic Guides',
            author: { '@type': 'Organization', name: matchedBlog.author || 'University Tutors Editorial Team' },
            publisher: {
              '@type': 'Organization',
              name: 'University Tutors',
              logo: { '@type': 'ImageObject', url: 'https://university-tutors.com/logo.webp' },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': `https://university-tutors.com${canonicalPath}` },
          };
        } else {
          title = '404 — Article Not Found | University Tutors';
          canonicalPath = `${langMeta.urlPrefix}/${encodeURIComponent(parsedBlog.slugOrId)}`;
          robots = 'noindex, follow';
          structuredData = null;
        }
      } else if (activeView === 'whatsapp') {
        title = '24/7 WhatsApp Academic Concierge - University Tutors';
        canonicalPath = '/whatsapp';
        robots = 'noindex, nofollow';
        structuredData = null;
      } else if (
        activeView === 'auth' ||
        activeView === 'admin-login' ||
        activeView === 'dashboard' ||
        activeView === 'verify-email'
      ) {
        title =
          activeView === 'admin-login'
            ? 'Admin Sign In - University Tutors'
            : activeView === 'dashboard'
              ? 'Account Dashboard - University Tutors'
              : activeView === 'verify-email'
                ? 'Verify Account Email - University Tutors'
                : 'Sign In or Create Account - University Tutors';
        canonicalPath = typeof window !== 'undefined' ? window.location.pathname || '/auth' : '/auth';
        robots = 'noindex, nofollow';
        structuredData = null;
      } else if (activeView === 'google-disclosure') {
        title = 'Google OAuth Data Disclosure - University Tutors';
        canonicalPath = '/google-disclosure';
      } else if (activeView === 'tutors-directory' || activeView === 'tutors') {
        title = 'Find Verified University Mentors & Tutors | University Tutors';
        description =
          'Browse 500+ vetted PhD and Master’s university tutors across computer science, calculus, organic chemistry, nursing, finance, and academic writing.';
        canonicalPath = '/tutors';
        const dirQueryParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const hasFilterParams = Boolean(
          dirQueryParams &&
            ['q', 'search', 'subject', 'location', 'country', 'sort', 'minrate', 'maxrate', 'tier', 'category', 'filter'].some(
              (k) => dirQueryParams.has(k)
            )
        );
        const pageNum = dirQueryParams ? parseInt(dirQueryParams.get('page') || '1', 10) : 1;
        if (hasFilterParams) {
          robots = 'noindex, nofollow';
        } else if (Number.isFinite(pageNum) && pageNum > 1) {
          robots = 'noindex, follow';
        }
      } else if (activeView === 'get-a-quote') {
        title = 'Get a Binding Milestone Quote - University Tutors';
        canonicalPath = '/get-a-quote';
        const quoteParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        if (quoteParams && ['subject', 'q', 'search', 'location', 'filter'].some((k) => quoteParams.has(k))) {
          robots = 'noindex, follow';
        }
      } else if (activeView === 'universities') {
        title = 'Online Universities: Coursework Help, Tutoring & Assignment Support';
        description =
          'Browse 54+ accredited online universities for 1-on-1 coursework help, tutoring & assignment support across Canvas, Blackboard Ultra, and Brightspace.';
        canonicalPath = '/myuniversity';
        structuredData = [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: title,
            description,
            url: 'https://university-tutors.com/myuniversity',
          },
          buildUniversityBreadcrumbSchema({}),
        ];
        if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
          robots = 'noindex, follow';
        }
      } else if (activeView === 'massey-distance-learning') {
        title = MASSEY_DISTANCE_SEO.title;
        description = MASSEY_DISTANCE_SEO.description;
        canonicalPath = MASSEY_DISTANCE_SEO.path;
        structuredData = [
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: MASSEY_DISTANCE_SEO.h1,
            description,
            url: `https://university-tutors.com${canonicalPath}`,
            about: {
              '@type': 'CollegeOrUniversity',
              name: 'Massey University',
            },
          },
          buildUniversityBreadcrumbSchema({
            universityName: 'Massey University Distance Learning',
            universitySlug: 'massey-university-distance-learning',
          }),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: MASSEY_DISTANCE_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.answer,
              },
            })),
          },
        ];
        if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
          robots = 'noindex, follow';
        }
      } else if (activeView === 'uop-hub') {
        const uopMeta = buildUniversityHubSeoMeta({
          universityName: 'University of Phoenix',
          shortName: 'UoP',
          lmsPlatform: 'Blackboard Ultra',
          totalSupportedCourses: 80,
          popularCourseCodes: ['LDR/531', 'QRB/501', 'FIN/571'],
        });
        title = uopMeta.title;
        description = uopMeta.description;
        canonicalPath = '/myuniversity/university-of-phoenix';
        structuredData = [
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: title,
            description,
            url: `https://university-tutors.com${canonicalPath}`,
          },
          buildUniversityBreadcrumbSchema({
            universityName: 'University of Phoenix',
            universitySlug: 'university-of-phoenix',
          }),
        ];
        if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
          robots = 'noindex, follow';
        }
      } else if (activeView === 'uop-ldr-531') {
        const ldrMeta = buildUniversityCourseSeoMeta({
          universityName: 'University of Phoenix',
          courseCode: 'LDR/531',
          courseTitle: 'Organizational Leadership',
          lmsPlatform: 'Blackboard Ultra',
        });
        title = ldrMeta.title;
        description = ldrMeta.description;
        canonicalPath = '/myuniversity/university-of-phoenix/ldr-531';
        structuredData = [
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: 'University of Phoenix LDR/531 Organizational Leadership',
            courseCode: 'LDR/531',
            description,
            url: `https://university-tutors.com${canonicalPath}`,
            provider: {
              '@type': 'EducationalOrganization',
              name: 'University Tutors',
              url: 'https://university-tutors.com',
            },
          },
          buildUniversityBreadcrumbSchema({
            universityName: 'University of Phoenix',
            universitySlug: 'university-of-phoenix',
            courseLabel: 'LDR/531 Organizational Leadership',
            courseSlug: 'ldr-531',
          }),
        ];
        if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
          robots = 'noindex, follow';
        }
      } else if (activeView.startsWith('uopx-page:')) {
        const uopxSlug = activeView.slice('uopx-page:'.length);
        const uopxPage = getUopxPageBySlug(uopxSlug);
        if (uopxPage) {
          title = uopxPage.title;
          description = uopxPage.metaDescription;
          keywords = uopxPage.keywords;
          canonicalPath = uopxPage.path;
          ogType = uopxPage.type === 'guide' ? 'article' : 'website';
          structuredData = buildUopxStructuredData(uopxPage);
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView.startsWith('uop-course:')) {
        const courseSlug = activeView.slice('uop-course:'.length);
        const courseInfo = getUopTier2Course(courseSlug);
        if (courseInfo) {
          const courseMeta = buildUniversityCourseSeoMeta({
            universityName: 'University of Phoenix',
            courseCode: courseInfo.code,
            courseTitle: courseInfo.title,
            lmsPlatform: 'Blackboard Ultra',
          });
          title = courseMeta.title;
          description = courseMeta.description;
          canonicalPath = `/myuniversity/university-of-phoenix/${courseInfo.slug}`;
          structuredData = [
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: `University of Phoenix ${courseInfo.code} ${courseInfo.title}`,
              courseCode: courseInfo.code,
              description,
              url: `https://university-tutors.com${canonicalPath}`,
              provider: {
                '@type': 'EducationalOrganization',
                name: 'University Tutors',
                url: 'https://university-tutors.com',
              },
            },
            buildUniversityBreadcrumbSchema({
              universityName: 'University of Phoenix',
              universitySlug: 'university-of-phoenix',
              courseLabel: `${courseInfo.code} ${courseInfo.title}`,
              courseSlug: courseInfo.slug,
            }),
          ];
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView.startsWith('uop-deliverable:')) {
        const parts = activeView.slice('uop-deliverable:'.length).split('/');
        const subInfo = parts.length === 2 ? getUopDeliverableSubpage(parts[0], parts[1]) : null;
        if (subInfo) {
          const parentCourse =
            subInfo.courseSlug === 'ldr-531'
              ? { code: 'LDR/531', title: 'Organizational Leadership', slug: 'ldr-531' }
              : getUopTier2Course(subInfo.courseSlug);
          const delivMeta = buildUniversityDeliverableSeoMeta({
            universityName: 'University of Phoenix',
            courseCode: parentCourse?.code || subInfo.courseSlug.toUpperCase(),
            courseTitle: parentCourse?.title || subInfo.title,
            deliverableShortTitle: subInfo.shortTitle,
            lmsPlatform: 'Blackboard Ultra',
          });
          title = delivMeta.title;
          description = delivMeta.description;
          canonicalPath = `/myuniversity/university-of-phoenix/${subInfo.courseSlug}/${subInfo.slug}`;
          ogType = 'article';
          const delivUrl = `https://university-tutors.com${canonicalPath}`;
          structuredData = [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: subInfo.title,
              description,
              url: delivUrl,
              mainEntityOfPage: { '@type': 'WebPage', '@id': delivUrl },
              image: ['https://university-tutors.com/logo.webp'],
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              author: {
                '@type': 'Organization',
                name: 'University Tutors Academic Team',
                url: 'https://university-tutors.com/',
              },
              publisher: {
                '@type': 'Organization',
                name: 'University Tutors',
                url: 'https://university-tutors.com/',
                logo: {
                  '@type': 'ImageObject',
                  url: 'https://university-tutors.com/logo.webp',
                },
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: subInfo.title,
              description,
              url: delivUrl,
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              educationalLevel: 'Graduate',
              learningResourceType: subInfo.deliverableType,
            },
            buildUniversityBreadcrumbSchema({
              universityName: 'University of Phoenix',
              universitySlug: 'university-of-phoenix',
              courseLabel: parentCourse
                ? `${parentCourse.code} ${parentCourse.title}`
                : subInfo.courseSlug.toUpperCase(),
              courseSlug: subInfo.courseSlug,
              deliverableLabel: subInfo.shortTitle,
              deliverableSlug: subInfo.slug,
            }),
          ];
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView.startsWith('uni-course:')) {
        const parts = activeView.slice('uni-course:'.length).split('/');
        const gCourse = parts.length === 2 ? getGlobalUniCourse(parts[0], parts[1]) : null;
        if (gCourse) {
          title = gCourse.seoTitle;
          description = gCourse.metaDescription;
          canonicalPath = `/myuniversity/${gCourse.uniSlug}/${gCourse.slug}`;
          structuredData = [
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: `${gCourse.university.name} ${gCourse.code} ${gCourse.title}`,
              courseCode: gCourse.code,
              description,
              url: `https://university-tutors.com${canonicalPath}`,
              provider: {
                '@type': 'EducationalOrganization',
                name: 'University Tutors',
                url: 'https://university-tutors.com',
              },
            },
            buildUniversityBreadcrumbSchema({
              universityName: gCourse.university.name,
              universitySlug: gCourse.uniSlug,
              courseLabel: `${gCourse.code} ${gCourse.title}`,
              courseSlug: gCourse.slug,
            }),
          ];
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView.startsWith('uni-deliverable:')) {
        const parts = activeView.slice('uni-deliverable:'.length).split('/');
        const gSub = parts.length === 3 ? getGlobalUniDeliverable(parts[0], parts[1], parts[2]) : null;
        const gParent = parts.length === 3 ? getGlobalUniCourse(parts[0], parts[1]) : null;
        if (gSub) {
          title = gSub.seoTitle;
          description = gSub.metaDescription;
          canonicalPath = `/myuniversity/${gSub.uniSlug}/${gSub.courseSlug}/${gSub.slug}`;
          ogType = 'article';
          const gSubUrl = `https://university-tutors.com${canonicalPath}`;
          structuredData = [
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: gSub.title,
              description,
              url: gSubUrl,
              mainEntityOfPage: { '@type': 'WebPage', '@id': gSubUrl },
              image: ['https://university-tutors.com/logo.webp'],
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              author: {
                '@type': 'Organization',
                name: 'University Tutors Academic Team',
                url: 'https://university-tutors.com/',
              },
              publisher: {
                '@type': 'Organization',
                name: 'University Tutors',
                url: 'https://university-tutors.com/',
                logo: {
                  '@type': 'ImageObject',
                  url: 'https://university-tutors.com/logo.webp',
                },
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: gSub.title,
              description,
              url: gSubUrl,
              datePublished: '2026-09-15T00:00:00.000Z',
              dateModified: '2026-12-29T00:00:00.000Z',
              educationalLevel: 'Higher Education',
              learningResourceType: gSub.deliverableType,
            },
            buildUniversityBreadcrumbSchema({
              universityName: gParent?.university.name || gSub.uniSlug,
              universitySlug: gSub.uniSlug,
              courseLabel: gParent ? `${gParent.code} ${gParent.title}` : gSub.courseSlug.toUpperCase(),
              courseSlug: gSub.courseSlug,
              deliverableLabel: gSub.shortTitle,
              deliverableSlug: gSub.slug,
            }),
          ];
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView.startsWith('myuniversity-hub:')) {
        const hubSlug = activeView.slice('myuniversity-hub:'.length);
        const hubProfile = getUniversityHubProfile(hubSlug);
        if (hubProfile) {
          const u = hubProfile.university;
          const hubMeta = buildUniversityHubSeoMeta({
            universityName: u.name,
            shortName: u.shortName,
            lmsPlatform: u.lmsPlatform,
            totalSupportedCourses: u.totalSupportedCourses,
            popularCourseCodes: u.popularCourses.slice(0, 3).map((c) => c.code),
          });
          title = hubMeta.title;
          description = hubMeta.description;
          canonicalPath = `/myuniversity/${u.slug}`;
          structuredData = [
            {
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: title,
              description,
              url: `https://university-tutors.com${canonicalPath}`,
            },
            buildUniversityBreadcrumbSchema({
              universityName: u.name,
              universitySlug: u.slug,
            }),
          ];
          if (typeof window !== 'undefined' && hasUniversityDuplicateQueryParams(window.location.search)) {
            robots = 'noindex, follow';
          }
        }
      } else if (activeView === 'earn2000') {
        title = 'Affiliate & Referral Program — Earn Up to $2,000/Month | University Tutors';
        description =
          'Share your personal University Tutors referral link with classmates. They get 10% off their first booking, and you earn up to 15% recurring commission.';
        canonicalPath = '/earn$2000';
      } else if (activeView === 'privacy') {
        title = 'Privacy Policy & Data Compliance - University Tutors';
        canonicalPath = '/privacy';
      } else if (activeView === 'terms') {
        title = 'Terms of Service & Escrow Safeguards - University Tutors';
        canonicalPath = '/terms';
      } else if (activeView === 'user-data') {
        title = 'Platform User Data & Directory - University Tutors';
        description =
          'Complete platform user registry of students, credentialed tutors, and administrators with real-time verification status.';
        canonicalPath = '/user-data';
        robots = 'noindex, nofollow';
        structuredData = null;
      } else if (activeView === 'data-deletion') {
        title = 'User Data Deletion Instructions - University Tutors';
        description =
          'Instructions on how to request the permanent deletion of your account and personal data from University Tutors, compliant with Meta, GDPR, and global standards.';
        canonicalPath = '/data-deletion';
      } else if (activeView === 'tools') {
        title = 'Free Online Student Tools Suite — PDF, Citations, Charts, CV & GPA | University Tutors';
        description =
          'Free, 100% private browser-based academic & STEM calculators for university students: Biology & Genetics Simulators, Chemistry & Spectroscopy Calculators, PDF Merger, Citations & CGPA.';
        canonicalPath = '/tools';
      } else if (matchMathRouteView(activeView)) {
        const { resolveMathRoute } = await import('./data/mathToolsRegistry');
        const mRoute = resolveMathRoute(activeView);
        if (mRoute) {
          if (mRoute.kind === 'hub') {
            title = 'Free University Mathematics & Statistics Calculators (27 Tools) | University-Tutors.com';
            description =
              '27 free interactive browser-based Mathematics & Statistics solvers: Algebra, Unit Circle, Symbolic Derivatives, Riemann Integrals, Matrix RREF, Eigenvalues, Hypothesis Testing, RK4 ODEs & RSA.';
            canonicalPath = '/tools/math';
          } else {
            title = mRoute.tool.seoTitle;
            description = mRoute.tool.seoDescription;
            canonicalPath = mRoute.tool.path;
            keywords = mRoute.tool.seoKeywords;
          }
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: mRoute.kind === 'tool' ? mRoute.tool.heroH1 || mRoute.tool.title : title,
            description,
            ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
            url: `https://university-tutors.com${canonicalPath}`,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          };
        }
      } else if (matchScienceRouteView(activeView)) {
        const { resolveScienceRoute } = await import('./data/scienceToolsRegistry');
        const sciRoute = resolveScienceRoute(activeView);
        if (sciRoute) {
          if (sciRoute.kind === 'hub') {
            if (sciRoute.category === 'Biology') {
              title = 'Free Biology, Genetics & Molecular Lab Calculators (14 Tools) | University-Tutors.com';
              description =
                '14 free interactive browser-based Biology calculators: Punnett Square, DNA/RNA/Protein Translator, PCR Master Mix, CRISPR gRNA, Agarose Gel Simulator, Hardy-Weinberg, CFU/mL & Water Potential.';
              canonicalPath = '/tools/biology';
            } else {
              title = 'Free Chemistry, Stoichiometry & Spectroscopy Calculators (16 Tools) | University-Tutors.com';
              description =
                '16 free interactive browser-based Chemistry calculators: Periodic Table, Molar Mass, Equation Balancer, Limiting Reagent, Henderson-Hasselbalch Buffer, Titration, Nernst, VSEPR & NMR/IR Lookup.';
              canonicalPath = '/tools/chemistry';
            }
          } else {
            title = sciRoute.tool.seoTitle;
            description = sciRoute.tool.seoDescription;
            canonicalPath = sciRoute.tool.path;
            keywords = sciRoute.tool.seoKeywords;
          }
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: sciRoute.kind === 'tool' ? sciRoute.tool.heroH1 || sciRoute.tool.title : title,
            description,
            ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
            url: `https://university-tutors.com${canonicalPath}`,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          };
        }
      } else if (matchCsRouteView(activeView)) {
        const { CS_HUB_KEYWORDS, resolveCsRoute } = await import('./data/csToolsRegistry');
        const csRoute = resolveCsRoute(activeView);
        if (csRoute) {
          if (csRoute.kind === 'hub') {
            title = 'Free Computer Science & Programming Student Tools (10 Tools) | University-Tutors.com';
            description =
              '10 free 100% browser-based Computer Science tools: SQL Query Playground, Boolean Truth Table & Logic Gates, Binary/IEEE 754 Converter, Sorting & BST Visualizers, CIDR Subnet Calculator, Regex Debugger, Big-O Analyzer, Diff Checker & JWT Inspector.';
            canonicalPath = '/tools/computer-science';
            keywords = CS_HUB_KEYWORDS;
          } else {
            title = csRoute.tool.seoTitle;
            description = csRoute.tool.seoDescription;
            canonicalPath = csRoute.tool.path;
            keywords = csRoute.tool.keywords;
          }
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: title,
            description,
            keywords: keywords.join(', '),
            url: `https://university-tutors.com${canonicalPath}`,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          };
        }
      } else if (matchStudentToolSlug(activeView)) {
        const toolSlug = matchStudentToolSlug(activeView)!;
        const { STUDENT_TOOLS_BY_SLUG } = await import('./data/studentToolsData');
        const toolDef = STUDENT_TOOLS_BY_SLUG[toolSlug as keyof typeof STUDENT_TOOLS_BY_SLUG];
        if (toolDef) {
          title = toolDef.seoTitle;
          description = toolDef.seoDescription;
          canonicalPath = toolDef.path;
          keywords = toolDef.keywords;
          structuredData = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: toolDef.heroH1 || toolDef.name,
            description,
            ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
            url: `https://university-tutors.com${canonicalPath}`,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          };
        }
      }

      if (!cancelled) {
        updatePageSeo({
          title,
          description,
          keywords,
          canonicalPath,
          ogType,
          ogImage,
          robots,
          hreflangLinks,
          htmlLang,
          htmlDir,
          structuredData,
        });

        // First-party, privacy-friendly public page view tracking (no cookies/PII, excludes admin/private/404 views)
        const isPrivateOrErrorView =
          activeView === 'dashboard' ||
          activeView === 'admin-login' ||
          activeView === 'auth' ||
          activeView === 'verify-email' ||
          activeView === 'user-data' ||
          activeView === 'not-found' ||
          (activeView === 'tutor-profile' && !selectedTutorProfile && isLoadingTutorProfile);

        const cleanTrackedPath = (canonicalPath || '/').split('?')[0].split('#')[0].trim().toLowerCase() || '/';
        const isPrivatePath =
          cleanTrackedPath.startsWith('/admin') ||
          cleanTrackedPath.startsWith('/dashboard') ||
          cleanTrackedPath.startsWith('/auth') ||
          cleanTrackedPath.startsWith('/login') ||
          cleanTrackedPath.startsWith('/signup') ||
          cleanTrackedPath.startsWith('/student') ||
          cleanTrackedPath.startsWith('/tutor/dashboard') ||
          cleanTrackedPath.startsWith('/chat') ||
          cleanTrackedPath.startsWith('/user-data') ||
          cleanTrackedPath.startsWith('/api');

        const getClientTimezone = (): string => {
          try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
          } catch {
            return '';
          }
        };

        const flushPreviousPageStay = () => {
          const prevStay = activeStayRef.current;
          if (!prevStay.path) return;
          const now = Date.now();
          let totalMs = prevStay.accumulatedMs;
          if (prevStay.visibleStartedAt !== null) {
            totalMs += Math.max(0, now - prevStay.visibleStartedAt);
          }
          const seconds = Math.round(totalMs / 1000);
          const prevPath = prevStay.path;
          const isNewSession = !prevStay.hasReportedSession;

          activeStayRef.current = {
            path: null,
            visibleStartedAt: null,
            accumulatedMs: 0,
            hasReportedSession: false,
          };

          if (seconds >= 1) {
            void apiFetch('/api/analytics/duration', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                path: prevPath,
                durationSeconds: Math.min(1800, seconds),
                isNewSession,
                timezone: getClientTimezone(),
              }),
              keepalive: true,
            }).catch(() => {});
          }
        };

        if (isPrivateOrErrorView || isPrivatePath) {
          flushPreviousPageStay();
          lastTrackedPagePathRef.current = null;
        } else if (lastTrackedPagePathRef.current !== cleanTrackedPath) {
          flushPreviousPageStay();
          lastTrackedPagePathRef.current = cleanTrackedPath;
          activeStayRef.current = {
            path: cleanTrackedPath,
            visibleStartedAt:
              typeof document === 'undefined' || document.visibilityState === 'visible'
                ? Date.now()
                : null,
            accumulatedMs: 0,
            hasReportedSession: false,
          };

          const initialReferrer =
            !hasSentInitialReferrerRef.current && typeof document !== 'undefined'
              ? document.referrer || ''
              : '';
          hasSentInitialReferrerRef.current = true;
          const deviceType =
            typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';

          void apiFetch('/api/analytics/pageview', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              path: cleanTrackedPath,
              referrer: initialReferrer,
              deviceType,
              timezone: getClientTimezone(),
            }),
            keepalive: true,
          }).catch(() => {
            // Silent non-blocking analytics beacon
          });
        }
      }
    };

    void applySeo();
    return () => {
      cancelled = true;
    };
  }, [activeView, activeCountryTutoringSlug, activeSpecializedServiceSlug, activeCsvKeywordSlug, selectedTutorProfile, isLoadingTutorProfile, storeState.blogs]);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setStoreState({
        currentUser: store.currentUser,
        users: store.users,
        blogs: store.blogs,
        faqs: store.faqs,
        chats: store.chats,
        messages: store.messages,
        quotes: store.quotes,
        assignments: store.assignments,
        payments: store.payments,
        supportTickets: store.supportTickets,
        reviews: store.reviews,
        invoices: store.invoices,
        activityLogs: store.activityLogs,
        appNotifications: store.appNotifications,
        sops: store.sops,
        assignmentReports: store.assignmentReports,
        agreements: store.agreements,
        activeStudentsOnline: store.activeStudentsOnline,
        emails: store.emails || [],
        connectionStatus: store.connectionStatus || 'syncing',
        lastSyncTime: store.lastSyncTime || null,
        syncError: store.syncError || null,
        sessionExpiredMessage: store.sessionExpiredMessage || null,
        tabStates: store.tabStates || {},
        isLoadingMessages: store.isLoadingMessages || false,
        chatError: store.chatError || null,
        isSessionInitialized: store.isSessionInitialized,
      });
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (storeState.sessionExpiredMessage && activeView === 'dashboard') {
      setActiveChat(null);
      setActiveView('auth');
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/auth');
      }
    }
  }, [storeState.sessionExpiredMessage, activeView]);

  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const verifiedUser = await store.verifySession(true, true);
        if (!verifiedUser) {
          return;
        }
        const redirectUrl = typeof event.data.redirectUrl === 'string' ? event.data.redirectUrl : '';
        if (redirectUrl) {
          const cleanView = redirectUrl.replace(/^\//, '');
          handleNavigate(cleanView);
        } else {
          handleNavigate('dashboard');
        }
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  useEffect(() => {
    if (activeChat) {
      void store.subscribeToChatDetails(activeChat.id);
    }
  }, [activeChat]);

  const openTutorProfileById = async (tutorIdOrSlug: string, pushUrl = true) => {
    const cleanParam = decodeURIComponent(tutorIdOrSlug || '').trim();
    if (!cleanParam) return;
    const lowerParam = cleanParam.toLowerCase();

    const syncCanonicalBrowserUrl = (tutor: User, shouldPush: boolean) => {
      if (typeof window === 'undefined') return;
      const canonicalSlug = getTutorCanonicalSlug(tutor, store.getTutorSlugMap());
      const targetPath = `/tutor/${encodeURIComponent(canonicalSlug)}`;
      if (shouldPush) {
        if (window.location.pathname !== targetPath) {
          window.history.pushState(null, '', targetPath);
        }
      } else if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, '', targetPath);
      }
    };

    const findInList = (list: User[]) => {
      const slugMap = assignUniqueTutorSlugs(
        list.filter((u) => u && (u.role === UserRole.TUTOR || String(u.id || '').startsWith('tutor')))
      );
      return (
        list.find((u) => getTutorCanonicalSlug(u, slugMap) === lowerParam) ||
        list.find((u) => u.id === cleanParam || u.id.toLowerCase() === lowerParam) ||
        list.find((u) => matchesTutorSlugOrId(u, cleanParam, slugMap))
      );
    };

    const localMatch = findInList(store.users);
    if (localMatch) {
      const normalizedLocal = store.upsertTutorPreview(localMatch);
      syncCanonicalBrowserUrl(normalizedLocal, pushUrl);
      setIsLoadingTutorProfile(false);
      setSelectedTutorProfile(normalizedLocal);
      setActiveView('tutor-profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const lookupKey = normalizedLocal.slug || normalizedLocal.id;
      void apiFetch(`/api/tutors/${encodeURIComponent(lookupKey)}`)
        .then(async (res) => {
          if (!res.ok) return;
          const data = await res.json().catch(() => null);
          if (data?.tutor) {
            const enriched = store.upsertTutorPreview(data.tutor);
            setSelectedTutorProfile((prev) => (prev && prev.id === enriched.id ? enriched : prev));
            syncCanonicalBrowserUrl(enriched, false);
          }
        })
        .catch(() => {});
      return;
    }

    setIsLoadingTutorProfile(true);
    setActiveView('tutor-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await apiFetch(`/api/tutors/${encodeURIComponent(cleanParam)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.tutor) {
          const normalized = store.upsertTutorPreview(data.tutor);
          setSelectedTutorProfile(normalized);
          setIsLoadingTutorProfile(false);
          setActiveView('tutor-profile');
          syncCanonicalBrowserUrl(normalized, pushUrl);
          return;
        }
      }
    } catch {
      // Try client fallback catalog below before redirecting
    }

    try {
      const fallbackPool = await store.loadTrendingTutorsFallback();
      const fallbackMatch = findInList(fallbackPool);
      if (fallbackMatch) {
        const normalizedFallback = store.upsertTutorPreview(fallbackMatch);
        setSelectedTutorProfile(normalizedFallback);
        setIsLoadingTutorProfile(false);
        setActiveView('tutor-profile');
        syncCanonicalBrowserUrl(normalizedFallback, pushUrl);
        return;
      }
    } catch {
      // Ignore fallback error
    }

    setIsLoadingTutorProfile(false);
    setSelectedTutorProfile(null);
    setActiveView('not-found');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: string) => {
    let path = '/' + view;
    const activeUser = store.currentUser || storeState.currentUser;

    if (view.startsWith('location:')) {
      const loc = sanitizeQueryParamValue(view.replace('location:', ''));
      const locSlug = slugifyQueryToken(loc);
      setLocationFilter(loc);
      setSubjectFilter('');
      setSelectedTutorProfile(null);
      setActiveView('tutors-directory');
      path = locSlug ? `/tutors?location=${encodeURIComponent(locSlug)}` : '/tutors';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view.startsWith('subject:')) {
      const subj = sanitizeQueryParamValue(view.replace('subject:', ''));
      const subjSlug = slugifyQueryToken(subj);
      setSubjectFilter(subj);
      setLocationFilter('');
      setSelectedTutorProfile(null);
      setActiveView('tutors-directory');
      path = subjSlug ? `/tutors?subject=${encodeURIComponent(subjSlug)}` : '/tutors';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view.startsWith('country-tutoring:')) {
      const slug = view.replace('country-tutoring:', '').toLowerCase().trim();
      setActiveCountryTutoringSlug(slug);
      setSelectedTutorProfile(null);
      setActiveView('country-online-tutoring');
      path = '/online-tutoring-' + slug;
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view.startsWith('online-tutoring-')) {
      const slug = view.replace('online-tutoring-', '').toLowerCase().trim();
      setActiveCountryTutoringSlug(slug);
      setSelectedTutorProfile(null);
      setActiveView('country-online-tutoring');
      path = '/' + view;
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const dedicatedService = resolveDedicatedServiceRoute(view);
    if (dedicatedService) {
      setSelectedTutorProfile(null);
      setActiveView(dedicatedService.view);
      path = dedicatedService.path;
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'tools' || view === '/tools') {
      setSelectedTutorProfile(null);
      setActiveView('tools');
      window.history.pushState(null, '', '/tools');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const matchedMathView = matchMathRouteView(view);
    if (matchedMathView) {
      setSelectedTutorProfile(null);
      setActiveView(matchedMathView);
      window.history.pushState(null, '', '/' + matchedMathView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const matchedScienceView = matchScienceRouteView(view);
    if (matchedScienceView) {
      setSelectedTutorProfile(null);
      setActiveView(matchedScienceView);
      window.history.pushState(null, '', '/' + matchedScienceView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const matchedCsView = matchCsRouteView(view);
    if (matchedCsView) {
      setSelectedTutorProfile(null);
      setActiveView(matchedCsView);
      window.history.pushState(null, '', '/' + matchedCsView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const matchedTool = matchStudentToolRoute(view);
    if (matchedTool) {
      setSelectedTutorProfile(null);
      setActiveView(matchedTool.viewKey);
      window.history.pushState(null, '', matchedTool.path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (isSpecializedServiceSlug(view)) {
      const cleanSlug = view.replace(/^\//, '').toLowerCase().trim();
      setActiveSpecializedServiceSlug(cleanSlug);
      setSelectedTutorProfile(null);
      setActiveView('specialized-service');
      path = '/' + cleanSlug;
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (isCsvKeywordPageSlug(view)) {
      const cleanSlug = normalizeCsvKeywordSlug(view);
      setActiveCsvKeywordSlug(cleanSlug);
      setSelectedTutorProfile(null);
      setActiveView('csv-keyword-page');
      path = '/' + cleanSlug;
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      view === 'tutors' ||
      view === '/tutors' ||
      view === 'tutors-directory' ||
      view === '/tutors-directory' ||
      view === 'find-a-tutor' ||
      view === '/find-a-tutor'
    ) {
      setSelectedTutorProfile(null);
      setLocationFilter('');
      setSubjectFilter('');
      void store.ensureFullDirectoryLoaded();
      setActiveView('tutors-directory');
      path = '/tutors';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      view.startsWith('tutor-profile:') ||
      view.startsWith('/tutor-profile/') ||
      (view.startsWith('/tutor/') && view !== '/tutor/dashboard') ||
      (view.startsWith('/tutors/') && view !== '/tutors-directory')
    ) {
      const tutorId = decodeURIComponent(
        view
          .replace(/^tutor-profile:/i, '')
          .replace(/^\/tutor-profile\//i, '')
          .replace(/^\/tutors\//i, '')
          .replace(/^\/tutor\//i, '')
          .split('?')[0]
          .split('#')[0]
          .trim()
      );
      if (tutorId) {
        void openTutorProfileById(tutorId, true);
        return;
      }
    }

    if (view.startsWith('book-tutor:')) {
      const tutorId = decodeURIComponent(view.replace('book-tutor:', '').trim());
      if (tutorId) {
        handleOpenChat(
          tutorId,
          'Hi! I found your profile on University-Tutors.com and would like to book a 1-on-1 tutoring session.'
        );
        return;
      }
    }

    if (view.startsWith('search-tutors:')) {
      const q = sanitizeQueryParamValue(view.replace('search-tutors:', ''));
      setSelectedTutorProfile(null);
      setSubjectFilter(q);
      setLocationFilter('');
      setActiveView('tutors-directory');
      path = q ? '/tutors?q=' + encodeURIComponent(q) : '/tutors';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'sop') {
      setIsSopModalOpen(true);
      return;
    }

    if (view === 'user-data' || view === 'users-data' || view === 'user data') {
      if (
        !storeState.currentUser ||
        (storeState.currentUser.role !== UserRole.ADMIN && storeState.currentUser.role !== UserRole.SUBADMIN)
      ) {
        setActiveView('admin-login');
        window.history.pushState(null, '', '/admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setSelectedTutorProfile(null);
      setActiveView('user-data');
      path = '/user-data';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      view === 'data-deletion' ||
      view === 'data-deletion-instructions' ||
      view === 'user-data-deletion' ||
      view === 'data deletion'
    ) {
      setSelectedTutorProfile(null);
      setActiveView('data-deletion');
      path = '/data-deletion';
      window.history.pushState(null, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const parsedNavBlog = parseBlogRoutePath(view);
    if (parsedNavBlog) {
      setSelectedTutorProfile(null);
      void store.ensureCatalogDataLoaded();
      const targetPath = `${BLOG_LANGUAGE_META[parsedNavBlog.language].urlPrefix}/${encodeURIComponent(parsedNavBlog.slugOrId)}`;
      const targetView =
        parsedNavBlog.language === 'en'
          ? `blog/${parsedNavBlog.slugOrId}`
          : `${parsedNavBlog.language}/blog/${parsedNavBlog.slugOrId}`;
      window.history.pushState(null, '', targetPath);
      setActiveView(targetView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view.startsWith('our-blog/') || view.startsWith('/our-blog/')) {
      const cleanBlogSlug = decodeURIComponent(
        view
          .replace(/^\/?our-blog\//i, '')
          .split('?')[0]
          .split('#')[0]
          .trim()
      ).toLowerCase();
      if (cleanBlogSlug) {
        setSelectedTutorProfile(null);
        void store.ensureCatalogDataLoaded();
        window.history.pushState(null, '', `/blog/${encodeURIComponent(cleanBlogSlug)}`);
        setActiveView(`blog/${cleanBlogSlug}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    if (view === 'home' || view === '') {
      path = '/';
    } else if (view === 'localized-de' || view === '/de/online-nachhilfe' || view === '/de' || view === 'de') {
      view = 'localized-de';
      path = '/de/online-nachhilfe';
    } else if (view === 'localized-fr' || view === '/fr/soutien-universitaire' || view === '/fr' || view === 'fr') {
      view = 'localized-fr';
      path = '/fr/soutien-universitaire';
    } else if (view === 'localized-ar' || view === '/ar/online-tutoring' || view === '/ar' || view === 'ar') {
      view = 'localized-ar';
      path = '/ar/online-tutoring';
    } else if (view === '/es' || view === 'es') {
      view = 'services-es';
      path = '/es/services';
    } else if (view === '/it' || view === 'it') {
      view = 'services-it';
      path = '/it/services';
    } else if (view === 'how-it-works' || view === '/how-it-works') {
      window.history.pushState(null, '', '/');
      setActiveView('home');
      setTimeout(() => {
        document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    } else if (view === 'about' || view === 'about-us') {
      view = 'about';
      path = '/about';
    } else if (
      view === 'get-a-quote' ||
      view === 'get-quote' ||
      view === '/get-quote' ||
      view === 'pricing' ||
      view === '/pricing' ||
      view === 'book' ||
      view === '/book' ||
      view.startsWith('book?') ||
      view.startsWith('/book?')
    ) {
      view = 'get-a-quote';
      path = '/get-a-quote';
    } else if (view === 'services' || view === '/services') {
      view = 'services';
      path = '/services';
    } else if (/^(?:services-|\/?)(de|fr|ar|es|it)(?:\/services)?$/i.test(view) && (view.startsWith('services-') || view.endsWith('/services'))) {
      const m = view.match(/^(?:services-|\/?)(de|fr|ar|es|it)/i)!;
      const l = m[1].toLowerCase();
      view = `services-${l}`;
      path = `/${l}/services`;
    } else if (/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i.test(view) || /^\/?(de|fr|ar|es|it)\/services\/([a-z0-9-]+)$/i.test(view)) {
      const m =
        view.match(/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i) ||
        view.match(/^\/?(de|fr|ar|es|it)\/services\/([a-z0-9-]+)$/i);
      const lang = m ? m[1].toLowerCase() : 'de';
      const slug = m ? m[2].toLowerCase() : '1-on-1-live-tutoring';
      view = `service-${lang}-${slug}`;
      path = `/${lang}/services/${slug}`;
    } else if (
      view === 'universities' ||
      view === '/universities' ||
      view === 'myuniversity' ||
      view === '/myuniversity'
    ) {
      view = 'universities';
      path = '/myuniversity';
    } else if (
      view === 'massey-distance-learning' ||
      view === '/myuniversity/massey-university-distance-learning' ||
      view === '/myuniversity/massey-university-distance-learning/' ||
      view === '/universities/massey-university-distance-learning' ||
      view === '/universities/massey-university-distance-learning/'
    ) {
      view = 'massey-distance-learning';
      path = '/myuniversity/massey-university-distance-learning';
    } else if (
      view === 'uop-hub' ||
      view === '/myuniversity/university-of-phoenix' ||
      view === '/myuniversity/university-of-phoenix/' ||
      view === '/universities/university-of-phoenix' ||
      view === '/universities/university-of-phoenix/'
    ) {
      view = 'uop-hub';
      path = '/myuniversity/university-of-phoenix';
    } else if (
      view === 'uop-ldr-531' ||
      view === '/myuniversity/university-of-phoenix/ldr-531' ||
      view === '/myuniversity/university-of-phoenix/ldr-531/' ||
      view === '/universities/university-of-phoenix/ldr-531' ||
      view === '/universities/university-of-phoenix/ldr-531/'
    ) {
      view = 'uop-ldr-531';
      path = '/myuniversity/university-of-phoenix/ldr-531';
    } else if (
      view.startsWith('uop-deliverable:') ||
      /^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(view)
    ) {
      let cSlug = '';
      let dSlug = '';
      if (view.startsWith('uop-deliverable:')) {
        const parts = view.slice('uop-deliverable:'.length).toLowerCase().split('/');
        cSlug = parts[0] || '';
        dSlug = parts[1] || '';
      } else {
        const m = view.match(/^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
        cSlug = (m?.[1] || '').toLowerCase();
        dSlug = (m?.[2] || '').toLowerCase();
      }
      if (getUopDeliverableSubpage(cSlug, dSlug)) {
        view = `uop-deliverable:${cSlug}/${dSlug}`;
        path = `/myuniversity/university-of-phoenix/${cSlug}/${dSlug}`;
      } else if (isKnownUopTier2CourseSlug(cSlug)) {
        view = cSlug === 'ldr-531' ? 'uop-ldr-531' : `uop-course:${cSlug}`;
        path = `/myuniversity/university-of-phoenix/${cSlug}`;
      } else if (isKnownUopxSubpageSlug(cSlug)) {
        view = `uopx-page:${cSlug}`;
        path = `/myuniversity/university-of-phoenix/${cSlug}`;
      } else {
        view = 'uop-hub';
        path = '/myuniversity/university-of-phoenix';
      }
    } else if (
      view.startsWith('uopx-page:') ||
      view.startsWith('uop-course:') ||
      /^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/?$/i.test(view)
    ) {
      const cSlug = view.startsWith('uopx-page:')
        ? view.slice('uopx-page:'.length).toLowerCase()
        : view.startsWith('uop-course:')
        ? view.slice('uop-course:'.length).toLowerCase()
        : (view.match(/^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/?$/i)?.[1] || '').toLowerCase();
      if (isKnownUopTier2CourseSlug(cSlug)) {
        view = cSlug === 'ldr-531' ? 'uop-ldr-531' : `uop-course:${cSlug}`;
        path = `/myuniversity/university-of-phoenix/${cSlug}`;
      } else if (isKnownUopxSubpageSlug(cSlug)) {
        view = `uopx-page:${cSlug}`;
        path = `/myuniversity/university-of-phoenix/${cSlug}`;
      } else {
        view = 'uop-hub';
        path = '/myuniversity/university-of-phoenix';
      }
    } else if (
      view.startsWith('uni-deliverable:') ||
      /^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(view)
    ) {
      let uSlug = '';
      let cSlug = '';
      let dSlug = '';
      if (view.startsWith('uni-deliverable:')) {
        const parts = view.slice('uni-deliverable:'.length).toLowerCase().split('/');
        uSlug = parts[0] || '';
        cSlug = parts[1] || '';
        dSlug = parts[2] || '';
      } else {
        const m = view.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
        uSlug = (m?.[1] || '').toLowerCase();
        cSlug = (m?.[2] || '').toLowerCase();
        dSlug = (m?.[3] || '').toLowerCase();
      }
      if (isKnownGlobalUniDeliverable(uSlug, cSlug, dSlug)) {
        view = `uni-deliverable:${uSlug}/${cSlug}/${dSlug}`;
        path = `/myuniversity/${uSlug}/${cSlug}/${dSlug}`;
      } else if (isKnownGlobalUniCourse(uSlug, cSlug)) {
        view = `uni-course:${uSlug}/${cSlug}`;
        path = `/myuniversity/${uSlug}/${cSlug}`;
      } else if (isKnownUniversitySlug(uSlug)) {
        view = `myuniversity-hub:${uSlug}`;
        path = `/myuniversity/${uSlug}`;
      } else {
        view = 'universities';
        path = '/myuniversity';
      }
    } else if (
      view.startsWith('uni-course:') ||
      /^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(view)
    ) {
      let uSlug = '';
      let cSlug = '';
      if (view.startsWith('uni-course:')) {
        const parts = view.slice('uni-course:'.length).toLowerCase().split('/');
        uSlug = parts[0] || '';
        cSlug = parts[1] || '';
      } else {
        const m = view.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
        uSlug = (m?.[1] || '').toLowerCase();
        cSlug = (m?.[2] || '').toLowerCase();
      }
      if (isKnownGlobalUniCourse(uSlug, cSlug)) {
        view = `uni-course:${uSlug}/${cSlug}`;
        path = `/myuniversity/${uSlug}/${cSlug}`;
      } else if (isKnownUniversitySlug(uSlug)) {
        view = `myuniversity-hub:${uSlug}`;
        path = `/myuniversity/${uSlug}`;
      } else {
        view = 'universities';
        path = '/myuniversity';
      }
    } else if (
      view.startsWith('myuniversity-hub:') ||
      view.startsWith('university:') ||
      /^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/?$/i.test(view)
    ) {
      const slugMatch = view.startsWith('myuniversity-hub:')
        ? view.slice('myuniversity-hub:'.length).toLowerCase()
        : view.startsWith('university:')
          ? view.slice('university:'.length).toLowerCase()
          : (view.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/?$/i)?.[1] || '').toLowerCase();
      if (slugMatch === 'university-of-phoenix') {
        view = 'uop-hub';
        path = '/myuniversity/university-of-phoenix';
      } else if (isKnownUniversitySlug(slugMatch)) {
        view = `myuniversity-hub:${slugMatch}`;
        path = `/myuniversity/${slugMatch}`;
      } else {
        view = 'universities';
        path = '/myuniversity';
      }
    } else if (
      view === 'earn2000' ||
      view === 'earn$2000' ||
      view === '/earn$2000' ||
      view === '/earn-2000' ||
      view === 'earn-2000' ||
      view === '/affiliate' ||
      view === 'affiliate'
    ) {
      view = 'earn2000';
      path = '/earn$2000';
    } else if (view === 'faqs') {
      path = '/faqs';
    } else if (view === 'contact' || view === 'contact-us') {
      view = 'contact';
      path = '/contact';
    } else if (view === 'blog' || view === 'our-blog') {
      view = 'blog';
      path = '/blog';
    } else if (view === 'whatsapp') {
      path = '/whatsapp';
    } else if (view === 'privacy') {
      path = '/privacy';
    } else if (view === 'terms') {
      path = '/terms';
    } else if (view === 'google-disclosure' || view === '/google-disclosure') {
      view = 'google-disclosure';
      path = '/google-disclosure';
    } else if (view === 'auth') {
      path = '/auth';
    } else if (view === 'admin-login') {
      path = '/admin';
    } else if (
      view === 'student/chat' ||
      view === '/student/chat' ||
      view === 'chat' ||
      view === '/chat' ||
      view === 'chats' ||
      view === '/chats'
    ) {
      path = '/student/chat';
      if (!activeUser) {
        view = 'auth';
        path = '/auth';
      } else {
        view = 'dashboard';
      }
    } else if (view === 'student/dashboard' || view === 'student') {
      path = '/student/dashboard';
      if (!activeUser) {
        view = 'auth';
        path = '/auth';
      } else {
        view = 'dashboard';
      }
    } else if (view === 'tutor/dashboard' || view === 'tutor') {
      path = '/tutor/dashboard';
      if (!activeUser) {
        view = 'auth';
        path = '/auth';
      } else {
        view = 'dashboard';
      }
    } else if (
      view === 'admin' ||
      view.startsWith('admin/') ||
      view.startsWith('/admin') ||
      view === 'auto-blog' ||
      view === '/auto-blog'
    ) {
      const normalizedAdminPath =
        view === 'auto-blog' || view === '/auto-blog'
          ? '/admin/auto-blog'
          : view === 'admin' || view === '/admin'
            ? '/admin'
            : view.startsWith('/')
              ? view
              : `/${view}`;
      path = normalizedAdminPath;
      if (!activeUser) {
        view = 'admin-login';
        setAdminRoutePath(normalizedAdminPath);
      } else if (isStaffUser(activeUser)) {
        view = 'dashboard';
        setAdminRoutePath(normalizedAdminPath);
      } else if (activeUser.role === UserRole.TUTOR) {
        view = 'dashboard';
        path = '/tutor/dashboard';
      } else {
        view = 'dashboard';
        path = '/student/dashboard';
      }
    } else if (view === 'dashboard') {
      if (activeUser) {
        if (activeUser.role === UserRole.STUDENT) {
          path = '/student/dashboard';
        } else if (activeUser.role === UserRole.TUTOR) {
          path = '/tutor/dashboard';
        } else if (isStaffUser(activeUser)) {
          path = adminRoutePath && adminRoutePath.startsWith('/admin') ? adminRoutePath : '/admin';
        }
      } else {
        path = '/auth';
        view = 'auth';
      }
    }

    if (
      view === 'tutors' ||
      view === 'tutors-directory' ||
      view === 'user-data' ||
      view === 'get-a-quote' ||
      view.startsWith('online-tutoring-')
    ) {
      void store.ensureFullDirectoryLoaded();
    } else if (
      view === 'blog' ||
      view.startsWith('blog/') ||
      view.startsWith('blog-') ||
      view === 'services' ||
      view === 'about'
    ) {
      void store.ensureCatalogDataLoaded();
    }

    window.history.pushState(null, '', path);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleUrlChange = async () => {
      const rawPath = window.location.pathname;
      const decodedPath = decodeURIComponent(rawPath).toLowerCase().trim().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase().trim();

      if (
        decodedPath === '/get-a-quote' ||
        decodedPath === '/get-quote' ||
        decodedPath === '/get a quote' ||
        decodedPath === '/getaquote' ||
        decodedPath === '/pricing' ||
        decodedPath === '/book' ||
        hash === '#get-a-quote' ||
        hash === '#get-quote' ||
        hash === '#get a quote' ||
        hash === '#pricing' ||
        hash === '#book'
      ) {
        void store.ensureFullDirectoryLoaded();
        setActiveView('get-a-quote');
      } else if (decodedPath === '/how-it-works' || hash === '#how-it-works') {
        setActiveView('home');
        setTimeout(() => {
          document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 180);
      } else if (decodedPath === '/tools' || hash === '#tools') {
        setSelectedTutorProfile(null);
        setActiveView('tools');
      } else if (matchMathRouteView(decodedPath) || matchMathRouteView(hash)) {
        const mView = (matchMathRouteView(decodedPath) || matchMathRouteView(hash))!;
        setSelectedTutorProfile(null);
        setActiveView(mView);
      } else if (matchScienceRouteView(decodedPath) || matchScienceRouteView(hash)) {
        const sciView = (matchScienceRouteView(decodedPath) || matchScienceRouteView(hash))!;
        setSelectedTutorProfile(null);
        setActiveView(sciView);
      } else if (matchCsRouteView(decodedPath) || matchCsRouteView(hash)) {
        const csView = (matchCsRouteView(decodedPath) || matchCsRouteView(hash))!;
        setSelectedTutorProfile(null);
        setActiveView(csView);
      } else if (
        (decodedPath.startsWith('/tools/') && matchStudentToolRoute(decodedPath)) ||
        (hash.startsWith('#tools/') && matchStudentToolRoute(hash))
      ) {
        const matched = (matchStudentToolRoute(decodedPath) || matchStudentToolRoute(hash))!;
        setSelectedTutorProfile(null);
        setActiveView(matched.viewKey);
      } else if (resolveDedicatedServiceRoute(decodedPath) || resolveDedicatedServiceRoute(hash)) {
        const matchedService = (resolveDedicatedServiceRoute(decodedPath) || resolveDedicatedServiceRoute(hash))!;
        setSelectedTutorProfile(null);
        setActiveView(matchedService.view);
      } else if (decodedPath === '/services' || hash === '#services') {
        void store.ensureCatalogDataLoaded();
        setSelectedTutorProfile(null);
        setActiveView('services');
      } else if (decodedPath === '/de' || decodedPath === '/de/online-nachhilfe') {
        setActiveView('localized-de');
      } else if (decodedPath === '/fr' || decodedPath === '/fr/soutien-universitaire') {
        setActiveView('localized-fr');
      } else if (decodedPath === '/ar' || decodedPath === '/ar/online-tutoring') {
        setActiveView('localized-ar');
      } else if (decodedPath === '/es') {
        void store.ensureCatalogDataLoaded();
        setSelectedTutorProfile(null);
        setActiveView('services-es');
      } else if (decodedPath === '/it') {
        void store.ensureCatalogDataLoaded();
        setSelectedTutorProfile(null);
        setActiveView('services-it');
      } else if (/^\/(de|fr|ar|es|it)\/services$/i.test(decodedPath)) {
        const l = decodedPath.replace('/services', '').replace('/', '');
        void store.ensureCatalogDataLoaded();
        setSelectedTutorProfile(null);
        setActiveView(`services-${l}`);
      } else if (/^\/(de|fr|ar|es|it)\/services\/[a-z0-9-]+$/i.test(decodedPath)) {
        const m = decodedPath.match(/^\/(de|fr|ar|es|it)\/services\/([a-z0-9-]+)$/i);
        if (m) {
          const l = m[1].toLowerCase();
          const s = m[2].toLowerCase();
          setSelectedTutorProfile(null);
          setActiveView(`service-${l}-${s}`);
        }
      } else if (
        decodedPath === '/student' ||
        hash === '#student' ||
        decodedPath === '/student/dashboard' ||
        hash === '#student/dashboard' ||
        decodedPath === '/student/chat' ||
        hash === '#student/chat' ||
        decodedPath === '/chat' ||
        hash === '#chat' ||
        decodedPath === '/chats' ||
        hash === '#chats'
      ) {
        if (!store.isSessionInitialized) {
          await store.sessionReadyPromise;
        }
        if (!store.currentUser) {
          setActiveView('auth');
          window.history.replaceState(null, '', '/auth');
        } else if (store.currentUser.role === UserRole.STUDENT) {
          setActiveView('dashboard');
        } else if (store.currentUser.role === UserRole.TUTOR) {
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/tutor/dashboard');
        } else if (isStaffUser(store.currentUser)) {
          setAdminRoutePath('/admin');
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/admin');
        }
      } else if (
        decodedPath === '/tutor' ||
        hash === '#tutor' ||
        decodedPath === '/tutor/dashboard' ||
        hash === '#tutor/dashboard'
      ) {
        if (!store.isSessionInitialized) {
          await store.sessionReadyPromise;
        }
        if (!store.currentUser) {
          setActiveView('auth');
          window.history.replaceState(null, '', '/auth');
        } else if (store.currentUser.role === UserRole.TUTOR) {
          setActiveView('dashboard');
        } else if (store.currentUser.role === UserRole.STUDENT) {
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/student/dashboard');
        } else if (isStaffUser(store.currentUser)) {
          setAdminRoutePath('/admin');
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/admin');
        }
      } else if (decodedPath === '/admin-login' || hash === '#admin-login') {
        setAdminRoutePath('/admin');
        setActiveView('admin-login');
      } else if (
        decodedPath === '/admin' ||
        decodedPath.startsWith('/admin/') ||
        decodedPath === '/auto-blog' ||
        hash === '#admin' ||
        hash.startsWith('#admin/') ||
        hash === '#auto-blog'
      ) {
        const searchParams = new URLSearchParams(window.location.search || '');
        if (searchParams.get('reset_token') || searchParams.get('token')) {
          setAdminRoutePath('/admin');
          setActiveView('admin-login');
          return;
        }
        if (!store.isSessionInitialized) {
          await store.sessionReadyPromise;
        }
        const isAutoBlogShortcut = decodedPath === '/auto-blog' || hash === '#auto-blog';
        const targetAdminPath = isAutoBlogShortcut
          ? '/admin/auto-blog'
          : decodedPath.startsWith('/admin')
            ? rawPath.replace(/\/+$/, '') || '/admin'
            : hash.replace(/^#/, '/').replace(/\/+$/, '') || '/admin';
        if (isStaffUser(store.currentUser)) {
          setAdminRoutePath(targetAdminPath);
          setActiveView('dashboard');
          if (isAutoBlogShortcut && window.location.pathname !== '/admin/auto-blog') {
            window.history.replaceState(null, '', '/admin/auto-blog');
          }
        } else if (store.currentUser && store.currentUser.role === UserRole.STUDENT) {
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/student/dashboard');
        } else if (store.currentUser && store.currentUser.role === UserRole.TUTOR) {
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/tutor/dashboard');
        } else {
          setAdminRoutePath(targetAdminPath);
          setActiveView('admin-login');
        }
      } else if (
        decodedPath === '/about-us' ||
        decodedPath === '/about us' ||
        decodedPath === '/about' ||
        hash === '#about' ||
        hash === '#about-us' ||
        hash === '#about us'
      ) {
        void store.ensureCatalogDataLoaded();
        setActiveView('about');
      } else if (decodedPath === '/faqs' || decodedPath === '/faq' || hash === '#faqs' || hash === '#faq') {
        setActiveView('faqs');
      } else if (
        decodedPath === '/contact' ||
        decodedPath === '/contact-us' ||
        decodedPath === '/contact us' ||
        hash === '#contact' ||
        hash === '#contact us'
      ) {
        setActiveView('contact');
      } else if (
        decodedPath === '/our-blog' ||
        decodedPath === '/our blog' ||
        decodedPath === '/blog' ||
        hash === '#blog' ||
        hash === '#our-blog' ||
        hash === '#our blog'
      ) {
        void store.ensureCatalogDataLoaded();
        setActiveView('blog');
      } else if (
        parseBlogRoutePath(decodedPath) ||
        parseBlogRoutePath(hash.replace(/^#/, '/')) ||
        decodedPath.startsWith('/our-blog/')
      ) {
        const parsedBlog =
          parseBlogRoutePath(decodedPath) || parseBlogRoutePath(hash.replace(/^#/, '/'));
        void store.ensureCatalogDataLoaded();
        setSelectedTutorProfile(null);
        if (parsedBlog) {
          setActiveView(
            parsedBlog.language === 'en'
              ? `blog/${parsedBlog.slugOrId}`
              : `${parsedBlog.language}/blog/${parsedBlog.slugOrId}`
          );
        } else {
          const cleanSlug = decodedPath.slice('/our-blog/'.length).split('?')[0].split('#')[0].trim();
          setActiveView(cleanSlug ? `blog/${cleanSlug}` : 'blog');
        }
      } else if (decodedPath === '/whatsapp' || decodedPath === '/whatsapp-desk' || hash === '#whatsapp') {
        setActiveView('whatsapp');
      } else if (
        decodedPath === '/myuniversity' ||
        decodedPath === '/myuniversity/' ||
        decodedPath === '/universities' ||
        hash === '#myuniversity' ||
        hash === '#universities'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('universities');
      } else if (
        decodedPath === '/myuniversity/university-of-phoenix' ||
        decodedPath === '/myuniversity/university-of-phoenix/' ||
        decodedPath === '/universities/university-of-phoenix' ||
        decodedPath === '/universities/university-of-phoenix/' ||
        hash === '#myuniversity/university-of-phoenix' ||
        hash === '#universities/university-of-phoenix'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('uop-hub');
      } else if (
        decodedPath === '/myuniversity/massey-university-distance-learning' ||
        decodedPath === '/myuniversity/massey-university-distance-learning/' ||
        decodedPath === '/universities/massey-university-distance-learning' ||
        decodedPath === '/universities/massey-university-distance-learning/' ||
        hash === '#myuniversity/massey-university-distance-learning'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('massey-distance-learning');
      } else if (
        decodedPath === '/myuniversity/university-of-phoenix/ldr-531' ||
        decodedPath === '/myuniversity/university-of-phoenix/ldr-531/' ||
        decodedPath === '/universities/university-of-phoenix/ldr-531' ||
        decodedPath === '/universities/university-of-phoenix/ldr-531/' ||
        hash === '#myuniversity/university-of-phoenix/ldr-531' ||
        hash === '#universities/university-of-phoenix/ldr-531'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('uop-ldr-531');
      } else if (
        (/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/.test(decodedPath) ||
          /^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/.test(hash)) &&
        (() => {
          const m =
            decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
            hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
          return Boolean(m && getUopDeliverableSubpage(m[1], m[2]));
        })()
      ) {
        const m = (decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
          hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)$/))!;
        setSelectedTutorProfile(null);
        setActiveView(`uop-deliverable:${m[1].toLowerCase()}/${m[2].toLowerCase()}`);
      } else if (
        (/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/.test(decodedPath) ||
          /^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/.test(hash)) &&
        (() => {
          const m =
            decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/) ||
            hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/);
          return Boolean(m && (isKnownUopTier2CourseSlug(m[1]) || isKnownUopxSubpageSlug(m[1])));
        })()
      ) {
        const cSlug = (
          decodedPath.match(/^\/(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/) ||
          hash.match(/^#(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)$/)
        )![1].toLowerCase();
        setSelectedTutorProfile(null);
        setActiveView(
          isKnownUopTier2CourseSlug(cSlug)
            ? cSlug === 'ldr-531'
              ? 'uop-ldr-531'
              : `uop-course:${cSlug}`
            : `uopx-page:${cSlug}`
        );
      } else if (
        (() => {
          const m =
            decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
            hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
          return Boolean(m && isKnownGlobalUniDeliverable(m[1], m[2], m[3]));
        })()
      ) {
        const m = (decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
          hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)$/))!;
        setSelectedTutorProfile(null);
        setActiveView(`uni-deliverable:${m[1].toLowerCase()}/${m[2].toLowerCase()}/${m[3].toLowerCase()}`);
      } else if (
        (() => {
          const m =
            decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
            hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
          return Boolean(m && isKnownGlobalUniCourse(m[1], m[2]));
        })()
      ) {
        const m = (decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/) ||
          hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)$/))!;
        setSelectedTutorProfile(null);
        setActiveView(`uni-course:${m[1].toLowerCase()}/${m[2].toLowerCase()}`);
      } else if (
        (/^\/(?:myuniversity|universities)\/([a-z0-9-]+)$/.test(decodedPath) ||
          /^#(?:myuniversity|universities)\/([a-z0-9-]+)$/.test(hash)) &&
        isKnownUniversitySlug(
          (decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)$/) ||
            hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)$/))![1]
        )
      ) {
        const matchedSlug = (
          decodedPath.match(/^\/(?:myuniversity|universities)\/([a-z0-9-]+)$/) ||
          hash.match(/^#(?:myuniversity|universities)\/([a-z0-9-]+)$/)
        )![1].toLowerCase();
        setSelectedTutorProfile(null);
        setActiveView(matchedSlug === 'university-of-phoenix' ? 'uop-hub' : `myuniversity-hub:${matchedSlug}`);
      } else if (
        decodedPath === '/earn$2000' ||
        decodedPath === '/earn-2000' ||
        decodedPath === '/earn-$2000' ||
        decodedPath === '/affiliate' ||
        hash === '#earn$2000' ||
        hash === '#earn-2000'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('earn2000');
      } else if (decodedPath === '/privacy' || decodedPath === '/privacy-policy' || hash === '#privacy') {
        setActiveView('privacy');
      } else if (decodedPath === '/terms' || decodedPath === '/terms-of-service' || hash === '#terms') {
        setActiveView('terms');
      } else if (
        decodedPath === '/google-disclosure' ||
        decodedPath === '/google-oauth-disclosure' ||
        hash === '#google-disclosure'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('google-disclosure');
      } else if (decodedPath.startsWith('/v/') || decodedPath === '/verify-email') {
        const rawMatch = rawPath.match(/^\/v\/([^/?#]+)/i);
        const q = new URLSearchParams(window.location.search);
        const extracted = rawMatch?.[1] ? decodeURIComponent(rawMatch[1]).trim() : (q.get('code') || q.get('token') || '').trim();
        setVerificationCodeSlug(extracted);
        setActiveView('verify-email');
      } else if (
        decodedPath === '/auth' ||
        decodedPath === '/login' ||
        decodedPath === '/signup' ||
        decodedPath === '/register' ||
        decodedPath === '/reset-password' ||
        hash === '#auth' ||
        hash === '#login' ||
        hash === '#signup' ||
        hash === '#register' ||
        hash === '#reset-password'
      ) {
        setActiveView('auth');
      } else if (decodedPath.startsWith('/online-tutoring-') || hash.startsWith('#online-tutoring-')) {
        const fullKey = decodedPath.startsWith('/online-tutoring-')
          ? decodedPath.replace('/online-tutoring-', '')
          : hash.replace('#online-tutoring-', '');
        const cleanKey = fullKey.split('?')[0].split('#')[0].trim();
        void store.ensureFullDirectoryLoaded();
        setActiveCountryTutoringSlug(cleanKey || 'usa');
        setActiveView('country-online-tutoring');
      } else if (isSpecializedServiceSlug(decodedPath) || isSpecializedServiceSlug(hash)) {
        const rawSlug = decodedPath.startsWith('/')
          ? decodedPath.slice(1)
          : hash.startsWith('#')
            ? hash.slice(1)
            : decodedPath;
        const cleanSlug = rawSlug.split('?')[0].split('#')[0].trim();
        setActiveSpecializedServiceSlug(cleanSlug || 'assignment-guidance');
        setActiveView('specialized-service');
      } else if (isCsvKeywordPageSlug(decodedPath) || isCsvKeywordPageSlug(hash)) {
        const cleanSlug = isCsvKeywordPageSlug(decodedPath)
          ? normalizeCsvKeywordSlug(decodedPath)
          : normalizeCsvKeywordSlug(hash.replace(/^#/, ''));
        setActiveCsvKeywordSlug(cleanSlug);
        setActiveView('csv-keyword-page');
      } else if (
        decodedPath === '/tutors' ||
        decodedPath === '/tutors-directory' ||
        decodedPath === '/tutors directory' ||
        decodedPath === '/find-a-tutor' ||
        hash === '#tutors' ||
        hash === '#tutors-directory' ||
        hash === '#find-a-tutor'
      ) {
        const urlParams = new URLSearchParams(window.location.search);
        const loc = sanitizeQueryParamValue(urlParams.get('location') || urlParams.get('country') || '');
        const subj = sanitizeQueryParamValue(urlParams.get('subject') || urlParams.get('q') || urlParams.get('search') || '');
        setLocationFilter(loc);
        setSubjectFilter(subj);
        setSelectedTutorProfile(null);
        void store.ensureFullDirectoryLoaded();
        setActiveView('tutors-directory');
      } else if (
        decodedPath === '/user-data' ||
        decodedPath === '/users-data' ||
        decodedPath === '/user data' ||
        hash === '#user-data' ||
        hash === '#users-data' ||
        hash === '#user data'
      ) {
        if (!store.isSessionInitialized) {
          await store.sessionReadyPromise;
        }
        if (!store.currentUser || !isStaffUser(store.currentUser)) {
          setActiveView('admin-login');
          window.history.replaceState(null, '', '/admin');
        } else if (!hasModulePermission(store.currentUser, 'tutors')) {
          setAdminRoutePath('/admin/user-data');
          setActiveView('dashboard');
          window.history.replaceState(null, '', '/admin/user-data');
        } else {
          setSelectedTutorProfile(null);
          setActiveView('user-data');
        }
      } else if (
        decodedPath === '/data-deletion' ||
        decodedPath === '/data-deletion-instructions' ||
        decodedPath === '/user-data-deletion' ||
        decodedPath === '/data deletion' ||
        decodedPath === '/datadeletion' ||
        hash === '#data-deletion' ||
        hash === '#data-deletion-instructions' ||
        hash === '#user-data-deletion'
      ) {
        setSelectedTutorProfile(null);
        setActiveView('data-deletion');
      } else if (
        decodedPath === '/sop' ||
        decodedPath === '/sop-guide' ||
        decodedPath === '/sop guide' ||
        hash === '#sop' ||
        hash === '#sop-guide'
      ) {
        setIsSopModalOpen(true);
      } else if (
        (decodedPath.startsWith('/tutor/') && decodedPath !== '/tutor/dashboard') ||
        (decodedPath.startsWith('/tutors/') && decodedPath !== '/tutors-directory') ||
        decodedPath.startsWith('/tutor-profile/')
      ) {
        const rawSegments = rawPath.split('/').filter(Boolean);
        const rawId = rawSegments.length >= 2 ? decodeURIComponent(rawSegments[1]) : '';
        if (rawId) {
          void openTutorProfileById(rawId, false);
        }
      } else if (decodedPath === '' || decodedPath === '/' || decodedPath === '/home' || hash === '#home') {
        setActiveView('home');
      } else {
        setActiveView('not-found');
      }
    };

    void handleUrlChange();

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);

    const handleGlobalClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (anchor) {
        if (anchor.target && anchor.target !== '_self') return;
        let href = anchor.getAttribute('href');
        if (!href) return;
        href = decodeURIComponent(href).toLowerCase().trim();

        if (
          href === '/get-a-quote' ||
          href === '/get-quote' ||
          href === '/get a quote' ||
          href === '/pricing' ||
          href === '/book' ||
          href.startsWith('/book?') ||
          href === '#get-a-quote' ||
          href === '#get-quote' ||
          href === '#get a quote' ||
          href === '#pricing'
        ) {
          e.preventDefault();
          handleNavigate(href.startsWith('/book') ? href.slice(1) : 'get-a-quote');
        } else if (href === '/how-it-works' || href === '#how-it-works') {
          e.preventDefault();
          handleNavigate('how-it-works');
        } else if (href === '/tools' || href === '#tools') {
          e.preventDefault();
          handleNavigate('tools');
        } else if (
          (href.startsWith('/tools/math') || href.startsWith('#tools/math') || href.includes('university-tutors.com/tools/math')) &&
          matchMathRouteView(href)
        ) {
          e.preventDefault();
          handleNavigate(matchMathRouteView(href)!);
        } else if (
          (href.startsWith('/tools/') || href.startsWith('#tools/') || href.includes('university-tutors.com/tools/')) &&
          matchScienceRouteView(href)
        ) {
          e.preventDefault();
          handleNavigate(matchScienceRouteView(href)!);
        } else if (
          (href.startsWith('/tools/') || href.startsWith('#tools/') || href.includes('university-tutors.com/tools/')) &&
          matchCsRouteView(href)
        ) {
          e.preventDefault();
          handleNavigate(matchCsRouteView(href)!);
        } else if (
          (href.startsWith('/tools/') || href.startsWith('#tools/') || href.includes('university-tutors.com/tools/')) &&
          matchStudentToolRoute(href)
        ) {
          e.preventDefault();
          handleNavigate(matchStudentToolRoute(href)!.viewKey);
        } else if (resolveDedicatedServiceRoute(href.split('university-tutors.com').pop() || href)) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          const matchedService = resolveDedicatedServiceRoute(cleanPath);
          if (matchedService) {
            handleNavigate(matchedService.view);
          }
        } else if (href === '/services' || href === '#services') {
          e.preventDefault();
          handleNavigate('services');
        } else if (
          href === '/de' ||
          href === '/fr' ||
          href === '/ar' ||
          href === '/es' ||
          href === '/it' ||
          href === '/de/online-nachhilfe' ||
          href === '/fr/soutien-universitaire' ||
          href === '/ar/online-tutoring' ||
          /^\/(de|fr|ar|es|it)\/services(\/[a-z0-9-]+)?$/i.test(href)
        ) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          if (cleanPath === '/de' || cleanPath === '/de/online-nachhilfe') {
            handleNavigate('localized-de');
          } else if (cleanPath === '/fr' || cleanPath === '/fr/soutien-universitaire') {
            handleNavigate('localized-fr');
          } else if (cleanPath === '/ar' || cleanPath === '/ar/online-tutoring') {
            handleNavigate('localized-ar');
          } else if (cleanPath === '/es') {
            handleNavigate('services-es');
          } else if (cleanPath === '/it') {
            handleNavigate('services-it');
          } else {
            const m = cleanPath.match(/^\/(de|fr|ar|es|it)\/services(\/([a-z0-9-]+))?$/i);
            if (m) {
              const l = m[1].toLowerCase();
              const s = m[3];
              handleNavigate(s ? `service-${l}-${s}` : `services-${l}`);
            }
          }
        } else if (
          href === '/about-us' ||
          href === '/about us' ||
          href === '/about' ||
          href === '#about' ||
          href === '#about-us' ||
          href === '#about us'
        ) {
          e.preventDefault();
          handleNavigate('about');
        } else if (href === '/faqs' || href === '/faq' || href === '#faqs' || href === '#faq') {
          e.preventDefault();
          handleNavigate('faqs');
        } else if (
          href === '/contact' ||
          href === '/contact-us' ||
          href === '/contact us' ||
          href === '#contact' ||
          href === '#contact us'
        ) {
          e.preventDefault();
          handleNavigate('contact');
        } else if (
          href === '/our-blog' ||
          href === '/our blog' ||
          href === '/blog' ||
          href === '#blog' ||
          href === '#our-blog' ||
          href === '#our blog'
        ) {
          e.preventDefault();
          handleNavigate('blog');
        } else if (
          parseBlogRoutePath(href.split('university-tutors.com').pop() || href) ||
          href.startsWith('/our-blog/')
        ) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          const parsedClickBlog = parseBlogRoutePath(cleanPath);
          if (parsedClickBlog) {
            handleNavigate(
              parsedClickBlog.language === 'en'
                ? `blog/${parsedClickBlog.slugOrId}`
                : `${parsedClickBlog.language}/blog/${parsedClickBlog.slugOrId}`
            );
          } else {
            const cleanSlug = cleanPath
              .replace(/^\/?our-blog\//, '')
              .split('?')[0]
              .split('#')[0]
              .trim();
            handleNavigate(cleanSlug ? `blog/${cleanSlug}` : 'blog');
          }
        } else if (href === '/google-disclosure' || href === '#google-disclosure') {
          e.preventDefault();
          handleNavigate('google-disclosure');
        } else if (href === '/privacy' || href === '#privacy') {
          e.preventDefault();
          handleNavigate('privacy');
        } else if (href === '/terms' || href === '#terms') {
          e.preventDefault();
          handleNavigate('terms');
        } else if (
          href === '/data-deletion' ||
          href === '/data-deletion-instructions' ||
          href === '/user-data-deletion' ||
          href === '#data-deletion'
        ) {
          e.preventDefault();
          handleNavigate('data-deletion');
        } else if (href === '/whatsapp' || href === '#whatsapp' || href.endsWith('/whatsapp')) {
          e.preventDefault();
          handleNavigate('whatsapp');
        } else if (
          href.startsWith('/online-tutoring-') ||
          href.startsWith('#online-tutoring-') ||
          href.includes('university-tutors.com/online-tutoring-')
        ) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          const slug = cleanPath
            .replace(/^\/?(online-tutoring-|#online-tutoring-)/, '')
            .replace(/^\//, '')
            .replace('online-tutoring-', '')
            .split('?')[0]
            .split('#')[0]
            .trim();
          handleNavigate(`online-tutoring-${slug}`);
        } else if (
          href === '/assignment-guidance' ||
          href.startsWith('/assignment-guidance-') ||
          href.startsWith('#assignment-guidance') ||
          href === '/coursework-tutoring' ||
          href.startsWith('/coursework-tutoring-') ||
          href.startsWith('#coursework-tutoring') ||
          href === '/writing-tutoring' ||
          href.startsWith('/writing-tutoring-') ||
          href.startsWith('#writing-tutoring') ||
          href.includes('university-tutors.com/assignment-guidance') ||
          href.includes('university-tutors.com/coursework-tutoring') ||
          href.includes('university-tutors.com/writing-tutoring')
        ) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          const slug = cleanPath
            .replace(/^\/?#?/, '')
            .split('?')[0]
            .split('#')[0]
            .trim();
          handleNavigate(slug);
        } else if (isCsvKeywordPageSlug(href.split('university-tutors.com').pop() || href)) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          handleNavigate(normalizeCsvKeywordSlug(cleanPath));
        } else if (resolveDedicatedServiceRoute(href.split('university-tutors.com').pop() || href)) {
          e.preventDefault();
          const cleanPath = href.split('university-tutors.com').pop() || href;
          const dService = resolveDedicatedServiceRoute(cleanPath);
          if (dService) handleNavigate(dService.view);
        } else if (
          href === '/tools' ||
          href.startsWith('/tools/') ||
          href.includes('university-tutors.com/tools')
        ) {
          const cleanPath = (href.split('university-tutors.com').pop() || href).split('?')[0].split('#')[0];
          if (
            cleanPath === '/tools' ||
            Boolean(matchMathRouteView(cleanPath)) ||
            Boolean(matchScienceRouteView(cleanPath)) ||
            Boolean(matchCsRouteView(cleanPath)) ||
            Boolean(matchStudentToolRoute(cleanPath))
          ) {
            e.preventDefault();
            handleNavigate(cleanPath);
          }
        } else if (
          href === '/myuniversity/university-of-phoenix/ldr-531' ||
          href === '/myuniversity/university-of-phoenix/ldr-531/' ||
          href === '#myuniversity/university-of-phoenix/ldr-531' ||
          href === '/universities/university-of-phoenix/ldr-531' ||
          href === '/universities/university-of-phoenix/ldr-531/' ||
          href === '#universities/university-of-phoenix/ldr-531' ||
          href.endsWith('/ldr-531')
        ) {
          e.preventDefault();
          handleNavigate('uop-ldr-531');
        } else if (
          href === '/myuniversity/university-of-phoenix' ||
          href === '/myuniversity/university-of-phoenix/' ||
          href === '#myuniversity/university-of-phoenix' ||
          href === '/universities/university-of-phoenix' ||
          href === '/universities/university-of-phoenix/' ||
          href === '#universities/university-of-phoenix' ||
          href.endsWith('/university-of-phoenix')
        ) {
          e.preventDefault();
          handleNavigate('uop-hub');
        } else if (
          href === '/myuniversity/massey-university-distance-learning' ||
          href === '/myuniversity/massey-university-distance-learning/' ||
          href === '/universities/massey-university-distance-learning' ||
          href === '/universities/massey-university-distance-learning/' ||
          href.endsWith('/massey-university-distance-learning')
        ) {
          e.preventDefault();
          handleNavigate('massey-distance-learning');
        } else if (
          href === '/myuniversity' ||
          href === '/myuniversity/' ||
          href === '#myuniversity' ||
          href.endsWith('/myuniversity') ||
          href === '/universities' ||
          href === '#universities' ||
          href.endsWith('/universities')
        ) {
          e.preventDefault();
          handleNavigate('myuniversity');
        } else if (
          /^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(href)
        ) {
          const m = href.match(/^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
          if (m && getUopDeliverableSubpage(m[1], m[2])) {
            e.preventDefault();
            handleNavigate(`uop-deliverable:${m[1].toLowerCase()}/${m[2].toLowerCase()}`);
          }
        } else if (
          /^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/?$/i.test(href)
        ) {
          const m = href.match(/^\/?(?:myuniversity|universities)\/university-of-phoenix\/([a-z0-9-]+)\/?$/i);
          if (m) {
            const cSlug = m[1].toLowerCase();
            if (isKnownUopTier2CourseSlug(cSlug)) {
              e.preventDefault();
              handleNavigate(cSlug === 'ldr-531' ? 'uop-ldr-531' : `uop-course:${cSlug}`);
            } else if (isKnownUopxSubpageSlug(cSlug)) {
              e.preventDefault();
              handleNavigate(`uopx-page:${cSlug}`);
            }
          }
        } else if (
          /^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(href)
        ) {
          const m = href.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
          if (m && isKnownGlobalUniDeliverable(m[1], m[2], m[3])) {
            e.preventDefault();
            handleNavigate(`uni-deliverable:${m[1].toLowerCase()}/${m[2].toLowerCase()}/${m[3].toLowerCase()}`);
          }
        } else if (/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i.test(href)) {
          const m = href.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i);
          if (m && isKnownGlobalUniCourse(m[1], m[2])) {
            e.preventDefault();
            handleNavigate(`uni-course:${m[1].toLowerCase()}/${m[2].toLowerCase()}`);
          }
        } else if (/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/?$/i.test(href)) {
          const m = href.match(/^\/?(?:myuniversity|universities)\/([a-z0-9-]+)\/?$/i);
          if (m && isKnownUniversitySlug(m[1])) {
            e.preventDefault();
            const matchedSlug = m[1].toLowerCase();
            handleNavigate(matchedSlug === 'university-of-phoenix' ? 'uop-hub' : `myuniversity-hub:${matchedSlug}`);
          }
        } else if (
          href === '/earn$2000' ||
          href === '/earn%242000' ||
          href === '/earn-2000' ||
          href === '/earn-$2000' ||
          href === '/affiliate' ||
          href === '#earn$2000' ||
          href.endsWith('/earn$2000')
        ) {
          e.preventDefault();
          handleNavigate('earn2000');
        } else if (
          href === '/tutors' ||
          href === '/tutors-directory' ||
          href === '/find-a-tutor' ||
          href === '#tutors' ||
          href === '#tutors-directory' ||
          href === '#find-a-tutor' ||
          href.endsWith('/tutors') ||
          href.endsWith('/find-a-tutor')
        ) {
          e.preventDefault();
          handleNavigate('tutors');
        } else if (href === '/home' || href === '/' || href === '#home') {
          e.preventDefault();
          handleNavigate('home');
        } else if (
          href === '/admin' ||
          href === '#admin' ||
          href === '/auto-blog' ||
          href === '#auto-blog' ||
          href === '/admin/auto-blog'
        ) {
          e.preventDefault();
          const targetPath =
            href === '/auto-blog' || href === '#auto-blog' || href === '/admin/auto-blog'
              ? '/admin/auto-blog'
              : '/admin';
          setAdminRoutePath(targetPath);
          if (isStaffUser(store.currentUser)) {
            window.history.pushState(null, '', targetPath);
            setActiveView('dashboard');
          } else {
            window.history.pushState(null, '', targetPath);
            setActiveView('admin-login');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (href === '/student' || href === '#student' || href === '/tutor' || href === '#tutor') {
          e.preventDefault();
          if (store.currentUser) {
            const rolePath = store.currentUser.role === UserRole.TUTOR ? '/tutor' : '/student';
            window.history.pushState(null, '', rolePath);
            setActiveView('dashboard');
          } else {
            window.history.pushState(null, '', '/auth');
            setActiveView('auth');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (
          (href.startsWith('/tutor/') && href !== '/tutor/dashboard') ||
          (href.startsWith('/tutors/') && href !== '/tutors-directory') ||
          href.startsWith('/tutor-profile/')
        ) {
          e.preventDefault();
          const rawHref = anchor.getAttribute('href') || href;
          const cleanId = decodeURIComponent(
            rawHref
              .replace(/^\/?(tutor-profile|tutors|tutor)\//i, '')
              .split('?')[0]
              .split('#')[0]
              .trim()
          );
          if (cleanId) {
            void openTutorProfileById(cleanId, true);
          }
        }
      }
    };

    document.addEventListener('click', handleGlobalClick);

    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
      document.removeEventListener('click', handleGlobalClick);
    };
  }, []);

  const handleLogin = async (
    email: string,
    password?: string,
    options?: { adminPortal?: boolean }
  ): Promise<boolean> => {
    const success = await store.login(email, password, options);
    if (success) {
      const user = store.currentUser;
      setStoreState((prev) => ({ ...prev, currentUser: user, users: store.users }));
      const currentPathname = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
      const lowerCurrentPathname = currentPathname.toLowerCase();
      const preservedAdminPath = isStaffUser(user)
        ? lowerCurrentPathname === '/auto-blog'
          ? '/admin/auto-blog'
          : lowerCurrentPathname.startsWith('/admin/')
            ? currentPathname
            : adminRoutePath && adminRoutePath.toLowerCase().startsWith('/admin/')
              ? adminRoutePath
              : '/admin'
        : '/admin';
      const rolePath =
        user?.role === UserRole.TUTOR
          ? '/tutor/dashboard'
          : isStaffUser(user)
            ? preservedAdminPath
            : '/student/dashboard';
      if (isStaffUser(user)) {
        setAdminRoutePath(preservedAdminPath);
      }
      window.history.pushState(null, '', rolePath);
      setActiveView('dashboard');
    }
    return success;
  };

  const handleRegister = async (name: string, email: string, role: UserRole, extra?: any) => {
    const result = await store.register(name, email, role, extra);
    if (result?.requiresEmailVerification) {
      return result;
    }
    const succeeded = typeof result === 'boolean' ? result : Boolean(result?.ok);
    if (succeeded) {
      const activeUser = store.currentUser;
      setStoreState((prev) => ({ ...prev, currentUser: activeUser, users: store.users }));
      const path =
        (activeUser?.role || role) === UserRole.STUDENT
          ? '/student/dashboard'
          : (activeUser?.role || role) === UserRole.TUTOR
            ? '/tutor/dashboard'
            : '/admin';
      window.history.pushState(null, '', path);
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return result;
  };

  const handleLogout = async () => {
    await store.logout();
    setActiveChat(null);
    handleNavigate('home');
  };

  const handleQuickLogin = (_role: UserRole) => {
    console.log('Quick switcher is disabled to protect real secure user accounts.');
  };

  const handleOpenChat = (tutorId: string, initialMessage?: string, openFloatingModal = true): Chat | undefined => {
    const activeUser = store.currentUser || storeState.currentUser;
    if (!activeUser) {
      setActiveView('auth');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/auth');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return undefined;
    }
    const chat = store.getOrCreateChat(activeUser.id, tutorId, 'Direct Consultation');
    if (initialMessage) {
      void store.sendMessage(chat.id, activeUser.id, initialMessage);
    }
    if (openFloatingModal) {
      setActiveChat(chat);
    }
    return chat;
  };

  const liveChat = activeChat ? storeState.chats.find((c) => c.id === activeChat.id) || activeChat : null;

  const handleSelectChat = useCallback((chat: Chat) => {
    setActiveChat(chat);
  }, []);

  const handleRefreshData = useCallback(() => {
    return store.fetchData();
  }, []);

  const handleSendMessage = useCallback(
    (chatId: string, senderId: string, content: string, fileUrl?: string, fileName?: string) => {
      void import('./utils/audioNotification').then((mod) => {
        mod.audioNotifier.playSentSound();
      });
      return store.sendMessage(chatId, senderId, content, fileUrl, fileName);
    },
    []
  );

  const handleMarkMessagesAsRead = useCallback((chatId: string, userId: string) => {
    store.markMessagesAsRead(chatId, userId);
  }, []);

  const handleSetTypingStatus = useCallback((chatId: string, role: UserRole, isTyping: boolean) => {
    store.setTypingStatus(chatId, role, isTyping);
  }, []);

  const handleOfferQuote = useCallback(
    (
      chatId: string,
      amount: number,
      estimatedHours: number,
      serviceType?: string,
      deliveryTime?: string,
      scopeOfWork?: string,
      advancePercentage?: number,
      advanceAmount?: number,
      balanceAmount?: number
    ) => {
      void store.offerQuote(
        chatId,
        amount,
        estimatedHours,
        serviceType,
        deliveryTime,
        scopeOfWork,
        advancePercentage,
        advanceAmount,
        balanceAmount
      );
    },
    []
  );

  const handleAcceptQuote = useCallback((quoteId: string) => {
    void store.acceptQuote(quoteId);
  }, []);

  const mentorsList = useMemo(
    () =>
      storeState.users.filter(
        (u) =>
          u.role === UserRole.TUTOR &&
          (u.isApproved === true || u.status === 'approved' || (u.isApproved === undefined && u.status === undefined))
      ),
    [storeState.users]
  );
  const studentsList = useMemo(
    () => storeState.users.filter((u) => u.role === UserRole.STUDENT),
    [storeState.users]
  );

  const handleAssignmentSubmit = async (data: any) => {
    const assignId = await store.submitAssignment(data);
    setIsAssignModalOpen(false);

    let targetTutorId = data.tutorId;
    if (!targetTutorId) {
      const match = mentorsList.find((u) =>
        u.subjects?.some((s) => s.toLowerCase().includes(data.subject?.toLowerCase()))
      );
      targetTutorId = match ? match.id : mentorsList[0]?.id || 'admin_shaka';
    }
    if (!data.tutorId && targetTutorId) {
      void store.assignTutorToAssignment(assignId, targetTutorId);
    }

    const matchedTutor = storeState.users.find((u) => u.id === targetTutorId);
    void store.addNotification({
      userId: storeState.currentUser?.id || 'all',
      title: 'Tutor Matched Successfully',
      message: `Your assignment "${data.title}" was paired with ${
        matchedTutor?.name || 'an expert tutor'
      }. You can now communicate directly via Tutor Chat!`,
      type: 'webapp',
      sentBy: 'System',
    });

    handleOpenChat(
      targetTutorId,
      `Hi ${matchedTutor?.name || 'Tutor'}, I just submitted an assignment brief titled "${data.title}" (Ref: #${assignId}). Looking forward to collaborating!`
    );
  };

  const handleOnCallConsultInput = useCallback((msg: string) => {
    const current = store.currentUser;
    if (current) {
      const studentAssignments = storeState.assignments.filter((a) => a.studentId === current.id);
      const latestAssignment = studentAssignments[studentAssignments.length - 1];
      const assignedTutorId = latestAssignment?.tutorId || ((current as any).assignedTutors?.[0]?.id) || 'admin_shaka';

      const chat = store.getOrCreateChat(current.id, assignedTutorId, latestAssignment ? latestAssignment.title : 'General Consultation');
      void store.sendMessage(chat.id, current.id, msg);
      setActiveChat(chat);
    } else {
      setActiveView('auth');
    }
  }, [storeState.assignments, storeState.currentUser]);

  const handleOpenBecomeTutor = useCallback(() => {
    setIsBecomeTutorOpen(true);
  }, []);

  const handleMarketingTutorSelect = useCallback((tutorObj: User) => {
    const current = store.currentUser;
    if (!current) {
      setActiveView('auth');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/auth');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const chat = store.getOrCreateChat(current.id, tutorObj.id, 'Direct Consultation');
    setActiveChat(chat);
  }, []);

  const handleSelectTutorProfile = useCallback((tutorObj: User) => {
    const normalized = store.upsertTutorPreview(tutorObj);
    const initialSlug = getTutorCanonicalSlug(normalized, store.getTutorSlugMap());
    setIsLoadingTutorProfile(false);
    setSelectedTutorProfile(normalized);
    setActiveView('tutor-profile');
    if (typeof window !== 'undefined' && initialSlug) {
      window.history.pushState(null, '', `/tutor/${encodeURIComponent(initialSlug)}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const lookupKey = normalized?.slug || normalized?.id;
    if (lookupKey) {
      void apiFetch(`/api/tutors/${encodeURIComponent(lookupKey)}`)
        .then(async (res) => {
          if (!res.ok) return;
          const data = await res.json().catch(() => null);
          if (data?.tutor) {
            const enriched = store.upsertTutorPreview(data.tutor);
            setSelectedTutorProfile((prev) => (prev && prev.id === enriched.id ? enriched : prev));
            const authoritativeSlug = getTutorCanonicalSlug(enriched, store.getTutorSlugMap());
            if (typeof window !== 'undefined' && authoritativeSlug) {
              const canonicalTarget = `/tutor/${encodeURIComponent(authoritativeSlug)}`;
              if (window.location.pathname !== canonicalTarget) {
                window.history.replaceState(null, '', canonicalTarget);
              }
            }
          }
        })
        .catch(() => {});
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800 relative overflow-x-clip" id="university-tutors-root">
      {/* Decorative ambient gradients for depth */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-orange-100 rounded-full blur-3xl opacity-60 pointer-events-none z-0"></div>
      <div className="absolute top-1/3 -left-24 w-64 h-64 bg-orange-200 rounded-full blur-3xl opacity-40 pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-orange-100 rounded-full blur-3xl opacity-30 pointer-events-none z-0"></div>

      {/* Session Expiry Notification Banner (Fixed overlay so appearing never shifts Header or layout) */}
      {storeState.sessionExpiredMessage && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-3 z-[60] shadow-md"
        >
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{storeState.sessionExpiredMessage}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                store.clearSessionExpiredMessage();
                handleNavigate('auth');
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-3.5 py-2 min-h-[44px] rounded-lg cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => store.clearSessionExpiredMessage()}
              className="p-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-amber-700 hover:text-amber-950 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <LanguageSuggestionBanner onNavigate={handleNavigate} />

      {/* 1. Header */}
      {!(activeView === 'dashboard' && storeState.currentUser?.role === UserRole.STUDENT) && (
        <>
          <Header
            currentUser={storeState.currentUser}
            isSessionInitialized={storeState.isSessionInitialized}
            activeView={activeView}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            onQuickLogin={handleQuickLogin}
            studentsOnline={storeState.activeStudentsOnline}
            onOpenBecomeTutor={handleOpenBecomeTutor}
          />
          <GeoRegionBanner
            activeView={activeView}
            activeCountrySlug={
              activeView === 'country-online-tutoring'
                ? activeCountryTutoringSlug
                : undefined
            }
            onNavigate={handleNavigate}
          />
        </>
      )}

      {/* Main viewport displays */}
      <main className="flex-1">
        <ErrorBoundary resetKey={activeView} onReset={handleRefreshData}>
          <Suspense
            fallback={
              <div
                className="min-h-[92vh] flex flex-col items-center justify-center py-24 gap-3 text-orange-600"
                id="view-suspense-loader"
              >
                <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-semibold text-gray-400">Loading page...</span>
              </div>
            }
          >
            {activeView === 'verify-email' ? (
              <VerifyEmailPage
                code={verificationCodeSlug}
                onVerifiedLogin={(user, redirectPath) => {
                  setStoreState((prev) => ({ ...prev, currentUser: user, users: store.users }));
                  const target =
                    redirectPath ||
                    (user?.role === UserRole.TUTOR ? '/tutor/dashboard' : isStaffUser(user) ? '/admin' : '/student/dashboard');
                  window.history.replaceState(null, '', `${target}${target.includes('?') ? '&' : '?'}verified=true`);
                  setActiveView('dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigate={handleNavigate}
              />
            ) : activeView === 'auth' ? (
              <AuthPage onLogin={handleLogin} onRegister={handleRegister} onNavigate={handleNavigate} />
            ) : activeView === 'admin-login' ? (
              <AdminLoginPage onLogin={handleLogin} onNavigate={handleNavigate} />
            ) : activeView === 'dashboard' ? (
              <DashboardPortal
                storeState={storeState}
                mentorsList={mentorsList}
                studentsList={studentsList}
                onOpenChat={handleOpenChat}
                onSelectChat={handleSelectChat}
                onSendMessage={handleSendMessage}
                onMarkMessagesAsRead={handleMarkMessagesAsRead}
                onAcceptQuote={handleAcceptQuote}
                onLogout={handleLogout}
                onNavigate={handleNavigate}
                onRefreshData={handleRefreshData}
                onRequireAuth={() => setActiveView('auth')}
                onOpenWhatsApp={() => setIsWhatsAppModalOpen(true)}
                onHideGlobalWhatsAppChange={setHideGlobalWhatsAppForStudentUi}
                adminRoutePath={adminRoutePath}
                onAdminRouteChange={(nextPath) => {
                  const cleanPath = nextPath.startsWith('/admin') ? nextPath : '/admin';
                  setAdminRoutePath(cleanPath);
                  if (typeof window !== 'undefined' && window.location.pathname !== cleanPath) {
                    window.history.pushState(null, '', cleanPath);
                  }
                }}
              />
            ) : activeView === 'get-a-quote' ? (
              <GetQuotePage
                currentUser={storeState.currentUser}
                onNavigate={handleNavigate}
                tutors={mentorsList}
                onOpenChat={handleOpenChat}
              />
            ) : activeView === 'tutor-profile' && selectedTutorProfile ? (
              <TutorProfilePage
                tutor={selectedTutorProfile}
                onNavigate={handleNavigate}
                onOpenChat={handleOpenChat}
                onSearchKeyword={(keyword) => {
                  setSubjectFilter(keyword);
                  setActiveView('tutors-directory');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBookSession={(tutor) => {
                  handleOpenChat(tutor.id);
                }}
              />
            ) : activeView === 'tutor-profile' && isLoadingTutorProfile ? (
              <div className="min-h-[75vh] flex flex-col items-center justify-center py-24 gap-3 text-orange-600">
                <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-semibold text-gray-500">Loading tutor profile...</span>
              </div>
            ) : activeView === 'not-found' || (activeView === 'tutor-profile' && !selectedTutorProfile) ? (
              <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
                <p className="text-xs font-bold uppercase tracking-widest text-orange-600">404 — Page Not Found</p>
                <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
                  We could not find that page
                </h1>
                <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
                  The tutor profile, study guide, or page you requested may have moved or is no longer available. Explore our live academic directories below.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href="/tutors"
                    className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-xs transition-colors"
                  >
                    Browse Verified Tutors
                  </a>
                  <a
                    href="/services"
                    className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-slate-800 text-sm font-semibold transition-colors"
                  >
                    Academic Services
                  </a>
                  <a
                    href="/tools"
                    className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-slate-800 text-sm font-semibold transition-colors"
                  >
                    Free Student Tools
                  </a>
                  <a
                    href="/blog"
                    className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-slate-800 text-sm font-semibold transition-colors"
                  >
                    Academic Blog
                  </a>
                  <a
                    href="/"
                    className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-orange-400 text-slate-800 text-sm font-semibold transition-colors"
                  >
                    Return Home
                  </a>
                </div>
              </section>
            ) : activeView === 'localized-de' ? (
              <LocalizedHubPage langKey="de" tutors={mentorsList} onNavigate={handleNavigate} />
            ) : activeView === 'localized-fr' ? (
              <LocalizedHubPage langKey="fr" tutors={mentorsList} onNavigate={handleNavigate} />
            ) : activeView === 'localized-ar' ? (
              <LocalizedHubPage langKey="ar" tutors={mentorsList} onNavigate={handleNavigate} />
            ) : activeView === 'country-online-tutoring' || activeView.startsWith('online-tutoring-') ? (
              <CountryOnlineTutoringPage
                countryKey={activeCountryTutoringSlug}
                tutors={mentorsList}
                onNavigate={handleNavigate}
                onSelectCountry={(slug) => {
                  setActiveCountryTutoringSlug(slug);
                  handleNavigate(`online-tutoring-${slug}`);
                }}
                onSelectTutorProfile={handleSelectTutorProfile}
                onOpenChat={handleOpenChat}
                onSearchCity={(city) => {
                  const cleanCity = sanitizeQueryParamValue(city);
                  const citySlug = slugifyQueryToken(cleanCity);
                  setLocationFilter(cleanCity);
                  setSubjectFilter('');
                  setSelectedTutorProfile(null);
                  setActiveView('tutors-directory');
                  window.history.pushState(null, '', citySlug ? '/tutors?location=' + encodeURIComponent(citySlug) : '/tutors');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSearchSubject={(subj) => {
                  const cleanSubj = sanitizeQueryParamValue(subj);
                  const subjSlug = slugifyQueryToken(cleanSubj);
                  setSubjectFilter(cleanSubj);
                  setLocationFilter('');
                  setSelectedTutorProfile(null);
                  setActiveView('tutors-directory');
                  window.history.pushState(null, '', subjSlug ? '/tutors?subject=' + encodeURIComponent(subjSlug) : '/tutors');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : activeView === 'specialized-service' || isSpecializedServiceSlug(activeView) ? (
              <SpecializedServicePage
                pageSlug={activeSpecializedServiceSlug}
                tutors={mentorsList}
                onNavigate={handleNavigate}
                onSelectTutorProfile={handleSelectTutorProfile}
                onOpenChat={handleOpenChat}
                onSearchCity={(city) => {
                  const cleanCity = sanitizeQueryParamValue(city);
                  const citySlug = slugifyQueryToken(cleanCity);
                  setLocationFilter(cleanCity);
                  setSubjectFilter('');
                  setSelectedTutorProfile(null);
                  setActiveView('tutors-directory');
                  window.history.pushState(null, '', citySlug ? '/tutors?location=' + encodeURIComponent(citySlug) : '/tutors');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSearchSubject={(subj) => {
                  const cleanSubj = sanitizeQueryParamValue(subj);
                  const subjSlug = slugifyQueryToken(cleanSubj);
                  setSubjectFilter(cleanSubj);
                  setLocationFilter('');
                  setSelectedTutorProfile(null);
                  setActiveView('tutors-directory');
                  window.history.pushState(null, '', subjSlug ? '/tutors?subject=' + encodeURIComponent(subjSlug) : '/tutors');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : activeView === 'csv-keyword-page' || isCsvKeywordPageSlug(activeView) ? (
              (() => {
                const resolvedKwPage =
                  getCsvKeywordPage(activeCsvKeywordSlug) || getCsvKeywordPage(activeView);
                return resolvedKwPage ? (
                  <KeywordLandingPage page={resolvedKwPage} tutors={mentorsList} onNavigate={handleNavigate} />
                ) : (
                  <MarketingSubpages
                    activeView="not-found"
                    tutors={mentorsList}
                    blogs={storeState.blogs}
                    faqs={storeState.faqs}
                    onNavigate={handleNavigate}
                    onTutorSelect={handleMarketingTutorSelect}
                    onRaisedConsult={handleOnCallConsultInput}
                  />
                );
              })()
            ) : ['de', 'fr', 'ar', 'es', 'it'].some((l) => activeView === `services-${l}`) ? (
              <LocalizedAllServicesPage langKey={activeView.replace('services-', '') as any} tutors={mentorsList} onNavigate={handleNavigate} />
            ) : /^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i.test(activeView) ? (
              (() => {
                const match = activeView.match(/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i)!;
                const langKey = match[1].toLowerCase() as 'de' | 'fr' | 'ar' | 'es' | 'it';
                const serviceSlug = match[2].toLowerCase();
                return (
                  <LocalizedCoreServicePage
                    langKey={langKey}
                    serviceSlug={serviceSlug}
                    tutors={mentorsList}
                    onNavigate={handleNavigate}
                  />
                );
              })()
            ) : activeView === 'tutors-directory' ? (
              <TutorsDirectoryPage
                locationFilter={locationFilter}
                subjectFilter={subjectFilter}
                onNavigate={handleNavigate}
                onSelectTutorProfile={handleSelectTutorProfile}
                onOpenChat={handleOpenChat}
                allStoreTutors={mentorsList}
              />
            ) : activeView === 'universities' ? (
              <UniversitiesPage onNavigate={handleNavigate} />
            ) : activeView === 'massey-distance-learning' ? (
              <MasseyDistanceLearningPage onNavigate={handleNavigate} />
            ) : activeView === 'uop-hub' ? (
              <UniversityOfPhoenixHubPage onNavigate={handleNavigate} />
            ) : activeView === 'uop-ldr-531' ? (
              <UniversityOfPhoenixLdr531Page onNavigate={handleNavigate} />
            ) : activeView.startsWith('uopx-page:') ? (
              <UopxPageRouter
                slug={activeView.slice('uopx-page:'.length)}
                onNavigate={handleNavigate}
              />
            ) : activeView.startsWith('uop-course:') ? (
              <UopCourseDetailPage
                courseSlug={activeView.slice('uop-course:'.length)}
                onNavigate={handleNavigate}
              />
            ) : activeView.startsWith('uop-deliverable:') ? (
              <UopDeliverableDetailPage
                courseSlug={activeView.slice('uop-deliverable:'.length).split('/')[0] || 'ldr-531'}
                deliverableSlug={activeView.slice('uop-deliverable:'.length).split('/')[1] || ''}
                onNavigate={handleNavigate}
              />
            ) : activeView.startsWith('uni-course:') ? (
              <UniversityCourseDetailPage
                uniSlug={activeView.slice('uni-course:'.length).split('/')[0] || ''}
                courseSlug={activeView.slice('uni-course:'.length).split('/')[1] || ''}
                onNavigate={handleNavigate}
              />
            ) : activeView.startsWith('uni-deliverable:') ? (
              <UniversityDeliverableDetailPage
                uniSlug={activeView.slice('uni-deliverable:'.length).split('/')[0] || ''}
                courseSlug={activeView.slice('uni-deliverable:'.length).split('/')[1] || ''}
                deliverableSlug={activeView.slice('uni-deliverable:'.length).split('/')[2] || ''}
                onNavigate={handleNavigate}
              />
            ) : activeView.startsWith('myuniversity-hub:') ? (
              <UniversityHubPage
                slug={activeView.slice('myuniversity-hub:'.length)}
                onNavigate={handleNavigate}
              />
            ) : activeView === 'earn2000' ? (
              <Earn2000Page onNavigate={handleNavigate} />
            ) : activeView === 'whatsapp' ? (
              <WhatsAppPage currentUser={storeState.currentUser} onNavigate={handleNavigate} />
            ) : activeView === 'user-data' ? (
              <UserDataPage
                users={storeState.users}
                currentUser={storeState.currentUser}
                onNavigate={handleNavigate}
                onSelectTutorProfile={handleSelectTutorProfile}
                onToggleUserStatus={(userId) => store.toggleUserSuspension(userId)}
                onDeleteUser={(userId) => store.deleteUser(userId)}
                onVerifyUser={(userId) => store.verifyUser(userId)}
              />
            ) : activeView === 'data-deletion' ? (
              <DataDeletionPage currentUser={storeState.currentUser} onNavigate={handleNavigate} />
            ) : Boolean(matchMathRouteView(activeView)) ? (
              <MathToolsRouter
                activeView={activeView}
                onNavigate={handleNavigate}
                onOpenBecomeTutor={() => setIsBecomeTutorOpen(true)}
              />
            ) : Boolean(matchScienceRouteView(activeView)) ? (
              <ScienceToolsRouter
                activeView={activeView}
                onNavigate={handleNavigate}
                onOpenBecomeTutor={() => setIsBecomeTutorOpen(true)}
              />
            ) : Boolean(matchCsRouteView(activeView)) ? (
              <CsToolsRouter
                currentView={activeView}
                onNavigate={handleNavigate}
                onOpenBecomeTutor={() => setIsBecomeTutorOpen(true)}
              />
            ) : activeView === 'tools' || Boolean(matchStudentToolSlug(activeView)) ? (
              <ToolsHub
                activeView={activeView}
                onNavigate={handleNavigate}
                onOpenBecomeTutor={() => setIsBecomeTutorOpen(true)}
              />
            ) : activeView === 'home' ? (
              <MarketingPages
                activeView={activeView}
                tutors={mentorsList}
                blogs={storeState.blogs}
                faqs={storeState.faqs}
                onNavigate={handleNavigate}
                onTutorSelect={handleMarketingTutorSelect}
                onSelectTutorProfile={handleSelectTutorProfile}
                onRaisedConsult={handleOnCallConsultInput}
              />
            ) : (
              <div id="marketing-pages-view" className="bg-white font-sans text-gray-800">
                <MarketingSubpages
                  activeView={activeView}
                  tutors={mentorsList}
                  blogs={storeState.blogs}
                  faqs={storeState.faqs}
                  onNavigate={handleNavigate}
                  onTutorSelect={handleMarketingTutorSelect}
                  onRaisedConsult={handleOnCallConsultInput}
                />
              </div>
            )}
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* External Coordinator Studio Live Chat Widget (Sara — bottom-right, loads once globally) */}
      <CoordinatorStudioWidget
        currentUser={storeState.currentUser}
        isSessionInitialized={storeState.isSessionInitialized}
      />



      {/* Global Floating Tutor Profiles Strip across Home, Services, About, Blog, & Universities (excluding pages that already render ServiceEditorialTemplate or their own tutor showcase) */}
      {activeView !== 'dashboard' &&
        activeView !== 'auth' &&
        activeView !== 'admin-login' &&
        activeView !== 'verify-email' &&
        activeView !== 'verify-certificate' &&
        activeView !== 'user-data' &&
        activeView !== 'data-deletion' &&
        activeView !== 'privacy' &&
        activeView !== 'terms' &&
        activeView !== 'google-disclosure' &&
        activeView !== 'tutors-directory' &&
        activeView !== 'tutor-profile' &&
        activeView !== 'not-found' &&
        activeView !== 'whatsapp' &&
        activeView !== 'localized-de' &&
        activeView !== 'localized-fr' &&
        activeView !== 'localized-ar' &&
        !/^services-(de|fr|ar|es|it)$/i.test(activeView) &&
        !/^service-(de|fr|ar|es|it)-([a-z0-9-]+)$/i.test(activeView) &&
        activeView !== 'country-online-tutoring' &&
        !activeView.startsWith('online-tutoring-') &&
        activeView !== 'specialized-service' &&
        !isSpecializedServiceSlug(activeView) &&
        activeView !== 'csv-keyword-page' &&
        !isCsvKeywordPageSlug(activeView) &&
        !resolveDedicatedServiceRoute(activeView) &&
        activeView !== 'tools' &&
        !matchMathRouteView(activeView) &&
        !matchScienceRouteView(activeView) &&
        !matchCsRouteView(activeView) &&
        !matchStudentToolSlug(activeView) && (
          <Suspense fallback={null}>
            <FloatingTutorProfilesMarquee
              tutors={mentorsList}
              onNavigate={handleNavigate}
            />
          </Suspense>
        )}

      {/* 2. Footer (lazy-loaded & viewport-gated below the fold) */}
      {activeView !== 'dashboard' &&
        activeView !== 'tools' &&
        !matchMathRouteView(activeView) &&
        !matchScienceRouteView(activeView) &&
        !matchCsRouteView(activeView) &&
        !matchStudentToolSlug(activeView) && (
          <div ref={footerSentinelRef}>
            {shouldRenderFooter ? (
              <Suspense
                fallback={
                  <footer
                    id="main-footer"
                    className="min-h-[1250px] lg:min-h-[1100px] bg-[#ffeedd] border-t-2 border-[#ffab85]"
                    aria-hidden="true"
                  />
                }
              >
                <FooterLocationsSubjects
                  onNavigateLocation={(loc) => handleNavigate(`location:${loc}`)}
                  onNavigateSubject={(subj) => handleNavigate(`subject:${subj}`)}
                  onNavigateCountry={(slug) => handleNavigate(`country-tutoring:${slug}`)}
                  onNavigateService={(serviceSlug) => handleNavigate(serviceSlug)}
                />
                <Footer onNavigate={handleNavigate} onOpenBecomeTutor={handleOpenBecomeTutor} />
              </Suspense>
            ) : (
              <footer
                id="main-footer"
                className="min-h-[1250px] lg:min-h-[1100px] bg-[#ffeedd] border-t-2 border-[#ffab85]"
                aria-hidden="true"
              />
            )}
          </div>
        )}

      {/* 3. Consent cookie banner disclosure — deferred until post-load idle */}
      {isIdleWidgetsReady && (
        <Suspense fallback={null}>
          <CookieBanner />
        </Suspense>
      )}

      {/* Lazy Modals Suspense container — mounted only when actually opened */}
      <Suspense fallback={null}>
        {isBecomeTutorOpen && (
          <BecomeTutorModal
            isOpen={isBecomeTutorOpen}
            onClose={() => setIsBecomeTutorOpen(false)}
            onSubmit={async (data) => {
              return await store.submitTutorApplication({
                ...data,
                isApproved: false,
                status: 'pending',
              });
            }}
          />
        )}

        {isSopModalOpen && <SopModal isOpen={isSopModalOpen} onClose={() => setIsSopModalOpen(false)} />}



        {isAssignModalOpen && storeState.currentUser && (
          <AssignmentFormModal
            isOpen={isAssignModalOpen}
            onClose={() => setIsAssignModalOpen(false)}
            onSubmit={handleAssignmentSubmit}
            studentId={storeState.currentUser.id}
            tutors={mentorsList}
            prefilledTutorId={prefilledTutorForAssign}
          />
        )}

        {liveChat && storeState.currentUser && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
            <div
              className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full relative border border-gray-200 shadow-2xl overflow-hidden animate-fade-in my-auto max-h-[94vh] flex flex-col"
              id="active-chat-drawer-backdrop"
            >
              <button
                id="close-chat-drawer-btn"
                onClick={() => setActiveChat(null)}
                className="absolute top-3 right-3 sm:top-5 sm:right-5 bg-white border border-gray-200 hover:bg-gray-100 p-1.5 rounded-full text-gray-600 shadow-sm z-50 cursor-pointer"
                aria-label="Close chat"
              >
                ✕
              </button>
              <ChatWindow
                chat={liveChat}
                messages={storeState.messages}
                currentUser={storeState.currentUser}
                onSendMessage={handleSendMessage}
                onOfferQuote={handleOfferQuote}
                onAcceptQuote={handleAcceptQuote}
                onMarkMessagesAsRead={handleMarkMessagesAsRead}
                onSetTypingStatus={handleSetTypingStatus}
                quotes={storeState.quotes}
                tutors={mentorsList}
                students={studentsList}
                isLoading={storeState.isLoadingMessages}
                error={storeState.chatError}
                onRetry={() => store.subscribeToChatDetails(liveChat.id)}
              />
            </div>
          </div>
        )}
      </Suspense>

      {/* Floating incoming chat message notification toasts */}
      {activeToasts.length > 0 && (
        <Suspense fallback={null}>
          <ChatNotificationToast
            notifications={activeToasts}
            onDismiss={(id) => setActiveToasts((prev) => prev.filter((t) => t.id !== id))}
            onOpenChat={(chatId) => {
              const targetChat = storeState.chats.find((c) => c.id === chatId);
              if (targetChat) {
                setActiveChat(targetChat);
              }
            }}
          />
        </Suspense>
      )}

      {/* Offline Status Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
}
