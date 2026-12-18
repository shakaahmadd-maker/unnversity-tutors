import { UNIVERSITIES_DATA, type CountryRegion, type UniversityItem } from './universities54';
import { GLOBAL_COURSE_SPECS, type GlobalCourseSpec } from './globalUniversityCourseRegistry';
import {
  buildUniversityCourseSeoMeta,
  buildUniversityDeliverableSeoMeta,
} from '../utils/universitySeo';

export interface GlobalFrameworkPillar {
  badge: string;
  title: string;
  bullets: [string, string, string];
  color: 'orange' | 'amber' | 'emerald' | 'blue';
}

export interface GlobalCourseWeek {
  week: string;
  deliverables: string;
  title: string;
  summary: string;
  subpageSlug?: string;
}

export interface GlobalDeliverableSubpage {
  uniSlug: string;
  courseSlug: string;
  slug: string;
  weekLabel: string;
  shortTitle: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  heroSummary: string;
  deliverableType: string;
  wordCountOrFormat: string;
  toolsRequired: string;
  rubricCriteria: Array<{ criterion: string; weight: string; expectation: string }>;
  stepByStepGuide: Array<{ step: string; title: string; detail: string }>;
  commonPitfalls: string[];
  faqs: Array<{ q: string; a: string }>;
}

export interface GlobalUniCoursePageData {
  uniSlug: string;
  university: UniversityItem;
  slug: string;
  code: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  college: string;
  department: string;
  creditsAndDuration: string;
  coreDeliverablesSummary: string;
  toolsSummary: string;
  citationStandard: string;
  phoneCountryIso: string;
  heroSubcopy: string;
  overviewParagraph1: string;
  overviewParagraph2: string;
  frameworkHeader: string;
  frameworkBadge: string;
  frameworkOutcome: string;
  frameworkPillars: [
    GlobalFrameworkPillar,
    GlobalFrameworkPillar,
    GlobalFrameworkPillar,
    GlobalFrameworkPillar,
  ];
  weeklyModules: GlobalCourseWeek[];
  examHeader: string;
  examMetaRight: string;
  examCardTitle: string;
  examStats: [
    { metric: string; label: string; color: string },
    { metric: string; label: string; color: string },
    { metric: string; label: string; color: string },
  ];
  examRightTitle: string;
  examSteps: Array<{ step: string; label: string }>;
  examSummary: string;
  examCompetencies: Array<{ title: string; detail: string }>;
  sidebarReviewQuote: string;
  sidebarReviewAuthor: string;
  referenceGuideTitle: string;
  referenceGuideLength: string;
  referenceGuideFit: string;
  enrollmentNarrative1: string;
  enrollmentNarrative2: string;
  enrollmentStepsSvg: [string, string, string, string, string];
  faqs: Array<{ q: string; a: string }>;
  subpages: GlobalDeliverableSubpage[];
}

type DisciplineKey =
  | 'cs_algorithms'
  | 'data_analytics'
  | 'cyber_cloud'
  | 'finance_accounting'
  | 'economics_quant'
  | 'project_ops'
  | 'nursing_health'
  | 'law_compliance'
  | 'education_psych'
  | 'leadership_mba';

const ACRONYM_MAP: Record<string, string> = {
  oa: 'OA',
  pa: 'PA',
  hd: 'HD',
  wgu: 'WGU',
  wgups: 'WGUPS',
  snhu: 'SNHU',
  uagc: 'UAGC',
  asu: 'ASU',
  umgc: 'UMGC',
  uiuc: 'UIUC',
  wbs: 'WBS',
  cpm: 'CPM',
  ms: 'MS',
  oop: 'OOP',
  ui: 'UI',
  erd: 'ERD',
  '3nf': '3NF',
  tsql: 'T-SQL',
  sql: 'SQL',
  gaap: 'GAAP',
  ifrs: 'IFRS',
  zybooks: 'ZyBooks',
  fft: 'FFT',
  np: 'NP-Complete',
  rpc: 'RPC',
  grpc: 'gRPC',
  d3js: 'D3.js',
  aws: 'AWS',
  etl: 'ETL',
  nlp: 'NLP',
  nist: 'NIST',
  csf: 'CSF',
  soar: 'SOAR',
  owasp: 'OWASP',
  api: 'API',
  spss: 'SPSS',
  anova: 'ANOVA',
  ols: 'OLS',
  bst: 'BST',
  avl: 'AVL',
  tma01: 'TMA01',
  tma02: 'TMA02',
  tma: 'TMA',
  ema: 'EMA',
  oscola: 'OSCOLA',
  asx: 'ASX',
  asx200: 'ASX 200',
  ftse: 'FTSE',
  picot: 'PICOT',
  soap: 'SOAP',
  hipaa: 'HIPAA',
  iso: 'ISO',
  capa: 'CAPA',
  pmbok: 'PMBOK',
  eoq: 'EOQ',
  wacc: 'WACC',
  capm: 'CAPM',
  npv: 'NPV',
  irr: 'IRR',
  dcf: 'DCF',
  uml: 'UML',
  srs: 'SRS',
  uat: 'UAT',
  erp: 'ERP',
  kpi: 'KPI',
  gcc: 'GCC',
  uae: 'UAE',
  ksa: 'KSA',
  esg: 'ESG',
  pestle: 'PESTLE',
  vrio: 'VRIO',
  bcg: 'BCG',
  swot: 'SWOT',
  apa: 'APA 7th',
  mla: 'MLA',
  ieee: 'IEEE',
  r: 'R',
  c: 'C',
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
  powerbi: 'Power BI',
  tableau: 'Tableau',
  excel: 'Excel',
  xv6: 'xv6',
  tcp: 'TCP',
  udp: 'UDP',
  iam: 'IAM',
  kms: 'KMS',
  siem: 'SIEM',
  soc: 'SOC',
  mitre: 'MITRE',
  gdpr: 'GDPR',
  pdpl: 'PDPL',
  mba: 'MBA',
  dnp: 'DNP',
  bsn: 'BSN',
  cissp: 'CISSP',
  medtech: 'MedTech',
  fpx: 'FPX',
  cvp: 'CVP',
  lis: 'LIS',
  knn: 'KNN',
  svm: 'SVM',
  pca: 'PCA',
  ml: 'ML',
  ai: 'AI',
  cnn: 'CNN',
  rnn: 'RNN',
  llm: 'LLM',
  roi: 'ROI',
  crm: 'CRM',
  scm: 'SCM',
  hr: 'HR',
  hrm: 'HRM',
  it: 'IT',
  ip: 'IP',
  vpn: 'VPN',
  dns: 'DNS',
  http: 'HTTP',
  rest: 'REST',
  json: 'JSON',
  xml: 'XML',
  nosql: 'NoSQL',
  mongodb: 'MongoDB',
  pandas: 'Pandas',
  numpy: 'NumPy',
  scikit: 'Scikit-Learn',
  spark: 'Apache Spark',
  hadoop: 'Hadoop',
  linux: 'Linux',
  bash: 'Bash',
  git: 'Git',
  devops: 'DevOps',
  cicd: 'CI/CD',
  sdlc: 'SDLC',
  agile: 'Agile',
  scrum: 'Scrum',
  kanban: 'Kanban',
  kanbanboard: 'Kanban Board',
  six: 'Six',
  sigma: 'Sigma',
  lean: 'Lean',
  b2b: 'B2B',
  b2c: 'B2C',
  saas: 'SaaS',
  fintech: 'FinTech',
  edtech: 'EdTech',
  uk: 'UK',
  us: 'U.S.',
  nz: 'NZ',
  au: 'Australian',
  eu: 'EU',
  de: 'German',
  ie: 'Irish',
  '10k': '10-K',
  '2030': '2030',
  '13485': '13485',
};

const LOWERCASE_WORDS = new Set(['and', 'or', 'of', 'in', 'to', 'for', 'with', 'on', 'by', 'the', 'a', 'an', 'vs']);

export function humanizeDeliverableSlug(slug: string): string {
  const parts = slug
    .trim()
    .toLowerCase()
    .split('-')
    .filter(Boolean);
  return parts
    .map((word, idx) => {
      if (ACRONYM_MAP[word]) return ACRONYM_MAP[word];
      if (/^[a-z]+\d+[a-z]*$/.test(word) && word.length <= 6) {
        return word.toUpperCase();
      }
      if (idx > 0 && LOWERCASE_WORDS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function getCountryIso(country: CountryRegion): string {
  switch (country) {
    case 'UK':
      return 'GB';
    case 'Canada':
      return 'CA';
    case 'Australia':
      return 'AU';
    case 'New Zealand':
      return 'NZ';
    case 'UAE':
      return 'AE';
    case 'KSA':
      return 'SA';
    case 'Germany':
      return 'DE';
    case 'Ireland':
      return 'IE';
    case 'USA':
    default:
      return 'US';
  }
}

function getRegionalStandards(country: CountryRegion): {
  citation: string;
  creditUnit: string;
  topMarkLabel: string;
  enrollmentStep4: string;
} {
  switch (country) {
    case 'UK':
      return {
        citation: 'Harvard / Cite Them Right',
        creditUnit: '30 UK Credits',
        topMarkLabel: 'First-Class / Distinction (70%+)',
        enrollmentStep4: 'Confirm Student Finance UK or Employer Funding',
      };
    case 'Australia':
      return {
        citation: 'APA 7th / Australian Harvard',
        creditUnit: '12 Credit Points',
        topMarkLabel: 'High Distinction (HD · 80%+)',
        enrollmentStep4: 'Verify HECS-HELP / FEE-HELP or CSP Status',
      };
    case 'New Zealand':
      return {
        citation: 'APA 7th Edition',
        creditUnit: '15 NZ Credits',
        topMarkLabel: 'A / A+ Grade Band (80%+)',
        enrollmentStep4: 'Confirm StudyLink or Fees Free Eligibility',
      };
    case 'Canada':
      return {
        citation: 'APA 7th / IEEE / MLA',
        creditUnit: '3.0 Credits',
        topMarkLabel: 'A / A+ Standing (85%+)',
        enrollmentStep4: 'Verify Provincial Aid / Transfer LOP',
      };
    case 'Germany':
      return {
        citation: 'APA 7th / DIN ISO 690 Harvard',
        creditUnit: '5 ECTS Credits',
        topMarkLabel: 'Sehr Gut (1.0 – 1.5 Note)',
        enrollmentStep4: 'Select Full-Time / Part-Time ECTS Track',
      };
    case 'Ireland':
      return {
        citation: 'Harvard / APA 7th Edition',
        creditUnit: '5–10 ECTS Credits',
        topMarkLabel: 'First Class Honours (1.1 · 70%+)',
        enrollmentStep4: 'Confirm Springboard+ / SUSI / CPD Funding',
      };
    case 'UAE':
    case 'KSA':
      return {
        citation: 'APA 7th Edition (Bilingual Ready)',
        creditUnit: '3 Credit Hours',
        topMarkLabel: 'A / A- Standing (90%+)',
        enrollmentStep4: 'Confirm MOE Equivalency & Sponsorship',
      };
    case 'USA':
    default:
      return {
        citation: 'APA 7th Edition',
        creditUnit: '3 Credits',
        topMarkLabel: 'A / Competent Mastery (90%+)',
        enrollmentStep4: 'Confirm FAFSA / Military / Employer Aid',
      };
  }
}

function detectDiscipline(code: string, title: string, deliverables: string[]): DisciplineKey {
  const text = `${code} ${title} ${deliverables.join(' ')}`.toLowerCase();

  if (
    /\b(nurs|nsg|pathophysiology|evidence-based|nursing|clinical|health|picot|soap|medtech|qual-0802|iso-13485|capa)\b/.test(
      text
    )
  ) {
    return 'nursing_health';
  }
  if (/\b(law|legal|commercial law|contract|oscola|irac|compliance|regulation|governance)\b/.test(text)) {
    return 'law_compliance';
  }
  if (
    /\b(cyber|security|network|cloud|ctch|netw|sec-|cys-|sit719|intrusion|owasp|nist|soar|siem|hardening|cs-gy-6843|cs-gy-6813)\b/.test(
      text
    )
  ) {
    return 'cyber_cloud';
  }
  if (
    /\b(algorithm|data structure|operating system|python|java|programming|scripting|software|compiler|kernel|xv6|socket|grpc|swing|oop|c949|c950|it-140|cs-6515|cs-6200|cs-6601|cs-161|cs-261|cs-325|csc-|comp-|cosc|compx|m250|m251|cm1005|cm2015|dlbcsp|mod-1613|mod-1661|info-5100|en-605|159-101|it101|tm354|tech-110|csc904)\b/.test(
      text
    )
  ) {
    return 'cs_algorithms';
  }
  if (
    /\b(analytics|data science|data mining|machine learning|visual|visualization|database|sql|tsql|erd|3nf|powerbi|tableau|spark|nlp|big data|damg|cse-6242|cis-505|cis-509|dtsc|daan|met-cs-544|met-cs-577|cst4070|comp-0701|158-100|tm351|mis-205)\b/.test(
      text
    )
  ) {
    return 'data_analytics';
  }
  if (
    /\b(finance|financial|accounting|valuation|wacc|capm|npv|gaap|ifrs|audit|cost|acc-|acct|acg-|fin-|fnce|afm|mbam010|fin4820|gb-550|busi-530|busu-305|gsb751|115-112)\b/.test(
      text
    )
  ) {
    return 'finance_accounting';
  }
  if (
    /\b(statistics|stat-|mat-240|math|quantitative|qmb-|qnt-|qrb-|econom|econ-|eco-|mod-31001|regression|hypothesis|spss|rsch-|res-510|mba-fpx5008)\b/.test(
      text
    )
  ) {
    return 'economics_quant';
  }
  if (
    /\b(project management|pjm-|pmbok|gantt|wbs|supply chain|operations|scm-|ops-|c720|six sigma|eoq|bus-0604|process|logistics|quality)\b/.test(
      text
    )
  ) {
    return 'project_ops';
  }
  if (/\b(edu-|education|pedagogy|psy-|psyc|psychology|his102|history|gen-103|information literacy|dlbcsia01|academic work)\b/.test(text)) {
    return 'education_psych';
  }
  return 'leadership_mba';
}

interface DisciplineProfile {
  department: string;
  tools: string;
  coreDeliverables: string;
  frameworkBadge: string;
  pillars: [GlobalFrameworkPillar, GlobalFrameworkPillar, GlobalFrameworkPillar, GlobalFrameworkPillar];
  outcome: string;
  examCardTitle: string;
  examStats: [
    { metric: string; label: string; color: string },
    { metric: string; label: string; color: string },
    { metric: string; label: string; color: string },
  ];
  examSteps: Array<{ step: string; label: string }>;
  reviewQuoteTemplate: (uniShort: string, code: string) => string;
  reviewAuthorTemplate: (uniShort: string) => string;
}

const DISCIPLINE_PROFILES: Record<DisciplineKey, DisciplineProfile> = {
  cs_algorithms: {
    department: 'Computer Science & Software Engineering',
    tools: 'Python / Java / C++ · Git & Automated Test Suites',
    coreDeliverables: 'Coding Labs, Algorithmic Proofs, Architecture Projects & Proctored Exams',
    frameworkBadge: 'ALGORITHMS & CODE LABS',
    pillars: [
      {
        badge: '01',
        title: 'Foundations',
        bullets: ['Clean Syntax & OOP', 'Core Data Types', 'Unit Test Setup'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Structures',
        bullets: ['Trees, Heaps & Maps', 'Time/Space Big-O', 'Memory Safety'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Systems Build',
        bullets: ['Modular Architecture', 'Edge-Case Debugging', 'API / Concurrency'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Verification',
        bullets: ['Autograder Suites', 'Complexity Proofs', 'Final Exam Prep'],
        color: 'blue',
      },
    ],
    outcome: 'Production-clean source code passing autograder suites with rigorous Big-O and architecture analysis.',
    examCardTitle: 'Lab & Exam Format',
    examStats: [
      { metric: '100% Pass', label: 'Unit & Autograder Tests', color: '#FB923C' },
      { metric: 'Big-O Proof', label: 'Complexity Justification', color: '#34D399' },
      { metric: 'Timed OA', label: 'Proctored Code & Theory', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Spec & I/O Parse' },
      { step: 'STEP 02', label: 'Data Structure Pick' },
      { step: 'STEP 03', label: 'Core Algorithm' },
      { step: 'STEP 04', label: 'Edge-Case Guard' },
      { step: 'STEP 05', label: 'Unit Test Suite' },
      { step: 'STEP 06', label: 'Runtime Profile' },
      { step: 'STEP 07', label: 'Code Docs & Git' },
      { step: 'STEP 08', label: 'Final Exam Drill' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `My ${u} ${c} mentor walked me through recursion edge cases, Big-O proofs, and unit-test failures line by line until every autograder check passed cleanly.`,
    reviewAuthorTemplate: (u) => `Devon K. · ${u} Computer Science Student`,
  },
  data_analytics: {
    department: 'Data Science, Analytics & Database Systems',
    tools: 'SQL / Python Pandas / R / Power BI / Tableau',
    coreDeliverables: 'SQL & ERD Labs, Data Pipelines, Interactive Dashboards & Analytical Reports',
    frameworkBadge: 'DATA & ANALYTICS LABS',
    pillars: [
      {
        badge: '01',
        title: 'Data Prep',
        bullets: ['Schema & 3NF Design', 'ETL Cleaning Logic', 'Missing Data Audit'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Query & Model',
        bullets: ['Joins & Procedures', 'Feature Engineering', 'Statistical Fit'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Visualization',
        bullets: ['Executive Dashboards', 'KPI Storytelling', 'Diagnostic Plots'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Decision Brief',
        bullets: ['Model Validation', 'Business ROI Case', 'Reproducible Code'],
        color: 'blue',
      },
    ],
    outcome: 'Reproducible SQL/Python/R analytics pipelines paired with executive visual dashboards and rubric-ready commentary.',
    examCardTitle: 'Analytics Rubric',
    examStats: [
      { metric: 'Reproducible', label: 'Clean Scripts & Notebooks', color: '#FB923C' },
      { metric: '3NF / KPI', label: 'Schema & Metric Accuracy', color: '#34D399' },
      { metric: 'Capstone', label: 'Executive Data Briefing', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Ingest & Profile' },
      { step: 'STEP 02', label: 'Clean & Normalize' },
      { step: 'STEP 03', label: 'Exploratory EDA' },
      { step: 'STEP 04', label: 'Model / Query' },
      { step: 'STEP 05', label: 'Validate Metrics' },
      { step: 'STEP 06', label: 'Build Visuals' },
      { step: 'STEP 07', label: 'Executive Memo' },
      { step: 'STEP 08', label: 'Peer QA Check' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `Working through ${u} ${c} while employed full-time was tough until my tutor helped me debug my SQL/Python pipeline and align every chart with the grading rubric.`,
    reviewAuthorTemplate: (u) => `Priya M. · ${u} Analytics Graduate Learner`,
  },
  cyber_cloud: {
    department: 'Cybersecurity, Networking & Cloud Architecture',
    tools: 'Wireshark / Linux / AWS / NIST CSF / SIEM Labs',
    coreDeliverables: 'Threat Audits, Network Packet Labs, Cloud Security Diagrams & Capstone Briefs',
    frameworkBadge: 'SECURITY & CLOUD LABS',
    pillars: [
      {
        badge: '01',
        title: 'Threat Audit',
        bullets: ['NIST CSF Mapping', 'MITRE ATT&CK Flow', 'Asset Inventory'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Hardening',
        bullets: ['IAM & Least Privilege', 'Firewall & ACL Rules', 'Encryption / KMS'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Detection',
        bullets: ['Packet Inspection', 'SIEM / Log Triage', 'Intrusion Analysis'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Governance',
        bullets: ['Incident Playbooks', 'Risk Matrix Scoring', 'CISO Executive Brief'],
        color: 'blue',
      },
    ],
    outcome: 'Audit-ready security architectures, packet analysis labs, and NIST-aligned incident response reports.',
    examCardTitle: 'Lab & Audit Format',
    examStats: [
      { metric: 'NIST / ISO', label: 'Framework Alignment', color: '#FB923C' },
      { metric: 'Packet / Log', label: 'Verified Lab Evidence', color: '#34D399' },
      { metric: 'CISO Memo', label: 'Actionable Remediation', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Scope Assets' },
      { step: 'STEP 02', label: 'Map Threats' },
      { step: 'STEP 03', label: 'Run Lab Tools' },
      { step: 'STEP 04', label: 'Capture Evidence' },
      { step: 'STEP 05', label: 'Score Risk Matrix' },
      { step: 'STEP 06', label: 'Control Design' },
      { step: 'STEP 07', label: 'IR Playbook' },
      { step: 'STEP 08', label: 'Rubric QA' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `My ${u} ${c} specialist broke down every Wireshark trace and NIST control requirement clearly so my capstone report earned full marks on the first submission.`,
    reviewAuthorTemplate: (u) => `Marcus T. · ${u} Cybersecurity Student`,
  },
  finance_accounting: {
    department: 'Corporate Finance & Accounting',
    tools: 'Microsoft Excel Financial Models · SEC / Annual Filings',
    coreDeliverables: 'Dynamic Excel Workbooks, Ratio & Valuation Reports, GAAP/IFRS Cases & Exams',
    frameworkBadge: 'FINANCE & EXCEL MODELS',
    pillars: [
      {
        badge: '01',
        title: 'Statements',
        bullets: ['Income & Balance', 'Cash Flow Reconciliation', 'GAAP / IFRS Rules'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Ratio Audit',
        bullets: ['Liquidity & Leverage', 'DuPont ROE Tree', 'Peer Benchmarking'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Valuation',
        bullets: ['CAPM & WACC Build', 'DCF & Free Cash Flow', 'NPV / IRR Capital'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Board Memo',
        bullets: ['Sensitivity Tables', 'Risk Commentary', 'Dynamic Formulas'],
        color: 'blue',
      },
    ],
    outcome: 'Audit-proof, formula-linked Excel models paired with boardroom-grade valuation and accounting recommendations.',
    examCardTitle: 'Model & Exam Format',
    examStats: [
      { metric: 'Zero Hardcode', label: 'Dynamic Excel Formulas', color: '#FB923C' },
      { metric: 'GAAP / IFRS', label: 'Verified Filing Ratios', color: '#34D399' },
      { metric: 'Timed Exam', label: 'TVM, WACC & Ledger Drills', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Pull Filings' },
      { step: 'STEP 02', label: 'Structure Tabs' },
      { step: 'STEP 03', label: 'Link Statements' },
      { step: 'STEP 04', label: 'Compute Ratios' },
      { step: 'STEP 05', label: 'WACC / NPV Model' },
      { step: 'STEP 06', label: 'Scenario Tests' },
      { step: 'STEP 07', label: 'Executive Memo' },
      { step: 'STEP 08', label: 'Formula Audit' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `I used to get stuck reconciling cash flows and WACC sheets in ${u} ${c}. One coaching session cleaned up every Excel formula and boosted my grade to an A.`,
    reviewAuthorTemplate: (u) => `Hannah R. · ${u} Finance & MBA Candidate`,
  },
  economics_quant: {
    department: 'Applied Statistics, Economics & Quantitative Methods',
    tools: 'Excel Data Analysis · SPSS / R / Regression Output',
    coreDeliverables: 'Hypothesis Tests, Regression & Forecasting Models, Empirical Briefs & Exams',
    frameworkBadge: 'QUANT & STATISTICAL MODELS',
    pillars: [
      {
        badge: '01',
        title: 'Descriptives',
        bullets: ['Distributions & Skew', 'Confidence Intervals', 'Sampling Validity'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Inference',
        bullets: ['t-Tests & ANOVA', 'p-Value & Alpha', 'Chi-Square & Power'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Regression',
        bullets: ['OLS & Multi-Factor', 'R² & Residual Checks', 'Elasticity & Curves'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Interpretation',
        bullets: ['Plain-English Policy', 'Annotated Output', 'Citation Tables'],
        color: 'blue',
      },
    ],
    outcome: 'Accurate statistical models with verified p-values, diagnostic residual checks, and clear managerial interpretation.',
    examCardTitle: 'Quant Assessment',
    examStats: [
      { metric: 'p < 0.05', label: 'Hypothesis Rigor', color: '#FB923C' },
      { metric: 'R² & Plots', label: 'Diagnostic Verification', color: '#34D399' },
      { metric: 'Timed Drill', label: 'Formula & Output Reading', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'State H0 / Ha' },
      { step: 'STEP 02', label: 'Check Assumptions' },
      { step: 'STEP 03', label: 'Run Excel / SPSS' },
      { step: 'STEP 04', label: 'Verify Test Stat' },
      { step: 'STEP 05', label: 'Interpret p-Value' },
      { step: 'STEP 06', label: 'Plot Residuals' },
      { step: 'STEP 07', label: 'Format Tables' },
      { step: 'STEP 08', label: 'Managerial Brief' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `Regression diagnostics and hypothesis write-ups in ${u} ${c} finally clicked after my tutor walked me through the dataset and rubric step by step.`,
    reviewAuthorTemplate: (u) => `Carlos G. · ${u} Business & Quant Student`,
  },
  project_ops: {
    department: 'Project Management, Operations & Supply Chain',
    tools: 'MS Project / Excel Solver / PMBOK & Six Sigma Templates',
    coreDeliverables: 'Project Charters, WBS & Gantt Schedules, Bottleneck / EOQ Models & Risk Plans',
    frameworkBadge: 'PMBOK & OPERATIONS TOOLS',
    pillars: [
      {
        badge: '01',
        title: 'Initiation',
        bullets: ['Project Charter', 'Stakeholder Matrix', 'Scope Baseline'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Scheduling',
        bullets: ['WBS Dictionary', 'CPM & Float Paths', 'Resource Leveling'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Optimization',
        bullets: ['EOQ & Inventory', 'Six Sigma DMAIC', 'Linear Programming'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Risk & Control',
        bullets: ['Earned Value (EVM)', 'Mitigation Register', 'Sponsor Briefing'],
        color: 'blue',
      },
    ],
    outcome: 'PMBOK-compliant schedules, critical-path Gantt diagrams, and quantitatively validated operations plans.',
    examCardTitle: 'Operations Rubric',
    examStats: [
      { metric: 'CPM / WBS', label: 'Verified Schedule Logic', color: '#FB923C' },
      { metric: 'EVM & EOQ', label: 'Quantitative Precision', color: '#34D399' },
      { metric: 'PMBOK 7th', label: 'Industry-Standard Docs', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Define Scope' },
      { step: 'STEP 02', label: 'Map Stakeholders' },
      { step: 'STEP 03', label: 'Build WBS Tree' },
      { step: 'STEP 04', label: 'Link CPM Gantt' },
      { step: 'STEP 05', label: 'Model EOQ / Solver' },
      { step: 'STEP 06', label: 'Score Risk Matrix' },
      { step: 'STEP 07', label: 'Calculate EVM' },
      { step: 'STEP 08', label: 'Executive Sign-Off' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `Building the WBS dictionary and MS Project critical-path schedule for ${u} ${c} took half the stress once my tutor showed me how evaluators verify dependencies.`,
    reviewAuthorTemplate: (u) => `Nadia B. · ${u} Project Management Learner`,
  },
  nursing_health: {
    department: 'Nursing, Clinical Quality & Healthcare Leadership',
    tools: 'CINAHL / PubMed / PICOT Synthesis & Regulatory Standards',
    coreDeliverables: 'PICOT Evidence Matrices, Clinical Case Studies, CAPA Audits & Implementation Papers',
    frameworkBadge: 'EVIDENCE-BASED PRACTICE',
    pillars: [
      {
        badge: '01',
        title: 'Clinical Frame',
        bullets: ['PICOT Question', 'Patient Safety Scope', 'Regulatory Standards'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Appraisal',
        bullets: ['5-Year Peer Journals', 'Level of Evidence', 'Synthesis Matrix'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Intervention',
        bullets: ['Care Coordination', 'Quality / CAPA Plan', 'Interprofessional Role'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Evaluation',
        bullets: ['Outcome Metrics', 'Ethical / HIPAA Fit', 'Citation Rigor'],
        color: 'blue',
      },
    ],
    outcome: 'Peer-reviewed clinical or regulatory submissions grounded in current 5-year scholarly evidence and strict rubric alignment.',
    examCardTitle: 'Clinical & Quality Rubric',
    examStats: [
      { metric: '5-Yr Sources', label: 'CINAHL / PubMed Evidence', color: '#FB923C' },
      { metric: 'PICOT / CAPA', label: 'Structured Clinical Logic', color: '#34D399' },
      { metric: 'Zero Gaps', label: 'Citation & Ethics Check', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Frame PICOT / Scope' },
      { step: 'STEP 02', label: 'Search PubMed' },
      { step: 'STEP 03', label: 'Appraise Evidence' },
      { step: 'STEP 04', label: 'Build Synthesis' },
      { step: 'STEP 05', label: 'Design Protocol' },
      { step: 'STEP 06', label: 'Define KPIs' },
      { step: 'STEP 07', label: 'Audit Citations' },
      { step: 'STEP 08', label: 'Rubric Polish' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `Working 12-hour shifts while completing ${u} ${c} felt overwhelming until my specialist helped me organize my 5-year evidence matrix and rubric sections.`,
    reviewAuthorTemplate: (u) => `Rachel S., RN · ${u} Healthcare Learner`,
  },
  law_compliance: {
    department: 'Business Law, Commercial Regulation & Governance',
    tools: 'Case Law Databases · IRAC / OSCOLA & Statutory Frameworks',
    coreDeliverables: 'IRAC Case Briefs, Commercial Law Dissertations, Contract Analyses & Compliance Reports',
    frameworkBadge: 'LEGAL & STATUTORY ANALYSIS',
    pillars: [
      {
        badge: '01',
        title: 'Issue Spotting',
        bullets: ['Material Facts', 'Jurisdiction Scope', 'Primary Statutes'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Rule & Case Law',
        bullets: ['Binding Precedent', 'Treaty / Act Clauses', 'Academic Commentary'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Application',
        bullets: ['IRAC Reasoning', 'Counter-Arguments', 'Commercial Impact'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Citations',
        bullets: ['OSCOLA / Footnotes', 'Table of Cases', 'Executive Opinion'],
        color: 'blue',
      },
    ],
    outcome: 'Persuasive, precedent-backed legal analyses structured with rigorous IRAC logic and exact statutory citations.',
    examCardTitle: 'Legal Assessment',
    examStats: [
      { metric: 'IRAC Logic', label: 'Structured Legal Argument', color: '#FB923C' },
      { metric: 'Case Law', label: 'Primary Authority Cites', color: '#34D399' },
      { metric: 'Distinction', label: 'Critical Counter-Analysis', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Spot Legal Issues' },
      { step: 'STEP 02', label: 'Cite Primary Acts' },
      { step: 'STEP 03', label: 'Select Precedent' },
      { step: 'STEP 04', label: 'Apply to Facts' },
      { step: 'STEP 05', label: 'Weigh Counter-Args' },
      { step: 'STEP 06', label: 'Draft Conclusion' },
      { step: 'STEP 07', label: 'Format Footnotes' },
      { step: 'STEP 08', label: 'Final Proof' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `My ${u} ${c} tutor showed me how to sharpen my case-law synthesis and footnote citations so my paper moved straight into the top marking band.`,
    reviewAuthorTemplate: (u) => `Oliver H. · ${u} Law & Business Student`,
  },
  education_psych: {
    department: 'Education, Psychology & Applied Humanities',
    tools: 'Scholarly Library Databases · Reflective & Research Frameworks',
    coreDeliverables: 'Annotated Bibliographies, Pedagogy & Reflective Papers, Literature Reviews & Proposals',
    frameworkBadge: 'SCHOLARLY RESEARCH & THEORY',
    pillars: [
      {
        badge: '01',
        title: 'Research Design',
        bullets: ['Thesis Framing', 'Boolean Search', 'Source Evaluation'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Theory Link',
        bullets: ['Core Paradigms', 'Empirical Studies', 'Critical Synthesis'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Applied Practice',
        bullets: ['Classroom / Org Fit', 'Ethical Standards', 'Case Reflection'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Academic Polish',
        bullets: ['Exact Citations', 'Cohesive Flow', 'Originality Audit'],
        color: 'blue',
      },
    ],
    outcome: 'Critically synthesized scholarly essays and research proposals backed by verified peer-reviewed literature.',
    examCardTitle: 'Scholarly Rubric',
    examStats: [
      { metric: 'Peer Sources', label: 'Verified Journal Matrix', color: '#FB923C' },
      { metric: 'Synthesis', label: 'Critical Theory Integration', color: '#34D399' },
      { metric: '100% Clean', label: 'Formatting & Originality', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Narrow Thesis' },
      { step: 'STEP 02', label: 'Query Databases' },
      { step: 'STEP 03', label: 'Evaluate Sources' },
      { step: 'STEP 04', label: 'Outline Claims' },
      { step: 'STEP 05', label: 'Synthesize Theory' },
      { step: 'STEP 06', label: 'Apply Context' },
      { step: 'STEP 07', label: 'Verify Citations' },
      { step: 'STEP 08', label: 'Final Rubric QA' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `Organizing my literature matrix and critical analysis in ${u} ${c} became effortless once my mentor mapped each section directly to the university rubric.`,
    reviewAuthorTemplate: (u) => `Aoife D. · ${u} Postgraduate Student`,
  },
  leadership_mba: {
    department: 'MBA, Management & Organizational Strategy',
    tools: 'Strategic Frameworks (PESTLE / VRIO / Porter) · Executive Decks',
    coreDeliverables: 'Strategic Case Papers, Stakeholder Audits, Leadership Plans & MBA Capstones',
    frameworkBadge: 'STRATEGY & LEADERSHIP',
    pillars: [
      {
        badge: '01',
        title: 'Diagnostics',
        bullets: ['PESTLE & Five Forces', 'Internal VRIO Audit', 'Stakeholder Mapping'],
        color: 'orange',
      },
      {
        badge: '02',
        title: 'Leadership',
        bullets: ['Change Frameworks', 'Culture & Ethics', 'Team Governance'],
        color: 'amber',
      },
      {
        badge: '03',
        title: 'Strategy Build',
        bullets: ['Competitive Moat', 'Market Expansion', 'Financial Viability'],
        color: 'emerald',
      },
      {
        badge: '04',
        title: 'Execution',
        bullets: ['Balanced Scorecard', 'Implementation Plan', 'Boardroom Deck'],
        color: 'blue',
      },
    ],
    outcome: 'Executive-grade strategic analyses linking academic frameworks directly to measurable corporate KPIs.',
    examCardTitle: 'MBA Case & Exam',
    examStats: [
      { metric: 'Frameworks', label: 'Porter / VRIO / Kotter', color: '#FB923C' },
      { metric: 'Case KPIs', label: 'Evidence-Backed Strategy', color: '#34D399' },
      { metric: 'Capstone', label: 'Boardroom Report & Exam', color: '#60A5FA' },
    ],
    examSteps: [
      { step: 'STEP 01', label: 'Audit Case Facts' },
      { step: 'STEP 02', label: 'External Scan' },
      { step: 'STEP 03', label: 'Internal VRIO' },
      { step: 'STEP 04', label: 'Strategic Options' },
      { step: 'STEP 05', label: 'Financial Check' },
      { step: 'STEP 06', label: 'Change Roadmap' },
      { step: 'STEP 07', label: 'KPI Scorecard' },
      { step: 'STEP 08', label: 'Executive Edit' },
    ],
    reviewQuoteTemplate: (u, c) =>
      `My ${u} ${c} coach helped me move beyond summary into genuine executive synthesis—my strategic case report earned our cohort’s highest rubric mark.`,
    reviewAuthorTemplate: (u) => `Samantha W. · ${u} MBA Candidate`,
  },
};

function detectDeliverableType(slug: string, discipline: DisciplineKey): {
  type: string;
  format: string;
  weekLabel: string;
} {
  const s = slug.toLowerCase();
  if (/\b(oa|exam|quiz)\b/.test(s) || s.endsWith('-oa') || s.includes('-oa-')) {
    return {
      type: 'Objective Assessment / Proctored Exam Prep',
      format: 'Scenario Drills & Timed Study Blueprint',
      weekLabel: 'Final OA / Exam',
    };
  }
  if (s.includes('tma01') || s.includes('tma-01')) {
    return {
      type: 'Tutor-Marked Assignment (TMA01)',
      format: '2,000–3,000 Word Critical Report',
      weekLabel: 'Module TMA01',
    };
  }
  if (s.includes('tma02') || s.includes('tma-02') || s.includes('tma')) {
    return {
      type: 'Tutor-Marked Assignment (TMA)',
      format: '2,500–3,500 Word Analytical Paper',
      weekLabel: 'Mid-Module TMA',
    };
  }
  if (s.includes('ema') || s.includes('capstone') || s.includes('dissertation') || s.includes('final')) {
    return {
      type: 'Culminating Capstone / EMA Project',
      format: '3,000–5,000 Words + Supporting Artifacts',
      weekLabel: 'Final Capstone',
    };
  }
  if (s.includes('lab') || s.includes('python') || s.includes('java') || s.includes('sql') || s.includes('zybooks') || s.includes('xv6') || s.includes('grpc') || s.includes('dijkstra')) {
    return {
      type: 'Applied Coding & Technical Lab',
      format: 'Source Code + Unit Tests + Tech Write-Up',
      weekLabel: 'Core Technical Lab',
    };
  }
  if (s.includes('workbook') || s.includes('excel') || s.includes('wacc') || s.includes('regression') || s.includes('solver') || s.includes('ratio')) {
    return {
      type: 'Quantitative Workbook & Analytical Memo',
      format: 'Dynamic Excel / Statistical Model + Executive Brief',
      weekLabel: 'Applied Quant Milestone',
    };
  }
  if (s.includes('gantt') || s.includes('wbs') || s.includes('charter') || s.includes('pmbok')) {
    return {
      type: 'Project Management Artifact & Plan',
      format: 'PMBOK Schedule / Register + Executive Commentary',
      weekLabel: 'Core Project Milestone',
    };
  }
  if (discipline === 'nursing_health') {
    return {
      type: 'Evidence-Based Clinical / Quality Assessment',
      format: '1,800–3,000 Words + Peer-Reviewed Evidence Matrix',
      weekLabel: 'Core Clinical Deliverable',
    };
  }
  return {
    type: 'Graded Coursework & Case Deliverable',
    format: '1,800–3,000 Words · Rubric-Aligned Submission',
    weekLabel: 'Key Course Milestone',
  };
}

function buildDeliverableSubpage(
  uni: UniversityItem,
  spec: GlobalCourseSpec,
  deliverableSlug: string,
  idx: number,
  discipline: DisciplineKey,
  profile: DisciplineProfile,
  regional: ReturnType<typeof getRegionalStandards>
): GlobalDeliverableSubpage {
  const shortTitle = humanizeDeliverableSlug(deliverableSlug);
  const meta = detectDeliverableType(deliverableSlug, discipline);
  const weekLabel = idx === 0 && meta.weekLabel === 'Key Course Milestone'
    ? 'Core Milestone 1'
    : idx === 1 && meta.weekLabel === 'Key Course Milestone'
      ? 'Core Milestone 2'
      : idx === 2 && meta.weekLabel === 'Key Course Milestone'
        ? 'Capstone Milestone'
        : meta.weekLabel;

  const fullTitle = `${uni.shortName} ${spec.code}: ${shortTitle} Guide`;

  const deliverableSeo = buildUniversityDeliverableSeoMeta({
    universityName: uni.name,
    courseCode: spec.code,
    courseTitle: spec.title,
    deliverableShortTitle: shortTitle,
    lmsPlatform: uni.lmsPlatform,
  });

  return {
    uniSlug: uni.slug,
    courseSlug: spec.courseSlug,
    slug: deliverableSlug,
    weekLabel,
    shortTitle,
    title: fullTitle,
    seoTitle: deliverableSeo.title,
    metaDescription: deliverableSeo.description,
    heroSummary: `Complete ${uni.lmsPlatform} rubric breakdown, execution roadmap, and 1-on-1 tutoring support for ${uni.name}’s ${spec.code} ${shortTitle} deliverable—engineered to hit ${regional.topMarkLabel} standards.`,
    deliverableType: meta.type,
    wordCountOrFormat: meta.format,
    toolsRequired: `${uni.lmsPlatform} · ${profile.tools.split('·')[0].trim()}`,
    rubricCriteria: [
      {
        criterion: `Core ${spec.code} Technical / Analytical Accuracy`,
        weight: '35%',
        expectation: `Demonstrate rigorous command of ${shortTitle} concepts with verified calculations, code execution, or framework evidence aligned to ${uni.shortName}’s prompt.`,
      },
      {
        criterion: 'Critical Synthesis & Applied Case Integration',
        weight: '30%',
        expectation: `Connect ${spec.title} theory directly to concrete metrics, real-world scenarios, or dataset diagnostics rather than surface-level description.`,
      },
      {
        criterion: 'Structure, Visual Exhibits & Deliverable Completeness',
        weight: '20%',
        expectation: `Organize every required section clearly inside your ${uni.lmsPlatform} submission package, including clean tables, diagrams, or reproducible artifacts.`,
      },
      {
        criterion: `${regional.citation} Citations & Originality`,
        weight: '15%',
        expectation: `Support key claims with credible peer-reviewed or authoritative sources formatted in ${regional.citation} with 100% original academic voice.`,
      },
    ],
    stepByStepGuide: [
      {
        step: 'Step 1',
        title: `Decode the ${uni.lmsPlatform} Prompt & Rubric Grid`,
        detail: `Download the official ${spec.code} rubric inside ${uni.lmsPlatform} before writing a single line. Convert every high-weight criterion for ${shortTitle} into explicit section headings or test cases so evaluators can verify mastery immediately.`,
      },
      {
        step: 'Step 2',
        title: 'Gather Verified Sources, Datasets, or Technical Specs',
        detail: `Collect the required datasets, financial filings, starter code, or peer-reviewed literature specified for ${shortTitle}. Validate all inputs and assumptions before moving to implementation.`,
      },
      {
        step: 'Step 3',
        title: `Build & Validate Your Core ${shortTitle} Artifacts`,
        detail: `Execute the primary models, code modules, schedules, or analytical arguments using ${profile.tools.split('·')[0].trim()}. Cross-check outputs against edge cases, sensitivity checks, or counter-arguments.`,
      },
      {
        step: 'Step 4',
        title: `Run ${regional.citation} Polish & Pre-Submission Audit`,
        detail: `Verify every figure, reference entry, file naming convention, and originality check prior to uploading your ${shortTitle} package to ${uni.lmsPlatform}.`,
      },
    ],
    commonPitfalls: [
      `Submitting ${shortTitle} without explicitly addressing every sub-prompt listed in ${uni.shortName}’s ${uni.lmsPlatform} grading rubric.`,
      `Relying on descriptive summaries instead of quantitative proof, verified code output, or critical framework application expected in ${spec.code}.`,
      `Leaving ${regional.citation} citations, appendix tables, or reproducible files unverified until the final hour before the ${uni.lmsPlatform} cutoff.`,
      `Omitting clear executive recommendations or edge-case commentary that separates an average pass from ${regional.topMarkLabel}.`,
    ],
    faqs: [
      {
        q: `How do ${uni.shortName} evaluators grade ${spec.code} ${shortTitle}?`,
        a: `Evaluators score ${shortTitle} strictly against the ${uni.lmsPlatform} rubric grid—weighting technical/analytical accuracy, applied synthesis, structured presentation, and ${regional.citation} referencing.`,
      },
      {
        q: `Can a ${spec.code} specialist review my draft or walk me through ${shortTitle} live?`,
        a: `Yes. You can book a 1-on-1 live walkthrough to debug models, code, or outlines, or request structured rubric-mapped coaching tailored specifically to your ${uni.name} deadline.`,
      },
      {
        q: `How fast can I get matched with a tutor for ${spec.code} before my ${uni.lmsPlatform} deadline?`,
        a: `Submit your ${spec.code} prompt and deadline in the form above—we match you with a vetted ${profile.department} specialist within minutes, including evening and weekend slots.`,
      },
    ],
  };
}

function buildCoursePageData(spec: GlobalCourseSpec, uni: UniversityItem): GlobalUniCoursePageData {
  const discipline = detectDiscipline(spec.code, spec.title, spec.deliverables);
  const profile = DISCIPLINE_PROFILES[discipline];
  const regional = getRegionalStandards(uni.country);

  const subpages: GlobalDeliverableSubpage[] = spec.deliverables.map((delSlug, idx) =>
    buildDeliverableSubpage(uni, spec, delSlug, idx, discipline, profile, regional)
  );

  // Build 6 structured modules mapping each deliverable subpage into the syllabus timeline
  const d0 = subpages[0];
  const d1 = subpages[1];
  const d2 = subpages[2];

  const weeklyModules: GlobalCourseWeek[] = [
    {
      week: 'Module 1',
      deliverables: 'Diagnostic / Foundation Brief & Setup',
      title: `Core Foundations of ${spec.title}`,
      summary: `Establish the foundational vocabulary, analytical models, and ${uni.lmsPlatform} workspace configuration required throughout ${uni.shortName}’s ${spec.code} curriculum.`,
    },
    {
      week: 'Module 2',
      deliverables: d0 ? `${d0.shortTitle} · ${d0.deliverableType}` : 'Applied Lab & Rubric Submission',
      title: d0 ? d0.shortTitle : `Applied ${spec.title} Analysis`,
      summary: d0
        ? `Deep-dive execution of ${d0.shortTitle} (${d0.wordCountOrFormat}), integrating core ${spec.code} frameworks with ${uni.lmsPlatform} rubric benchmarks.`
        : `Translate early ${spec.code} theory into structured applied problem-solving and source-backed analytical deliverables.`,
      subpageSlug: d0?.slug,
    },
    {
      week: 'Module 3',
      deliverables: 'Mid-Term Concept Check & Peer Synthesis',
      title: `Intermediate Frameworks & ${profile.pillars[1].title}`,
      summary: `Master ${profile.pillars[1].bullets.join(', ').toLowerCase()} while strengthening rubric precision across discussion boards, quizzes, and technical checkpoints.`,
    },
    {
      week: 'Module 4',
      deliverables: d1 ? `${d1.shortTitle} · ${d1.deliverableType}` : 'Applied Case / Quantitative Milestone',
      title: d1 ? d1.shortTitle : `Advanced ${profile.pillars[2].title} in ${spec.code}`,
      summary: d1
        ? `Complete ${d1.shortTitle} with full technical validation, diagnostic evidence, and executive commentary ready for ${uni.shortName} faculty evaluation.`
        : `Apply ${profile.pillars[2].bullets.join(', ').toLowerCase()} to a realistic industry scenario aligned with ${regional.topMarkLabel} criteria.`,
      subpageSlug: d1?.slug,
    },
    {
      week: 'Module 5',
      deliverables: 'Draft Peer Review & Pre-Capstone Refinement',
      title: `Integration, Edge-Case Audit & ${profile.pillars[3].title}`,
      summary: `Refine calculations, code suites, or scholarly citations in ${regional.citation} while incorporating instructor feedback ahead of the final assessment window.`,
    },
    {
      week: 'Module 6',
      deliverables: d2 ? `${d2.shortTitle} · Culminating Submission` : 'Final Capstone / Comprehensive Exam',
      title: d2 ? d2.shortTitle : `${spec.code} Culminating Capstone & Final Exam`,
      summary: d2
        ? `Synthesize full-term competencies into ${d2.shortTitle}, verifying every rubric weight and supporting artifact prior to final ${uni.lmsPlatform} sign-off.`
        : `Deliver your signature ${spec.code} capstone project and complete targeted timed practice for ${uni.shortName}’s final assessment.`,
      subpageSlug: d2?.slug,
    },
  ];

  const firstSub = subpages[0];
  const primaryDeliverableNames = subpages.map((s) => s.shortTitle).join(', ');

  const courseSeo = buildUniversityCourseSeoMeta({
    universityName: uni.name,
    courseCode: spec.code,
    courseTitle: spec.title,
    lmsPlatform: uni.lmsPlatform,
  });

  return {
    uniSlug: uni.slug,
    university: uni,
    slug: spec.courseSlug,
    code: spec.code,
    title: spec.title,
    seoTitle: courseSeo.title,
    metaDescription: courseSeo.description,
    college: uni.schoolDivision,
    department: profile.department,
    creditsAndDuration: `${regional.creditUnit} · ${uni.termFormatBadge}`,
    coreDeliverablesSummary: primaryDeliverableNames || profile.coreDeliverables,
    toolsSummary: `${uni.lmsPlatform} · ${profile.tools}`,
    citationStandard: regional.citation,
    phoneCountryIso: getCountryIso(uni.country),
    heroSubcopy: `Master every ${uni.lmsPlatform} milestone in ${uni.name}’s ${spec.code} (${spec.title})—including ${primaryDeliverableNames || 'weekly labs, papers, and final exam prep'}—with 1-on-1 Master’s and PhD coaching built for busy learners.`,
    overviewParagraph1: `${uni.name}’s ${spec.code} (${spec.title}) is a high-impact module within ${uni.schoolDivision}, delivered via ${uni.lmsPlatform} under ${uni.shortName}’s ${uni.termFormatBadge.toLowerCase()} structure. Students must consistently balance conceptual depth, applied execution, and strict ${regional.citation} academic standards across tight grading windows.`,
    overviewParagraph2: `Excelling in ${spec.code} builds immediately transferable career competence across ${profile.department.toLowerCase()}, preparing you to pass evaluator rubrics on the first submission and advance confidently toward graduation.`,
    frameworkHeader: `${uni.logoText} ${spec.code.toUpperCase()} CORE COMPETENCY FRAMEWORK`,
    frameworkBadge: profile.frameworkBadge,
    frameworkOutcome: profile.outcome,
    frameworkPillars: profile.pillars,
    weeklyModules,
    examHeader: `${uni.logoText} ${spec.code.toUpperCase()} · FINAL ASSESSMENT & RUBRIC ARCHITECTURE`,
    examMetaRight: `${uni.lmsPlatform.toUpperCase()} · ${regional.topMarkLabel.toUpperCase()}`,
    examCardTitle: profile.examCardTitle,
    examStats: profile.examStats,
    examRightTitle: `8-STEP ${spec.code.toUpperCase()} TOP-BAND EXECUTION WORKFLOW`,
    examSteps: profile.examSteps,
    examSummary: `Whether ${uni.shortName} concludes ${spec.code} with a proctored Objective Assessment, End-of-Module Assessment (EMA), technical capstone, or timed exam, high-band scores require demonstrating four interconnected competencies:`,
    examCompetencies: [
      {
        title: `${profile.pillars[0].title} & Core Precision`,
        detail: `Accurately apply foundational ${spec.title} definitions, formulas, or architectural principles without basic setup errors.`,
      },
      {
        title: `${profile.pillars[1].title} & Analytical Depth`,
        detail: `Move beyond surface summaries by proving ${profile.pillars[1].bullets.join(', ').toLowerCase()} with verifiable evidence.`,
      },
      {
        title: `${profile.pillars[2].title} Execution`,
        detail: `Deliver complete, rubric-verified work across ${primaryDeliverableNames || 'major applied projects'} formatted cleanly for ${uni.lmsPlatform}.`,
      },
      {
        title: `${regional.citation} & Executive Polish`,
        detail: `Meet ${regional.topMarkLabel} standards with disciplined academic writing, peer-reviewed sourcing, and zero originality flags.`,
      },
    ],
    sidebarReviewQuote: profile.reviewQuoteTemplate(uni.shortName, spec.code),
    sidebarReviewAuthor: profile.reviewAuthorTemplate(uni.shortName),
    referenceGuideTitle: firstSub
      ? `${spec.code}: ${firstSub.shortTitle} Rubric Blueprint`
      : `${spec.code}: Complete ${uni.shortName} Rubric & Study Blueprint`,
    referenceGuideLength: firstSub ? firstSub.wordCountOrFormat : 'Complete Module Study Outline',
    referenceGuideFit: `${uni.shortName} ${spec.code}`,
    enrollmentNarrative1: `${uni.name} structures ${spec.code} (${spec.title}) inside ${uni.lmsPlatform} using its ${uni.termFormatBadge.toLowerCase()} academic calendar, enabling working adults and distance learners to progress without campus relocation.`,
    enrollmentNarrative2: `Once your enrollment, transfer credits, and funding are confirmed, log into ${uni.lmsPlatform} ahead of Day 1 to download your ${spec.code} syllabus, rubric grid, and ${firstSub ? firstSub.shortTitle : 'first graded milestone'} brief.`,
    enrollmentStepsSvg: [
      `Submit ${uni.shortName} Online Application`,
      'Verify Transcripts & Course Prerequisites',
      `Register for ${spec.code} (${uni.shortName})`,
      regional.enrollmentStep4,
      `Launch ${uni.lmsPlatform} & Module 1`,
    ],
    faqs: [
      {
        q: `What makes ${uni.name}’s ${spec.code} (${spec.title}) challenging for working students?`,
        a: `${spec.code} compresses technical mastery, applied projects (${primaryDeliverableNames || 'weekly labs and case papers'}), and strict ${regional.citation} standards into ${uni.shortName}’s ${uni.termFormatBadge.toLowerCase()} pacing inside ${uni.lmsPlatform}.`,
      },
      {
        q: `Do your tutors know the exact ${uni.lmsPlatform} rubrics for ${spec.code}?`,
        a: `Yes. Our ${profile.department} specialists map every tutoring session, outline review, and lab walkthrough directly to your ${uni.shortName} ${spec.code} prompt and marking rubric.`,
      },
      {
        q: `Can you help with both individual deliverables like ${firstSub?.shortTitle || 'major projects'} and full-term coaching?`,
        a: `Absolutely. Choose a single-deliverable walkthrough for ${firstSub?.shortTitle || 'your upcoming deadline'}, or enroll in full-term Coursework Track support covering every ${spec.code} milestone through final exams.`,
      },
      {
        q: `How do you ensure ${regional.citation} compliance and originality?`,
        a: `Every outline, quantitative workbook, code explanation, and draft review is custom-built from scratch for your prompt, aligned to ${regional.citation}, and thoroughly verified for originality.`,
      },
    ],
    subpages,
  };
}

// Build O(1) indexed catalogs lazily once at module initialization
const UNIVERSITY_MAP = new Map<string, UniversityItem>(UNIVERSITIES_DATA.map((u) => [u.slug, u]));

const COURSE_KEY_MAP = new Map<string, GlobalUniCoursePageData>();
const DELIVERABLE_KEY_MAP = new Map<string, GlobalDeliverableSubpage>();
const COURSES_BY_UNI_MAP = new Map<string, GlobalUniCoursePageData[]>();

export const ALL_GLOBAL_UNI_COURSES: GlobalUniCoursePageData[] = [];
export const ALL_GLOBAL_UNI_DELIVERABLES: GlobalDeliverableSubpage[] = [];

for (const spec of GLOBAL_COURSE_SPECS) {
  const uni = UNIVERSITY_MAP.get(spec.uniSlug);
  if (!uni) continue;
  const courseData = buildCoursePageData(spec, uni);
  const courseKey = `${uni.slug}/${spec.courseSlug}`;
  COURSE_KEY_MAP.set(courseKey, courseData);
  ALL_GLOBAL_UNI_COURSES.push(courseData);

  const list = COURSES_BY_UNI_MAP.get(uni.slug) || [];
  list.push(courseData);
  COURSES_BY_UNI_MAP.set(uni.slug, list);

  for (const sub of courseData.subpages) {
    DELIVERABLE_KEY_MAP.set(`${uni.slug}/${spec.courseSlug}/${sub.slug}`, sub);
    ALL_GLOBAL_UNI_DELIVERABLES.push(sub);
  }
}

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
}

export function getGlobalUniCourse(uniSlug: string, courseSlug: string): GlobalUniCoursePageData | null {
  return COURSE_KEY_MAP.get(`${norm(uniSlug)}/${norm(courseSlug)}`) || null;
}

export function isKnownGlobalUniCourse(uniSlug: string, courseSlug: string): boolean {
  return COURSE_KEY_MAP.has(`${norm(uniSlug)}/${norm(courseSlug)}`);
}

export function getGlobalUniDeliverable(
  uniSlug: string,
  courseSlug: string,
  deliverableSlug: string
): GlobalDeliverableSubpage | null {
  return DELIVERABLE_KEY_MAP.get(`${norm(uniSlug)}/${norm(courseSlug)}/${norm(deliverableSlug)}`) || null;
}

export function isKnownGlobalUniDeliverable(
  uniSlug: string,
  courseSlug: string,
  deliverableSlug: string
): boolean {
  return DELIVERABLE_KEY_MAP.has(`${norm(uniSlug)}/${norm(courseSlug)}/${norm(deliverableSlug)}`);
}

export function getGlobalCoursesForUniversity(uniSlug: string): GlobalUniCoursePageData[] {
  return COURSES_BY_UNI_MAP.get(norm(uniSlug)) || [];
}

export function getGlobalDeliverablesForCourse(
  uniSlug: string,
  courseSlug: string
): GlobalDeliverableSubpage[] {
  return getGlobalUniCourse(uniSlug, courseSlug)?.subpages || [];
}
