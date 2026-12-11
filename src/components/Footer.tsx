import React, { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';

const FooterToolDirectories = React.lazy(() => import('./FooterToolDirectories'));

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenBecomeTutor?: () => void;
}

export default function Footer({ onNavigate, onOpenBecomeTutor }: FooterProps) {
  const [isMathSolversOpen, setIsMathSolversOpen] = useState(false);
  const [showAllMathDirectory, setShowAllMathDirectory] = useState(false);
  const [isStudentToolsOpen, setIsStudentToolsOpen] = useState(false);
  const [showAllStudentDirectory, setShowAllStudentDirectory] = useState(false);
  const [isDisclosuresOpen, setIsDisclosuresOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: string,
    scrollTop = true
  ) => {
    if (!isModifiedAnchorClick(e)) {
      e.preventDefault();
      onNavigate(view);
      if (scrollTop && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleButtonNav = (view: string) => {
    onNavigate(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const featuredMathSolvers = [
    {
      title: 'Calculus Integral Solver',
      subtitle: 'Definite, indefinite & symbolic',
      href: '/tools/math/definite-integral-riemann-plotter',
      viewKey: 'tools/math/definite-integral-riemann-plotter',
    },
    {
      title: 'Matrix Eigenvalue Calculator',
      subtitle: 'RREF, determinants & eigenvectors',
      href: '/tools/math/eigenvalues-eigenvectors-calculator',
      viewKey: 'tools/math/eigenvalues-eigenvectors-calculator',
    },
    {
      title: 'RSA Key Generator',
      subtitle: 'Prime factorization & totient steps',
      href: '/tools/math/number-theory-modular-rsa-calculator',
      viewKey: 'tools/math/number-theory-modular-rsa-calculator',
    },
    {
      title: 'ODE Solver',
      subtitle: '1st & 2nd order linear ODEs',
      href: '/tools/math/ode-slope-field-rk4-plotter',
      viewKey: 'tools/math/ode-slope-field-rk4-plotter',
    },
    {
      title: 'Z-Score & Hypothesis Tester',
      subtitle: 'p-values, t-tests & ANOVA tables',
      href: '/tools/math/hypothesis-testing-suite',
      viewKey: 'tools/math/hypothesis-testing-suite',
    },
    {
      title: 'Trig & Complex Plane Tool',
      subtitle: 'Euler form, identities & unit circle',
      href: '/tools/math/complex-number-polar-converter',
      viewKey: 'tools/math/complex-number-polar-converter',
    },
  ];

  const featuredStudentTools = [
    {
      title: 'Zero-Upload PDF Merger',
      subtitle: 'Merge, split & compress lecture PDFs',
      href: '/tools/merge-pdf',
      viewKey: 'tools/merge-pdf',
    },
    {
      title: 'APA/MLA Citation Generator',
      subtitle: 'APA 7th, MLA 9th, Chicago & BibTeX',
      href: '/tools/citation-generator',
      viewKey: 'tools/citation-generator',
    },
    {
      title: 'GPA & Grade Calculator',
      subtitle: '4.0 scale, UK Honours & WAM',
      href: '/tools/cgpa-word-pomodoro',
      viewKey: 'tools/cgpa-word-pomodoro',
    },
    {
      title: 'Browser Image Compressor',
      subtitle: 'Optimize lab figures & WebP/PNG',
      href: '/tools/image-compressor',
      viewKey: 'tools/image-compressor',
    },
    {
      title: 'Client-Side OCR Scanner',
      subtitle: 'Extract text from whiteboard photos',
      href: '/tools/ocr-image-to-text',
      viewKey: 'tools/ocr-image-to-text',
    },
    {
      title: 'Academic CV & Chart Builder',
      subtitle: 'Clean publication & lab templates',
      href: '/tools/cv-maker',
      viewKey: 'tools/cv-maker',
    },
  ];

  const seoTopics = [
    { text: 'find university tutors online', href: '/tutors', view: 'tutors' },
    { text: 'prepare for final exam questions', href: '/services/coursework-track', view: 'service-coursework' },
    { text: 'academic essay structure help', href: '/services/essay-reference-checks', view: 'service-essay' },
    { text: 'urgent academic tutoring help', href: '/services/1-on-1-live-tutoring', view: 'service-1on1' },
    { text: 'online study guide assistance', href: '/services/assignment-guidance', view: 'service-assignment' },
    { text: 'professional coursework mentoring', href: '/services/coursework-track', view: 'service-coursework' },
    { text: 'dissertation format review', href: '/services/essay-reference-checks', view: 'service-essay' },
    { text: 'grammar and citation proofreading', href: '/services/essay-reference-checks', view: 'service-essay' },
    { text: 'math derivation step-by-step coaching', href: '/services/1-on-1-live-tutoring', view: 'service-1on1' },
    { text: 'guided software project tutor', href: '/services/assignment-guidance', view: 'service-assignment' },
  ];

  const localizedLanguagePortals = [
    {
      code: 'DE',
      flag: '🇩🇪',
      name: 'Deutsch (/de)',
      hubHref: '/de/online-nachhilfe',
      hubView: 'localized-de',
      hubLabel: 'Online Nachhilfe Hub',
      servicesHref: '/de/services',
      servicesView: 'services-de',
      servicesLabel: 'Alle Dienste (/de/services)',
      links: [
        { label: '1-on-1 Live Nachhilfe', href: '/de/services/1-on-1-live-tutoring', view: 'service-de-1-on-1-live-tutoring' },
        { label: 'Assignment Guidance', href: '/de/services/assignment-guidance', view: 'service-de-assignment-guidance' },
        { label: 'Coursework Track', href: '/de/services/coursework-track', view: 'service-de-coursework-track' },
        { label: 'Essay- & Referenzprüfung', href: '/de/services/essay-reference-checks', view: 'service-de-essay-reference-checks' },
      ],
    },
    {
      code: 'FR',
      flag: '🇫🇷',
      name: 'Français (/fr)',
      hubHref: '/fr/soutien-universitaire',
      hubView: 'localized-fr',
      hubLabel: 'Soutien Universitaire',
      servicesHref: '/fr/services',
      servicesView: 'services-fr',
      servicesLabel: 'Tous les Services (/fr/services)',
      links: [
        { label: 'Tutorat 1-on-1 en Direct', href: '/fr/services/1-on-1-live-tutoring', view: 'service-fr-1-on-1-live-tutoring' },
        { label: 'Aide aux Travaux', href: '/fr/services/assignment-guidance', view: 'service-fr-assignment-guidance' },
        { label: 'Suivi Semestriel', href: '/fr/services/coursework-track', view: 'service-fr-coursework-track' },
        { label: 'Relecture & Citations', href: '/fr/services/essay-reference-checks', view: 'service-fr-essay-reference-checks' },
      ],
    },
    {
      code: 'AR',
      flag: '🇸🇦',
      name: 'العربية (/ar)',
      hubHref: '/ar/online-tutoring',
      hubView: 'localized-ar',
      hubLabel: 'الدروس الخصوصية الجامعية',
      servicesHref: '/ar/services',
      servicesView: 'services-ar',
      servicesLabel: 'جميع الخدمات (/ar/services)',
      links: [
        { label: 'دروس 1-on-1 مباشرة', href: '/ar/services/1-on-1-live-tutoring', view: 'service-ar-1-on-1-live-tutoring' },
        { label: 'إرشاد الواجبات والأبحاث', href: '/ar/services/assignment-guidance', view: 'service-ar-assignment-guidance' },
        { label: 'المتابعة الفصلية', href: '/ar/services/coursework-track', view: 'service-ar-coursework-track' },
        { label: 'تدقيق المقالات والمراجع', href: '/ar/services/essay-reference-checks', view: 'service-ar-essay-reference-checks' },
      ],
    },
    {
      code: 'ES',
      flag: '🇪🇸',
      name: 'Español (/es)',
      hubHref: '/es/services',
      hubView: 'services-es',
      hubLabel: 'Servicios en Español',
      servicesHref: '/es/services',
      servicesView: 'services-es',
      servicesLabel: 'Todos los Servicios (/es/services)',
      links: [
        { label: 'Clases 1-on-1 en Directo', href: '/es/services/1-on-1-live-tutoring', view: 'service-es-1-on-1-live-tutoring' },
        { label: 'Guía para Trabajos y TFG', href: '/es/services/assignment-guidance', view: 'service-es-assignment-guidance' },
        { label: 'Seguimiento Semestral', href: '/es/services/coursework-track', view: 'service-es-coursework-track' },
        { label: 'Revisión y Referencias', href: '/es/services/essay-reference-checks', view: 'service-es-essay-reference-checks' },
      ],
    },
    {
      code: 'IT',
      flag: '🇮🇹',
      name: 'Italiano (/it)',
      hubHref: '/it/services',
      hubView: 'services-it',
      hubLabel: 'Servizi in Italiano',
      servicesHref: '/it/services',
      servicesView: 'services-it',
      servicesLabel: 'Tutti i Servizi (/it/services)',
      links: [
        { label: 'Ripetizioni 1-on-1', href: '/it/services/1-on-1-live-tutoring', view: 'service-it-1-on-1-live-tutoring' },
        { label: 'Guida per Tesine', href: '/it/services/assignment-guidance', view: 'service-it-assignment-guidance' },
        { label: 'Coursework Track', href: '/it/services/coursework-track', view: 'service-it-coursework-track' },
        { label: 'Revisione Saggi e Citazioni', href: '/it/services/essay-reference-checks', view: 'service-it-essay-reference-checks' },
      ],
    },
  ];

  return (
    <footer
      id="main-footer"
      className="bg-[#ffeedd] border-t border-[#f3cbb0] text-stone-800 selection:bg-amber-200 selection:text-terracotta-900 font-sans print:hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-8 space-y-6 sm:space-y-9">
        {/* 0. RESTORED BRAND DIRECTORY, ACADEMIC PORTALS, POLICY & TRUST LINKS & SECURE CUSTOM ESCROW */}
        <section
          aria-label="Footer Directory and Escrow Guarantee"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 text-left items-start"
        >
          {/* Column 1: Brand Identity & Contact Details */}
          <div className="lg:col-span-3 space-y-4">
            <button
              type="button"
              onClick={() => handleButtonNav('home')}
              className="inline-flex items-center min-h-[44px] cursor-pointer group text-left"
              aria-label="University Tutors Home"
            >
              <picture className="shrink-0">
                <source type="image/avif" srcSet="/logo-440.avif" />
                <source
                  type="image/webp"
                  srcSet="/logo-220.webp 220w, /logo-440.webp 440w"
                  sizes="180px"
                />
                <img
                  src="/logo.webp"
                  alt="University Tutors"
                  width={220}
                  height={84}
                  loading="lazy"
                  className="h-10 w-auto object-contain transition-transform group-hover:scale-102"
                />
              </picture>
            </button>

            <p className="text-xs leading-relaxed text-stone-700">
              Your Global Partner for Academic Success. Connecting premium degree-seeking students with native certified subject experts across major English-speaking networks.
            </p>

            <div className="space-y-2.5 pt-1 text-xs text-stone-700 font-medium">
              <a
                href="mailto:support@universitytutors.com"
                className="flex items-center gap-2.5 touch-target-expand hover:text-terracotta-700 transition-colors"
              >
                <Mail className="w-4 h-4 text-orange-600 shrink-0" />
                <span>support@universitytutors.com</span>
              </a>
              <a
                href="tel:+18001238886"
                className="flex items-center gap-2.5 touch-target-expand hover:text-terracotta-700 transition-colors"
              >
                <Phone className="w-4 h-4 text-orange-600 shrink-0" />
                <span>+1 (800) 123-TUTOR</span>
              </a>
              <div className="flex items-center gap-2.5 text-stone-700">
                <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
                <span>London &bull; New York &bull; Sydney</span>
              </div>
            </div>
          </div>

          {/* Column 2: ACADEMIC PORTALS */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider uppercase text-stone-900 pb-2.5 mb-3.5 border-b border-[#f0be9d]">
              ACADEMIC PORTALS
            </h3>
            <ul className="space-y-2.5 text-[13px] font-medium text-stone-800">
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLinkClick(e, 'services')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  All Tutoring Services Hub
                </a>
              </li>
              <li>
                <a
                  href="/services/1-on-1-live-tutoring"
                  onClick={(e) => handleLinkClick(e, 'service-1on1')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  1-on-1 Live Tutoring
                </a>
              </li>
              <li>
                <a
                  href="/services/assignment-guidance"
                  onClick={(e) => handleLinkClick(e, 'service-assignment')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Assignment Guidance
                </a>
              </li>
              <li>
                <a
                  href="/services/coursework-track"
                  onClick={(e) => handleLinkClick(e, 'service-coursework')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Coursework Track
                </a>
              </li>
              <li>
                <a
                  href="/services/essay-reference-checks"
                  onClick={(e) => handleLinkClick(e, 'service-essay')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Essay &amp; Reference Checks
                </a>
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => (onOpenBecomeTutor ? onOpenBecomeTutor() : handleButtonNav('auth'))}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer text-left"
                >
                  Become a Tutor (Apply Now)
                </button>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, 'about')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  About Founding Team
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleLinkClick(e, 'blog')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Knowledge Center (Blog)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: POLICY & TRUST LINKS */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider uppercase text-stone-900 pb-2.5 mb-3.5 border-b border-[#f0be9d]">
              POLICY &amp; TRUST LINKS
            </h3>
            <ul className="space-y-2.5 text-[13px] font-medium text-stone-800">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sop')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer text-left"
                >
                  Standard Operating Procedures (SOP)
                </button>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLinkClick(e, 'terms')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Payments Escrow Guarantee
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLinkClick(e, 'privacy')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Privacy Policy &amp; GDPR Disclosure
                </a>
              </li>
              <li>
                <a
                  href="/data-deletion"
                  onClick={(e) => handleLinkClick(e, 'data-deletion')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  User Data Deletion Instructions
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLinkClick(e, 'terms')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Terms of Service &amp; Escrow Agreement
                </a>
              </li>
              <li>
                <a
                  href="/google-disclosure"
                  onClick={(e) => handleLinkClick(e, 'google-disclosure')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Google OAuth Disclosure
                </a>
              </li>
              <li>
                <a
                  href="/faqs"
                  onClick={(e) => handleLinkClick(e, 'faqs')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Frequently Asked Questions (FAQs)
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  className="touch-target-expand inline-block hover:text-terracotta-700 transition-colors cursor-pointer"
                >
                  Contact 24/7 Human Advising
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: SECURE CUSTOM ESCROW Card */}
          <div className="lg:col-span-3">
            <div className="bg-[#fffaf5] rounded-2xl border border-[#f1d4be] p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-stone-900">
                  SECURE CUSTOM ESCROW
                </h3>
              </div>

              <p className="text-xs leading-relaxed text-stone-700">
                We leverage safe, administrator-monitored holding escrow to lock tuition fees securely. Tutors are only paid after successful deliverables are finalized and authorized by students.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <span className="px-2.5 py-1 rounded-md bg-orange-50 border border-orange-200 text-orange-700 font-mono text-[10.5px] font-medium">
                  Manual Checks
                </span>
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10.5px] font-medium">
                  SSL Encrypted
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-[#f0be9d]/70" />

        {/* 1. TOP INTERACTIVE TOOL SUITES SECTION (Compact on Mobile, 2-Col on Desktop) */}
        <section
          aria-label="Browser-Local Academic Tool Suites"
          className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6 items-start"
        >
          {/* CARD 1: FREE UNIVERSITY MATHEMATICS & STATISTICS SUITE */}
          <div className="bg-cream-50/90 rounded-xl sm:rounded-2xl border border-cream-400 p-3.5 sm:p-6 shadow-2xs hover:border-amber-400/80 transition-colors flex flex-col justify-between text-left">
            <div>
              {/* Privacy / Local Processing Badge */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2 sm:mb-3">
                <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider bg-cream-200 text-terracotta-700 border border-cream-400">
                  <svg
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-terracotta-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                  27 Solvers
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-stone-500">
                  <svg
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  Browser-Local
                </span>
              </div>

              {/* Title & Concise 2-Line Clamped Description on Mobile */}
              <h2 className="text-xs sm:text-[15px] font-bold tracking-wide text-stone-900 uppercase leading-snug">
                FREE UNIVERSITY MATHEMATICS &amp; STATISTICS SUITE (27 INTERACTIVE SOLVERS)
              </h2>
              <p className="mt-1 sm:mt-2 text-[11px] sm:text-[13px] text-stone-600 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                100% browser-local Algebra, Trigonometry, Calculus, Linear Algebra, Statistics, ODE, and RSA calculators.
              </p>
            </div>

            {/* Compact Action Bar */}
            <div className="mt-2.5 sm:mt-5 pt-2.5 sm:pt-4 border-t border-cream-300 flex flex-wrap items-center justify-between gap-2">
              <a
                href="/tools/math"
                onClick={(e) => handleLinkClick(e, 'tools/math')}
                className="group touch-target-expand inline-flex items-center gap-1 text-[11px] sm:text-[13px] font-semibold text-terracotta-700 hover:text-terracotta-800 transition-colors cursor-pointer"
              >
                <span>Math &amp; Stats Hub (27)</span>
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
                  &rarr;
                </span>
              </a>

              <button
                type="button"
                id="math-solvers-btn"
                aria-expanded={isMathSolversOpen}
                aria-controls="math-solvers-drawer"
                onClick={() => setIsMathSolversOpen((prev) => !prev)}
                className={`touch-target-expand inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white hover:bg-cream-200/70 text-stone-800 text-[11px] sm:text-xs font-semibold border border-cream-400 shadow-2xs hover:border-terracotta-600/40 transition-all cursor-pointer ${
                  isMathSolversOpen ? 'is-expanded' : ''
                }`}
              >
                <span id="math-solvers-btn-label">
                  {isMathSolversOpen ? 'Hide Solvers' : 'All 27 Solvers'}
                </span>
                <svg
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-terracotta-700 chevron-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Expandable Math Solvers Grid Drawer */}
            <div
              id="math-solvers-drawer"
              className={`accordion-content ${isMathSolversOpen ? 'is-open' : ''}`}
            >
              <div className="accordion-inner">
                <div className="mt-3 pt-3 border-t border-dashed border-cream-400">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
                      Featured &amp; Categorized Solvers
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-stone-500">Zero server latency</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    {featuredMathSolvers.map((solver) => (
                      <a
                        key={solver.viewKey}
                        href={solver.href}
                        onClick={(e) => handleLinkClick(e, solver.viewKey)}
                        className="group flex items-center justify-between min-h-[44px] p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white border border-cream-300 hover:border-terracotta-600/50 hover:bg-cream-200/40 transition-all cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] sm:text-xs font-semibold text-stone-800 group-hover:text-terracotta-700">
                            {solver.title}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-stone-500">{solver.subtitle}</p>
                        </div>
                        <span className="text-xs text-terracotta-600 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                          &rarr;
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAllMathDirectory((prev) => !prev)}
                      className="touch-target-expand text-[11px] font-semibold text-terracotta-700 hover:text-terracotta-800 underline cursor-pointer"
                    >
                      {showAllMathDirectory ? 'Hide full 27-solver list' : 'Expand full 27-solver directory'}
                    </button>
                    <a
                      href="/tools/math"
                      onClick={(e) => handleLinkClick(e, 'tools/math')}
                      className="touch-target-expand text-[11px] font-semibold text-stone-600 hover:text-terracotta-700 cursor-pointer"
                    >
                      Open Math Hub &rarr;
                    </a>
                  </div>

                  {showAllMathDirectory && (
                    <React.Suspense
                      fallback={
                        <div className="py-3 text-xs text-stone-500 font-medium">
                          Loading all 27 math solvers...
                        </div>
                      }
                    >
                      <FooterToolDirectories mode="math" onNavigate={onNavigate} />
                    </React.Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: FREE STUDENT TOOLS SUITE */}
          <div className="bg-cream-50/90 rounded-xl sm:rounded-2xl border border-cream-400 p-3.5 sm:p-6 shadow-2xs hover:border-amber-400/80 transition-colors flex flex-col justify-between text-left">
            <div>
              {/* Privacy / Local Processing Badge */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2 sm:mb-3">
                <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider bg-cream-200 text-terracotta-700 border border-cream-400">
                  <svg
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-terracotta-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                    />
                  </svg>
                  Academic Utilities
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-stone-500">
                  <svg
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                  Zero-Upload
                </span>
              </div>

              {/* Title & Concise Description */}
              <h2 className="text-xs sm:text-[15px] font-bold tracking-wide text-stone-900 uppercase leading-snug">
                FREE STUDENT TOOLS SUITE (100% LOCAL BROWSER UTILITIES)
              </h2>
              <p className="mt-1 sm:mt-2 text-[11px] sm:text-[13px] text-stone-600 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                Zero-upload PDF, citation, chart, resume, image compression, OCR, and GPA tools for university students.
              </p>

              {/* Compact Hub Links Pill Bar (Single-Row Scroll on Mobile, Wrap on Desktop) */}
              <div className="mt-2.5 sm:mt-4 py-2.5 -my-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap">
                <a
                  href="/tools/math"
                  onClick={(e) => handleLinkClick(e, 'tools/math')}
                  className="group touch-target-expand shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-cream-200/80 hover:bg-terracotta-700 text-terracotta-700 hover:text-white text-[11px] sm:text-xs font-semibold border border-cream-400 hover:border-terracotta-700 transition-all cursor-pointer"
                >
                  <span>Math (27)</span>
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </a>
                <a
                  href="/tools/biology"
                  onClick={(e) => handleLinkClick(e, 'tools/biology')}
                  className="group touch-target-expand shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-cream-200/80 hover:bg-terracotta-700 text-terracotta-700 hover:text-white text-[11px] sm:text-xs font-semibold border border-cream-400 hover:border-terracotta-700 transition-all cursor-pointer"
                >
                  <span>Biology (14)</span>
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </a>
                <a
                  href="/tools/chemistry"
                  onClick={(e) => handleLinkClick(e, 'tools/chemistry')}
                  className="group touch-target-expand shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-cream-200/80 hover:bg-terracotta-700 text-terracotta-700 hover:text-white text-[11px] sm:text-xs font-semibold border border-cream-400 hover:border-terracotta-700 transition-all cursor-pointer"
                >
                  <span>Chemistry (16)</span>
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </a>
                <a
                  href="/tools"
                  onClick={(e) => handleLinkClick(e, 'tools')}
                  className="group touch-target-expand shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-white hover:bg-terracotta-700 text-terracotta-700 hover:text-white text-[11px] sm:text-xs font-semibold border border-cream-400 hover:border-terracotta-700 transition-all cursor-pointer"
                >
                  <span>All Tools</span>
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    &rarr;
                  </span>
                </a>
              </div>
            </div>

            {/* Compact Action Bar */}
            <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-4 border-t border-cream-300 flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs text-stone-500">Offline WebAssembly</span>

              <button
                type="button"
                id="student-tools-btn"
                aria-expanded={isStudentToolsOpen}
                aria-controls="student-tools-drawer"
                onClick={() => setIsStudentToolsOpen((prev) => !prev)}
                className={`touch-target-expand inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white hover:bg-cream-200/70 text-stone-800 text-[11px] sm:text-xs font-semibold border border-cream-400 shadow-2xs hover:border-terracotta-600/40 transition-all cursor-pointer ${
                  isStudentToolsOpen ? 'is-expanded' : ''
                }`}
              >
                <span id="student-tools-btn-label">
                  {isStudentToolsOpen ? 'Hide Tools' : 'Individual Tools'}
                </span>
                <svg
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-terracotta-700 chevron-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Expandable Individual Student Tools Drawer */}
            <div
              id="student-tools-drawer"
              className={`accordion-content ${isStudentToolsOpen ? 'is-open' : ''}`}
            >
              <div className="accordion-inner">
                <div className="mt-3 pt-3 border-t border-dashed border-cream-400">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-terracotta-700">
                      Browser-Local Student Utilities
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-stone-500">Files never leave device</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    {featuredStudentTools.map((tool) => (
                      <a
                        key={tool.viewKey}
                        href={tool.href}
                        onClick={(e) => handleLinkClick(e, tool.viewKey)}
                        className="group flex items-center justify-between min-h-[44px] p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white border border-cream-300 hover:border-terracotta-600/50 hover:bg-cream-200/40 transition-all cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] sm:text-xs font-semibold text-stone-800 group-hover:text-terracotta-700">
                            {tool.title}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-stone-500">{tool.subtitle}</p>
                        </div>
                        <span className="text-xs text-terracotta-600 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                          &rarr;
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAllStudentDirectory((prev) => !prev)}
                      className="touch-target-expand text-[11px] font-semibold text-terracotta-700 hover:text-terracotta-800 underline cursor-pointer"
                    >
                      {showAllStudentDirectory ? 'Hide full tools directory' : 'Expand all student tools'}
                    </button>
                    <a
                      href="/tools"
                      onClick={(e) => handleLinkClick(e, 'tools')}
                      className="touch-target-expand text-[11px] font-semibold text-stone-600 hover:text-terracotta-700 cursor-pointer"
                    >
                      Open Tools Suite &rarr;
                    </a>
                  </div>

                  {showAllStudentDirectory && (
                    <React.Suspense
                      fallback={
                        <div className="py-3 text-xs text-stone-500 font-medium">
                          Loading student utilities directory...
                        </div>
                      }
                    >
                      <FooterToolDirectories mode="student" onNavigate={onNavigate} />
                    </React.Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-cream-400/80" />

        {/* 2. MIDDLE SECTION: POPULAR ACADEMIC TOPICS (Single-Row Scroll on Mobile, Wrapped on Desktop) */}
        <section aria-labelledby="popular-topics-heading" className="space-y-2 sm:space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-cream-200 border border-cream-400 flex items-center justify-center text-terracotta-700 shrink-0">
                <svg
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </span>
              <h3
                id="popular-topics-heading"
                className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-stone-800"
              >
                POPULAR ACADEMIC TOPICS &amp; STUDY GUIDES
              </h3>
            </div>
            <span className="text-[10px] sm:text-[11px] font-medium text-stone-500 shrink-0">
              <span className="sm:hidden">Swipe &rarr;</span>
              <span className="hidden sm:inline">Curated student learning pathways</span>
            </span>
          </div>

          {/* Horizontal Scrollable Pill Strip on Mobile (Single Row), Multi-Row Wrap on Desktop */}
          <div
            id="google-ads-keywords"
            className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap py-2 -my-2"
          >
            {seoTopics.map((topic, idx) => (
              <a
                key={idx}
                id={`seo-keyword-${idx}`}
                href={topic.href}
                rel="nofollow"
                onClick={(e) => handleLinkClick(e, topic.view)}
                className="group touch-target-expand shrink-0 inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white hover:bg-cream-50 text-stone-700 hover:text-terracotta-700 text-[11px] sm:text-xs font-medium border border-cream-400 hover:border-terracotta-600/50 shadow-2xs sm:hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>{topic.text}</span>
                <span
                  aria-hidden="true"
                  className="text-terracotta-600/70 group-hover:text-terracotta-700 group-hover:translate-x-0.5 transition-transform"
                >
                  &rarr;
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-cream-400/80" />

        {/* 2B. INTERNATIONAL LANGUAGES & LOCALIZED SERVICES DIRECTORY (/de, /fr, /ar, /es, /it) */}
        <section aria-labelledby="international-languages-heading" className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-cream-200 border border-cream-400 flex items-center justify-center text-xs shrink-0" aria-hidden="true">
                🌐
              </span>
              <h3
                id="international-languages-heading"
                className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-stone-900"
              >
                INTERNATIONAL LANGUAGES &amp; LOCALIZED ACADEMIC PORTALS
              </h3>
            </div>
            <span className="text-[10px] sm:text-[11px] font-medium text-stone-600">
              Deutsch (/de) &bull; Français (/fr) &bull; العربية (/ar) &bull; Español (/es) &bull; Italiano (/it)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 text-left">
            {localizedLanguagePortals.map((lang) => (
              <div
                key={lang.code}
                className="bg-[#fffaf5] rounded-xl border border-[#f1d4be] p-3.5 sm:p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between border-b border-[#f3cbb0]/70 pb-2">
                  <a
                    href={lang.hubHref}
                    onClick={(e) => handleLinkClick(e, lang.hubView)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 hover:text-terracotta-700 transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">{lang.flag}</span>
                    <span>{lang.name}</span>
                  </a>
                  <span className="text-[10px] font-mono font-bold text-terracotta-700 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded">
                    {lang.code}
                  </span>
                </div>

                <ul className="space-y-1.5 text-[11.5px] text-stone-700 font-medium">
                  {lang.hubHref !== lang.servicesHref && (
                    <li>
                      <a
                        href={lang.hubHref}
                        onClick={(e) => handleLinkClick(e, lang.hubView)}
                        className="hover:text-terracotta-700 hover:underline transition-colors block cursor-pointer font-semibold text-stone-900"
                      >
                        {lang.hubLabel}
                      </a>
                    </li>
                  )}
                  <li>
                    <a
                      href={lang.servicesHref}
                      onClick={(e) => handleLinkClick(e, lang.servicesView)}
                      className="hover:text-terracotta-700 hover:underline transition-colors block cursor-pointer font-semibold text-terracotta-700"
                    >
                      {lang.servicesLabel}
                    </a>
                  </li>
                  {lang.links.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item.view)}
                        className="hover:text-terracotta-700 hover:underline transition-colors block cursor-pointer"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 3. PLATFORM IDENTITY & ACADEMIC INTEGRITY DISCLOSURES ACCORDION (Ultra-Compact) */}
        <section aria-label="Platform Identity and Academic Integrity Disclosures" className="pt-0.5">
          <div className="flex flex-col items-center">
            <button
              type="button"
              id="toggleDisclosureBtn"
              aria-expanded={isDisclosuresOpen}
              aria-controls="footerDisclosurePanel"
              onClick={() => setIsDisclosuresOpen((prev) => !prev)}
              className={`group touch-target-expand inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full bg-white hover:bg-cream-50 text-stone-900 border border-cream-400 hover:border-terracotta-600/60 shadow-2xs transition-all cursor-pointer ${
                isDisclosuresOpen ? 'is-expanded' : ''
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-cream-200 text-terracotta-700 flex items-center justify-center shrink-0 group-hover:bg-terracotta-700 group-hover:text-white transition-colors">
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </span>
              <span
                id="btnText"
                className="text-[11px] sm:text-xs font-semibold text-stone-800 group-hover:text-terracotta-800 transition-colors"
              >
                Platform Identity &amp; Academic Integrity Disclosures
              </span>
              <svg
                className="w-3 h-3 text-terracotta-700 chevron-icon shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <p className="mt-1 text-[10px] text-stone-500 text-center">
              Click to {isDisclosuresOpen ? 'close' : 'open'} legal, identity &amp; academic integrity disclosures
            </p>
          </div>

          {/* Expandable Disclosure Panel */}
          <div
            id="footerDisclosurePanel"
            className={`accordion-content ${isDisclosuresOpen ? 'is-open' : ''}`}
          >
            <div className="accordion-inner">
              <div className="mt-2.5 sm:mt-3.5 bg-white rounded-xl sm:rounded-2xl border border-cream-400 p-3 sm:p-4 shadow-xs text-left space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
                  {/* Disclosure Column 1 */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-terracotta-700">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Academic Integrity Policy</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-600 leading-relaxed">
                      universitytutors.com strictly prohibits contract cheating, ghostwriting, or unauthorized exam assistance. All tutoring, derivation coaching, and structural feedback are designed exclusively to build independent student comprehension in compliance with university honor codes.
                    </p>
                  </div>

                  {/* Disclosure Column 2 */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-terracotta-700">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Browser-Local Privacy Guarantee</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-600 leading-relaxed">
                      Every mathematical solver, PDF utility, OCR scanner, and citation tool in our free suites executes 100% locally inside your browser sandbox. Student documents, equations, and files are never uploaded to external servers or used for model training.
                    </p>
                  </div>

                  {/* Disclosure Column 3 */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-terracotta-700">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Regional Curriculum Alignment</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-600 leading-relaxed">
                      Platform educational resources, grading calculators, and citation standards are calibrated to support higher-education frameworks across the United Kingdom (UK), United States (US), Canada (CA), Australia (AU), New Zealand (NZ), and Ireland (IE).
                    </p>
                  </div>
                </div>

                {/* Compact Google OAuth & Support Row */}
                <div className="pt-2.5 border-t border-cream-300 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
                  <span>
                    Enquiries:{' '}
                    <a
                      href="mailto:support@universitytutors.com"
                      className="touch-target-expand inline-block font-semibold text-terracotta-700 hover:underline"
                    >
                      support@universitytutors.com
                    </a>
                    {onOpenBecomeTutor && (
                      <>
                        {' · '}
                        <button
                          type="button"
                          onClick={onOpenBecomeTutor}
                          className="touch-target-expand inline-block font-semibold text-terracotta-700 hover:underline cursor-pointer"
                        >
                          Become a Tutor
                        </button>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleButtonNav('google-disclosure')}
                    className="touch-target-expand inline-block font-semibold text-terracotta-700 hover:text-terracotta-800 hover:underline cursor-pointer"
                  >
                    View Google OAuth Disclosure &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-cream-400" />

        {/* 4. CENTERED COMPACT BOTTOM BAR */}
        <div className="flex flex-col items-center justify-center text-center gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
          {/* Centered Copyright & Regional Curriculum Notice */}
          <p className="text-[11px] sm:text-xs text-stone-600 leading-snug sm:leading-relaxed max-w-2xl mx-auto text-center">
            &copy; 2026 university-tutors.com. All Rights Reserved. Powered by{' '}
            <span className="font-semibold text-stone-800">Academic Resources Hub</span>. Created under educational technology guidelines for UK, US, CA, AU, NZ &amp; IE local curriculum support.
          </p>

          {/* Centered Inline Navigation Links */}
          <nav
            aria-label="Footer Legal and Portal Links"
            className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 sm:gap-x-5 sm:gap-y-2 text-[11px] sm:text-xs font-semibold text-stone-700 text-center"
          >
            <a
              id="footer-btn-faqs"
              href="/faqs"
              onClick={(e) => handleLinkClick(e, 'faqs')}
              className="touch-target-expand inline-flex items-center px-3 py-1 rounded-full bg-orange-100/70 hover:bg-orange-200 text-orange-900 transition-colors cursor-pointer font-bold"
            >
              FAQs
            </a>
            <a
              id="footer-btn-contact"
              href="/contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="touch-target-expand inline-flex items-center px-3 py-1 rounded-full bg-orange-100/70 hover:bg-orange-200 text-orange-900 transition-colors cursor-pointer font-bold"
            >
              Contact Us
            </a>
            <a
              id="footer-btn-quote"
              href="/get-a-quote"
              onClick={(e) => handleLinkClick(e, 'get-a-quote')}
              className="touch-target-expand inline-flex items-center px-3 py-1 rounded-full bg-orange-650 hover:bg-orange-700 text-white transition-colors cursor-pointer font-bold shadow-xs"
            >
              Get a Quotation
            </a>
            <a
              id="footer-btn-earn"
              href="/earn2000"
              onClick={(e) => handleLinkClick(e, 'earn2000')}
              className="touch-target-expand inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 transition-colors cursor-pointer font-bold"
            >
              Earn with us
            </a>
            <a
              id="footer-cc-priv"
              href="/privacy"
              onClick={(e) => handleLinkClick(e, 'privacy')}
              className="touch-target-expand inline-flex items-center hover:text-terracotta-700 transition-colors cursor-pointer"
            >
              Privacy Policy
            </a>
            <a
              id="footer-cc-terms"
              href="/terms"
              onClick={(e) => handleLinkClick(e, 'terms')}
              className="touch-target-expand inline-flex items-center hover:text-terracotta-700 transition-colors cursor-pointer"
            >
              Terms of Service
            </a>
            <a
              id="footer-cc-disclosure"
              href="/google-disclosure"
              onClick={(e) => handleLinkClick(e, 'google-disclosure')}
              className="touch-target-expand inline-flex items-center hover:text-terracotta-700 transition-colors cursor-pointer"
            >
              Google Disclosure
            </a>
            <button
              id="footer-cc-sop"
              type="button"
              onClick={() => onNavigate('sop')}
              className="touch-target-expand inline-flex items-center hover:text-terracotta-700 transition-colors cursor-pointer"
            >
              System SOP
            </button>
            <a
              id="footer-cc-admin"
              href="/admin-login"
              rel="nofollow"
              onClick={(e) => handleLinkClick(e, 'admin-login')}
              className="touch-target-expand inline-flex items-center hover:text-terracotta-700 transition-colors cursor-pointer"
            >
              Admin Portal
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
