import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Search,
} from 'lucide-react';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { buildWhatsAppPrefillUrl, submitPublicFormInquiry } from '../utils/formLeadSubmission';
import { getUopSubpagesForCourse } from '../data/uopCoursesCatalog';
import { UniversityHelpCtaBox } from './UniversityHelpCtaBox';
import { UopxInteractiveHubDirectory } from './uopx/UopxInteractiveHubDirectory';

interface UopCourse {
  code: string;
  title: string;
  meta: string;
  dept: string;
  slug: string;
  isFeatured?: boolean;
  desc: string;
  searchTokens: string;
  weeks: { label: string; text: string }[];
  rubric: string;
  tools: string;
  hasCodeTag?: boolean;
}

const UOP_COURSES: UopCourse[] = [
  {
    code: 'LDR/531',
    title: 'Organizational Leadership',
    meta: '3 Credits · 6 Weeks',
    dept: 'Leadership & HR',
    slug: 'ldr-531',
    isFeatured: true,
    desc: 'Examines leadership behaviors, motivational psychology, conflict negotiation, and organizational change strategy across global enterprises.',
    searchTokens:
      'ldr/531 ldr 531 organizational leadership disc kotter mentor interview final exam',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'DISC Behavioral Assessment, Mentorship Agreement & Learning Team Reflection',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Leadership Style Comparison Paper & 3-Scenario Conflict Resolution Paper',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Mentor Interview Performance Plan, Kotter’s 8-Step Change Paper & 30-Q Final Exam',
      },
    ],
    rubric:
      'APA 7th citations (minimum 3–5 peer-reviewed sources per paper), Learning Team alignment, and applied scenario justification.',
    tools: 'Blackboard Ultra · DISC Profile · APA 7th',
  },
  {
    code: 'QRB/501',
    title: 'Quantitative Reasoning for Business',
    meta: '3 Credits · 6 Weeks · Quantitative Foundation',
    dept: 'Quant & Operations',
    slug: 'qrb-501',
    desc: 'Builds executive spreadsheet fluency, statistical literacy, and quantitative decision modeling for non-technical graduate managers.',
    searchTokens:
      'qrb/501 qrb 501 quantitative reasoning for business excel statistics regression connect',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Descriptive Statistics & Data Visualization Charts in Microsoft Excel',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Probability Distributions, Confidence Intervals & Linear Regression Forecasting',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Time-Value-of-Money (TVM) Loan Amortization & Signature Quantitative Briefing',
      },
    ],
    rubric:
      'Dynamic Excel formula accuracy (no hard-coded numbers), clear chart labeling, and executive interpretation memos.',
    tools: 'Microsoft Excel Data Analysis ToolPak · McGraw-Hill Connect',
  },
  {
    code: 'HRM/531',
    title: 'Human Capital Management',
    meta: '3 Credits · 6 Weeks · Human Capital',
    dept: 'Leadership & HR',
    slug: 'hrm-531',
    desc: 'Aligns strategic talent acquisition, total rewards compensation, employee engagement, and employment law compliance with business outcomes.',
    searchTokens:
      'hrm/531 hrm 531 human capital management hr workforce compensation retention',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Strategic Workforce Planning Audit & Competency-Based Job Description',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Total Rewards Compensation Matrix & 360-Degree Performance Appraisal Rubric',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Diversity, Equity & Retention Strategy Proposal + Executive Presentation Deck',
      },
    ],
    rubric:
      'SHRM-aligned HR metrics (turnover cost, time-to-fill), EEOC regulatory citations, and speaker-note slide decks.',
    tools: 'Blackboard Ultra · PowerPoint + Speaker Notes · APA 7th',
  },
  {
    code: 'FIN/571',
    title: 'Corporate Finance',
    meta: '3 Credits · 6 Weeks · MBA Finance Core',
    dept: 'Finance & Accounting',
    slug: 'fin-571',
    desc: 'Covers corporate valuation, risk-return trade-offs, Weighted Average Cost of Capital (WACC), and capital budgeting decisions for publicly traded firms.',
    searchTokens:
      'fin/571 fin 571 corporate finance npv irr wacc capital budgeting myfinancelab',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'SEC 10-K Financial Ratio Benchmarking (Liquidity, Leverage & ROE DuPont Analysis)',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Bond & Stock Valuation Models + CAPM Cost of Equity & WACC Spreadsheet',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Capital Budgeting Proposal (NPV, IRR & Payback Period) + MyFinanceLab Quizzes',
      },
    ],
    rubric:
      'Live SEC EDGAR 10-K filings, accurate Excel =NPV() and =IRR() functions, and boardroom capital recommendations.',
    tools: 'Excel Financial Functions · Pearson MyFinanceLab · SEC 10-K',
    hasCodeTag: true,
  },
  {
    code: 'ACC/561',
    title: 'Accounting',
    meta: '3 Credits · 6 Weeks · Managerial & Financial Accounting',
    dept: 'Finance & Accounting',
    slug: 'acc-561',
    desc: 'Focuses on interpreting GAAP financial statements, managerial cost behavior, budgeting variances, and internal control frameworks.',
    searchTokens:
      'acc/561 acc 561 accounting managerial financial statements wileyplus cvp',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Balance Sheet, Income Statement & Cash Flow Horizontal/Vertical Analysis',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Cost-Volume-Profit (CVP) Break-Even Analysis & Master Operating Budget',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Flexible Budget Variance Report & Sarbanes-Oxley (SOX) Internal Control Memo',
      },
    ],
    rubric:
      'Step-by-step journal entries, contribution margin calculations, and clear variance explanations for non-accountants.',
    tools: 'WileyPLUS · Excel Accounting Templates · GAAP Standards',
  },
  {
    code: 'ECO/561',
    title: 'Economics',
    meta: '3 Credits · 6 Weeks · Managerial Economics',
    dept: 'Finance & Accounting',
    slug: 'eco-561',
    desc: 'Applies microeconomic pricing and market-structure theory alongside macroeconomic GDP, inflation, and Federal Reserve policy analysis.',
    searchTokens:
      'eco/561 eco 561 economics microeconomics macroeconomics elasticity gdp',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Supply & Demand Equilibrium Shifts + Price Elasticity of Demand Pricing Case',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Market Structure Evaluation (Perfect Competition, Oligopoly & Monopoly Pricing)',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Monetary/Fiscal Policy Executive Briefing & Global Trade Impact Assessment',
      },
    ],
    rubric:
      'FRED macroeconomic data citations, elasticity formulas, and strategic pricing recommendations.',
    tools: 'McGraw-Hill Connect · St. Louis FRED Data · APA 7th',
  },
  {
    code: 'OPS/571',
    title: 'Operations Management',
    meta: '3 Credits · 6 Weeks · Operations & Supply Chain',
    dept: 'Quant & Operations',
    slug: 'ops-571',
    desc: 'Covers Lean Six Sigma quality control, capacity planning, global supply chain logistics, and Economic Order Quantity (EOQ) inventory optimization.',
    searchTokens:
      'ops/571 ops 571 operations management supply chain six sigma eoq',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Process Flowcharting, Bottleneck Identification & Capacity Utilization Analysis',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Lean Six Sigma DMAIC Quality Audit & Statistical Process Control (SPC) Charts',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Supply Chain Risk Mitigation Plan & EOQ Inventory Cost Optimization Model',
      },
    ],
    rubric:
      'Visual swimlane/process diagrams, accurate EOQ & safety-stock math, and Learning Team operations audits.',
    tools: 'Excel QM / Solver · Visio / Lucidchart · DMAIC Templates',
  },
  {
    code: 'QNT/561',
    title: 'Applied Business Research & Statistics',
    meta: '3 Credits · 6 Weeks · Inferential Statistics',
    dept: 'Quant & Operations',
    slug: 'qnt-561',
    desc: 'Trains graduate learners to formulate research hypotheses, select sampling methods, run inferential tests, and defend data-backed executive decisions.',
    searchTokens:
      'qnt/561 qnt 561 applied business research and statistics hypothesis testing anova',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Business Problem Statement, Null/Alternative Hypotheses & Sampling Design',
      },
      {
        label: 'Weeks 3–4:',
        text: 'One-Sample & Two-Sample t-Tests, One-Way ANOVA & Chi-Square Output Tables',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Multiple Regression Data Analysis & Final Executive Research Report',
      },
    ],
    rubric:
      'Correct p-value interpretation (alpha = 0.05), APA-formatted statistical tables, and survey bias evaluation.',
    tools: 'Excel Data Analysis · SPSS / StatCrunch · APA 7th Tables',
  },
  {
    code: 'LAW/531',
    title: 'Business Law',
    meta: '3 Credits · 6 Weeks · Legal & Regulatory Environment',
    dept: 'Law, Marketing & Health',
    slug: 'law-531',
    desc: 'Examines contract formation, tort liability, intellectual property protection, corporate governance, and federal employment regulations.',
    searchTokens:
      'law/531 law 531 business law contracts compliance ethics irac',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Alternative Dispute Resolution (ADR) Memo & Tort/Negligence Risk Assessment',
      },
      {
        label: 'Weeks 3–4:',
        text: 'UCC Contract Enforceability Brief & Intellectual Property (Patent/Trademark) Audit',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Title VII Employment Compliance Case & Corporate Governance Ethics Paper',
      },
    ],
    rubric:
      'Structured IRAC legal reasoning (Issue, Rule, Application, Conclusion) and statutory citations.',
    tools: 'IRAC Case Brief Format · University Law Library · APA 7th',
  },
  {
    code: 'MKT/571',
    title: 'Marketing',
    meta: '3 Credits · 6 Weeks · Strategic Marketing',
    dept: 'Law, Marketing & Health',
    slug: 'mkt-571',
    desc: 'Guides students through building an end-to-end commercial marketing plan—from customer segmentation and brand positioning to digital channel ROI.',
    searchTokens:
      'mkt/571 mkt 571 marketing plan segmentation branding swot 4ps',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Environmental Scan (PESTEL + SWOT) & Target Persona Segmentation Matrix',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Value Proposition Positioning Map & Integrated 4Ps Pricing/Channel Strategy',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Complete Go-To-Market Plan (Cumulative Capstone) & KPI Budget Forecast',
      },
    ],
    rubric:
      'IBISWorld/Statista industry data citations, cohesive week-over-week capstone build, and CAC/LTV metrics.',
    tools: 'IBISWorld Market Reports · Capstone Marketing Template',
  },
  {
    code: 'MGT/521',
    title: 'Management',
    meta: '3 Credits · 6 Weeks · Foundations of Management',
    dept: 'Leadership & HR',
    slug: 'mgt-521',
    desc: 'Introduces graduate management functions (Planning, Organizing, Leading, Controlling), corporate social responsibility, and global team dynamics.',
    searchTokens:
      'mgt/521 mgt 521 management polc planning organizing leading controlling',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'POLC Framework Self-Reflection & Organizational Culture Case Diagnosis',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Strategic Goal-Setting Balanced Scorecard & Cross-Cultural Communication Plan',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Operational Control Dashboard & Comprehensive Management Simulation',
      },
    ],
    rubric:
      'Clear linkage between SMART operational goals and KPI control metrics in APA 7th format.',
    tools: 'Blackboard Ultra · McGraw-Hill SmartBook · APA 7th',
  },
  {
    code: 'NSG/510',
    title: 'Theoretical Foundations of Nursing Practice',
    meta: '3 Credits · 6 Weeks · MSN Core',
    dept: 'Law, Marketing & Health',
    slug: 'nsg-510',
    desc: 'Connects nursing grand and middle-range theories to clinical quality improvement, PICOT question formulation, and evidence-based patient care.',
    searchTokens:
      'nsg/510 nsg 510 nursing theory research evidence based practice picot msn',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Nursing Metaparadigm Analysis & Clinical Practice Problem PICOT Worksheet',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Middle-Range Nursing Theory Comparison Matrix & Literature Synthesis Table',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Evidence-Based Practice (EBP) Clinical Implementation Proposal',
      },
    ],
    rubric:
      'CINAHL/PubMed peer-reviewed nursing journals (published within 5 years) and strict APA 7th headings.',
    tools: 'CINAHL / PubMed · PICOT Framework · APA 7th',
  },
  {
    code: 'CIS/505',
    title: 'Information Systems & Enterprise Architecture',
    meta: '3 Credits · 6 Weeks · Graduate IT Architecture',
    dept: 'IT, Strategy & Doctoral',
    slug: 'cis-505',
    desc: 'Covers enterprise architecture frameworks (TOGAF/Zachman), cloud migration trade-offs, zero-trust cybersecurity governance, and IT modernization roadmaps.',
    searchTokens:
      'cis/505 cis 505 information systems enterprise architecture togaf cloud migration cybersecurity zero trust',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Enterprise Architecture Current-State Audit & Business-IT Alignment Blueprint',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Cloud Migration Architecture (IaaS/PaaS/SaaS) & Zero-Trust Cybersecurity Risk Matrix',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Data Governance Compliance Plan & Enterprise Modernization Capstone Architecture',
      },
    ],
    rubric:
      'Clean layered architecture diagrams, TCO cloud cost comparisons, and NIST/ISO 27001 security controls in APA 7th.',
    tools: 'Lucidchart / Visio · TOGAF Framework · NIST CSF · APA 7th',
  },
  {
    code: 'STR/581',
    title: 'Strategic Planning & Implementation (MBA Capstone)',
    meta: '3 Credits · 6 Weeks · MBA Capstone',
    dept: 'IT, Strategy & Doctoral',
    slug: 'str-581',
    desc: 'Integrates corporate finance, competitive strategy, Capsim business simulation rounds, and Balanced Scorecard execution into the culminating MBA strategic plan.',
    searchTokens:
      'str/581 str 581 strategic planning implementation mba capstone capsim balanced scorecard swot porter',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'External Environmental Scan (PESTEL + Porter’s Five Forces) & Internal VRIO Audit',
      },
      {
        label: 'Weeks 3–4:',
        text: 'Capsim Simulation Strategic Decisions, Financial Ratio Defense & Growth Plan',
      },
      {
        label: 'Weeks 5–6:',
        text: 'Balanced Scorecard Implementation Roadmap & Cumulative MBA Capstone Strategic Plan',
      },
    ],
    rubric:
      'Evidence-backed SEC 10-K / Capsim metrics, cohesive executive narrative, and board-ready implementation KPIs.',
    tools: 'Capsim Simulation · SEC 10-K · Balanced Scorecard · APA 7th',
  },
  {
    code: 'RES/710',
    title: 'Statistical Research Methods & SPSS (Doctoral)',
    meta: '3 Credits · 8 Weeks · Doctoral Quantitative Methods',
    dept: 'IT, Strategy & Doctoral',
    slug: 'res-710',
    desc: 'Trains doctoral candidates in quantitative research design, G*Power sample-size calculation, IBM SPSS assumption testing, ANOVA, regression, and APA 7th reporting.',
    searchTokens:
      'res/710 res 710 statistical research methods spss doctoral gpower anova logistic regression apa',
    weeks: [
      {
        label: 'Weeks 1–2:',
        text: 'Quantitative Research Alignment Matrix, G*Power Sample Sizing & Data Screening',
      },
      {
        label: 'Weeks 3–5:',
        text: 'Parametric vs. Non-Parametric Tests, One-Way/Factorial ANOVA & Multiple/Logistic Regression in SPSS',
      },
      {
        label: 'Weeks 6–8:',
        text: 'Doctoral Quantitative Methodology & APA 7th Chapter 4 Results Manuscript',
      },
    ],
    rubric:
      'Verified IBM SPSS syntax/outputs, assumption checks (Shapiro-Wilk, Levene, VIF), and strict APA 7th doctoral tables.',
    tools: 'IBM SPSS Statistics · G*Power 3.1 · APA 7th Doctoral Style',
  },
];

const DEPT_FILTERS = [
  { id: 'ALL', label: 'All Courses (15)' },
  { id: 'Leadership & HR', label: 'Leadership & HR' },
  { id: 'Finance & Accounting', label: 'Finance, Accounting & Econ' },
  { id: 'Quant & Operations', label: 'Quant & Operations' },
  { id: 'Law, Marketing & Health', label: 'Law, Marketing & Nursing' },
  { id: 'IT, Strategy & Doctoral', label: 'IT, Capstone & Doctoral' },
];

export default function UniversityOfPhoenixHubPage({
  onNavigate,
}: {
  onNavigate?: (view: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [email, setEmail] = useState('');
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [subject, setSubject] = useState('University of Phoenix - LDR/531');
  const [deadline, setDeadline] = useState('');
  const [deadlineInputType, setDeadlineInputType] = useState<'text' | 'date'>('text');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const courseInputRef = useRef<HTMLInputElement | null>(null);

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
    window.clearTimeout((window as unknown as { __utToast?: number }).__utToast);
    (window as unknown as { __utToast?: number }).__utToast = window.setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UOP_COURSES.filter((c) => {
      const matchesDept = selectedDept === 'ALL' || c.dept === selectedDept;
      const matchesQuery =
        !q ||
        c.searchTokens.includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [searchQuery, selectedDept]);

  const handleSelectCourse = (courseTitle: string) => {
    setSubject(courseTitle);
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => {
      courseInputRef.current?.focus();
    }, 400);
    showNotification(`Pre-filled quote form with: ${courseTitle}`);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneSuffix = phoneFull ? ` (${phoneFull})` : '';
    void submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: '/myuniversity/university-of-phoenix',
      studentEmail: email,
      whatsappNumber: phoneFull || phoneLocal,
      subject,
      deadline: deadline || undefined,
      query: `University of Phoenix Hub Form | Course: ${subject} | Deadline: ${deadline || 'Upcoming Deadline'}`,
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
    sourcePage: '/myuniversity/university-of-phoenix',
    formName: 'Get Assignment Instantly',
  });

  const handleOpenWhatsApp = () => {
    showNotification(`Opening WhatsApp (+1 917-809-4906) pre-filled for ${subject}.`);
    if (email.trim() || phoneFull.trim() || phoneLocal.trim()) {
      void submitPublicFormInquiry({
        formName: 'Get Assignment Instantly',
        sourcePage: '/myuniversity/university-of-phoenix',
        studentEmail: email,
        whatsappNumber: phoneFull || phoneLocal,
        subject,
        deadline: deadline || undefined,
        query: `Initiated Instant WhatsApp Pre-Filled Chat (+1 917-809-4906) on University of Phoenix Hub for ${subject}`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-orange-600 selection:text-white">
      {/* 1. Clean Top Breadcrumb Bar */}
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
            <li className="font-semibold text-slate-900">University of Phoenix</li>
          </ol>
          <a
            href="#instant-intake"
            className="text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 transition-colors whitespace-nowrap"
          >
            Get UoP Coursework Quote ↓
          </a>
        </div>
      </nav>

      {/* 2. Clean Editorial Split Hero (Site-Aligned Typography & Palette) */}
      <header className="relative overflow-hidden bg-gradient-to-b from-orange-50/50 via-white to-white border-b border-slate-100">
        <div className="pointer-events-none absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[560px] h-[560px] rounded-full bg-orange-100/40 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 6/7 Cols */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-rose-800 text-white flex flex-col items-center justify-center shadow-xs select-none shrink-0">
                  <span className="font-display text-xs font-extrabold tracking-tight leading-none">
                    UoP
                  </span>
                  <span className="text-[7px] uppercase tracking-widest opacity-80 mt-0.5">UNIV</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700">
                  <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>USA</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>Blackboard Ultra</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>5 &amp; 6-Week Accelerated Terms</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-slate-900 tracking-tight leading-[1.14] text-balance">
                University of Phoenix <span className="text-orange-650">Online Tutoring</span> &amp; Coursework Help
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Step-by-step curriculum guidance, Learning Team coaching, and rubric-aligned assignment support across{' '}
                <strong className="font-semibold text-slate-900">
                  80+ University of Phoenix online courses
                </strong>
                —including{' '}
                <a
                  href="/myuniversity/university-of-phoenix/ldr-531"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-ldr-531', '/myuniversity/university-of-phoenix/ldr-531');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  LDR/531
                </a>
                ,{' '}
                <a
                  href="/myuniversity/university-of-phoenix/qrb-501"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-course:qrb-501', '/myuniversity/university-of-phoenix/qrb-501');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  QRB/501
                </a>
                ,{' '}
                <a
                  href="/myuniversity/university-of-phoenix/fin-571"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-course:fin-571', '/myuniversity/university-of-phoenix/fin-571');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  FIN/571
                </a>
                , and{' '}
                <a
                  href="/myuniversity/university-of-phoenix/acc-561"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('uop-course:acc-561', '/myuniversity/university-of-phoenix/acc-561');
                  }}
                  className="text-orange-650 font-semibold underline decoration-orange-300 underline-offset-2 hover:text-orange-700 transition-colors"
                >
                  ACC/561
                </a>
                .
              </p>

              {/* Trust Metrics */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md pt-1">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-orange-650 tabular-nums">
                    98.2%
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">Deadlines Met On Time</p>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
                  <div className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                    82+
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">UoP Courses Covered</p>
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
                  <p className="text-xs font-medium text-slate-600 mt-1">Student Rating</p>
                </div>
              </div>

              {/* Guarantees */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  APA 7th &amp; Rubric Aligned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  100% Original Work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  24/7 Working-Adult Support
                </span>
              </div>
            </div>

            {/* Right 6 Cols: Site-Standard Get Assignment Instantly Form Card */}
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
                      htmlFor="emailField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Your University Email
                    </label>
                    <input
                      type="email"
                      id="emailField"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="uopPhoneField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <CountryCodePhoneInput
                      id="uopPhoneField"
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
                      htmlFor="courseField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Course / Subject Name
                    </label>
                    <input
                      ref={courseInputRef}
                      type="text"
                      id="courseField"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter Course or Subject"
                      className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15 focus:outline-none transition"
                    />
                  </div>

                  <div className="text-left space-y-1.5">
                    <label
                      htmlFor="deadlineField"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Required Deadline
                    </label>
                    <input
                      type={deadlineInputType}
                      id="deadlineField"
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

      {/* 3. Main Editorial Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <UniversityHelpCtaBox
          contextLabel="University of Phoenix"
          universityName="University of Phoenix"
          sourcePath="/myuniversity/university-of-phoenix"
          onNavigate={onNavigate}
        />

        {/* University of Phoenix Quick Navigation Card */}
        <nav
          aria-label="University of Phoenix Quick Navigation"
          className="bg-orange-50/50 rounded-2xl p-6 sm:p-7 border border-orange-200/70"
        >
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2.5 tracking-tight">
            <BookOpen className="w-5 h-5 text-orange-650 shrink-0" />
            <span>University of Phoenix Quick Navigation</span>
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm sm:text-[15px] font-medium text-slate-800">
            <li>
              <a
                href="#uop-overview"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Academic Model &amp; 5/6-Week Structure</span>
              </a>
            </li>
            <li>
              <a
                href="#uop-course-directory"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Complete Supported Coursework Catalog</span>
              </a>
            </li>
            <li>
              <a
                href="#blackboard-guide"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Colleges &amp; Online Degree Tracks</span>
              </a>
            </li>
            <li>
              <a
                href="#blackboard-guide"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Blackboard Ultra &amp; Learning Team Guide</span>
              </a>
            </li>
            <li>
              <a
                href="#admissions-grading"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Admissions, Transfer Credits &amp; Grading Scale</span>
              </a>
            </li>
            <li>
              <a
                href="#uopx-interactive-hub"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>All 22 UOPX Services, Subjects &amp; Playbook Guides</span>
              </a>
            </li>
            <li>
              <a
                href="#working-adult-support"
                className="inline-flex items-center gap-2 hover:text-orange-650 transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0" />
                <span>How We Support Working UoP Students</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* INTERACTIVE HUB: All 22 Dedicated University of Phoenix Services, Formats, Subjects, Courses & Guides */}
        <UopxInteractiveHubDirectory
          onOpenPage={(targetPath) => navigateTo(targetPath, targetPath)}
          onSelectQuoteTopic={handleSelectCourse}
        />

        {/* SECTION 01: Supported University of Phoenix Courses & Assignments */}
        <section id="uop-course-directory" className="space-y-6 scroll-mt-20">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              01. Exact Coursework Catalog
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Supported University of Phoenix Courses &amp; Assignments
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              Browse by subject area or search any course code below. Click{' '}
              <strong className="font-semibold text-slate-900">
                “View Weekly Deliverables &amp; Rubric”
              </strong>{' '}
              on any course to inspect its exact Week 1–6 assignments and required software tools without visual clutter.
            </p>
          </div>

          {/* Search + Department Filter Controls */}
          <div className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by course code or topic (e.g., LDR/531, QRB/501, FIN/571, Excel, Nursing, Kotter)..."
                className="w-full text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-xl pl-10 pr-4 py-3 focus:outline-none transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {DEPT_FILTERS.map((pill) => {
                const isActive = selectedDept === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSelectedDept(pill.id)}
                    className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-orange-300 hover:text-orange-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacious Course List */}
          <div className="space-y-4">
            {filteredCourses.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-medium text-slate-600">
                  No University of Phoenix courses matched “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDept('ALL');
                  }}
                  className="text-xs font-bold bg-orange-650 text-white px-4 py-2.5 rounded-xl hover:bg-orange-700 transition-colors cursor-pointer"
                >
                  Reset Course Filters
                </button>
              </div>
            ) : (
              filteredCourses.map((course) => {
                const courseHref = `/myuniversity/university-of-phoenix/${course.slug}`;
                const courseView = course.slug === 'ldr-531' ? 'uop-ldr-531' : `uop-course:${course.slug}`;
                const subpages = getUopSubpagesForCourse(course.slug);

                return (
                  <div
                    key={course.code}
                    className={`bg-white rounded-2xl p-6 transition-colors ${
                      course.isFeatured
                        ? 'border-2 border-orange-500/70 shadow-sm'
                        : 'border border-slate-200 hover:border-orange-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`font-mono font-bold ${
                              course.isFeatured ? 'text-orange-650' : 'text-orange-700'
                            }`}
                          >
                            {course.code}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-slate-500 font-medium">{course.meta}</span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-700">
                            Full Syllabus &amp; {subpages.length} Deliverable Guides
                          </span>
                        </div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                          <a
                            href={courseHref}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(courseView, courseHref);
                            }}
                            className="hover:text-orange-650 transition-colors"
                          >
                            {course.title}
                          </a>
                        </h3>
                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                          {course.desc}
                        </p>
                      </div>

                      <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                        <a
                          href={courseHref}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo(courseView, courseHref);
                          }}
                          className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl transition-colors text-center whitespace-nowrap"
                        >
                          Open Full Syllabus →
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectCourse(`University of Phoenix - ${course.code} ${course.title}`)
                          }
                          className="text-xs font-bold bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 px-4 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Get {course.code} Quote
                        </button>
                      </div>
                    </div>

                    <details className="mt-4 pt-3.5 border-t border-slate-100 group" open={Boolean(course.isFeatured)}>
                      <summary className="list-none [&::-webkit-details-marker]:hidden inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-orange-650 hover:text-orange-700 cursor-pointer select-none">
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                        <span>View Weekly Deliverables, Rubric Focus &amp; Assignment Guides</span>
                      </summary>
                      <div className="mt-3.5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
                          <div className="bg-orange-50/40 rounded-xl p-4 space-y-1.5">
                            <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                              Week-by-Week Assignments
                            </p>
                            <ul className="list-disc pl-4 space-y-1.5 text-slate-700 text-[13.5px]">
                              {course.weeks.map((week, idx) => (
                                <li key={idx}>
                                  <strong className="font-semibold text-slate-900">{week.label}</strong>{' '}
                                  {week.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-4 flex flex-col justify-between space-y-3">
                            <div>
                              <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                                Grading &amp; Rubric Expectations
                              </p>
                              <p className="text-slate-600 text-[13.5px] mt-1.5">
                                {course.hasCodeTag ? (
                                  <>
                                    Live SEC EDGAR 10-K filings, accurate Excel{' '}
                                    <code className="font-mono bg-slate-200/70 px-1.5 py-0.5 rounded text-xs text-slate-800">
                                      =NPV()
                                    </code>{' '}
                                    and{' '}
                                    <code className="font-mono bg-slate-200/70 px-1.5 py-0.5 rounded text-xs text-slate-800">
                                      =IRR()
                                    </code>{' '}
                                    functions, and boardroom capital recommendations.
                                  </>
                                ) : (
                                  course.rubric
                                )}
                              </p>
                            </div>
                            <p className="text-xs font-semibold text-orange-700">
                              Tools: {course.tools}
                            </p>
                          </div>
                        </div>

                        {subpages.length > 0 && (
                          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-2.5">
                            <p className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                              Dedicated {course.code} Assignment, Lab &amp; Exam Guides
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {subpages.map((sub) => {
                                const subHref = `/myuniversity/university-of-phoenix/${course.slug}/${sub.slug}`;
                                return (
                                  <a
                                    key={sub.slug}
                                    href={subHref}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigateTo(`uop-deliverable:${course.slug}/${sub.slug}`, subHref);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-700 border border-slate-200 hover:border-orange-300 px-3 py-1.5 rounded-lg transition-colors"
                                  >
                                    <span className="font-mono text-[11px] text-orange-700">{sub.weekLabel}</span>
                                    <span>{sub.shortTitle}</span>
                                    <ArrowRight className="w-3 h-3 text-orange-600 shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </details>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* SECTION 02: University of Phoenix Academic Model */}
        <section
          id="uop-overview"
          className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 space-y-6 scroll-mt-20"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              02. University Overview
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              How University of Phoenix’s 5- &amp; 6-Week Online Format Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>
                Unlike traditional 16-week semester universities,{' '}
                <strong className="font-semibold text-slate-900">University of Phoenix (UoP)</strong>{' '}
                delivers courses sequentially—one subject at a time—in accelerated{' '}
                <strong className="font-semibold text-slate-900">5-week undergraduate</strong> and{' '}
                <strong className="font-semibold text-slate-900">6-week graduate blocks</strong>.
              </p>
              <p>
                Because each week compresses nearly three weeks of conventional coursework into seven days, falling behind on a Thursday discussion post or Monday Learning Team charter can quickly impact your grade. Our tutors align directly with your weekly Blackboard Ultra calendar.
              </p>
            </div>

            {/* Custom Editorial Vector Graphic: 6-Week Sequential Block Model */}
            <div className="md:col-span-5">
              <div className="bg-orange-50/50 border border-orange-200/80 rounded-2xl p-4">
                <svg
                  viewBox="0 0 420 250"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="University of Phoenix 6-Week Sequential Course Block Illustration"
                >
                  <rect width="420" height="250" rx="14" fill="#FFFFFF" />
                  <rect x="20" y="18" width="380" height="36" rx="10" fill="#0F172A" />
                  <circle cx="38" cy="36" r="5" fill="#EA580C" />
                  <text
                    x="52"
                    y="40"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="Outfit, Inter, system-ui, sans-serif"
                  >
                    UOP SEQUENTIAL 6-WEEK CADENCE
                  </text>
                  <text
                    x="386"
                    y="40"
                    textAnchor="end"
                    fill="#FED7AA"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    1 COURSE AT A TIME
                  </text>

                  <g transform="translate(20, 68)">
                    <rect width="118" height="72" rx="10" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="1.5" />
                    <text
                      x="12"
                      y="22"
                      fill="#C2410C"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="Inter, system-ui, sans-serif"
                    >
                      WEEKS 1–2
                    </text>
                    <text
                      x="12"
                      y="39"
                      fill="#0F172A"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="Outfit, Inter, system-ui, sans-serif"
                    >
                      Foundations
                    </text>
                    <text x="12" y="54" fill="#64748B" fontSize="9.5" fontFamily="Inter, system-ui, sans-serif">
                      Thu Posts + Charter
                    </text>
                  </g>

                  <g transform="translate(151, 68)">
                    <rect width="118" height="72" rx="10" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="1.5" />
                    <text
                      x="12"
                      y="22"
                      fill="#C2410C"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="Inter, system-ui, sans-serif"
                    >
                      WEEKS 3–4
                    </text>
                    <text
                      x="12"
                      y="39"
                      fill="#0F172A"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="Outfit, Inter, system-ui, sans-serif"
                    >
                      Applied Labs
                    </text>
                    <text x="12" y="54" fill="#64748B" fontSize="9.5" fontFamily="Inter, system-ui, sans-serif">
                      Excel / Case Analysis
                    </text>
                  </g>

                  <g transform="translate(282, 68)">
                    <rect width="118" height="72" rx="10" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
                    <text
                      x="12"
                      y="22"
                      fill="#C2410C"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="Inter, system-ui, sans-serif"
                    >
                      WEEKS 5–6
                    </text>
                    <text
                      x="12"
                      y="39"
                      fill="#0F172A"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="Outfit, Inter, system-ui, sans-serif"
                    >
                      Capstone &amp; Exam
                    </text>
                    <text x="12" y="54" fill="#475569" fontSize="9.5" fontFamily="Inter, system-ui, sans-serif">
                      APA Paper + Final
                    </text>
                  </g>

                  <rect x="20" y="156" width="380" height="74" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
                  <text
                    x="36"
                    y="179"
                    fill="#0F172A"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="Outfit, Inter, system-ui, sans-serif"
                  >
                    Weekly Blackboard Ultra Deadline Rhythm
                  </text>
                  <rect x="36" y="191" width="165" height="26" rx="6" fill="#FFEDD5" />
                  <text
                    x="118"
                    y="208"
                    textAnchor="middle"
                    fill="#9A3412"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    Thu: Initial Discussion
                  </text>
                  <rect x="213" y="191" width="171" height="26" rx="6" fill="#DCFCE7" />
                  <text
                    x="298"
                    y="208"
                    textAnchor="middle"
                    fill="#166534"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    Mon: Individual &amp; Team Due
                  </text>
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/70">
              <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">LMS Platform</p>
              <p className="font-display font-bold text-slate-900 text-base mt-1">Blackboard Ultra</p>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                Discussion threads due Thursdays; peer replies and major papers due Mondays.
              </p>
            </div>
            <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/70">
              <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">Collaboration</p>
              <p className="font-display font-bold text-slate-900 text-base mt-1">Learning Teams</p>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                Small peer groups collaborating on team charters, shared case studies, and slide decks.
              </p>
            </div>
            <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/70">
              <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">Academic Style</p>
              <p className="font-display font-bold text-slate-900 text-base mt-1">APA 7th Edition</p>
              <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                Standardized title pages, peer-reviewed journal citations, and executive tone across all colleges.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 03 & 04: Colleges & Blackboard Ultra Guide */}
        <section id="blackboard-guide" className="grid grid-cols-1 md:grid-cols-2 gap-6 scroll-mt-20">
          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              03. Colleges &amp; Degrees
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Supported UoP Degree Tracks
            </h2>
            <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              <li className="pb-3.5 border-b border-slate-100">
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  College of Business &amp; IT
                </strong>
                MBA, Master of Management, BS in Business, Accounting, Finance &amp; Cybersecurity.
              </li>
              <li className="pb-3.5 border-b border-slate-100">
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  College of Nursing &amp; Health Professions
                </strong>
                RN to BSN, MSN Nurse Administration, and Master of Health Administration (MHA).
              </li>
              <li>
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  College of Social &amp; Behavioral Sciences
                </strong>
                Psychology, Human Services, Criminal Justice &amp; Master of Arts in Education.
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-7 border border-slate-200/80 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              04. Weekly Cadence
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Blackboard Ultra &amp; Learning Team Rhythm
            </h2>
            <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              <li className="pb-3.5 border-b border-slate-100">
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  Thursday Initial Post
                </strong>
                175–250 word substantive response citing course readings and peer-reviewed sources.
              </li>
              <li className="pb-3.5 border-b border-slate-100">
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  Monday Individual Deliverable
                </strong>
                APA 7th analytical paper, Excel financial/quant workbook, or Connect/WileyPLUS lab.
              </li>
              <li>
                <strong className="font-semibold text-slate-900 block mb-0.5">
                  Monday Learning Team Submission
                </strong>
                Group charter, consolidated case study, or narrated PowerPoint presentation.
              </li>
            </ul>
          </div>
        </section>

        {/* SECTION 05: Admissions, Transfer Credits & Grading Scale */}
        <section
          id="admissions-grading"
          className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 space-y-6 scroll-mt-20"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              05. Enrollment &amp; Grading Reference
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              Admissions, Transfer Credits &amp; UoP Grading Scale
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-6 space-y-3">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                5-Step UoP Online Enrollment
              </h3>
              <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                <li>Submit your free online application and select your monthly start date.</li>
                <li>Request prior college transcripts, military JST records, or CLEP credits for transfer evaluation.</li>
                <li>Complete FAFSA or employer tuition-assistance verification.</li>
                <li>Review your personalized degree map with an academic advisor.</li>
                <li>Log into Blackboard Ultra on Day 1 to review your syllabus and Learning Team roster.</li>
              </ol>
            </div>

            <div className="md:col-span-6 min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-3">
                Graduate Grading Scale Reference
              </h3>
              <div className="w-full overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Grade</th>
                      <th className="py-3 px-4 font-semibold">Percentage</th>
                      <th className="py-3 px-4 font-semibold">GPA Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-emerald-700">A / A-</td>
                      <td className="py-2.5 px-4 text-slate-700">90% – 100%</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">4.00 / 3.67</td>
                    </tr>
                    <tr className="bg-slate-50/70">
                      <td className="py-2.5 px-4 font-bold text-slate-900">B+ / B / B-</td>
                      <td className="py-2.5 px-4 text-slate-700">80% – 89%</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">3.33 / 3.00 / 2.67</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-bold text-amber-700">C+ / C</td>
                      <td className="py-2.5 px-4 text-slate-700">73% – 79%</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">2.33 / 2.00</td>
                    </tr>
                    <tr className="bg-slate-50/70">
                      <td className="py-2.5 px-4 font-bold text-rose-700">F</td>
                      <td className="py-2.5 px-4 text-slate-700">Below 73% (Grad)</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">0.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 06: How University-Tutors Helps Working UoP Adults */}
        <section
          id="working-adult-support"
          className="bg-orange-50/50 rounded-3xl p-5 sm:p-7 border border-orange-100 space-y-6 scroll-mt-20"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
                06. Built for Working Adults
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                How University-Tutors Supports Busy University of Phoenix Students
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Whether you are working full-time shifts or managing family commitments alongside a 6-week MBA block, our specialists fit directly around your schedule:
              </p>
            </div>

            {/* A+ Graduate Student Showcase */}
            <div className="md:col-span-4 flex justify-center md:justify-end">
              <div className="bg-white rounded-2xl p-5 border border-orange-200/80 shadow-xs flex flex-col items-center text-center w-52">
                <div className="w-28 h-28 rounded-2xl bg-orange-50 flex items-center justify-center">
                  <svg
                    viewBox="0 0 80 80"
                    className="w-24 h-24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    role="img"
                    aria-label="A+ University of Phoenix Graduate Student Character"
                  >
                    <defs>
                      <radialGradient id="skinSingle" cx="45%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#FFE0C2" />
                        <stop offset="65%" stopColor="#F6A15C" />
                        <stop offset="100%" stopColor="#D9722E" />
                      </radialGradient>
                      <linearGradient id="hoodieSingle" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EA580C" />
                        <stop offset="100%" stopColor="#C2410C" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M18 67C18 57 26 52 37 52C48 52 56 57 56 67C56 69.5 54 71 51 71H23C20 71 18 69.5 18 67Z"
                      fill="url(#hoodieSingle)"
                    />
                    <line x1="32" y1="54" x2="32" y2="62" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="42" y1="54" x2="42" y2="62" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                    <rect x="33.5" y="45" width="7" height="8" rx="3.5" fill="url(#skinSingle)" />
                    <circle cx="37" cy="35" r="12" fill="url(#skinSingle)" />
                    <path d="M25 32C25 24 30 20 37 20C44 20 49 24 49 32H25Z" fill="#0F172A" />
                    <path
                      d="M31.5 34.5C32.5 32.8 34.5 32.8 35.5 34.5"
                      stroke="#0F172A"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M38.5 34.5C39.5 32.8 41.5 32.8 42.5 34.5"
                      stroke="#0F172A"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle cx="30" cy="37.5" r="1.8" fill="#FB7185" fillOpacity="0.45" />
                    <circle cx="44" cy="37.5" r="1.8" fill="#FB7185" fillOpacity="0.45" />
                    <path
                      d="M33.5 39C35 41.5 39 41.5 40.5 39"
                      stroke="#9A3412"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <polygon points="37,11 52,17 37,23 22,17" fill="#0F172A" />
                    <path d="M47 19V25" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="47" cy="25.5" r="1.3" fill="#F59E0B" />
                    <g transform="translate(47, 45) rotate(-6)">
                      <rect width="18" height="22" rx="3" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="1.5" />
                      <line x1="3.5" y1="5" x2="14.5" y2="5" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="3.5" y1="8.5" x2="12" y2="8.5" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                      <text
                        x="9"
                        y="17.5"
                        textAnchor="middle"
                        fill="#DC2626"
                        fontSize="8.5"
                        fontWeight="800"
                        fontFamily="Outfit, Inter, system-ui, sans-serif"
                      >
                        A+
                      </text>
                    </g>
                  </svg>
                </div>
                <p className="font-display text-sm font-bold text-slate-900 mt-3 tabular-nums">
                  9 / 10 UoP Learners
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Report Higher Rubric Scores</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="/services/1-on-1-live-tutoring"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/services/1-on-1-live-tutoring', '/services/1-on-1-live-tutoring');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                1-on-1 Live Concept Tutoring →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Evening &amp; weekend walkthroughs for Excel financial models, statistical tests, and leadership frameworks.
              </p>
            </a>

            <a
              href="/services/coursework-track"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/services/coursework-track', '/services/coursework-track');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                6-Week Coursework Management →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Weekly milestone planning so you never miss a Thursday discussion or Monday Learning Team deadline.
              </p>
            </a>

            <a
              href="/services/assignment-guidance"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/services/assignment-guidance', '/services/assignment-guidance');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                Rubric-Aligned Assignment Help →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Structured outlines, case analyses, and quantitative problem-solving aligned to your exact UoP prompt.
              </p>
            </a>

            <a
              href="/services/essay-reference-checks"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/services/essay-reference-checks', '/services/essay-reference-checks');
              }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all"
            >
              <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg group-hover:text-orange-650 transition-colors">
                APA 7th &amp; Referencing Checks →
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Title pages, in-text citations, scholarly journal verification, and originality checks before submission.
              </p>
            </a>
          </div>
        </section>

        {/* SECTION 07: FAQs & Cross-University Internal Links */}
        <section id="uop-faqs" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-700">
              07. Frequently Asked Questions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              University of Phoenix Student FAQs
            </h2>
          </div>

          <div className="space-y-3">
            <details className="group bg-white border border-slate-200 rounded-2xl p-5" open>
              <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-base text-slate-900 cursor-pointer flex items-center justify-between gap-4">
                <span>Do you complete assignments for online classes?</span>
                <span className="text-orange-650 font-bold text-lg leading-none shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                Yes, you can hire one of our experts to complete your assignments related to your online classes.
              </p>
            </details>

            <details className="group bg-white border border-slate-200 rounded-2xl p-5" open>
              <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-base text-slate-900 cursor-pointer flex items-center justify-between gap-4">
                <span>
                  I am doing a part-time or full-time job and cannot keep up with my University of Phoenix weekly deadlines. Can you help?
                </span>
                <span className="text-orange-650 font-bold text-lg leading-none shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                Yes, we support working professionals across the full 5- or 6-week University of Phoenix block—covering weekly deliverables, rubric checks, and quantitative labs on your schedule.
              </p>
            </details>

            <details className="group bg-white border border-slate-200 rounded-2xl p-5">
              <summary className="list-none [&::-webkit-details-marker]:hidden font-display font-bold text-base text-slate-900 cursor-pointer flex items-center justify-between gap-4">
                <span>Do you format all papers in APA 7th Edition?</span>
                <span className="text-orange-650 font-bold text-lg leading-none shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
                Yes. Every University of Phoenix outline, case study, and research paper follows current APA 7th Edition guidelines, including properly formatted title pages, headings, and peer-reviewed references.
              </p>
            </details>
          </div>

          {/* Sibling Universities Internal Links */}
          <div className="pt-6 border-t border-slate-200 space-y-3">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Explore Other Accredited Online Universities &amp; Regional Hubs
            </h3>
            <div className="flex flex-wrap gap-2 text-xs sm:text-[13px] font-semibold">
              <a
                href="/online-tutoring-usa"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('online-tutoring-usa', '/online-tutoring-usa');
                }}
                className="bg-slate-900 text-white hover:bg-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                Online Tutoring USA Hub
              </a>
              <a
                href="/myuniversity/northeastern-university"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('myuniversity-hub:northeastern-university', '/myuniversity/northeastern-university');
                }}
                className="bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                Northeastern University
              </a>
              <a
                href="/myuniversity/western-governors-university"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(
                    'myuniversity-hub:western-governors-university',
                    '/myuniversity/western-governors-university'
                  );
                }}
                className="bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                Western Governors University (WGU)
              </a>
              <a
                href="/myuniversity/southern-new-hampshire-university"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(
                    'myuniversity-hub:southern-new-hampshire-university',
                    '/myuniversity/southern-new-hampshire-university'
                  );
                }}
                className="bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                Southern New Hampshire University (SNHU)
              </a>
              <a
                href="/myuniversity/capella-university"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('myuniversity-hub:capella-university', '/myuniversity/capella-university');
                }}
                className="bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-slate-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                Capella University (FlexPath)
              </a>
              <a
                href="/myuniversity"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('myuniversity', '/myuniversity');
                }}
                className="bg-orange-650 text-white hover:bg-orange-700 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                View All 54 Universities →
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Non-blocking Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs sm:text-sm px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
          <p className="font-medium leading-snug">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}
