import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  MessageCircle,
} from 'lucide-react';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import {
  MASSEY_DISTANCE_FAQS,
  MASSEY_DISTANCE_PAPERS,
  MASSEY_DISTANCE_SEO,
  type MasseyDistancePaper,
} from '../data/masseyDistanceLearningData';
import { buildSaraWhatsAppUrl } from '../utils/universitySeo';
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';

interface MasseyDistanceLearningPageProps {
  onNavigate?: (view: string) => void;
}

const SUBJECT_TABS: Array<'All' | MasseyDistancePaper['college']> = [
  'All',
  'Business & Finance',
  'Computing & IT',
  'Sciences & Chemistry',
  'Humanities & Psych',
];

const MASSEY_STUDY_TOOLS = [
  {
    title: 'University Grade & GPA Converter',
    desc: 'Convert NZ 9-point Massey grades (A+ to E) to 4.0 GPA, UK Honours, and ECTS.',
    href: '/tools/university-grade-converter',
    view: 'tools/university-grade-converter',
    category: 'Grades & GPA',
  },
  {
    title: 'APA 7th Citation Generator',
    desc: 'Format Massey Stream journal articles, books, and NZ government reports in APA 7th.',
    href: '/tools/citation-generator',
    view: 'tools/citation-generator',
    category: 'Referencing',
  },
  {
    title: 'Hypothesis Testing Suite (T/Z/ANOVA)',
    desc: 'Check p-values, t-stats, and chi-square outputs for 161.120 Introductory Statistics.',
    href: '/tools/math/hypothesis-testing-suite',
    view: 'tools/math/hypothesis-testing-suite',
    category: 'Statistics',
  },
  {
    title: 'SQL Query Playground',
    desc: 'Practice SELECT, JOIN, and GROUP BY queries in-browser for 158.100 & database papers.',
    href: '/tools/sql-playground',
    view: 'tools/sql-playground',
    category: 'Computing & IT',
  },
  {
    title: 'Equivalent Concentration Calculator',
    desc: 'Solve normality (N), equivalent weight, and valency problems for chemistry labs.',
    href: '/tools/chemistry/equivalent-concentration-calculator',
    view: 'tools/chemistry/equivalent-concentration-calculator',
    category: 'Chemistry',
  },
  {
    title: 'Molarity to ppm & Tris Buffer Tools',
    desc: 'Convert M ↔ ppm ↔ mg/L or calculate Henderson-Hasselbalch Tris buffer recipes.',
    href: '/tools/chemistry/tris-buffer-calculator',
    view: 'tools/chemistry/tris-buffer-calculator',
    category: 'Chemistry & Bio',
  },
];

export default function MasseyDistanceLearningPage({
  onNavigate,
}: MasseyDistanceLearningPageProps) {
  const [selectedCollege, setSelectedCollege] = useState<'All' | MasseyDistancePaper['college']>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const saraWhatsAppUrl = buildSaraWhatsAppUrl(
    'Massey University Distance Learning',
    MASSEY_DISTANCE_SEO.path
  );

  const filteredPapers = useMemo(() => {
    if (selectedCollege === 'All') return MASSEY_DISTANCE_PAPERS;
    return MASSEY_DISTANCE_PAPERS.filter((p) => p.college === selectedCollege);
  }, [selectedCollege]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: string, fallbackHref: string) => {
    if (isModifiedAnchorClick(e)) return;
    e.preventDefault();
    if (onNavigate) {
      onNavigate(view);
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', fallbackHref);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans antialiased">
      {/* 1. Clean Top Breadcrumb Strip (No duplicate navbar) */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
          <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-slate-500">
            <li>
              <a
                href="/"
                onClick={(e) => handleLink(e, 'home', '/')}
                className="hover:text-[#EA580C] font-medium transition-colors"
              >
                Home
              </a>
            </li>
            <li aria-hidden="true" className="text-slate-300">
              /
            </li>
            <li>
              <a
                href="/myuniversity"
                onClick={(e) => handleLink(e, 'universities', '/myuniversity')}
                className="hover:text-[#EA580C] font-medium transition-colors"
              >
                Universities
              </a>
            </li>
            <li aria-hidden="true" className="text-slate-300">
              /
            </li>
            <li className="font-semibold text-slate-900">Massey University Distance Learning</li>
          </ol>

          <a
            href="/myuniversity/massey-university"
            onClick={(e) =>
              handleLink(e, 'myuniversity-hub:massey-university', '/myuniversity/massey-university')
            }
            className="text-xs font-semibold text-[#EA580C] hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            Full Massey Course Hub →
          </a>
        </div>
      </nav>

      {/* 2. Editorial Hero Section */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                <span className="font-semibold text-[#EA580C]">New Zealand Extramural Support</span>
                <span aria-hidden="true">·</span>
                <span>Stream (Moodle) LMS</span>
                <span aria-hidden="true">·</span>
                <span>68+ Supported Papers</span>
              </div>

              <h1
                className="text-3xl sm:text-4xl lg:text-[2.6rem] font-display font-bold text-slate-900 tracking-tight leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                {MASSEY_DISTANCE_SEO.h1}
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
                {MASSEY_DISTANCE_SEO.lead} Whether you are balancing full-time work across Auckland,
                Wellington, Palmerston North, or studying offshore, our tutors help you decode
                assignment rubrics, strengthen quantitative work, and prepare for online exams.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="/services/1-on-1-live-tutoring"
                  onClick={(e) => handleLink(e, 'service-1on1', '/services/1-on-1-live-tutoring')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  <span>Book a 1-on-1 Massey Tutor</span>
                </a>
                <a
                  href={saraWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-white hover:bg-orange-50 border border-slate-300 hover:border-orange-300 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Message Sara on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Key Distance Study Snapshot */}
            <aside className="lg:col-span-4 min-w-0 w-full rounded-2xl bg-[#FFF7ED] border border-orange-200 p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-5 h-5 text-[#EA580C] shrink-0" />
                <h2 className="text-base font-display font-bold text-slate-900">
                  Massey Extramural Snapshot
                </h2>
              </div>
              <dl className="divide-y divide-orange-200/70 text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-600">Learning Platform</dt>
                  <dd className="font-semibold text-slate-900 text-right">Stream (Moodle)</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-600">Study Format</dt>
                  <dd className="font-semibold text-slate-900 text-right">Semester 1, 2 &amp; Summer</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-600">Citation Standard</dt>
                  <dd className="font-semibold text-slate-900 text-right">APA 7th Edition</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-600">Tutoring Availability</dt>
                  <dd className="font-semibold text-slate-900 text-right tabular-nums">
                    24/7 (NZST/NZDT Aligned)
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </header>

      {/* 3. Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Compact Conversion & Tools Box */}
        <UniversityHelpCtaBox
          contextLabel="Massey University Distance Learning"
          universityName="Massey University"
          sourcePath={MASSEY_DISTANCE_SEO.path}
          onNavigate={onNavigate}
        />

        {/* Section A: Overview of Distance Learning Coursework Support */}
        <section aria-labelledby="massey-support-overview" className="space-y-6">
          <div className="max-w-3xl space-y-1.5">
            <h2
              id="massey-support-overview"
              className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight"
            >
              How We Support Massey University Distance Learners
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Distance study gives you flexibility—but studying independently on Stream without
              in-person tutorials can make dense quantitative papers, lab reports, and tightly
              weighted assignments challenging. Our support is structured around Massey’s exact
              extramural workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <BookOpen className="w-5 h-5 text-[#EA580C]" />
              <h3 className="text-base font-bold text-slate-900">
                Stream Rubric &amp; Assessment Guidance
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Unpack marking schedules, structure analytical essays and case studies, and tighten
                your argument before uploading to Turnitin on Stream.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#EA580C]" />
              <h3 className="text-base font-bold text-slate-900">
                Quantitative, Coding &amp; Lab Walkthroughs
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Work through Accounting spreadsheets, R Studio statistical tests, Python/SQL labs,
                and chemistry concentration calculations step by step with a specialist.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <Clock className="w-5 h-5 text-[#EA580C]" />
              <h3 className="text-base font-bold text-slate-900">
                NZST/NZDT-Friendly Exam Preparation
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Book evening or weekend 1-on-1 revision sessions tailored to Massey online
                supervised exams, timed quizzes, and past-paper walkthroughs.
              </p>
            </div>
          </div>
        </section>

        {/* Section B: Common Subjects & Massey Distance Papers */}
        <section aria-labelledby="massey-common-subjects" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2
                id="massey-common-subjects"
                className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight"
              >
                Common Massey Distance Learning Subjects &amp; Papers
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Filter by college to explore frequently supported extramural papers and assessment
                deliverables.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter Massey papers by college"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl self-start"
            >
              {SUBJECT_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selectedCollege === tab}
                  onClick={() => setSelectedCollege(tab)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCollege === tab
                      ? 'bg-white text-[#EA580C] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPapers.map((paper) => (
              <div
                key={paper.code}
                className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-5 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-[#EA580C] tabular-nums">
                      {paper.code}
                    </span>
                    <span>
                      {paper.college} · {paper.credits}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{paper.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {paper.deliverables}
                  </p>
                </div>

                <div className="pt-1 flex items-center justify-between gap-3 border-t border-slate-100">
                  <a
                    href={paper.href || '/myuniversity/massey-university'}
                    onClick={(e) =>
                      handleLink(
                        e,
                        paper.view || 'myuniversity-hub:massey-university',
                        paper.href || '/myuniversity/massey-university'
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:text-slate-900 transition-colors"
                  >
                    <span>Explore {paper.code} Support</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/get-a-quote"
                    onClick={(e) => handleLink(e, 'get-a-quote', '/get-a-quote')}
                    className="text-xs font-semibold text-slate-600 hover:text-[#EA580C] transition-colors"
                  >
                    Request Tutor Match
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section C: Free Study Tools & Calculators */}
        <section aria-labelledby="massey-study-tools" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5 max-w-2xl">
              <h2
                id="massey-study-tools"
                className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight"
              >
                Free Study Tools &amp; Calculators for Distance Students
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Use these browser-based academic calculators—no login required—while working through
                Stream problem sets and written assessments.
              </p>
            </div>
            <a
              href="/tools"
              onClick={(e) => handleLink(e, 'tools', '/tools')}
              className="text-xs sm:text-sm font-semibold text-[#EA580C] hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              Browse All 70+ Free Tools →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MASSEY_STUDY_TOOLS.map((tool) => (
              <a
                key={tool.href}
                href={tool.href}
                onClick={(e) => handleLink(e, tool.view, tool.href)}
                className="group bg-white border border-slate-200 hover:border-[#F97316] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{tool.category}</span>
                    <Calculator className="w-4 h-4 text-[#EA580C]" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{tool.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C]">
                  <span>Open Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Section D: Student FAQs (Matches FAQPage JSON-LD) */}
        <section aria-labelledby="massey-distance-faqs" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="massey-distance-faqs"
              className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight"
            >
              Massey University Distance Learning FAQs
            </h2>
            <p className="text-sm text-slate-600">
              Answers to common questions about extramural tutoring, Stream coursework support, and
              scheduling.
            </p>
          </div>

          <div className="space-y-3">
            {MASSEY_DISTANCE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#EA580C]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section E: 1-on-1 Tutor Conversion CTA Banner */}
        <section className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 tracking-tight">
              Need 1-on-1 Help With Your Massey Distance Paper This Week?
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Share your paper code and upcoming Stream deadline to get matched with a verified
              university tutor—or start a quick WhatsApp chat with Sara right now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="/services/1-on-1-live-tutoring"
              onClick={(e) => handleLink(e, 'service-1on1', '/services/1-on-1-live-tutoring')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Book a 1-on-1 Tutor</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/get-a-quote"
              onClick={(e) => handleLink(e, 'get-a-quote', '/get-a-quote')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-white hover:bg-orange-50 border border-orange-300 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Get a Custom Quote</span>
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
