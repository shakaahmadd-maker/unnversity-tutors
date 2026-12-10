export interface UopFrameworkPillar {
  badge: string;
  title: string;
  color: 'orange' | 'amber' | 'emerald' | 'blue';
  bullets: [string, string, string];
}

export interface UopWeeklyModule {
  week: string;
  deliverables: string;
  title: string;
  summary: string;
  subpageSlug?: string;
}

export interface UopDeliverableSubpage {
  courseSlug: string;
  slug: string;
  weekLabel: string;
  title: string;
  shortTitle: string;
  deliverableType: string;
  wordCountOrFormat: string;
  toolsRequired: string;
  heroSummary: string;
  rubricCriteria: Array<{ criterion: string; weight: string; expectation: string }>;
  stepByStepGuide: Array<{ step: string; title: string; detail: string }>;
  commonPitfalls: string[];
  faqs: Array<{ q: string; a: string }>;
}

export interface UopCourseDetail {
  slug: string;
  code: string;
  title: string;
  college: string;
  creditsAndDuration: string;
  department: string;
  citationStandard: string;
  toolsSummary: string;
  heroSubcopy: string;
  overviewParagraph1: string;
  overviewParagraph2: string;
  coreDeliverablesSummary: string;
  frameworkHeader: string;
  frameworkBadge: string;
  frameworkPillars: [UopFrameworkPillar, UopFrameworkPillar, UopFrameworkPillar, UopFrameworkPillar];
  frameworkOutcome: string;
  weeklyModules: UopWeeklyModule[];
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
  faqs: Array<{ q: string; a: string }>;
  subpages: UopDeliverableSubpage[];
}

function makeSubpage(
  courseSlug: string,
  courseCode: string,
  courseTitle: string,
  opts: {
    slug: string;
    weekLabel: string;
    title: string;
    shortTitle: string;
    deliverableType: string;
    wordCountOrFormat: string;
    toolsRequired: string;
    heroSummary: string;
    steps: [string, string, string, string];
    rubricRows?: Array<{ criterion: string; weight: string; expectation: string }>;
    pitfalls?: string[];
  }
): UopDeliverableSubpage {
  return {
    courseSlug,
    slug: opts.slug,
    weekLabel: opts.weekLabel,
    title: opts.title,
    shortTitle: opts.shortTitle,
    deliverableType: opts.deliverableType,
    wordCountOrFormat: opts.wordCountOrFormat,
    toolsRequired: opts.toolsRequired,
    heroSummary: opts.heroSummary,
    rubricCriteria: opts.rubricRows || [
      {
        criterion: 'Core Analytical / Technical Accuracy',
        weight: '40%',
        expectation: `Demonstrates complete mastery of ${courseCode} rubric prompts using verifiable calculations, frameworks, or peer-reviewed evidence.`,
      },
      {
        criterion: 'Applied Organizational / Case Justification',
        weight: '30%',
        expectation: `Connects ${opts.shortTitle} outputs directly to realistic workplace decisions, metrics, and executive recommendations.`,
      },
      {
        criterion: 'Structure, Visuals & Rubric Alignment',
        weight: '15%',
        expectation: 'Addresses every graded prompt section sequentially with clear APA 7th Level 1/2 headings, tables, or annotated workbook tabs.',
      },
      {
        criterion: 'APA 7th Citations & Originality',
        weight: '15%',
        expectation: 'Integrates 3–5 recent peer-reviewed scholarly sources with zero hard-coded formula shortcuts and clean originality verification.',
      },
    ],
    stepByStepGuide: [
      { step: 'Step 01', title: 'Deconstruct the Blackboard Ultra Rubric', detail: opts.steps[0] },
      { step: 'Step 02', title: 'Gather Data, Models & Scholarly Sources', detail: opts.steps[1] },
      { step: 'Step 03', title: 'Build the Core Analysis or Workbook', detail: opts.steps[2] },
      { step: 'Step 04', title: 'Audit Formatting, Citations & Rubric Points', detail: opts.steps[3] },
    ],
    commonPitfalls: opts.pitfalls || [
      `Skipping explicit rubric sub-prompts or combining separate graded questions into one generic paragraph.`,
      `Submitting unverified formulas, missing sensitivity tables, or omitting peer-reviewed ${courseCode} textbook and journal citations.`,
      `Waiting until Monday evening before the 11:59 PM MST Blackboard Ultra cutoff without leaving buffer time for APA 7th checks.`,
    ],
    faqs: [
      {
        q: `Can a tutor walk me through ${courseCode} ${opts.weekLabel} (${opts.shortTitle}) before my Monday deadline?`,
        a: `Yes. Our University of Phoenix ${courseCode} specialists offer evening and weekend 1-on-1 coaching, structured outlines, and rubric reviews tailored to ${opts.title}.`,
      },
      {
        q: `Do you help with ${opts.toolsRequired} and APA 7th formatting for this deliverable?`,
        a: `Absolutely. We check every required formula, table, chart, and APA 7th citation so your ${opts.shortTitle} meets all Blackboard Ultra grading criteria.`,
      },
      {
        q: `Is this support suitable if I am working full-time during the 6-week ${courseCode} block?`,
        a: `Yes. We structure milestone walkthroughs around full-time work and shift schedules so you stay ahead of ${courseTitle} deadlines without stress.`,
      },
    ],
  };
}

// =========================================================================
// LDR/531 — 6 Dedicated Tier-3 Subpages (Parent page is UniversityOfPhoenixLdr531Page.tsx)
// =========================================================================
export const LDR_531_SUBPAGES: UopDeliverableSubpage[] = [
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'disc-behavioral-assessment',
    weekLabel: 'Week 1',
    title: 'Week 1: DISC Behavioral Assessment & Self-Evaluation Guide',
    shortTitle: 'DISC Behavioral Assessment',
    deliverableType: 'Self-Assessment & Analytical Reflection',
    wordCountOrFormat: '700–1,050 Words · APA 7th',
    toolsRequired: 'Blackboard Ultra · DISC Profile · APA 7th',
    heroSummary:
      'Complete your LDR/531 Week 1 DISC Behavioral Assessment reflection with clear analysis of your Dominance, Influence, Steadiness, and Conscientiousness dimensions tied to graduate leadership theory.',
    steps: [
      'Complete the official DISC profile inventory and record your primary and secondary behavioral dimensions along with workplace stress tendencies.',
      'Select 2–3 peer-reviewed leadership vs. management articles from the University of Phoenix library to anchor your reflection.',
      'Contrast how your DISC profile shapes communication, delegation, and decision-making in both routine and high-pressure organizational settings.',
      'Format your paper in APA 7th Edition with a title page, Level 1 headings matching every rubric item, and a verified reference list.',
    ],
  }),
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'mentorship-learning-team-charter',
    weekLabel: 'Week 2',
    title: 'Week 2: Mentorship Agreement & Learning Team Reflection Guide',
    shortTitle: 'Mentorship & Learning Team Charter',
    deliverableType: 'Mentorship Agreement, Worksheet & Team Reflection',
    wordCountOrFormat: 'Signed Forms + 700-Word Team Plan',
    toolsRequired: 'Blackboard Ultra · Learning Team Charter · APA 7th',
    heroSummary:
      'Submit a complete LDR/531 Week 2 Mentorship Agreement Form, Mentorship Meeting Worksheet, and Learning Team skills-gap charter aligned to executive leadership theories.',
    steps: [
      'Identify an experienced organizational mentor, finalize the Mentorship Agreement Form, and prepare structured Week 2 meeting questions.',
      'Coordinate with your Learning Team early in the week to gather each member’s DISC strengths, career goals, and skill gaps.',
      'Map transformational, transactional, and servant leadership frameworks directly to your team’s career-resource assessment matrix.',
      'Consolidate the Learning Team Reflection and verify every individual and team submission uploads cleanly to Blackboard Ultra by Monday.',
    ],
  }),
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'leadership-style-comparison-paper',
    weekLabel: 'Week 3',
    title: 'Week 3: Individual Leadership Style Comparison Paper (APA 7th)',
    shortTitle: 'Leadership Style Comparison Paper',
    deliverableType: 'Individual Analytical Paper',
    wordCountOrFormat: '1,050–1,400 Words · APA 7th',
    toolsRequired: 'Blackboard Ultra · UoP Library · APA 7th',
    heroSummary:
      'Benchmark your personal leadership style against an admired executive or historical leader in LDR/531 Week 3, integrating mentor feedback into an actionable leadership growth plan.',
    steps: [
      'Choose a well-documented executive or historical leader whose communication and group-behavior strategies offer clear points of comparison.',
      'Synthesize your Week 1 DISC profile and Week 2 mentor feedback into specific personal leadership strengths and developmental blind spots.',
      'Construct a side-by-side theoretical comparison covering vision-setting, team motivation, communication channels, and ethical decision-making.',
      'Close with a 12-month SMART leadership development plan supported by at least 3 peer-reviewed citations in strict APA 7th format.',
    ],
  }),
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'conflict-resolution-scenarios',
    weekLabel: 'Week 4',
    title: 'Week 4: 3-Scenario Workplace Conflict Resolution Paper',
    shortTitle: '3-Scenario Conflict Resolution Paper',
    deliverableType: 'Applied Case Analysis Paper',
    wordCountOrFormat: '1,050–1,400 Words · APA 7th',
    toolsRequired: 'Blackboard Ultra · Thomas-Kilmann / Negotiation Models · APA 7th',
    heroSummary:
      'Diagnose communication breakdowns, motivational friction, and negotiation trade-offs across all three LDR/531 Week 4 workplace conflict scenarios with peer-reviewed leadership frameworks.',
    steps: [
      'Break down all three workplace conflict cases individually so every scenario receives dedicated diagnosis and resolution sections.',
      'Identify specific communication barriers (filtering, perceptual bias, channel mismatch) and motivation theories (Herzberg, Expectancy, Equity) driving each conflict.',
      'Justify targeted conflict-resolution modes (collaborating, compromising, accommodating) from the Thomas-Kilmann Conflict Mode Instrument.',
      'Proofread headings, APA 7th in-text citations, and actionable follow-up metrics before uploading to Blackboard Ultra.',
    ],
  }),
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'mentor-interview-performance-plan',
    weekLabel: 'Week 5',
    title: 'Week 5: Mentor Interview & Departmental Performance Plan',
    shortTitle: 'Mentor Interview & Performance Plan',
    deliverableType: 'Executive Interview & Applied Departmental Plan',
    wordCountOrFormat: '1,050–1,400 Words + Interview Summary',
    toolsRequired: 'Blackboard Ultra · DISC Team Matrix · APA 7th',
    heroSummary:
      'Translate your Week 5 executive mentor interview into a tailored departmental motivation and performance plan calibrated to your Learning Team members’ behavioral profiles.',
    steps: [
      'Conduct your structured Week 5 mentor interview covering organizational culture, KPI tracking, employee engagement, and change readiness.',
      'Map each Learning Team member’s DISC behavioral profile to distinct departmental roles, coaching styles, and recognition incentives.',
      'Design measurable performance KPIs, feedback cadences, and strategic change opportunities rooted in your mentor’s industry context.',
      'Integrate direct mentor insights alongside peer-reviewed organizational behavior literature in clean APA 7th Edition format.',
    ],
  }),
  makeSubpage('ldr-531', 'LDR/531', 'Organizational Leadership', {
    slug: 'kotter-8-step-change-final-exam',
    weekLabel: 'Week 6',
    title: 'Week 6: Kotter’s 8-Step Change Paper & 30-Question Final Exam Prep',
    shortTitle: 'Kotter 8-Step Change & Final Exam',
    deliverableType: 'Signature Change Paper + 30-Question Timed Final Exam',
    wordCountOrFormat: '1,400–1,850 Words + 180-Min Exam Prep',
    toolsRequired: 'Blackboard Ultra · Kotter 8-Step Model · APA 7th',
    heroSummary:
      'Ace the culminating LDR/531 Week 6 two-part Failure Analysis & Kotter 8-Step Change Strategy paper and prepare systematically for the 30-question, 3-hour single-attempt final exam.',
    steps: [
      'Select a real documented organizational failure (e.g., Blockbuster, Sears, Nokia, Wells Fargo) and diagnose root causes using organizational behavior theory.',
      'Map every single stage of John Kotter’s 8-Step Change Model (Create Urgency through Anchor Culture) to concrete turnaround actions and metrics.',
      'Review high-yield LDR/531 exam domains: leadership theories, communication models, motivation frameworks, and quantitative/strategic trade-offs.',
      'Complete a timed mock review session before opening your single-attempt 180-minute Blackboard Ultra Final Examination.',
    ],
  }),
];

// =========================================================================
// ALL 14 ADDITIONAL TIER-2 UoP COURSE PAGES + THEIR TIER-3 SUBPAGES
// =========================================================================
export const UOP_TIER2_COURSES: UopCourseDetail[] = [
  // 1. QRB/501
  {
    slug: 'qrb-501',
    code: 'QRB/501',
    title: 'Quantitative Reasoning for Business',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Quant & Operations',
    citationStandard: 'APA 7th Edition + Dynamic Excel Workbooks',
    toolsSummary: 'Microsoft Excel Data Analysis ToolPak · McGraw-Hill Connect · APA 7th',
    heroSubcopy:
      'Balancing full-time work with weekly Excel Data Analysis ToolPak labs, linear regression forecasts, and Time-Value-of-Money (TVM) amortization briefings? Work 1-on-1 with quantitative MBA tutors who know every QRB/501 rubric.',
    overviewParagraph1:
      'QRB/501 (Quantitative Reasoning for Business) is a 3-credit quantitative foundation course in the University of Phoenix MBA curriculum. Delivered across an accelerated 6-week block, it trains graduate managers to translate raw operational data into dynamic Excel models, statistical forecasts, and boardroom memos.',
    overviewParagraph2:
      'Career Relevance: Working professionals apply QRB/501 skills directly to budget forecasting, loan amortization, KPI dashboarding, and risk modeling without relying on black-box spreadsheets.',
    coreDeliverablesSummary:
      'Excel Descriptive Statistics Labs, Probability & Confidence Interval Models, Linear Regression Forecasting, McGraw-Hill Connect Quizzes, TVM Loan Amortization Signature Briefing',
    frameworkHeader: 'QRB/501 CORE FRAMEWORK: QUANTITATIVE DECISION MODELING IN EXCEL',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      {
        badge: 'D',
        title: 'Descriptive Stats',
        color: 'orange',
        bullets: ['Mean, Median & Std Dev', 'Histograms & Box Plots', 'ToolPak Summary Output'],
      },
      {
        badge: 'P',
        title: 'Probability',
        color: 'amber',
        bullets: ['Normal & Z-Scores', 'Confidence Intervals', 'Sampling Error Bounds'],
      },
      {
        badge: 'R',
        title: 'Regression',
        color: 'emerald',
        bullets: ['Trendline & R-Squared', 'Slope & Intercept Logic', 'Demand Forecasting'],
      },
      {
        badge: 'T',
        title: 'TVM & Finance',
        color: 'blue',
        bullets: ['=PMT(), =PV() & =FV()', 'Loan Amortization Tabs', 'Executive Quant Memo'],
      },
    ],
    frameworkOutcome:
      'Wk 1–2 ToolPak Visuals → Wk 3–4 Regression Forecasting → Wk 5–6 TVM Loan Amortization & Signature Briefing',
    weeklyModules: [
      {
        week: 'Week 1',
        deliverables: 'McGraw-Hill Connect Setup & Problem Solving Quiz',
        title: 'Quantitative Problem-Solving Foundations',
        summary:
          'Establishes mathematical notation, algebraic break-even models, percentage change analysis, and Excel formula best practices (no hard-coded outputs).',
      },
      {
        week: 'Week 2',
        deliverables: 'Excel Data Analysis ToolPak & Visualization Lab',
        title: 'Descriptive Statistics & Data Visualization',
        summary:
          'Requires generating dynamic descriptive statistics tables, frequency distributions, and executive-labeled histograms/bar charts in Microsoft Excel.',
        subpageSlug: 'excel-descriptive-statistics-lab',
      },
      {
        week: 'Week 3',
        deliverables: 'Probability & Sampling Workbook + Connect Lab',
        title: 'Probability Distributions & Sampling Variability',
        summary:
          'Covers discrete/continuous distributions, normal curve Z-scores, and sample-size trade-offs for operational quality and revenue decisions.',
        subpageSlug: 'probability-distributions-sampling-lab',
      },
      {
        week: 'Week 4',
        deliverables: 'Linear Regression & Confidence Interval Model',
        title: 'Inferential Modeling & Regression Forecasting',
        summary:
          'Builds scatterplots, least-squares regression equations, R² goodness-of-fit diagnostics, and 95% confidence intervals to forecast business demand.',
        subpageSlug: 'linear-regression-forecasting',
      },
      {
        week: 'Week 5',
        deliverables: 'Financial Math & Interest Rate Comparison Lab',
        title: 'Compound Interest, Annuities & Cost Modeling',
        summary:
          'Applies compound growth, effective annual rates (EAR), and Excel =FV() / =PV() functions to evaluate corporate borrowing and investment alternatives.',
      },
      {
        week: 'Week 6',
        deliverables: 'TVM Loan Amortization Briefing & Final Assessment',
        title: 'Time-Value-of-Money Signature Briefing & Final',
        summary:
          'Culminates in a dynamic multi-tab Excel amortization workbook paired with an APA 7th executive briefing plus the comprehensive QRB/501 quantitative assessment.',
        subpageSlug: 'tvm-loan-amortization-briefing',
      },
    ],
    examHeader: 'WEEK 6 QUANTITATIVE ASSESSMENT & EXCEL RUBRIC CHECKLIST',
    examMetaRight: 'FORMULA-VERIFIED · TIMED CONNECT',
    examCardTitle: 'QRB/501 Final Assessment',
    examStats: [
      { metric: 'Dynamic Excel', label: 'Zero Hard-Coding', color: '#FB923C' },
      { metric: 'ToolPak & TVM', label: 'Applied Modeling', color: '#38BDF8' },
      { metric: 'Executive Memo', label: 'APA 7th Synthesis', color: '#34D399' },
    ],
    examRightTitle: 'HIGH-SCORING QRB/501 QUANTITATIVE WORKFLOW (STEPS 01–08)',
    examSteps: [
      { step: 'STEP 01', label: 'Audit Raw Data' },
      { step: 'STEP 02', label: 'Enable ToolPak' },
      { step: 'STEP 03', label: 'Dynamic Formulas' },
      { step: 'STEP 04', label: 'Label All Charts' },
      { step: 'STEP 05', label: 'Check R² & p-Val' },
      { step: 'STEP 06', label: 'Verify =PMT/PV' },
      { step: 'STEP 07', label: 'Write Exec Memo' },
      { step: 'STEP 08', label: 'APA 7th Polish' },
    ],
    examSummary:
      'QRB/501 evaluators inspect both your underlying Excel cell formulas and your written managerial interpretation. Our quantitative tutors verify three critical pillars before you submit:',
    examCompetencies: [
      {
        title: 'Formula-Driven Spreadsheet Architecture:',
        detail: 'Ensuring every summary statistic, regression coefficient, and amortization row updates dynamically via Excel formulas.',
      },
      {
        title: 'Statistical Accuracy & Assumption Checks:',
        detail: 'Interpreting standard deviation, R-squared, confidence bounds, and margin of error in clear executive language.',
      },
      {
        title: 'Boardroom Quantitative Storytelling:',
        detail: 'Translating spreadsheet outputs into concise APA 7th recommendations backed by clean, publication-grade visuals.',
      },
    ],
    sidebarReviewQuote:
      '“I hadn’t touched statistics or Excel regression in 10 years. My QRB/501 tutor walked me through ToolPak and the Week 6 TVM amortization table step by step—I finished with an A.”',
    sidebarReviewAuthor: '— Marcus D., Working MBA Student',
    referenceGuideTitle: 'QRB/501 Excel Regression & TVM Formula Reference Sheet',
    referenceGuideLength: '12 Key Formulas',
    referenceGuideFit: 'QRB/501 Weeks 2–6',
    faqs: [
      {
        q: 'Do you help with both Microsoft Excel labs and McGraw-Hill Connect assignments in QRB/501?',
        a: 'Yes. Our quantitative tutors coach you through every Excel Data Analysis ToolPak lab, regression workbook, TVM amortization schedule, and McGraw-Hill Connect problem set.',
      },
      {
        q: 'What if I have never used Excel Data Analysis ToolPak or financial functions like =PMT()?',
        a: 'We start from the basics—showing you how to enable ToolPak on Windows or Mac, structure dynamic formulas without hard-coding, and interpret every output clearly.',
      },
      {
        q: 'Can you review my Week 6 TVM Loan Amortization Briefing before the Monday deadline?',
        a: 'Yes. Share your Excel workbook and draft memo, and a QRB/501 specialist will check formula accuracy, chart formatting, and APA 7th executive structure.',
      },
    ],
    subpages: [
      makeSubpage('qrb-501', 'QRB/501', 'Quantitative Reasoning for Business', {
        slug: 'excel-descriptive-statistics-lab',
        weekLabel: 'Week 2',
        title: 'QRB/501 Week 2: Excel Data Analysis ToolPak & Visualization Lab',
        shortTitle: 'Excel Descriptive Statistics Lab',
        deliverableType: 'Excel Workbook + Analytical Summary',
        wordCountOrFormat: 'Multi-Tab Excel + 500-Word Summary',
        toolsRequired: 'Microsoft Excel Data Analysis ToolPak · APA 7th',
        heroSummary:
          'Master the QRB/501 Week 2 Excel Data Analysis ToolPak lab—generating dynamic mean, median, variance, standard deviation tables, and publication-ready business charts.',
        steps: [
          'Activate Microsoft Excel’s Data Analysis ToolPak add-in and inspect the assigned dataset for missing values or outliers.',
          'Run Descriptive Statistics and verify dynamic Excel functions (=AVERAGE, =MEDIAN, =STDEV.S, =MIN, =MAX) alongside ToolPak tables.',
          'Build properly titled histograms, bar charts, or scatter plots with labeled axes, units, and data callouts.',
          'Write a concise executive interpretation explaining skewness, spread, and operational implications in APA 7th format.',
        ],
      }),
      makeSubpage('qrb-501', 'QRB/501', 'Quantitative Reasoning for Business', {
        slug: 'probability-distributions-sampling-lab',
        weekLabel: 'Week 3',
        title: 'QRB/501 Week 3: Probability Distributions & Sampling Lab',
        shortTitle: 'Probability & Sampling Lab',
        deliverableType: 'Excel Probability Model & Connect Lab',
        wordCountOrFormat: 'Excel Workbook + Connect Problem Set',
        toolsRequired: 'Microsoft Excel (=NORM.DIST) · McGraw-Hill Connect',
        heroSummary:
          'Solve QRB/501 Week 3 normal distribution, Z-score, and sampling variability calculations accurately in Excel and McGraw-Hill Connect.',
        steps: [
          'Identify whether each scenario requires discrete binomial logic or continuous normal distribution modeling.',
          'Apply Excel’s =NORM.DIST() and =NORM.INV() functions to compute tail probabilities and operational service-level thresholds.',
          'Evaluate sample size impacts on standard error and explain business risk trade-offs in plain managerial terms.',
          'Double-check rounding precision and cell references against McGraw-Hill Connect tolerance rules before submitting.',
        ],
      }),
      makeSubpage('qrb-501', 'QRB/501', 'Quantitative Reasoning for Business', {
        slug: 'linear-regression-forecasting',
        weekLabel: 'Week 4',
        title: 'QRB/501 Week 4: Linear Regression & Confidence Interval Modeling',
        shortTitle: 'Linear Regression Forecasting',
        deliverableType: 'Excel Regression Model & Forecast Brief',
        wordCountOrFormat: 'Excel Regression Tabs + 700-Word Brief',
        toolsRequired: 'Microsoft Excel ToolPak Regression · APA 7th',
        heroSummary:
          'Build accurate QRB/501 Week 4 linear regression models, interpret R-squared and p-values, and generate 95% confidence-interval sales or cost forecasts in Excel.',
        steps: [
          'Plot the independent (X) and dependent (Y) business variables on a clean scatter chart with linear trendline and equation displayed.',
          'Run the ToolPak Regression module and extract slope, intercept, Multiple R, R-Square, and Significance F values.',
          'Calculate point forecasts and 95% confidence intervals using dynamic formulas rather than manual calculator typing.',
          'Translate statistical reliability into a clear executive forecast memo noting model limitations and external market risks.',
        ],
      }),
      makeSubpage('qrb-501', 'QRB/501', 'Quantitative Reasoning for Business', {
        slug: 'tvm-loan-amortization-briefing',
        weekLabel: 'Week 6',
        title: 'QRB/501 Week 6: Time-Value-of-Money (TVM) Signature Briefing',
        shortTitle: 'TVM Loan Amortization Briefing',
        deliverableType: 'Signature Capstone Excel Model & APA Briefing',
        wordCountOrFormat: 'Amortization Workbook + 1,050-Word Briefing',
        toolsRequired: 'Microsoft Excel (=PMT, =IPMT, =PPMT) · APA 7th',
        heroSummary:
          'Deliver an A-grade QRB/501 Week 6 Time-Value-of-Money Signature Briefing featuring a dynamic loan amortization schedule, interest comparison charts, and an executive recommendation.',
        steps: [
          'Structure an Assumptions block at the top of your Excel tab for principal, APR, compounding periods, and term length.',
          'Build the full period-by-period amortization schedule using =PMT(), =IPMT(), =PPMT(), and ending-balance formulas that resolve cleanly to $0.00.',
          'Compare alternative financing terms (e.g., 15-year vs. 30-year or extra monthly principal) to quantify total interest savings.',
          'Draft an executive APA 7th Signature Briefing synthesizing total cost of capital, cash-flow impact, and your final financing recommendation.',
        ],
      }),
    ],
  },

  // 2. HRM/531
  {
    slug: 'hrm-531',
    code: 'HRM/531',
    title: 'Human Capital Management',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Leadership & HR',
    citationStandard: 'APA 7th Edition + SHRM / EEOC Citations',
    toolsSummary: 'Blackboard Ultra · PowerPoint + Speaker Notes · SHRM Metrics · APA 7th',
    heroSubcopy:
      'Need support crafting SHRM-aligned workforce audits, Total Rewards compensation matrices, 360-degree appraisal rubrics, and retention decks for University of Phoenix HRM/531? Match with an MBA/HR specialist today.',
    overviewParagraph1:
      'HRM/531 (Human Capital Management) is a core 3-credit University of Phoenix graduate course examining how organizations align talent acquisition, compensation, employee development, and employment-law compliance with long-term competitive strategy.',
    overviewParagraph2:
      'Career Relevance: Managers and HR leaders apply HRM/531 tools immediately to lower turnover costs, design equitable pay structures, document EEOC-compliant hiring workflows, and build data-backed retention initiatives.',
    coreDeliverablesSummary:
      'Workforce Planning Audit, Competency Job Descriptions, Total Rewards Matrix, 360-Degree Appraisal Rubric, Retention Strategy Proposal & Narrated Executive Deck',
    frameworkHeader: 'HRM/531 CORE FRAMEWORK: STRATEGIC HUMAN CAPITAL LIFECYCLE',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'W', title: 'Workforce Plan', color: 'orange', bullets: ['Talent Supply & Gap Audit', 'Competency Job Profiles', 'EEOC & Title VII Alignment'] },
      { badge: 'R', title: 'Total Rewards', color: 'amber', bullets: ['Base & Variable Pay Bands', 'Benefits & Equity Mix', 'Pay-Equity Benchmarking'] },
      { badge: 'P', title: 'Performance', color: 'emerald', bullets: ['360-Degree Feedback Loops', 'KPI & SMART Goal Rubrics', 'Coaching & Upskilling'] },
      { badge: 'E', title: 'Retention & DEI', color: 'blue', bullets: ['Turnover Cost Formulas', 'Inclusion & Engagement', 'Executive Slide Deck'] },
    ],
    frameworkOutcome: 'Wk 1–2 Workforce Audit → Wk 3–4 Rewards & 360 Appraisal → Wk 5–6 Retention Proposal & Executive Deck',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Strategic HR Alignment Paper & Discussion', title: 'Human Capital as Competitive Advantage', summary: 'Connects corporate mission and HR strategy while quantifying baseline turnover and talent acquisition KPIs.' },
      { week: 'Week 2', deliverables: 'Workforce Planning Audit & Job Description', title: 'Talent Acquisition & Competency Modeling', summary: 'Produces a competency-based job description, sourcing funnel, and structured behavioral interview rubric.', subpageSlug: 'workforce-planning-audit' },
      { week: 'Week 3', deliverables: 'Total Rewards Compensation Matrix', title: 'Compensation, Benefits & Pay Equity', summary: 'Designs a market-benchmarked Total Rewards framework balancing base salary, incentives, and non-monetary benefits.', subpageSlug: 'total-rewards-compensation-matrix' },
      { week: 'Week 4', deliverables: '360-Degree Performance Appraisal Rubric', title: 'Performance Management & Learning Systems', summary: 'Builds an objective appraisal instrument mitigating rater bias while linking evaluations to employee development.', subpageSlug: 'performance-appraisal-rubric' },
      { week: 'Week 5', deliverables: 'Employment Law & Compliance Risk Brief', title: 'EEOC, FLSA, ADA & Workplace Compliance', summary: 'Evaluates federal employment statutes, FMLA/ADA accommodations, and HR risk controls across realistic scenarios.' },
      { week: 'Week 6', deliverables: 'Retention Strategy Proposal & Executive Deck', title: 'DEI, Employee Engagement & Final Capstone', summary: 'Culminates in a comprehensive talent retention proposal and narrated PowerPoint deck with full speaker notes.', subpageSlug: 'retention-strategy-executive-deck' },
    ],
    examHeader: 'WEEK 6 STRATEGIC HR CAPSTONE & SHRM RUBRIC BENCHMARKS',
    examMetaRight: 'APA 7TH · SPEAKER-NOTE DECK',
    examCardTitle: 'HRM/531 Capstone',
    examStats: [
      { metric: 'SHRM KPIs', label: 'Turnover & Time-to-Fill', color: '#FB923C' },
      { metric: 'EEOC / FLSA', label: 'Legal Compliance', color: '#38BDF8' },
      { metric: '12–15 Slides', label: 'Full Speaker Notes', color: '#34D399' },
    ],
    examRightTitle: 'HIGH-SCORING HRM/531 DELIVERABLE CHECKLIST (STEPS 01–08)',
    examSteps: [
      { step: 'STEP 01', label: 'Audit Talent Gaps' },
      { step: 'STEP 02', label: 'Cite EEOC Rules' },
      { step: 'STEP 03', label: 'Benchmark Pay' },
      { step: 'STEP 04', label: 'Build 360 Rubric' },
      { step: 'STEP 05', label: 'Calc Turnover $' },
      { step: 'STEP 06', label: 'Design DEI Plan' },
      { step: 'STEP 07', label: 'Write Deck Notes' },
      { step: 'STEP 08', label: 'Verify APA 7th' },
    ],
    examSummary: 'HRM/531 faculty grade heavily on quantifiable HR metrics, accurate federal employment-law citations, and boardroom-ready slide decks:',
    examCompetencies: [
      { title: 'SHRM-Aligned Quantitative Metrics:', detail: 'Calculating cost-per-hire, voluntary turnover cost, and retention ROI to defend HR budget proposals.' },
      { title: 'Federal Employment-Law Rigor:', detail: 'Applying Title VII, ADA, FLSA, and FMLA compliance criteria accurately across hiring and compensation designs.' },
      { title: 'Executive Presentation Polish:', detail: 'Pairing clean data slides with comprehensive APA-cited speaker notes tailored for senior leadership.' },
    ],
    sidebarReviewQuote: '“My HRM/531 specialist helped me structure the Total Rewards matrix and Week 6 executive deck speaker notes while I worked 50-hour HR shifts.”',
    sidebarReviewAuthor: '— Elena V., Working MBA Student',
    referenceGuideTitle: 'HRM/531 Total Rewards & Retention Deck Outline (APA 7th)',
    referenceGuideLength: '1,650 Words + 14 Slides',
    referenceGuideFit: 'HRM/531 Weeks 3 & 6',
    faqs: [
      { q: 'Do you help with both HRM/531 written papers and PowerPoint decks with speaker notes?', a: 'Yes. We guide both APA 7th HR papers and slide decks complete with detailed, cited speaker notes.' },
      { q: 'Are your HRM/531 tutors familiar with SHRM metrics and U.S. EEOC regulations?', a: 'Yes. Our MBA and HR management specialists align every deliverable to current SHRM benchmarks and federal labor statutes.' },
      { q: 'Can you support Learning Team deliverables in HRM/531?', a: 'Yes, we assist with individual contributions, team charter alignment, and consolidated final editing.' },
    ],
    subpages: [
      makeSubpage('hrm-531', 'HRM/531', 'Human Capital Management', {
        slug: 'workforce-planning-audit',
        weekLabel: 'Week 2',
        title: 'HRM/531 Week 2: Strategic Workforce Planning Audit & Job Description',
        shortTitle: 'Workforce Planning Audit',
        deliverableType: 'HR Audit Paper & Competency Profile',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · SHRM Competency Model · APA 7th',
        heroSummary: 'Build a rubric-ready HRM/531 Week 2 workforce supply-demand gap audit paired with an EEOC-compliant competency job description.',
        steps: [
          'Forecast internal talent supply vs. 3-year strategic hiring demand for a selected organizational division.',
          'Draft a clear job description separating essential functions (ADA compliant) from preferred qualifications.',
          'Design a structured multi-channel sourcing and behavioral interview workflow minimizing hiring bias.',
          'Cite SHRM workforce benchmarks and UoP library HR journals in APA 7th format.',
        ],
      }),
      makeSubpage('hrm-531', 'HRM/531', 'Human Capital Management', {
        slug: 'total-rewards-compensation-matrix',
        weekLabel: 'Week 3',
        title: 'HRM/531 Week 3: Total Rewards Compensation Matrix & Pay Equity Guide',
        shortTitle: 'Total Rewards Matrix',
        deliverableType: 'Compensation Matrix & Analytical Paper',
        wordCountOrFormat: 'Matrix Table + 1,050-Word Justification',
        toolsRequired: 'Excel / Word Matrix · BLS Wage Data · APA 7th',
        heroSummary: 'Structure a competitive HRM/531 Week 3 Total Rewards package integrating base pay bands, performance incentives, healthcare benefits, and pay-equity safeguards.',
        steps: [
          'Benchmark target roles using Bureau of Labor Statistics (BLS) median salary percentiles and geographic differentials.',
          'Design internal pay grades with clear min-mid-max compa-ratios and FLSA exempt/non-exempt classifications.',
          'Pair monetary incentives with high-retention non-monetary rewards (flexibility, tuition assistance, career paths).',
          'Audit the package for Equal Pay Act compliance and present a clean APA 7th table plus strategic justification.',
        ],
      }),
      makeSubpage('hrm-531', 'HRM/531', 'Human Capital Management', {
        slug: 'performance-appraisal-rubric',
        weekLabel: 'Week 4',
        title: 'HRM/531 Week 4: 360-Degree Performance Appraisal Rubric & Coaching Plan',
        shortTitle: '360-Degree Appraisal Rubric',
        deliverableType: 'Evaluation Instrument & Implementation Memo',
        wordCountOrFormat: 'Appraisal Rubric + 1,050-Word Paper',
        toolsRequired: 'Blackboard Ultra · BARS / 360 Framework · APA 7th',
        heroSummary: 'Design a behaviorally anchored HRM/531 Week 4 360-degree performance appraisal system that reduces rater bias and links scores to employee growth.',
        steps: [
          'Define 5–6 observable core competencies using a Behaviorally Anchored Rating Scale (BARS) from 1 to 5.',
          'Specify multi-rater feedback sources (manager, peers, direct reports, self) and confidentiality safeguards.',
          'Outline rater-calibration training to eliminate halo, recency, and leniency bias.',
          'Tie appraisal outcomes directly to Individual Development Plans (IDPs) and APA 7th HR scholarship.',
        ],
      }),
      makeSubpage('hrm-531', 'HRM/531', 'Human Capital Management', {
        slug: 'retention-strategy-executive-deck',
        weekLabel: 'Week 6',
        title: 'HRM/531 Week 6: Retention & DEI Strategy Proposal + Executive Deck',
        shortTitle: 'Retention Strategy & Deck',
        deliverableType: 'Signature Proposal + PowerPoint with Speaker Notes',
        wordCountOrFormat: '12–15 Slides + 1,400-Word Speaker Notes',
        toolsRequired: 'PowerPoint · SHRM Turnover Calculator · APA 7th',
        heroSummary: 'Deliver a high-impact HRM/531 Week 6 Diversity, Equity & Retention capstone proposal backed by turnover-cost ROI calculations and polished speaker notes.',
        steps: [
          'Quantify annual voluntary turnover costs (replacement, onboarding, lost productivity) to establish executive urgency.',
          'Propose targeted retention levers spanning DEI belonging initiatives, stay interviews, and internal mobility.',
          'Create clean visual slides with 4–5 concise bullets per slide and detailed, APA-cited speaker notes underneath.',
          'Include a 12-month implementation timeline, KPI scorecard, and verified reference slide.',
        ],
      }),
    ],
  },

  // 3. LAW/531
  {
    slug: 'law-531',
    code: 'LAW/531',
    title: 'Business Law',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Law, Marketing & Health',
    citationStandard: 'APA 7th Edition + IRAC Legal Analysis',
    toolsSummary: 'IRAC Case Brief Format · UoP Law Library · APA 7th',
    heroSubcopy:
      'Struggling with IRAC legal briefs, UCC Article 2 contract enforceability, tort liability assessments, or Title VII employment compliance memos in LAW/531? Work 1-on-1 with JD and MBA business-law tutors.',
    overviewParagraph1:
      'LAW/531 (Business Law) is a 3-credit University of Phoenix graduate course covering the U.S. legal and regulatory environment of business—including alternative dispute resolution (ADR), tort liability, UCC contracts, intellectual property, employment law, and corporate governance.',
    overviewParagraph2:
      'Career Relevance: Leaders use LAW/531 frameworks to negotiate airtight vendor contracts, mitigate negligence and IP litigation exposure, and ensure ethical regulatory governance.',
    coreDeliverablesSummary:
      'ADR vs. Litigation Memo, Tort & Negligence Risk Audit, UCC Contract Enforceability Brief, Intellectual Property Audit, Title VII Compliance Case & Corporate Governance Paper',
    frameworkHeader: 'LAW/531 CORE FRAMEWORK: IRAC LEGAL REASONING FOR MANAGERS',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'I', title: 'Issue', color: 'orange', bullets: ['Pinpoint Legal Question', 'Jurisdiction & Standing', 'Dispute Triggers'] },
      { badge: 'R', title: 'Rule', color: 'amber', bullets: ['UCC / Federal Statutes', 'Common-Law Precedent', 'Regulatory Standards'] },
      { badge: 'A', title: 'Application', color: 'emerald', bullets: ['Fact-to-Element Mapping', 'Counter-Arguments', 'Liability Exposure'] },
      { badge: 'C', title: 'Conclusion', color: 'blue', bullets: ['Actionable Legal Advice', 'Risk Mitigation Controls', 'Ethical Governance'] },
    ],
    frameworkOutcome: 'Wk 1–2 ADR & Tort Risk → Wk 3–4 UCC Contracts & IP Audit → Wk 5–6 Title VII & Governance Capstone',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Jurisdiction & ADR vs. Litigation Memo', title: 'U.S. Legal System & Alternative Dispute Resolution', summary: 'Compares mediation, arbitration, and civil litigation cost/confidentiality trade-offs for commercial disputes.', subpageSlug: 'adr-litigation-strategy-memo' },
      { week: 'Week 2', deliverables: 'Tort Liability & Negligence Risk Assessment', title: 'Business Torts, Negligence & Product Liability', summary: 'Evaluates duty, breach, causation, damages, strict product liability, and corporate risk controls.' },
      { week: 'Week 3', deliverables: 'UCC Contract Enforceability Brief', title: 'Contract Formation, UCC Article 2 & Remedies', summary: 'Applies offer, acceptance, consideration, Statute of Frauds, and UCC breach remedies to real commercial cases.', subpageSlug: 'ucc-contract-enforceability-brief' },
      { week: 'Week 4', deliverables: 'Intellectual Property & Agency Audit', title: 'Patents, Trademarks, Copyrights & Trade Secrets', summary: 'Assesses IP protection strategies, infringement defenses, and fiduciary agency responsibilities.', subpageSlug: 'intellectual-property-risk-audit' },
      { week: 'Week 5', deliverables: 'Title VII & Employment Law Compliance Case', title: 'Employment Discrimination & Agency Regulation', summary: 'Analyzes disparate treatment/impact under Title VII, ADA accommodations, and whistleblower protections.' },
      { week: 'Week 6', deliverables: 'Corporate Governance & Ethics Paper + Final', title: 'Business Entities, SOX & Ethical Governance', summary: 'Compares LLC/corporate liability shields, fiduciary duties, and Sarbanes-Oxley ethical compliance frameworks.', subpageSlug: 'corporate-governance-title-vii-capstone' },
    ],
    examHeader: 'WEEK 6 LEGAL COMPLIANCE CAPSTONE & IRAC CASE EXAM',
    examMetaRight: 'STATUTORY RIGOR · IRAC LOGIC',
    examCardTitle: 'LAW/531 Final Mastery',
    examStats: [
      { metric: 'IRAC Briefs', label: 'Structured Legal Logic', color: '#FB923C' },
      { metric: 'UCC & Title VII', label: 'Core Statutory Rules', color: '#38BDF8' },
      { metric: 'Risk Controls', label: 'Executive Governance', color: '#34D399' },
    ],
    examRightTitle: 'HIGH-SCORING LAW/531 LEGAL BRIEFING WORKFLOW',
    examSteps: [
      { step: 'STEP 01', label: 'Spot Legal Issues' },
      { step: 'STEP 02', label: 'Cite Exact Statute' },
      { step: 'STEP 03', label: 'Match Case Facts' },
      { step: 'STEP 04', label: 'Weigh Defenses' },
      { step: 'STEP 05', label: 'Assess Damages' },
      { step: 'STEP 06', label: 'Compare ADR' },
      { step: 'STEP 07', label: 'Recommend Policy' },
      { step: 'STEP 08', label: 'Verify APA 7th' },
    ],
    examSummary: 'LAW/531 rubrics reward disciplined IRAC legal reasoning backed by accurate statutory rules rather than personal opinion:',
    examCompetencies: [
      { title: 'Exact Statutory & Common-Law Rules:', detail: 'Distinguishing UCC Article 2 (sale of goods) from common-law service contracts and citing accurate federal statutes.' },
      { title: 'Fact-Specific Element Application:', detail: 'Testing every legal element (e.g., duty, breach, proximate cause, damages) against the case facts.' },
      { title: 'Proactive Risk Mitigation:', detail: 'Translating legal exposure into concrete compliance checklists, contract clauses, and governance policies.' },
    ],
    sidebarReviewQuote: '“The IRAC framework walkthrough completely changed how I wrote my LAW/531 UCC contract brief and Title VII compliance paper.”',
    sidebarReviewAuthor: '— Priya S., Working MBA Student',
    referenceGuideTitle: 'LAW/531 IRAC Legal Brief & Statutory Citation Template',
    referenceGuideLength: '1,350 Words',
    referenceGuideFit: 'LAW/531 Weeks 1–6',
    faqs: [
      { q: 'Do your LAW/531 tutors teach the IRAC legal briefing method?', a: 'Yes. Every LAW/531 walkthrough structures Issue, Rule, Application, and Conclusion cleanly for maximum rubric credit.' },
      { q: 'Can you help distinguish UCC Article 2 rules from common-law contract cases?', a: 'Yes. We clarify merchant rules, battle of the forms, Statute of Frauds thresholds, and breach remedies step by step.' },
      { q: 'Do you check legal citations and APA 7th references?', a: 'Yes, we verify both case/statutory references and APA 7th Edition paper formatting.' },
    ],
    subpages: [
      makeSubpage('law-531', 'LAW/531', 'Business Law', {
        slug: 'adr-litigation-strategy-memo',
        weekLabel: 'Week 1',
        title: 'LAW/531 Week 1: Alternative Dispute Resolution (ADR) Strategy Memo',
        shortTitle: 'ADR Strategy Memo',
        deliverableType: 'Executive Legal Memorandum',
        wordCountOrFormat: '1,050 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · IRAC Framework · APA 7th',
        heroSummary: 'Compare negotiation, mediation, binding arbitration, and court litigation in your LAW/531 Week 1 ADR memo with clear corporate cost and confidentiality analysis.',
        steps: [
          'Summarize the commercial dispute facts, jurisdictional basis, and stakeholder relationship stakes.',
          'Contrast mediation, arbitration (Federal Arbitration Act), and civil trial across speed, cost, privacy, and appeal rights.',
          'Apply IRAC reasoning to recommend the optimal dispute-resolution clause for future company contracts.',
          'Format as an executive legal memo with verified statutory and peer-reviewed APA 7th references.',
        ],
      }),
      makeSubpage('law-531', 'LAW/531', 'Business Law', {
        slug: 'ucc-contract-enforceability-brief',
        weekLabel: 'Week 3',
        title: 'LAW/531 Week 3: UCC Contract Enforceability & Breach Brief',
        shortTitle: 'UCC Contract Brief',
        deliverableType: 'IRAC Case Brief',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'UCC Article 2 · Common Law Contracts · APA 7th',
        heroSummary: 'Analyze offer, acceptance, consideration, Statute of Frauds, and damages in your LAW/531 Week 3 UCC contract enforceability brief.',
        steps: [
          'Determine whether the transaction involves the sale of goods (UCC Article 2) or services/real estate (Common Law).',
          'Test all four formation elements plus enforceability defenses (Statute of Frauds, misrepresentation, unconscionability).',
          'Evaluate compensatory, consequential, and specific-performance remedies available to the non-breaching party.',
          'Present structured IRAC headings with exact UCC section citations and APA 7th references.',
        ],
      }),
      makeSubpage('law-531', 'LAW/531', 'Business Law', {
        slug: 'intellectual-property-risk-audit',
        weekLabel: 'Week 4',
        title: 'LAW/531 Week 4: Intellectual Property (Patent, Trademark & Trade Secret) Audit',
        shortTitle: 'IP Protection Audit',
        deliverableType: 'Corporate IP Audit Paper',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'USPTO / Lanham Act / DTSA · APA 7th',
        heroSummary: 'Protect brand assets, proprietary algorithms, and inventions in your LAW/531 Week 4 Intellectual Property risk audit.',
        steps: [
          'Inventory the company’s intangible assets across patents, trademarks (Lanham Act), copyrights, and trade secrets (DTSA).',
          'Evaluate registration timelines, duration of protection, and infringement remedies for each asset class.',
          'Recommend NDA, non-solicitation, and digital access policies to prevent trade-secret misappropriation.',
          'Verify statutory citations and peer-reviewed business-law sources in APA 7th format.',
        ],
      }),
      makeSubpage('law-531', 'LAW/531', 'Business Law', {
        slug: 'corporate-governance-title-vii-capstone',
        weekLabel: 'Week 6',
        title: 'LAW/531 Week 6: Title VII Compliance & Corporate Governance Capstone',
        shortTitle: 'Governance & Title VII Paper',
        deliverableType: 'Signature Legal & Ethics Paper',
        wordCountOrFormat: '1,400–1,750 Words · APA 7th',
        toolsRequired: 'Title VII / Sarbanes-Oxley · IRAC · APA 7th',
        heroSummary: 'Synthesize employment discrimination compliance, fiduciary duty of care/loyalty, and SOX governance controls in your LAW/531 Week 6 capstone.',
        steps: [
          'Assess Title VII disparate-treatment and disparate-impact exposure plus EEOC administrative procedures.',
          'Compare liability shields and governance rules across LLCs, S-Corps, and C-Corps.',
          'Evaluate director fiduciary duties (Business Judgment Rule) and Sarbanes-Oxley internal control mandates.',
          'Deliver an executive compliance roadmap formatted to exact APA 7th Edition standards.',
        ],
      }),
    ],
  },

  // 4. ECO/561
  {
    slug: 'eco-561',
    code: 'ECO/561',
    title: 'Managerial Economics',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Finance & Accounting',
    citationStandard: 'APA 7th Edition + FRED Macroeconomic Data',
    toolsSummary: 'McGraw-Hill Connect · St. Louis FRED Data · Excel · APA 7th',
    heroSubcopy:
      'Need help with ECO/561 supply-demand equilibrium shifts, price elasticity pricing cases, market-structure analysis, and Federal Reserve policy briefings? Work 1-on-1 with economics tutors.',
    overviewParagraph1:
      'ECO/561 (Managerial Economics) applies microeconomic demand, elasticity, cost curves, and market-structure theory alongside macroeconomic GDP, inflation, unemployment, and Federal Reserve monetary policy to real corporate decisions.',
    overviewParagraph2:
      'Career Relevance: Managers apply ECO/561 models to optimize product pricing, forecast input-cost inflation, navigate interest-rate cycles, and benchmark industry competition.',
    coreDeliverablesSummary:
      'Supply & Demand Equilibrium Analysis, Price Elasticity Pricing Case, Market Structure Evaluation, Macroeconomic FRED Policy Briefing, Global Trade Assessment & Connect Labs',
    frameworkHeader: 'ECO/561 CORE FRAMEWORK: MICRO & MACRO MANAGERIAL ECONOMICS',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'E', title: 'Elasticity', color: 'orange', bullets: ['Price Elasticity (PED)', 'Revenue Optimization', 'Cross & Income Elasticity'] },
      { badge: 'M', title: 'Market Models', color: 'amber', bullets: ['Perfect Competition', 'Oligopoly & Game Theory', 'Monopoly MR = MC'] },
      { badge: 'G', title: 'Macro Cycles', color: 'emerald', bullets: ['Real GDP & CPI Trends', 'St. Louis FRED Charts', 'Labor Market Dynamics'] },
      { badge: 'F', title: 'Fed & Trade', color: 'blue', bullets: ['Monetary Rate Tools', 'Fiscal Policy Trade-Offs', 'FX & Tariff Impacts'] },
    ],
    frameworkOutcome: 'Wk 1–2 Elasticity & Pricing → Wk 3–4 Market Structures → Wk 5–6 Fed Policy & Global Trade Briefing',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Supply & Demand Shift Case + Connect Lab', title: 'Market Equilibrium & Opportunity Cost', summary: 'Distinguishes movements along curves from structural shifts in supply and demand for real industries.' },
      { week: 'Week 2', deliverables: 'Price Elasticity & Revenue Pricing Case', title: 'Elasticity & Marginal Revenue Analysis', summary: 'Calculates midpoint price elasticity of demand to advise whether price hikes increase or reduce total revenue.', subpageSlug: 'price-elasticity-pricing-case' },
      { week: 'Week 3', deliverables: 'Production Costs & Economies of Scale Lab', title: 'Cost Curves, Marginal Cost & Break-Even', summary: 'Evaluates fixed vs. variable costs, diminishing marginal returns, and optimal output where MR = MC.' },
      { week: 'Week 4', deliverables: 'Market Structure Evaluation Paper', title: 'Competition, Oligopoly & Monopoly Strategy', summary: 'Classifies a target firm’s market structure, pricing power, barriers to entry, and game-theory rivalry.', subpageSlug: 'market-structure-evaluation' },
      { week: 'Week 5', deliverables: 'FRED Macroeconomic Indicators Briefing', title: 'GDP, Inflation, Unemployment & Business Cycles', summary: 'Pulls live St. Louis FRED macroeconomic series to evaluate recession/expansion risks on corporate demand.', subpageSlug: 'fred-macroeconomic-policy-briefing' },
      { week: 'Week 6', deliverables: 'Monetary/Fiscal Policy & Global Trade Paper', title: 'Federal Reserve Policy & International Trade', summary: 'Synthesizes Federal Reserve interest-rate decisions, fiscal stimulus, and exchange-rate trade impacts.', subpageSlug: 'global-trade-fed-policy-capstone' },
    ],
    examHeader: 'WEEK 6 MACROECONOMIC BRIEFING & CONNECT EXAM PREP',
    examMetaRight: 'LIVE FRED DATA · MR = MC LOGIC',
    examCardTitle: 'ECO/561 Final Mastery',
    examStats: [
      { metric: 'PED & MR=MC', label: 'Micro Formulas', color: '#FB923C' },
      { metric: 'FRED Charts', label: 'GDP, CPI & Rates', color: '#38BDF8' },
      { metric: 'Connect Labs', label: 'Timed Graph Prep', color: '#34D399' },
    ],
    examRightTitle: 'HIGH-SCORING ECO/561 ANALYSIS WORKFLOW',
    examSteps: [
      { step: 'STEP 01', label: 'Map Curve Shifts' },
      { step: 'STEP 02', label: 'Compute Midpoint' },
      { step: 'STEP 03', label: 'Solve MR = MC' },
      { step: 'STEP 04', label: 'Audit Barriers' },
      { step: 'STEP 05', label: 'Pull FRED Data' },
      { step: 'STEP 06', label: 'Track Fed Rates' },
      { step: 'STEP 07', label: 'Model FX Risk' },
      { step: 'STEP 08', label: 'Cite APA 7th' },
    ],
    examSummary: 'ECO/561 assessments combine quantitative microeconomics graphing with live macroeconomic interpretation:',
    examCompetencies: [
      { title: 'Elasticity & Marginal Profit Math:', detail: 'Computing midpoint elasticity and identifying profit-maximizing output where marginal revenue equals marginal cost.' },
      { title: 'Live Macroeconomic Data Evidence:', detail: 'Citing verified St. Louis FRED GDP, CPI, and Federal Funds Rate trends in executive policy briefings.' },
      { title: 'Strategic Pricing & Trade Decisions:', detail: 'Translating market-structure constraints and Fed rate cycles into actionable corporate pricing strategy.' },
    ],
    sidebarReviewQuote: '“My ECO/561 tutor made elasticity math and St. Louis FRED data charts click in one evening session.”',
    sidebarReviewAuthor: '— Jordan K., Working MBA Student',
    referenceGuideTitle: 'ECO/561 Micro & Macro Formulas + FRED Citation Guide',
    referenceGuideLength: '1,400 Words',
    referenceGuideFit: 'ECO/561 Weeks 2–6',
    faqs: [
      { q: 'Do you help with McGraw-Hill Connect interactive graphs in ECO/561?', a: 'Yes. We walk through supply/demand shifts, MR = MC graphs, and elasticity problem sets live.' },
      { q: 'Can you help pull and cite St. Louis FRED macroeconomic charts in APA 7th?', a: 'Yes. We show you how to source live GDP, CPI, and unemployment series from FRED and format citations properly.' },
      { q: 'Do you cover both microeconomics and macroeconomics papers in ECO/561?', a: 'Yes, across all 6 weeks from Week 2 pricing elasticity to Week 6 Fed & global trade briefings.' },
    ],
    subpages: [
      makeSubpage('eco-561', 'ECO/561', 'Managerial Economics', {
        slug: 'price-elasticity-pricing-case',
        weekLabel: 'Week 2',
        title: 'ECO/561 Week 2: Price Elasticity of Demand & Pricing Strategy Case',
        shortTitle: 'Price Elasticity Pricing Case',
        deliverableType: 'Quantitative Pricing Case Paper',
        wordCountOrFormat: '1,050 Words + Elasticity Math · APA 7th',
        toolsRequired: 'Excel · Midpoint Elasticity Formula · APA 7th',
        heroSummary: 'Master midpoint price elasticity calculations and defend revenue-maximizing pricing decisions in your ECO/561 Week 2 case paper.',
        steps: [
          'Calculate exact midpoint price elasticity of demand (PED) using percentage change in quantity over percentage change in price.',
          'Classify demand as elastic (|PED| > 1), unit elastic, or inelastic (|PED| < 1) based on substitute availability.',
          'Demonstrate mathematically how a proposed price adjustment shifts total revenue and gross margin.',
          'Recommend tiered or bundle pricing actions supported by peer-reviewed economic citations in APA 7th.',
        ],
      }),
      makeSubpage('eco-561', 'ECO/561', 'Managerial Economics', {
        slug: 'market-structure-evaluation',
        weekLabel: 'Week 4',
        title: 'ECO/561 Week 4: Market Structure Evaluation (Oligopoly, Monopoly & Competition)',
        shortTitle: 'Market Structure Evaluation',
        deliverableType: 'Industry Structure Analysis Paper',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · HHI / Concentration Ratios · APA 7th',
        heroSummary: 'Diagnose industry concentration, barriers to entry, and MR = MC pricing power in your ECO/561 Week 4 market structure evaluation.',
        steps: [
          'Select a real publicly traded company and measure industry concentration (CR4 or Herfindahl-Hirschman Index).',
          'Classify the market structure (perfect competition, monopolistic competition, oligopoly, or monopoly) using clear evidence.',
          'Analyze pricing strategy, product differentiation, non-price competition, and potential regulatory antitrust risks.',
          'Recommend long-run profitability strategies backed by scholarly APA 7th references.',
        ],
      }),
      makeSubpage('eco-561', 'ECO/561', 'Managerial Economics', {
        slug: 'fred-macroeconomic-policy-briefing',
        weekLabel: 'Week 5',
        title: 'ECO/561 Week 5: St. Louis FRED Macroeconomic Indicators Executive Briefing',
        shortTitle: 'FRED Macroeconomic Briefing',
        deliverableType: 'Data-Driven Executive Briefing',
        wordCountOrFormat: '1,050–1,400 Words + FRED Charts',
        toolsRequired: 'St. Louis FRED · Excel Charts · APA 7th',
        heroSummary: 'Analyze real GDP growth, CPI inflation, unemployment, and Federal Funds Rate trends using live FRED data in ECO/561 Week 5.',
        steps: [
          'Download 5-year historical series for Real GDP, CPI inflation, and U-3 unemployment from St. Louis FRED.',
          'Embed clean, properly labeled APA 7th figures showing inflection points across the business cycle.',
          'Evaluate how inflation and consumer-spending shifts affect your target company’s revenue and input costs.',
          'Conclude with treasury, inventory, and hiring recommendations aligned to the macro outlook.',
        ],
      }),
      makeSubpage('eco-561', 'ECO/561', 'Managerial Economics', {
        slug: 'global-trade-fed-policy-capstone',
        weekLabel: 'Week 6',
        title: 'ECO/561 Week 6: Monetary/Fiscal Policy & Global Trade Impact Capstone',
        shortTitle: 'Fed Policy & Global Trade',
        deliverableType: 'Signature Macroeconomic Capstone',
        wordCountOrFormat: '1,400–1,750 Words · APA 7th',
        toolsRequired: 'Federal Reserve Releases · FRED · APA 7th',
        heroSummary: 'Evaluate Federal Reserve monetary policy, fiscal stimulus trade-offs, and global trade/tariff impacts in your ECO/561 Week 6 capstone.',
        steps: [
          'Contrast expansionary vs. contractionary monetary tools (Fed Funds Rate, open market operations) and fiscal policy levers.',
          'Assess how interest-rate changes alter corporate borrowing costs, capital expenditures, and exchange rates.',
          'Analyze comparative advantage, tariffs, and supply-chain currency hedging for a multinational enterprise.',
          'Verify all FRED data tables and peer-reviewed economics citations in strict APA 7th Edition.',
        ],
      }),
    ],
  },

  // 5. QNT/561
  {
    slug: 'qnt-561',
    code: 'QNT/561',
    title: 'Applied Business Research & Statistics',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Quant & Operations',
    citationStandard: 'APA 7th Statistical Tables & Reporting',
    toolsSummary: 'Excel Data Analysis · SPSS / StatCrunch · APA 7th Tables',
    heroSubcopy:
      'Working through QNT/561 null/alternative hypotheses, t-tests, one-way ANOVA, Chi-Square tables, and multiple regression reports? Get 1-on-1 statistical tutoring aligned to University of Phoenix rubrics.',
    overviewParagraph1:
      'QNT/561 (Applied Business Research & Statistics) trains University of Phoenix graduate learners to design rigorous empirical business studies, select unbiased sampling methods, execute inferential hypothesis tests, and defend data-backed executive decisions.',
    overviewParagraph2:
      'Career Relevance: Analysts and executives rely on QNT/561 hypothesis testing and regression diagnostics to validate marketing A/B tests, quality audits, and financial forecasts.',
    coreDeliverablesSummary:
      'Business Problem & Hypothesis Design, Sampling & Survey Methodology, t-Tests / ANOVA / Chi-Square Output Tables, Multiple Regression Analysis & Final Executive Research Report',
    frameworkHeader: 'QNT/561 CORE FRAMEWORK: INFERENTIAL HYPOTHESIS TESTING PIPELINE',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'H', title: 'Hypotheses', color: 'orange', bullets: ['Null (H₀) & Alt (H₁)', 'Alpha = 0.05 Threshold', 'Type I & II Error Risk'] },
      { badge: 'S', title: 'Sampling', color: 'amber', bullets: ['Random vs. Stratified', 'Scale Measurement Levels', 'Survey Bias Controls'] },
      { badge: 'T', title: 'Inferential', color: 'emerald', bullets: ['1- & 2-Sample t-Tests', 'One-Way ANOVA (F-Stat)', 'Chi-Square Independence'] },
      { badge: 'R', title: 'Regression', color: 'blue', bullets: ['Multiple Predictors', 'Adjusted R² & VIF', 'APA 7th Stat Tables'] },
    ],
    frameworkOutcome: 'Wk 1–2 Problem & Sampling → Wk 3–4 t-Tests, ANOVA & Chi-Square → Wk 5–6 Multiple Regression Report',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Business Research Problem & Hypotheses', title: 'Research Design & Hypothesis Formulation', summary: 'Translates an organizational problem into testable null (H₀) and alternative (H₁) hypotheses with measurable variables.', subpageSlug: 'research-problem-hypotheses-design' },
      { week: 'Week 2', deliverables: 'Sampling Design & Survey Instrument Plan', title: 'Measurement Scales & Sampling Methodology', summary: 'Selects nominal/ordinal/interval/ratio scales, sample sizes, and safeguards against non-response bias.' },
      { week: 'Week 3', deliverables: 'One-Sample & Two-Sample t-Test Lab', title: 'Parametric Means Testing & p-Values', summary: 'Executes t-tests in Excel/SPSS and interprets exact p-values against α = 0.05 to reject or fail to reject H₀.', subpageSlug: 't-test-hypothesis-analysis' },
      { week: 'Week 4', deliverables: 'One-Way ANOVA & Chi-Square Output Lab', title: 'Multi-Group Variance & Categorical Testing', summary: 'Compares three or more business groups via ANOVA F-statistics and tests categorical independence via Chi-Square.', subpageSlug: 'anova-chi-square-lab' },
      { week: 'Week 5', deliverables: 'Multiple Regression & Diagnostics Workbook', title: 'Correlation & Multiple Linear Regression', summary: 'Evaluates multivariate predictors, Adjusted R², multicollinearity, and residual diagnostics in Excel/SPSS.' },
      { week: 'Week 6', deliverables: 'Final Executive Research Report & Exam', title: 'Applied Research Synthesis & Decision Defense', summary: 'Presents a complete APA 7th empirical research report with formatted statistical tables and executive action items.', subpageSlug: 'multiple-regression-research-report' },
    ],
    examHeader: 'WEEK 6 EMPIRICAL RESEARCH REPORT & STATISTICAL AUDIT',
    examMetaRight: 'ALPHA = 0.05 · APA STAT TABLES',
    examCardTitle: 'QNT/561 Research Rigor',
    examStats: [
      { metric: 'p < 0.05', label: 'Exact Decision Logic', color: '#FB923C' },
      { metric: 'Excel / SPSS', label: 'Verified Outputs', color: '#38BDF8' },
      { metric: 'APA Tables', label: 'Publication Format', color: '#34D399' },
    ],
    examRightTitle: 'QNT/561 INFERENTIAL TESTING CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'State H₀ & H₁' },
      { step: 'STEP 02', label: 'Check Scale Type' },
      { step: 'STEP 03', label: 'Pick Right Test' },
      { step: 'STEP 04', label: 'Run Excel/SPSS' },
      { step: 'STEP 05', label: 'Compare p vs α' },
      { step: 'STEP 06', label: 'Check Effect Size' },
      { step: 'STEP 07', label: 'Format APA Table' },
      { step: 'STEP 08', label: 'Defend Strategy' },
    ],
    examSummary: 'QNT/561 evaluators verify that you choose the right statistical test for your data level and report results cleanly:',
    examCompetencies: [
      { title: 'Correct Test Selection:', detail: 'Matching continuous vs. categorical variables to t-tests, ANOVA, Chi-Square, or multiple regression without mismatch.' },
      { title: 'Exact p-Value Interpretation:', detail: 'Using precise statistical language (“reject” vs. “fail to reject” H₀) rather than claiming absolute proof.' },
      { title: 'APA 7th Statistical Tables:', detail: 'Converting raw Excel or SPSS output screenshots into crisp, publication-grade APA 7th tables.' },
    ],
    sidebarReviewQuote: '“My QNT/561 tutor turned raw SPSS ANOVA and regression outputs into clear APA 7th tables and plain-English findings.”',
    sidebarReviewAuthor: '— David L., Working MBA Student',
    referenceGuideTitle: 'QNT/561 Statistical Test Selection & APA 7th Table Guide',
    referenceGuideLength: '1,500 Words',
    referenceGuideFit: 'QNT/561 Weeks 3–6',
    faqs: [
      { q: 'Can you help run tests in Excel Data Analysis, SPSS, or StatCrunch for QNT/561?', a: 'Yes. Our statistics tutors work fluently in Excel ToolPak, IBM SPSS, StatCrunch, and R.' },
      { q: 'Will you help format raw statistical outputs into APA 7th Edition tables?', a: 'Yes. We guide you on converting software outputs into clean APA 7th tables with exact F, t, df, and p reporting.' },
      { q: 'Can you review my Week 6 Executive Research Report before submission?', a: 'Yes—share your dataset, output, and draft for a complete rubric and statistical audit.' },
    ],
    subpages: [
      makeSubpage('qnt-561', 'QNT/561', 'Applied Business Research & Statistics', {
        slug: 'research-problem-hypotheses-design',
        weekLabel: 'Week 1',
        title: 'QNT/561 Week 1: Business Problem Statement & Hypothesis Design',
        shortTitle: 'Problem & Hypothesis Design',
        deliverableType: 'Research Proposal Foundation',
        wordCountOrFormat: '1,050 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · UoP Library · APA 7th',
        heroSummary: 'Frame a testable QNT/561 Week 1 business problem statement with crisp null (H₀) and alternative (H₁) hypotheses and measurable variables.',
        steps: [
          'Define a narrow, quantifiable organizational performance gap (e.g., churn rate, cycle time, conversion rate).',
          'Specify independent, dependent, and control variables along with their exact measurement scales.',
          'Write mathematically paired null (H₀) and alternative (H₁) hypotheses and justify α = 0.05.',
          'Document ethical data-privacy safeguards and cite scholarly research-design literature in APA 7th.',
        ],
      }),
      makeSubpage('qnt-561', 'QNT/561', 'Applied Business Research & Statistics', {
        slug: 't-test-hypothesis-analysis',
        weekLabel: 'Week 3',
        title: 'QNT/561 Week 3: One-Sample & Two-Sample t-Test Analysis Lab',
        shortTitle: 't-Test Hypothesis Analysis',
        deliverableType: 'Statistical Output & Interpretation Paper',
        wordCountOrFormat: 'Excel/SPSS File + 700-Word Paper',
        toolsRequired: 'Excel ToolPak / SPSS · APA 7th Tables',
        heroSummary: 'Execute independent, paired, and one-sample t-tests accurately in QNT/561 Week 3 and report exact p-values and business conclusions.',
        steps: [
          'Check normality and equal-variance assumptions (Levene’s test or F-test) before selecting the t-test variant.',
          'Run the test in Excel ToolPak or SPSS and verify one-tailed vs. two-tailed p-values.',
          'State the formal statistical decision against α = 0.05 and calculate practical mean difference.',
          'Format the results in an APA 7th summary table with managerial recommendations.',
        ],
      }),
      makeSubpage('qnt-561', 'QNT/561', 'Applied Business Research & Statistics', {
        slug: 'anova-chi-square-lab',
        weekLabel: 'Week 4',
        title: 'QNT/561 Week 4: One-Way ANOVA & Chi-Square Output Tables',
        shortTitle: 'ANOVA & Chi-Square Lab',
        deliverableType: 'Multi-Group Statistical Lab',
        wordCountOrFormat: 'Excel/SPSS Output + 850-Word Report',
        toolsRequired: 'Excel ToolPak / SPSS · APA 7th Tables',
        heroSummary: 'Run one-way ANOVA F-tests and Chi-Square tests of independence in QNT/561 Week 4 with crystal-clear APA 7th statistical tables.',
        steps: [
          'Organize multi-group business metrics cleanly for One-Way ANOVA and cross-tabulate categorical counts for Chi-Square.',
          'Compute F-statistic, degrees of freedom, and exact p-values, noting post-hoc pairwise differences where significant.',
          'Verify expected cell counts (≥ 5) in Chi-Square contingency tables to protect validity.',
          'Present clean APA 7th tables and explain what statistically significant group differences mean operationally.',
        ],
      }),
      makeSubpage('qnt-561', 'QNT/561', 'Applied Business Research & Statistics', {
        slug: 'multiple-regression-research-report',
        weekLabel: 'Week 6',
        title: 'QNT/561 Week 6: Multiple Regression & Final Executive Research Report',
        shortTitle: 'Multiple Regression Report',
        deliverableType: 'Signature Empirical Research Report',
        wordCountOrFormat: '1,400–1,800 Words + Regression Workbook',
        toolsRequired: 'Excel ToolPak / SPSS · APA 7th Tables',
        heroSummary: 'Complete your QNT/561 Week 6 multiple regression analysis and final executive research report with validated Adjusted R², p-values, and decision recommendations.',
        steps: [
          'Run multiple linear regression with 2–4 business predictors and inspect overall ANOVA F-significance.',
          'Evaluate individual predictor t-stats, p-values, Adjusted R², and potential multicollinearity.',
          'Translate regression coefficients into actionable dollar or percentage forecasts for leadership.',
          'Compile the full APA 7th executive research report including methodology, limitations, and formatted tables.',
        ],
      }),
    ],
  },

  // 6. ACC/561
  {
    slug: 'acc-561',
    code: 'ACC/561',
    title: 'Accounting',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Finance & Accounting',
    citationStandard: 'GAAP Standards + APA 7th Memos',
    toolsSummary: 'WileyPLUS · Excel Accounting Templates · GAAP · APA 7th',
    heroSubcopy:
      'Stuck on ACC/561 WileyPLUS journal entries, financial statement vertical/horizontal analysis, Cost-Volume-Profit (CVP) break-even models, or flexible budget variance memos? Work with CPA & MBA accounting tutors.',
    overviewParagraph1:
      'ACC/561 (Accounting) is a 3-credit University of Phoenix graduate course uniting financial accounting (GAAP statements, ratio interpretation, Sarbanes-Oxley controls) with managerial accounting (cost behavior, CVP break-even, master budgeting, and variance analysis).',
    overviewParagraph2:
      'Career Relevance: Leaders use ACC/561 statements and variance reports to manage departmental P&Ls, price products above contribution margin, and safeguard internal financial controls.',
    coreDeliverablesSummary:
      'Financial Statement Horizontal/Vertical Analysis, WileyPLUS Weekly Labs, CVP Break-Even Model, Master Operating Budget, Flexible Budget Variance Report & SOX Control Memo',
    frameworkHeader: 'ACC/561 CORE FRAMEWORK: FINANCIAL & MANAGERIAL ACCOUNTING',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'G', title: 'GAAP Statements', color: 'orange', bullets: ['Income & Balance Sheet', 'Cash Flow Reconciliation', 'Horizontal/Vertical %'] },
      { badge: 'C', title: 'CVP & Costs', color: 'amber', bullets: ['Fixed vs. Variable Mix', 'Contribution Margin', 'Break-Even Units & $'] },
      { badge: 'B', title: 'Budgeting', color: 'emerald', bullets: ['Sales & Production Plans', 'Cash Budget Forecasts', 'Flexible Variance Audit'] },
      { badge: 'S', title: 'SOX Controls', color: 'blue', bullets: ['Segregation of Duties', 'Fraud Triangle Risks', 'Audit Committee Memo'] },
    ],
    frameworkOutcome: 'Wk 1–2 GAAP Statements → Wk 3–4 CVP Break-Even & Budgets → Wk 5–6 Flexible Variances & SOX Memo',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'GAAP Equation, Debits/Credits & WileyPLUS', title: 'Accounting Principles & Transaction Cycle', summary: 'Covers GAAP accruals, adjusting journal entries, and the linkage across all four core financial statements.' },
      { week: 'Week 2', deliverables: 'Financial Statement Horizontal/Vertical Analysis', title: 'Interpreting GAAP Financial Statements', summary: 'Performs multi-year horizontal/vertical analysis and liquidity/profitability benchmarking on a real public company.', subpageSlug: 'financial-statement-analysis' },
      { week: 'Week 3', deliverables: 'CVP Break-Even & Contribution Margin Model', title: 'Cost Behavior & Cost-Volume-Profit (CVP)', summary: 'Builds dynamic Excel break-even units, margin of safety, and target-profit pricing sensitivity tables.', subpageSlug: 'cvp-break-even-analysis' },
      { week: 'Week 4', deliverables: 'Master Operating & Cash Budget Workbook', title: 'Master Budgeting & Incremental Decisions', summary: 'Constructs linked sales, production, direct-labor, and quarterly cash budgets in Microsoft Excel.', subpageSlug: 'master-operating-budget-lab' },
      { week: 'Week 5', deliverables: 'Flexible Budget Variance Report', title: 'Standard Costing & Performance Variances', summary: 'Separates price vs. quantity variances for direct materials, labor, and overhead with favorable/unfavorable explanations.' },
      { week: 'Week 6', deliverables: 'SOX Internal Control Memo & Final Exam', title: 'Internal Controls, Ethics & Managerial Synthesis', summary: 'Diagnoses internal-control weaknesses under Sarbanes-Oxley (SOX) and prepares for the ACC/561 final exam.', subpageSlug: 'flexible-variance-sox-memo' },
    ],
    examHeader: 'WEEK 6 VARIANCE AUDIT, SOX MEMO & WILEYPLUS FINAL',
    examMetaRight: 'GAAP ACCURACY · FORMULA EXCEL',
    examCardTitle: 'ACC/561 Final Mastery',
    examStats: [
      { metric: 'GAAP / IFRS', label: 'Statement Accuracy', color: '#FB923C' },
      { metric: 'CVP & Variances', label: 'Exact Cost Math', color: '#38BDF8' },
      { metric: 'WileyPLUS', label: 'Step-by-Step Drills', color: '#34D399' },
    ],
    examRightTitle: 'ACC/561 ACCOUNTING RUBRIC CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Balance A = L+E' },
      { step: 'STEP 02', label: 'Check Cash Flows' },
      { step: 'STEP 03', label: 'Calc CM Ratio' },
      { step: 'STEP 04', label: 'Solve Break-Even' },
      { step: 'STEP 05', label: 'Link Cash Budget' },
      { step: 'STEP 06', label: 'Split Price/Qty' },
      { step: 'STEP 07', label: 'Audit SOX Risk' },
      { step: 'STEP 08', label: 'Write Exec Memo' },
    ],
    examSummary: 'ACC/561 graders check exact debit/credit reconciliation, formula-linked budgets, and clear variance explanations for non-accountants:',
    examCompetencies: [
      { title: 'Clean GAAP Statement Reconciliation:', detail: 'Connecting net income, retained earnings, balance sheet accounts, and operating cash flows accurately.' },
      { title: 'Managerial Cost & Variance Precision:', detail: 'Labeling every material, labor, and flexible-budget variance accurately as Favorable (F) or Unfavorable (U).' },
      { title: 'Executive Financial Communication:', detail: 'Explaining accounting trends and SOX internal controls in concise boardroom memos.' },
    ],
    sidebarReviewQuote: '“WileyPLUS journal entries and flexible budget variances were tripping me up until my ACC/561 tutor explained every formula cleanly.”',
    sidebarReviewAuthor: '— Rachel M., Working MBA Student',
    referenceGuideTitle: 'ACC/561 CVP, Budget & Variance Formula Cheat Sheet',
    referenceGuideLength: '1,300 Words + Formulas',
    referenceGuideFit: 'ACC/561 Weeks 2–6',
    faqs: [
      { q: 'Do you help with WileyPLUS weekly exercises in ACC/561?', a: 'Yes. We walk through WileyPLUS journal entries, trial balances, CVP problems, and budget schedules step by step.' },
      { q: 'Can you review my Excel Master Budget and Flexible Variance workbook?', a: 'Yes—our CPA/MBA tutors check every cell formula, cash-balance link, and favorable/unfavorable variance label.' },
      { q: 'Do you help non-accounting MBA students understand GAAP statements from scratch?', a: 'Absolutely. Most ACC/561 learners are working managers from non-finance roles, and we explain every concept clearly.' },
    ],
    subpages: [
      makeSubpage('acc-561', 'ACC/561', 'Accounting', {
        slug: 'financial-statement-analysis',
        weekLabel: 'Week 2',
        title: 'ACC/561 Week 2: Balance Sheet, Income Statement & Cash Flow Analysis',
        shortTitle: 'Financial Statement Analysis',
        deliverableType: 'Excel Ratio Workbook + Executive Memo',
        wordCountOrFormat: 'Excel Model + 1,050-Word Memo',
        toolsRequired: 'SEC 10-K · Excel · GAAP · APA 7th',
        heroSummary: 'Perform accurate horizontal and vertical GAAP statement analysis for your ACC/561 Week 2 corporate accounting report.',
        steps: [
          'Pull 2–3 years of audited Income Statement, Balance Sheet, and Cash Flow figures from the target company’s 10-K.',
          'Compute dynamic vertical (% of sales / total assets) and horizontal (YoY % change) Excel columns.',
          'Evaluate liquidity (current ratio), solvency (debt-to-equity), and profitability (gross/net margin) trends.',
          'Summarize financial health and red flags in a clean APA 7th executive memo.',
        ],
      }),
      makeSubpage('acc-561', 'ACC/561', 'Accounting', {
        slug: 'cvp-break-even-analysis',
        weekLabel: 'Week 3',
        title: 'ACC/561 Week 3: Cost-Volume-Profit (CVP) Break-Even Analysis',
        shortTitle: 'CVP Break-Even Analysis',
        deliverableType: 'Excel Cost Model & Decision Brief',
        wordCountOrFormat: 'Excel CVP Tab + 700-Word Brief',
        toolsRequired: 'Microsoft Excel · WileyPLUS · APA 7th',
        heroSummary: 'Calculate unit contribution margin, break-even sales, margin of safety, and target-profit volumes accurately for ACC/561 Week 3.',
        steps: [
          'Classify all departmental costs cleanly into fixed vs. variable categories.',
          'Build dynamic Excel cells for Contribution Margin per Unit, CM Ratio, Break-Even Units, and Break-Even Dollars.',
          'Run sensitivity scenarios showing how a 10% price change or supplier cost hike shifts break-even volume.',
          'Write a managerial pricing recommendation explaining operating leverage and margin of safety.',
        ],
      }),
      makeSubpage('acc-561', 'ACC/561', 'Accounting', {
        slug: 'master-operating-budget-lab',
        weekLabel: 'Week 4',
        title: 'ACC/561 Week 4: Master Operating & Quarterly Cash Budget Lab',
        shortTitle: 'Master Operating Budget',
        deliverableType: 'Linked Excel Budget Workbook',
        wordCountOrFormat: 'Multi-Tab Excel Budget + Memo',
        toolsRequired: 'Microsoft Excel · WileyPLUS Templates',
        heroSummary: 'Link your ACC/561 Week 4 sales, production, direct-materials, labor, and cash budgets dynamically so every quarter reconciles cleanly.',
        steps: [
          'Start with the quarterly Sales Budget and link Accounts Receivable collection timing into the Cash Receipts schedule.',
          'Build Production, Direct Materials, Direct Labor, and Manufacturing Overhead schedules using cell references.',
          'Reconcile ending cash balances against minimum cash requirements and short-term credit-line borrowing.',
          'Document budget assumptions and working-capital insights in a concise executive summary.',
        ],
      }),
      makeSubpage('acc-561', 'ACC/561', 'Accounting', {
        slug: 'flexible-variance-sox-memo',
        weekLabel: 'Week 6',
        title: 'ACC/561 Week 6: Flexible Budget Variance Report & SOX Control Memo',
        shortTitle: 'Variance & SOX Control Memo',
        deliverableType: 'Variance Workbook + Governance Memo',
        wordCountOrFormat: 'Variance Schedule + 1,050-Word Memo',
        toolsRequired: 'Excel · Sarbanes-Oxley (SOX) · APA 7th',
        heroSummary: 'Separate activity vs. spending variances and design Sarbanes-Oxley (SOX) internal controls for your ACC/561 Week 6 capstone memo.',
        steps: [
          'Flex the static budget to actual output volume to isolate true spending/efficiency variances from volume changes.',
          'Label every variance accurately as Favorable (F) or Unfavorable (U) and diagnose operational root causes.',
          'Identify internal-control vulnerabilities using the Fraud Triangle and Sarbanes-Oxley Section 404 principles.',
          'Present clear segregation-of-duties and audit controls in strict APA 7th memo format.',
        ],
      }),
    ],
  },

  // 7. OPS/571
  {
    slug: 'ops-571',
    code: 'OPS/571',
    title: 'Operations Management',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Quant & Operations',
    citationStandard: 'APA 7th Edition + Process Flow Diagrams',
    toolsSummary: 'Excel QM / Solver · Visio / Lucidchart · DMAIC Templates · APA 7th',
    heroSubcopy:
      'Navigating OPS/571 swimlane process flowcharts, Lean Six Sigma DMAIC audits, SPC control charts, and EOQ inventory optimization models? Partner with an operations & supply-chain MBA specialist.',
    overviewParagraph1:
      'OPS/571 (Operations Management) examines process design, bottleneck capacity planning, Lean Six Sigma quality management, Statistical Process Control (SPC), and global supply-chain inventory optimization across service and manufacturing enterprises.',
    overviewParagraph2:
      'Career Relevance: Operations managers apply OPS/571 frameworks directly to cut lead times, reduce defect rates, lower holding costs via EOQ, and harden supply-chain resilience.',
    coreDeliverablesSummary:
      'Process Flowchart & Bottleneck Audit, Lean Six Sigma DMAIC Quality Report, SPC Control Charts, Supply Chain Risk Plan & EOQ Inventory Optimization Model',
    frameworkHeader: 'OPS/571 CORE FRAMEWORK: LEAN SIX SIGMA & SUPPLY CHAIN OPS',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'P', title: 'Process Design', color: 'orange', bullets: ['Swimlane Flowcharts', 'Cycle Time & Takt Time', 'Bottleneck Utilization'] },
      { badge: 'D', title: 'DMAIC Quality', color: 'amber', bullets: ['Define & Measure CTQs', 'Fishbone Root Cause', 'Control Plan KPIs'] },
      { badge: 'S', title: 'SPC & Metrics', color: 'emerald', bullets: ['X-Bar & R Control Charts', 'Cp / Cpk Capability', 'Defect-Per-Million Audits'] },
      { badge: 'E', title: 'EOQ & Supply', color: 'blue', bullets: ['Economic Order Qty', 'Reorder Point & Safety', 'Bullwhip Risk Controls'] },
    ],
    frameworkOutcome: 'Wk 1–2 Process & Bottlenecks → Wk 3–4 DMAIC & SPC Charts → Wk 5–6 Supply Risk & EOQ Model',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Operations Strategy & Productivity Analysis', title: 'Operations Strategy & Competitive Priorities', summary: 'Evaluates single-factor and multifactor productivity alongside cost, quality, speed, and flexibility trade-offs.' },
      { week: 'Week 2', deliverables: 'Process Flowchart & Bottleneck Capacity Audit', title: 'Process Analysis & Capacity Utilization', summary: 'Maps end-to-end swimlane workflows, identifies throughput bottlenecks, and calculates capacity utilization.', subpageSlug: 'process-flowchart-bottleneck-audit' },
      { week: 'Week 3', deliverables: 'Lean Six Sigma DMAIC Quality Audit', title: 'Lean Operations & Six Sigma Quality', summary: 'Executes a structured DMAIC quality audit with Fishbone/Ishikawa diagrams and waste (Muda) elimination.', subpageSlug: 'lean-six-sigma-dmaic-audit' },
      { week: 'Week 4', deliverables: 'SPC Control Charts & Capability Lab', title: 'Statistical Process Control (SPC)', summary: 'Builds X-bar, R-chart, and p-chart upper/lower control limits in Excel to separate common vs. assignable variation.', subpageSlug: 'spc-control-charts-lab' },
      { week: 'Week 5', deliverables: 'Global Supply Chain Risk Mitigation Plan', title: 'Supply Chain Design & Logistics Resilience', summary: 'Diagnoses supplier bottlenecks, bullwhip dynamics, and multi-sourcing resilience strategies.' },
      { week: 'Week 6', deliverables: 'EOQ Inventory Model & Final Operations Plan', title: 'Inventory Optimization (EOQ) & Capstone', summary: 'Solves Economic Order Quantity, reorder points, safety stock, and total annual inventory cost optimization.', subpageSlug: 'eoq-inventory-supply-chain-plan' },
    ],
    examHeader: 'WEEK 6 EOQ OPTIMIZATION & LEAN SIX SIGMA CAPSTONE',
    examMetaRight: 'FLOWCHARTS · EOQ & SPC MATH',
    examCardTitle: 'OPS/571 Operations Mastery',
    examStats: [
      { metric: 'DMAIC / SPC', label: 'Six Sigma Rigor', color: '#FB923C' },
      { metric: 'EOQ & ROP', label: 'Exact Inventory Math', color: '#38BDF8' },
      { metric: 'Swimlanes', label: 'Visual Process Maps', color: '#34D399' },
    ],
    examRightTitle: 'HIGH-SCORING OPS/571 DELIVERABLE WORKFLOW',
    examSteps: [
      { step: 'STEP 01', label: 'Map Swimlanes' },
      { step: 'STEP 02', label: 'Find Bottleneck' },
      { step: 'STEP 03', label: 'Apply 8 Wastes' },
      { step: 'STEP 04', label: 'Build DMAIC' },
      { step: 'STEP 05', label: 'Plot UCL / LCL' },
      { step: 'STEP 06', label: 'Solve √(2DS/H)' },
      { step: 'STEP 07', label: 'Set Safety Stock' },
      { step: 'STEP 08', label: 'Verify APA 7th' },
    ],
    examSummary: 'OPS/571 grading rubrics pair clear visual process diagrams with mathematically verified inventory and quality models:',
    examCompetencies: [
      { title: 'Visual Workflow & Bottleneck Diagnosis:', detail: 'Creating crisp swimlane diagrams and quantifying cycle time, throughput rate, and capacity utilization.' },
      { title: 'Exact SPC & EOQ Formulas:', detail: 'Computing UCL/LCL control bounds, Economic Order Quantity √(2DS/H), and safety stock dynamically in Excel.' },
      { title: 'Learning Team Operations Audits:', detail: 'Aligning individual quantitative models into cohesive executive process-improvement proposals.' },
    ],
    sidebarReviewQuote: '“My OPS/571 tutor walked me through the Excel SPC control charts and EOQ safety-stock formulas—saved me 10+ hours of trial and error.”',
    sidebarReviewAuthor: '— Carlos H., Operations Supervisor & MBA Student',
    referenceGuideTitle: 'OPS/571 DMAIC, SPC & EOQ Excel Formula Pack',
    referenceGuideLength: '1,550 Words + Diagrams',
    referenceGuideFit: 'OPS/571 Weeks 2–6',
    faqs: [
      { q: 'Can you help build swimlane flowcharts and Fishbone diagrams for OPS/571?', a: 'Yes. We guide clean process maps in Visio, Lucidchart, PowerPoint, or Word aligned to OPS/571 rubrics.' },
      { q: 'Do you cover Excel QM, Solver, SPC control charts, and EOQ math?', a: 'Yes. Every quantitative formula is verified dynamically in Excel with clear interpretation.' },
      { q: 'Can you assist with OPS/571 Learning Team operations audits?', a: 'Yes—we help structure your assigned team section and unify the final operations report.' },
    ],
    subpages: [
      makeSubpage('ops-571', 'OPS/571', 'Operations Management', {
        slug: 'process-flowchart-bottleneck-audit',
        weekLabel: 'Week 2',
        title: 'OPS/571 Week 2: Process Flowchart & Bottleneck Capacity Audit',
        shortTitle: 'Process Flowchart & Bottleneck',
        deliverableType: 'Visual Process Map & Capacity Report',
        wordCountOrFormat: 'Swimlane Diagram + 1,050-Word Paper',
        toolsRequired: 'Lucidchart / Visio / Excel · APA 7th',
        heroSummary: 'Map an end-to-end organizational process, pinpoint the throughput bottleneck, and quantify utilization improvements in OPS/571 Week 2.',
        steps: [
          'Select a real service or manufacturing process and document every task step, handoff, and average processing time.',
          'Build a clean swimlane flowchart separating departments, decision diamonds, and wait queues.',
          'Calculate bottleneck capacity, process cycle time, and utilization % before and after proposed redesign.',
          'Support redesign recommendations with Lean operations citations in APA 7th Edition.',
        ],
      }),
      makeSubpage('ops-571', 'OPS/571', 'Operations Management', {
        slug: 'lean-six-sigma-dmaic-audit',
        weekLabel: 'Week 3',
        title: 'OPS/571 Week 3: Lean Six Sigma DMAIC Quality Audit',
        shortTitle: 'Lean Six Sigma DMAIC Audit',
        deliverableType: 'DMAIC Quality Report',
        wordCountOrFormat: '1,050–1,400 Words + Fishbone Diagram',
        toolsRequired: 'DMAIC Template · Ishikawa Diagram · APA 7th',
        heroSummary: 'Execute all five stages of Define, Measure, Analyze, Improve, and Control (DMAIC) for your OPS/571 Week 3 quality audit.',
        steps: [
          'Define the Critical-to-Quality (CTQ) defect problem and baseline defect rate or customer-complaint KPI.',
          'Analyze root causes systematically using a 6M Fishbone (Ishikawa) diagram and 5-Whys drill-down.',
          'Propose Poke-Yoke mistake-proofing and Lean waste-elimination improvements with projected cost savings.',
          'Establish ongoing Control-phase dashboards and SOP audits formatted in APA 7th.',
        ],
      }),
      makeSubpage('ops-571', 'OPS/571', 'Operations Management', {
        slug: 'spc-control-charts-lab',
        weekLabel: 'Week 4',
        title: 'OPS/571 Week 4: Statistical Process Control (SPC) Charts Lab',
        shortTitle: 'SPC Control Charts Lab',
        deliverableType: 'Excel SPC Workbook & Interpretation',
        wordCountOrFormat: 'Excel Charts + 700-Word Analysis',
        toolsRequired: 'Microsoft Excel · SPC Constants (A₂, D₃, D₄)',
        heroSummary: 'Construct accurate X-bar, R-chart, and p-chart control limits in Excel and diagnose out-of-control process signals in OPS/571 Week 4.',
        steps: [
          'Compute sample subgroup means (X-bar) and ranges (R) dynamically across all quality observation batches.',
          'Apply standard SPC table constants (A₂, D₃, D₄) to plot Upper Control Limit (UCL), Centerline, and LCL.',
          'Inspect plotted points for out-of-control violations or non-random run patterns signaling assignable cause.',
          'Evaluate process capability (Cp / Cpk) against specification tolerances in a concise executive report.',
        ],
      }),
      makeSubpage('ops-571', 'OPS/571', 'Operations Management', {
        slug: 'eoq-inventory-supply-chain-plan',
        weekLabel: 'Week 6',
        title: 'OPS/571 Week 6: Supply Chain Risk Plan & EOQ Inventory Model',
        shortTitle: 'EOQ & Supply Chain Plan',
        deliverableType: 'Excel EOQ Model & Strategic Capstone',
        wordCountOrFormat: 'Excel EOQ Tab + 1,400-Word Paper',
        toolsRequired: 'Microsoft Excel · EOQ / ROP Formulas · APA 7th',
        heroSummary: 'Optimize ordering and holding costs with exact EOQ and safety-stock Excel formulas paired with a global supply-chain risk plan in OPS/571 Week 6.',
        steps: [
          'Calculate Economic Order Quantity Q* = √(2DS / H), optimal orders per year, and total annual inventory cost in Excel.',
          'Compute Reorder Point (ROP) and Z-score safety stock for target 95% or 99% cycle service levels.',
          'Diagnose upstream supplier disruption risks, lead-time variability, and bullwhip amplification.',
          'Integrate quantitative savings into an APA 7th supply-chain resilience recommendation for senior leadership.',
        ],
      }),
    ],
  },

  // 8. FIN/571
  {
    slug: 'fin-571',
    code: 'FIN/571',
    title: 'Corporate Finance',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Finance & Accounting',
    citationStandard: 'APA 7th Edition + Live SEC EDGAR 10-K Filings',
    toolsSummary: 'Excel Financial Functions (=NPV, =IRR) · Pearson MyFinanceLab · SEC 10-K',
    heroSubcopy:
      'Tackling FIN/571 SEC 10-K DuPont ratio benchmarks, CAPM & WACC Excel spreadsheets, NPV/IRR capital budgeting proposals, and Pearson MyFinanceLab quizzes? Work 1-on-1 with CFA & MBA corporate finance specialists.',
    overviewParagraph1:
      'FIN/571 (Corporate Finance) is the flagship 3-credit MBA finance course at University of Phoenix. Across 6 intensive weeks, students evaluate live publicly traded SEC 10-K filings, price bonds and equities, calculate Weighted Average Cost of Capital (WACC), and defend NPV/IRR capital budgeting decisions.',
    overviewParagraph2:
      'Career Relevance: Corporate leaders use FIN/571 valuation and capital-budgeting discipline to allocate capital efficiently, evaluate M&A opportunities, and maximize shareholder value.',
    coreDeliverablesSummary:
      'SEC 10-K Financial Ratio & DuPont Analysis, Bond & Stock Valuation Models, CAPM Cost of Equity & WACC Excel Model, NPV/IRR Capital Budgeting Proposal & MyFinanceLab Quizzes',
    frameworkHeader: 'FIN/571 CORE FRAMEWORK: CORPORATE VALUATION & CAPITAL BUDGETING',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'R', title: '10-K & DuPont', color: 'orange', bullets: ['SEC EDGAR 10-K Audits', 'Liquidity & Leverage', '3-Step ROE DuPont'] },
      { badge: 'V', title: 'Valuation', color: 'amber', bullets: ['Bond YTM & =PV() Math', 'Dividend Growth (DDM)', 'Free Cash Flow DCF'] },
      { badge: 'W', title: 'CAPM & WACC', color: 'emerald', bullets: ['Beta & Risk Premium', 'After-Tax Cost of Debt', 'Market-Value Weights'] },
      { badge: 'C', title: 'NPV & IRR', color: 'blue', bullets: ['Dynamic =NPV() & =IRR()', 'Payback & PI Metrics', 'Boardroom Pitch Memo'] },
    ],
    frameworkOutcome: 'Wk 1–2 SEC 10-K DuPont → Wk 3–4 Bond/Stock & WACC Excel → Wk 5–6 NPV/IRR Capital Proposal & MyFinanceLab',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Corporate Governance & Financial Markets Lab', title: 'Role of Corporate Finance & Agency Costs', summary: 'Introduces shareholder wealth maximization, financial statement cash flows, and Pearson MyFinanceLab foundations.' },
      { week: 'Week 2', deliverables: 'SEC 10-K Financial Ratio & DuPont Analysis', title: 'Financial Ratio Benchmarking & DuPont ROE', summary: 'Audits live SEC EDGAR 10-K filings to decompose Return on Equity (ROE) across profit margin, asset turnover, and equity multiplier.', subpageSlug: 'sec-10k-dupont-ratio-analysis' },
      { week: 'Week 3', deliverables: 'Bond & Stock Valuation Excel Models', title: 'Fixed-Income & Equity Valuation', summary: 'Computes bond prices, Yield to Maturity (YTM), Constant Dividend Growth (Gordon Model), and relative P/E multiples.', subpageSlug: 'bond-stock-valuation-models' },
      { week: 'Week 4', deliverables: 'CAPM Cost of Equity & WACC Excel Model', title: 'Risk, Return, CAPM & Cost of Capital', summary: 'Calculates equity cost via CAPM (Rf + β·ERP), after-tax cost of debt, and market-value-weighted WACC in Excel.', subpageSlug: 'wacc-capm-valuation-excel' },
      { week: 'Week 5', deliverables: 'Cash Flow Estimation & Working Capital Lab', title: 'Incremental Project Cash Flows & Sensitivity', summary: 'Models depreciation tax shields, net working capital changes, and terminal salvage values for multi-year projects.' },
      { week: 'Week 6', deliverables: 'NPV/IRR Capital Budgeting & MyFinanceLab Final', title: 'Capital Budgeting Capstone & MyFinanceLab Exam', summary: 'Delivers an executive capital-budgeting recommendation powered by dynamic Excel =NPV() and =IRR() models plus MyFinanceLab prep.', subpageSlug: 'npv-irr-capital-budgeting-myfinancelab' },
    ],
    examHeader: 'WEEK 6 CAPITAL BUDGETING PROPOSAL & MYFINANCELAB EXAM',
    examMetaRight: 'LIVE SEC 10-K · =NPV() & =IRR()',
    examCardTitle: 'FIN/571 Finance Mastery',
    examStats: [
      { metric: 'SEC 10-K', label: 'Verified Live Filings', color: '#FB923C' },
      { metric: 'WACC / CAPM', label: 'Dynamic Excel Models', color: '#38BDF8' },
      { metric: 'MyFinanceLab', label: 'Timed Exam Coaching', color: '#34D399' },
    ],
    examRightTitle: 'FIN/571 BOARDROOM VALUATION CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Pull SEC 10-K' },
      { step: 'STEP 02', label: 'Verify DuPont ROE' },
      { step: 'STEP 03', label: 'Price Bonds/Stock' },
      { step: 'STEP 04', label: 'Source Live Beta' },
      { step: 'STEP 05', label: 'Compute WACC' },
      { step: 'STEP 06', label: 'Model Project FCF' },
      { step: 'STEP 07', label: 'Audit =NPV/=IRR' },
      { step: 'STEP 08', label: 'Defend Go/No-Go' },
    ],
    examSummary: 'FIN/571 graders scrutinize live SEC EDGAR sourcing, dynamic Excel =NPV() / =IRR() syntax (remembering not to include Year 0 inside Excel’s =NPV() range!), and crisp capital-allocation recommendations:',
    examCompetencies: [
      { title: 'Exact Excel Financial Function Syntax:', detail: 'Applying =NPV(rate, CF1:CFn) + CF0, =IRR(), =RATE(), and =YIELD() without common formula traps.' },
      { title: 'Live Market & SEC 10-K Grounding:', detail: 'Sourcing real Yahoo Finance/Bloomberg betas, 10-Year Treasury risk-free rates, and audited SEC 10-K statements.' },
      { title: 'Boardroom Capital Defense:', detail: 'Reconciling conflicting NPV vs. IRR rankings and presenting sensitivity analysis for CFO decision-makers.' },
    ],
    sidebarReviewQuote: '“My FIN/571 tutor caught a Year-0 =NPV() formula error before I submitted my Week 6 capstone and walked me through WACC weights cleanly.”',
    sidebarReviewAuthor: '— Anthony B., Senior Project Manager & MBA Student',
    referenceGuideTitle: 'FIN/571 WACC, CAPM & NPV/IRR Excel Model Guide',
    referenceGuideLength: '1,700 Words + Formulas',
    referenceGuideFit: 'FIN/571 Weeks 2–6',
    faqs: [
      { q: 'Do you help with Pearson MyFinanceLab homework and timed quizzes in FIN/571?', a: 'Yes. We provide 1-on-1 problem walkthroughs for MyFinanceLab bond pricing, CAPM, WACC, and capital-budgeting questions.' },
      { q: 'Will a tutor check my Excel =NPV(), =IRR(), and WACC formulas before I submit?', a: 'Yes. We inspect every cell link, market-value weight, tax shield, and Year-0 cash flow adjustment.' },
      { q: 'Can you help source live SEC EDGAR 10-K filings for my chosen public company?', a: 'Yes, we guide you straight to the exact SEC 10-K tables and show how to cite them properly in APA 7th.' },
    ],
    subpages: [
      makeSubpage('fin-571', 'FIN/571', 'Corporate Finance', {
        slug: 'sec-10k-dupont-ratio-analysis',
        weekLabel: 'Week 2',
        title: 'FIN/571 Week 2: SEC 10-K Financial Ratio & DuPont Analysis',
        shortTitle: 'SEC 10-K DuPont Ratio Analysis',
        deliverableType: 'Excel Ratio Benchmark + APA Report',
        wordCountOrFormat: 'Excel Workbook + 1,050-Word Report',
        toolsRequired: 'SEC EDGAR 10-K · Excel · APA 7th',
        heroSummary: 'Audit live SEC 10-K filings for your FIN/571 Week 2 Financial Ratio & DuPont Analysis—benchmarking liquidity, leverage, efficiency, and 3-step ROE drivers.',
        steps: [
          'Download the latest Form 10-K Income Statement and Balance Sheet from SEC EDGAR for your firm and a peer competitor.',
          'Build dynamic Excel tabs for Liquidity (Current, Quick), Leverage (Debt-to-Equity, TIE), Efficiency, and Profitability ratios.',
          'Decompose ROE via the DuPont Identity (Net Profit Margin × Asset Turnover × Equity Multiplier) to pinpoint value drivers.',
          'Deliver a crisp executive financial diagnosis citing audited 10-K figures in APA 7th Edition.',
        ],
      }),
      makeSubpage('fin-571', 'FIN/571', 'Corporate Finance', {
        slug: 'bond-stock-valuation-models',
        weekLabel: 'Week 3',
        title: 'FIN/571 Week 3: Bond & Stock Valuation Models in Excel',
        shortTitle: 'Bond & Stock Valuation',
        deliverableType: 'Excel Valuation Model & MyFinanceLab',
        wordCountOrFormat: 'Excel Model + 750-Word Valuation Brief',
        toolsRequired: 'Excel (=PV, =RATE) · Pearson MyFinanceLab',
        heroSummary: 'Price corporate bonds (semi-annual coupons & YTM) and equities (Constant Dividend Growth & P/E multiples) cleanly in FIN/571 Week 3.',
        steps: [
          'Adjust semi-annual bond inputs cleanly (N × 2, YTM / 2, Coupon / 2) before applying Excel’s =PV() and =RATE() functions.',
          'Model equity intrinsic value via Gordon Growth DDM (P₀ = D₁ / (r − g)) and compare against current market share price.',
          'Run sensitivity grids across discount rate and growth assumptions to establish a realistic valuation range.',
          'Summarize whether the security appears undervalued or overvalued in a clear executive brief.',
        ],
      }),
      makeSubpage('fin-571', 'FIN/571', 'Corporate Finance', {
        slug: 'wacc-capm-valuation-excel',
        weekLabel: 'Week 4',
        title: 'FIN/571 Week 4: CAPM Cost of Equity & WACC Excel Model',
        shortTitle: 'WACC & CAPM Excel Model',
        deliverableType: 'Excel WACC Model + Analytical Memo',
        wordCountOrFormat: 'Dynamic Excel Tab + 1,050-Word Memo',
        toolsRequired: 'Microsoft Excel · Treasury Yield & Beta · APA 7th',
        heroSummary: 'Build a bullet-proof FIN/571 Week 4 CAPM Cost of Equity and Weighted Average Cost of Capital (WACC) spreadsheet using live market-value weights.',
        steps: [
          'Source the 10-Year U.S. Treasury yield (Rf), company equity beta (β), and historical market risk premium to compute CAPM Cost of Equity.',
          'Calculate pre-tax cost of debt from bond yields or interest expense/total debt, then apply the (1 − Tax Rate) corporate tax shield.',
          'Compute market-value weights of equity (Market Cap) and debt rather than distorted book-value weights.',
          'Combine weights into WACC = (E/V)·Re + (D/V)·Rd·(1 − Tc) and defend the hurdle rate in an APA 7th memo.',
        ],
      }),
      makeSubpage('fin-571', 'FIN/571', 'Corporate Finance', {
        slug: 'npv-irr-capital-budgeting-myfinancelab',
        weekLabel: 'Week 6',
        title: 'FIN/571 Week 6: NPV/IRR Capital Budgeting & MyFinanceLab Guide',
        shortTitle: 'NPV/IRR Capital Budgeting',
        deliverableType: 'Signature Capital Budgeting Capstone + MyFinanceLab',
        wordCountOrFormat: 'Excel DCF Model + 1,400-Word Proposal',
        toolsRequired: 'Excel (=NPV, =IRR) · Pearson MyFinanceLab · APA 7th',
        heroSummary: 'Deliver a boardroom-ready FIN/571 Week 6 NPV/IRR Capital Budgeting Proposal with error-free Excel formulas and master your MyFinanceLab final assessment.',
        steps: [
          'Project Year 0 initial outlay plus Years 1–5 incremental operating cash flows, depreciation tax shields, and NWC recovery.',
          'Discount project cash flows at your Week 4 WACC using =NPV(WACC, CF1:CF5) + CF0, alongside =IRR() and Payback Period.',
          'Build best-case, base-case, and worst-case sensitivity tables to test project resilience against revenue drops.',
          'Present a clear Approve/Reject boardroom recommendation in APA 7th and complete timed MyFinanceLab exam drills.',
        ],
      }),
    ],
  },

  // 9. MKT/571
  {
    slug: 'mkt-571',
    code: 'MKT/571',
    title: 'Strategic Marketing',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Law, Marketing & Health',
    citationStandard: 'APA 7th Edition + IBISWorld / Statista Market Data',
    toolsSummary: 'IBISWorld Market Reports · Capstone Marketing Template · APA 7th',
    heroSubcopy:
      'Building your cumulative MKT/571 commercial marketing plan—from PESTEL/SWOT environmental scans and persona segmentation to 4Ps pricing, CAC/LTV metrics, and go-to-market budgets? Get 1-on-1 marketing MBA mentorship.',
    overviewParagraph1:
      'MKT/571 (Strategic Marketing) guides University of Phoenix MBA learners through constructing an end-to-end commercial Go-To-Market plan across 6 cumulative weekly milestones—uniting industry market research, buyer personas, positioning maps, integrated 4Ps strategy, and digital channel ROI.',
    overviewParagraph2:
      'Career Relevance: Product managers and business leaders apply MKT/571 segmentation and CAC/LTV unit economics directly to launch new offerings and scale profitable customer acquisition.',
    coreDeliverablesSummary:
      'PESTEL + SWOT Environmental Scan, Target Persona Segmentation Matrix, Positioning Map, Integrated 4Ps Strategy, KPI Budget Forecast & Cumulative Go-To-Market Capstone',
    frameworkHeader: 'MKT/571 CORE FRAMEWORK: CUMULATIVE GO-TO-MARKET PLAN',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'S', title: 'Scan & SWOT', color: 'orange', bullets: ['PESTEL Macro Trends', 'IBISWorld Market Size', 'Competitor Matrix'] },
      { badge: 'T', title: 'Segmentation', color: 'amber', bullets: ['B2B / B2C Personas', 'TAM / SAM / SOM Sizing', 'Behavioral Targeting'] },
      { badge: 'P', title: '4Ps & Brand', color: 'emerald', bullets: ['Value Prop Positioning', 'Pricing Elasticity Mix', 'Omnichannel Place'] },
      { badge: 'R', title: 'ROI & KPIs', color: 'blue', bullets: ['CAC vs. LTV Ratio', 'Channel Budget Split', 'Cumulative GTM Plan'] },
    ],
    frameworkOutcome: 'Wk 1–2 PESTEL/SWOT & Personas → Wk 3–4 Positioning & 4Ps → Wk 5–6 Cumulative GTM Plan & KPI Budget',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Company Selection & Market Opportunity Brief', title: 'Strategic Marketing & Value Creation', summary: 'Selects the launch product/service and establishes market demand backed by IBISWorld or Statista industry data.' },
      { week: 'Week 2', deliverables: 'PESTEL + SWOT & Segmentation Matrix', title: 'Environmental Scan & Target Personas', summary: 'Combines macro PESTEL/SWOT analysis with demographic, psychographic, and behavioral target buyer personas.', subpageSlug: 'pestel-swot-segmentation-matrix' },
      { week: 'Week 3', deliverables: 'Brand Positioning Map & Value Proposition', title: 'Differentiation & Competitive Positioning', summary: 'Creates a 2×2 perceptual positioning map differentiating your offering against 3–4 named industry competitors.', subpageSlug: 'brand-positioning-value-proposition' },
      { week: 'Week 4', deliverables: 'Integrated 4Ps Product, Price & Channel Plan', title: 'Marketing Mix & Pricing Architecture', summary: 'Aligns product lifecycle tiers, value-based pricing strategy, distribution channels, and promotional mix.', subpageSlug: 'integrated-4ps-pricing-strategy' },
      { week: 'Week 5', deliverables: 'Digital Channel Funnel & Marketing Budget', title: 'Omnichannel Acquisition & CAC/LTV Metrics', summary: 'Builds a 12-month marketing budget projecting Customer Acquisition Cost (CAC), conversion rates, and LTV ROI.' },
      { week: 'Week 6', deliverables: 'Cumulative Go-To-Market Capstone Plan', title: 'Complete Go-To-Market Plan & Executive KPIs', summary: 'Unifies Weeks 1–5 feedback into a cohesive boardroom Go-To-Market capstone formatted in APA 7th.', subpageSlug: 'go-to-market-capstone-kpi-budget' },
    ],
    examHeader: 'WEEK 6 CUMULATIVE GO-TO-MARKET PLAN & ROI RUBRIC',
    examMetaRight: 'IBISWORLD DATA · CAC / LTV ROI',
    examCardTitle: 'MKT/571 Capstone Plan',
    examStats: [
      { metric: 'IBISWorld', label: 'Verified Industry Data', color: '#FB923C' },
      { metric: 'CAC / LTV', label: 'Unit Economics KPIs', color: '#38BDF8' },
      { metric: 'Cumulative', label: 'Weeks 1–6 Cohesive', color: '#34D399' },
    ],
    examRightTitle: 'MKT/571 GO-TO-MARKET RUBRIC CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Size TAM/SAM' },
      { step: 'STEP 02', label: 'Build PESTEL/SWOT' },
      { step: 'STEP 03', label: 'Define Personas' },
      { step: 'STEP 04', label: 'Plot Perceptual' },
      { step: 'STEP 05', label: 'Align 4Ps Mix' },
      { step: 'STEP 06', label: 'Model CAC & LTV' },
      { step: 'STEP 07', label: 'Build 12-Mo Budget' },
      { step: 'STEP 08', label: 'Unify APA 7th' },
    ],
    examSummary: 'Because MKT/571 builds cumulatively every week, cohesive alignment from your Week 2 personas through your Week 6 budget is critical:',
    examCompetencies: [
      { title: 'Verified Industry Market Sizing:', detail: 'Backing growth projections with live IBISWorld, Statista, or U.S. Census data instead of generic claims.' },
      { title: 'Cohesive Week-over-Week Continuity:', detail: 'Integrating faculty feedback from Weeks 1–5 seamlessly into the final Week 6 commercial plan.' },
      { title: 'Quantified Channel ROI & KPIs:', detail: 'Defending ad spend with realistic CAC, LTV:CAC (≥ 3:1), conversion funnel, and payback metrics.' },
    ],
    sidebarReviewQuote: '“Having my MKT/571 tutor connect my Week 2 IBISWorld data straight into the Week 6 CAC/LTV marketing budget earned full rubric points.”',
    sidebarReviewAuthor: '— Sophia T., Marketing Manager & MBA Student',
    referenceGuideTitle: 'MKT/571 Cumulative Go-To-Market & KPI Budget Template',
    referenceGuideLength: '2,100 Words + Budget Sheet',
    referenceGuideFit: 'MKT/571 Weeks 2–6',
    faqs: [
      { q: 'Can you help unify my Weeks 1–5 drafts into the final MKT/571 Week 6 Capstone Plan?', a: 'Yes. We align tone, metrics, citations, and instructor feedback so your cumulative marketing plan reads seamlessly.' },
      { q: 'Do you assist with IBISWorld/Statista market sizing and CAC/LTV budget tables?', a: 'Yes, we build clear Excel marketing budget and ROI tables you can embed cleanly into your APA 7th plan.' },
      { q: 'Can you review perceptual positioning maps and 4Ps sections?', a: 'Absolutely—every visual chart and strategic section is checked against your exact MKT/571 rubric.' },
    ],
    subpages: [
      makeSubpage('mkt-571', 'MKT/571', 'Strategic Marketing', {
        slug: 'pestel-swot-segmentation-matrix',
        weekLabel: 'Week 2',
        title: 'MKT/571 Week 2: PESTEL, SWOT & Target Persona Segmentation Matrix',
        shortTitle: 'PESTEL, SWOT & Personas',
        deliverableType: 'Market Research & Segmentation Plan',
        wordCountOrFormat: '1,050–1,400 Words + Matrix · APA 7th',
        toolsRequired: 'IBISWorld / Statista · APA 7th',
        heroSummary: 'Build an evidence-backed MKT/571 Week 2 PESTEL/SWOT environmental scan and demographic/psychographic target persona matrix.',
        steps: [
          'Source live industry revenue, CAGR, and trend benchmarks from IBISWorld or Statista.',
          'Construct an analytical PESTEL and SWOT matrix linking external threats/opportunities directly to internal capabilities.',
          'Define 2–3 high-value target customer personas with buying triggers, pain points, and channel habits.',
          'Format tables and scholarly citations cleanly in APA 7th Edition.',
        ],
      }),
      makeSubpage('mkt-571', 'MKT/571', 'Strategic Marketing', {
        slug: 'brand-positioning-value-proposition',
        weekLabel: 'Week 3',
        title: 'MKT/571 Week 3: Value Proposition & Perceptual Positioning Map',
        shortTitle: 'Positioning & Value Prop',
        deliverableType: 'Competitive Positioning Analysis',
        wordCountOrFormat: '1,050 Words + Positioning Chart',
        toolsRequired: 'PowerPoint / Excel Chart · APA 7th',
        heroSummary: 'Differentiate your MKT/571 brand with a crisp value proposition statement and a 2×2 perceptual positioning map benchmarking key rivals.',
        steps: [
          'Select two high-impact buyer decision axes (e.g., Price vs. Customization or Speed vs. Clinical Quality).',
          'Plot your product alongside 3–4 real competitors on a clean perceptual map highlighting whitespace.',
          'Write a sharp positioning statement defining target segment, frame of reference, point of difference, and proof.',
          'Validate brand-equity strategy with peer-reviewed marketing literature in APA 7th.',
        ],
      }),
      makeSubpage('mkt-571', 'MKT/571', 'Strategic Marketing', {
        slug: 'integrated-4ps-pricing-strategy',
        weekLabel: 'Week 4',
        title: 'MKT/571 Week 4: Integrated 4Ps Pricing & Channel Strategy',
        shortTitle: 'Integrated 4Ps Strategy',
        deliverableType: 'Marketing Mix Paper',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · Pricing Models · APA 7th',
        heroSummary: 'Align Product features, value-based Pricing, omnichannel Place, and Promotion campaigns coherently in MKT/571 Week 4.',
        steps: [
          'Detail core/augmented product tiers and warranty or service-level differentiators.',
          'Justify penetration, skimming, or value-based pricing with gross-margin and competitor price comparisons.',
          'Map direct-to-consumer vs. retail/partner distribution economics and channel conflict safeguards.',
          'Connect promotional channels (paid search, social, PR, B2B sales) directly to your Week 2 personas.',
        ],
      }),
      makeSubpage('mkt-571', 'MKT/571', 'Strategic Marketing', {
        slug: 'go-to-market-capstone-kpi-budget',
        weekLabel: 'Week 6',
        title: 'MKT/571 Week 6: Complete Go-To-Market Plan & KPI Budget Forecast',
        shortTitle: 'Go-To-Market Capstone Plan',
        deliverableType: 'Cumulative Signature Capstone Plan',
        wordCountOrFormat: '2,100–2,800 Words + Excel KPI Budget',
        toolsRequired: 'Excel Budget Model · IBISWorld · APA 7th',
        heroSummary: 'Assemble your complete MKT/571 Week 6 Go-To-Market capstone plan with a 12-month channel budget, CAC/LTV forecasts, and executive summary.',
        steps: [
          'Consolidate Weeks 1–5 sections and incorporate all prior instructor rubric feedback for seamless continuity.',
          'Build a 12-month marketing budget table projecting impressions, leads, conversion rates, CAC, and LTV ROI.',
          'Add an executive summary, implementation Gantt timeline, and contingency KPI triggers.',
          'Perform a final APA 7th audit of headings, figures, tables, and peer-reviewed references.',
        ],
      }),
    ],
  },

  // 10. MGT/521
  {
    slug: 'mgt-521',
    code: 'MGT/521',
    title: 'Management',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Leadership & HR',
    citationStandard: 'APA 7th Edition',
    toolsSummary: 'Blackboard Ultra · McGraw-Hill SmartBook · Balanced Scorecard · APA 7th',
    heroSubcopy:
      'Balancing full-time work with MGT/521 POLC reflections, organizational culture audits, Balanced Scorecard KPIs, and management simulations? Connect with a vetted MBA management specialist.',
    overviewParagraph1:
      'MGT/521 (Management) introduces the four foundational management functions—Planning, Organizing, Leading, and Controlling (POLC)—alongside corporate social responsibility (CSR), cross-cultural team dynamics, and operational control dashboards.',
    overviewParagraph2:
      'Career Relevance: New and mid-level managers apply MGT/521 SMART goal frameworks and Balanced Scorecards immediately to lead departments and align daily operations with executive strategy.',
    coreDeliverablesSummary:
      'POLC Self-Reflection, Organizational Culture Diagnosis, Balanced Scorecard Strategic Plan, Cross-Cultural Communication Plan, Operational Control Dashboard & Management Simulation',
    frameworkHeader: 'MGT/521 CORE FRAMEWORK: THE POLC MANAGEMENT CYCLE',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'P', title: 'Planning', color: 'orange', bullets: ['SMART Operational Goals', 'Mission & Vision Cascade', 'Contingency Forecasting'] },
      { badge: 'O', title: 'Organizing', color: 'amber', bullets: ['Matrix vs. Functional', 'Span of Control Design', 'Resource Allocation'] },
      { badge: 'L', title: 'Leading', color: 'emerald', bullets: ['Team Motivation Theory', 'Cross-Cultural Comms', 'CSR & Ethical Culture'] },
      { badge: 'C', title: 'Controlling', color: 'blue', bullets: ['Balanced Scorecard KPIs', 'Feedforward Controls', 'Variance Correction'] },
    ],
    frameworkOutcome: 'Wk 1–2 POLC & Culture Audit → Wk 3–4 Balanced Scorecard & Global Teams → Wk 5–6 Control Dashboard & Simulation',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'POLC Self-Reflection & SmartBook Lab', title: 'Foundations of Modern Management (POLC)', summary: 'Evaluates personal managerial strengths across Planning, Organizing, Leading, and Controlling.' },
      { week: 'Week 2', deliverables: 'Organizational Culture & CSR Case Diagnosis', title: 'Ethics, CSR & Organizational Culture', summary: 'Diagnoses cultural artifacts, espoused values, and stakeholder CSR trade-offs in a real company.', subpageSlug: 'polc-culture-case-diagnosis' },
      { week: 'Week 3', deliverables: 'Strategic Goal-Setting Balanced Scorecard', title: 'Planning & Balanced Scorecard Architecture', summary: 'Maps financial, customer, internal-process, and learning/growth SMART goals into a Balanced Scorecard.', subpageSlug: 'balanced-scorecard-smart-goals' },
      { week: 'Week 4', deliverables: 'Cross-Cultural Communication & Org Structure Plan', title: 'Organizing Structures & Global Team Dynamics', summary: 'Designs organizational hierarchy and cross-cultural communication protocols for distributed teams.', subpageSlug: 'cross-cultural-communication-plan' },
      { week: 'Week 5', deliverables: 'Operational Control Dashboard & KPI Report', title: 'Controlling, Quality Standards & Corrective Action', summary: 'Establishes feedforward, concurrent, and feedback KPI controls to prevent budget and quality drift.' },
      { week: 'Week 6', deliverables: 'Management Simulation Debrief & Final Paper', title: 'Comprehensive Management Simulation & Capstone', summary: 'Synthesizes POLC trade-offs from the Week 6 management simulation into an executive APA 7th reflection.', subpageSlug: 'operational-control-simulation-capstone' },
    ],
    examHeader: 'WEEK 6 MANAGEMENT SIMULATION & POLC CAPSTONE RUBRIC',
    examMetaRight: 'BALANCED SCORECARD · SMART KPIS',
    examCardTitle: 'MGT/521 Final Mastery',
    examStats: [
      { metric: 'POLC Cycle', label: '4 Core Functions', color: '#FB923C' },
      { metric: '4 Scorecard', label: 'KPI Perspectives', color: '#38BDF8' },
      { metric: 'Simulation', label: 'Decision Debrief', color: '#34D399' },
    ],
    examRightTitle: 'MGT/521 MANAGEMENT RUBRIC CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Audit POLC Gaps' },
      { step: 'STEP 02', label: 'Map CSR Impact' },
      { step: 'STEP 03', label: 'Set SMART Goals' },
      { step: 'STEP 04', label: 'Build Scorecard' },
      { step: 'STEP 05', label: 'Design Org Chart' },
      { step: 'STEP 06', label: 'Plan Global Comms' },
      { step: 'STEP 07', label: 'Track KPI Drift' },
      { step: 'STEP 08', label: 'Verify APA 7th' },
    ],
    examSummary: 'MGT/521 evaluators look for clear, quantifiable linkage between SMART operational goals and Balanced Scorecard control KPIs:',
    examCompetencies: [
      { title: 'SMART Goal-to-KPI Alignment:', detail: 'Pairing every planning objective with measurable target thresholds, owners, and review cadences.' },
      { title: 'Applied Ethical & Cultural Diagnosis:', detail: 'Connecting Schein’s culture model and stakeholder CSR directly to real corporate cases.' },
      { title: 'Simulation Decision Reflection:', detail: 'Explaining why specific resource and leadership choices improved or hurt simulation performance.' },
    ],
    sidebarReviewQuote: '“My MGT/521 tutor helped me link all four Balanced Scorecard perspectives to measurable KPIs—turned a confusing rubric into a 98%.”',
    sidebarReviewAuthor: '— Nathan G., Retail Operations Manager & MBA Student',
    referenceGuideTitle: 'MGT/521 POLC & Balanced Scorecard Template (APA 7th)',
    referenceGuideLength: '1,450 Words',
    referenceGuideFit: 'MGT/521 Weeks 2–6',
    faqs: [
      { q: 'Can you help with McGraw-Hill SmartBook modules and weekly MGT/521 papers?', a: 'Yes. We support concept walkthroughs for SmartBook chapters and rubric-aligned guidance for every weekly APA paper.' },
      { q: 'Do you assist with the Balanced Scorecard and Week 6 management simulation debrief?', a: 'Yes—we help structure all four scorecard quadrants and analyze simulation KPIs clearly.' },
      { q: 'Are all MGT/521 outlines formatted in APA 7th Edition?', a: 'Yes, including title pages, Level 1–2 headings, tables, and peer-reviewed scholarly references.' },
    ],
    subpages: [
      makeSubpage('mgt-521', 'MGT/521', 'Management', {
        slug: 'polc-culture-case-diagnosis',
        weekLabel: 'Week 2',
        title: 'MGT/521 Week 2: POLC Framework & Organizational Culture Case Diagnosis',
        shortTitle: 'POLC & Culture Diagnosis',
        deliverableType: 'Organizational Case Analysis',
        wordCountOrFormat: '1,050 Words · APA 7th',
        toolsRequired: 'Blackboard Ultra · Schein Culture Model · APA 7th',
        heroSummary: 'Diagnose organizational culture, CSR ethics, and POLC management alignment in your MGT/521 Week 2 case study paper.',
        steps: [
          'Evaluate the target company’s visible artifacts, espoused values, and underlying cultural assumptions.',
          'Assess how leadership executes Planning, Organizing, Leading, and Controlling during operational stress.',
          'Recommend concrete CSR and ethical governance improvements tied to measurable stakeholder outcomes.',
          'Format cleanly in APA 7th Edition with 3–5 peer-reviewed management citations.',
        ],
      }),
      makeSubpage('mgt-521', 'MGT/521', 'Management', {
        slug: 'balanced-scorecard-smart-goals',
        weekLabel: 'Week 3',
        title: 'MGT/521 Week 3: Strategic Goal-Setting & Balanced Scorecard Plan',
        shortTitle: 'Balanced Scorecard Plan',
        deliverableType: 'Strategic KPI Scorecard & Paper',
        wordCountOrFormat: 'Scorecard Table + 1,050-Word Plan',
        toolsRequired: 'Balanced Scorecard Template · APA 7th',
        heroSummary: 'Design a four-perspective MGT/521 Week 3 Balanced Scorecard uniting Financial, Customer, Internal Process, and Learning/Growth SMART goals.',
        steps: [
          'Write Specific, Measurable, Achievable, Relevant, and Time-bound (SMART) goals for each of the four perspectives.',
          'Map lead vs. lag KPIs, baseline benchmarks, and target milestones inside a clean scorecard table.',
          'Explain cause-and-effect linkages showing how employee training drives process quality and financial margin.',
          'Cite Kaplan & Norton and current peer-reviewed strategy articles in APA 7th.',
        ],
      }),
      makeSubpage('mgt-521', 'MGT/521', 'Management', {
        slug: 'cross-cultural-communication-plan',
        weekLabel: 'Week 4',
        title: 'MGT/521 Week 4: Organizational Structure & Cross-Cultural Communication Plan',
        shortTitle: 'Cross-Cultural Comms Plan',
        deliverableType: 'Organizational Design Paper',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'Hofstede / GLOBE Frameworks · APA 7th',
        heroSummary: 'Align matrix or divisional structure with global cross-cultural communication protocols in MGT/521 Week 4.',
        steps: [
          'Compare functional, divisional, and matrix structures against the organization’s decision speed and innovation goals.',
          'Apply Hofstede’s cultural dimensions (power distance, uncertainty avoidance, individualism) to remote global teams.',
          'Establish asynchronous/synchronous communication norms, escalation paths, and conflict-prevention rituals.',
          'Verify APA 7th headings and scholarly citations before submission.',
        ],
      }),
      makeSubpage('mgt-521', 'MGT/521', 'Management', {
        slug: 'operational-control-simulation-capstone',
        weekLabel: 'Week 6',
        title: 'MGT/521 Week 6: Operational Control Dashboard & Management Simulation',
        shortTitle: 'Control Dashboard & Simulation',
        deliverableType: 'Capstone Dashboard & Simulation Analysis',
        wordCountOrFormat: '1,400 Words + KPI Dashboard',
        toolsRequired: 'Blackboard Ultra · Control Dashboard · APA 7th',
        heroSummary: 'Synthesize feedforward/feedback operational controls and Week 6 management simulation decisions into an A-grade MGT/521 capstone.',
        steps: [
          'Document key resource, staffing, and pricing choices made across each simulation round.',
          'Design an executive control dashboard tracking financial, operational, and customer variance thresholds.',
          'Propose corrective-action triggers for deviations exceeding ±5% of target KPIs.',
          'Tie simulation takeaways back to the full POLC cycle in polished APA 7th format.',
        ],
      }),
    ],
  },

  // 11. NSG/510
  {
    slug: 'nsg-510',
    code: 'NSG/510',
    title: 'Theoretical Foundations of Nursing Practice',
    college: 'College of Nursing & Health Professions',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks (MSN Core)',
    department: 'Law, Marketing & Health',
    citationStandard: 'APA 7th Edition + 5-Year CINAHL/PubMed Journals',
    toolsSummary: 'CINAHL / PubMed · PICOT Framework · Nursing Theories · APA 7th',
    heroSubcopy:
      'Working 12-hour clinical shifts while completing NSG/510 metaparadigm papers, PICOT worksheets, middle-range theory matrices, and EBP implementation proposals? Match with a DNP/MSN nursing specialist.',
    overviewParagraph1:
      'NSG/510 (Theoretical Foundations of Nursing Practice) is a foundational 3-credit MSN course at University of Phoenix connecting nursing metaparadigms, grand theories, and middle-range theories directly to Evidence-Based Practice (EBP) clinical quality improvement.',
    overviewParagraph2:
      'Career Relevance: Graduate nurses apply NSG/510 PICOT questions and theoretical frameworks directly to reduce hospital-acquired infections, improve patient safety, and lead unit-level clinical practice changes.',
    coreDeliverablesSummary:
      'Nursing Metaparadigm Analysis, Clinical PICOT Worksheet, Middle-Range Theory Comparison Matrix, Literature Synthesis Table & EBP Clinical Implementation Proposal',
    frameworkHeader: 'NSG/510 CORE FRAMEWORK: NURSING METAPARADIGM TO EBP CHANGE',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'M', title: 'Metaparadigm', color: 'orange', bullets: ['Person & Patient Focus', 'Health & Outcomes', 'Environment & Nursing'] },
      { badge: 'P', title: 'PICOT Design', color: 'amber', bullets: ['Population & Problem', 'Intervention vs. Comp', 'Measurable Outcome (T)'] },
      { badge: 'T', title: 'Middle-Range', color: 'emerald', bullets: ['Orem, Roy & Watson', 'Kolcaba / Pender Models', 'Clinical Theory Fit'] },
      { badge: 'E', title: 'EBP Proposal', color: 'blue', bullets: ['5-Yr CINAHL / PubMed', 'Johns Hopkins Evidence', 'Unit Implementation'] },
    ],
    frameworkOutcome: 'Wk 1–2 Metaparadigm & PICOT → Wk 3–4 Theory Matrix & Lit Synthesis → Wk 5–6 EBP Implementation Proposal',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Nursing Metaparadigm Philosophy Paper', title: 'Metaparadigm & Philosophy of Nursing Science', summary: 'Articulates how Person, Environment, Health, and Nursing shape advanced clinical judgment.' },
      { week: 'Week 2', deliverables: 'Clinical Practice Problem & PICOT Worksheet', title: 'Formulating Clinical PICOT Questions', summary: 'Translates a unit-level patient-safety or care-quality gap into a searchable clinical PICOT question.', subpageSlug: 'clinical-picot-worksheet' },
      { week: 'Week 3', deliverables: 'Grand vs. Middle-Range Theory Comparison Matrix', title: 'Evaluating Nursing Grand & Middle-Range Theories', summary: 'Compares two nursing theorists (e.g., Orem Self-Care, Roy Adaptation, Pender Health Promotion) on clinical applicability.', subpageSlug: 'nursing-theory-comparison-matrix' },
      { week: 'Week 4', deliverables: 'Peer-Reviewed Literature Synthesis Table', title: 'Evidence Appraisal & CINAHL/PubMed Synthesis', summary: 'Appraises 5–8 peer-reviewed nursing studies published within 5 years across levels of clinical evidence.', subpageSlug: 'cinahl-pubmed-literature-synthesis' },
      { week: 'Week 5', deliverables: 'Theoretical Framework Integration Draft', title: 'Bridging Nursing Theory to Practice Change', summary: 'Maps theoretical constructs directly onto nursing workflow interventions, stakeholder buy-in, and patient metrics.' },
      { week: 'Week 6', deliverables: 'Evidence-Based Practice (EBP) Clinical Proposal', title: 'EBP Clinical Implementation Capstone Proposal', summary: 'Delivers a complete APA 7th clinical practice-change proposal grounded in nursing theory and recent evidence.', subpageSlug: 'ebp-clinical-implementation-proposal' },
    ],
    examHeader: 'WEEK 6 EBP CLINICAL PROPOSAL & APA 7TH NURSING RUBRIC',
    examMetaRight: 'CINAHL / PUBMED · 5-YEAR SOURCES',
    examCardTitle: 'NSG/510 MSN Rigor',
    examStats: [
      { metric: '≤ 5 Years', label: 'Peer-Reviewed Journals', color: '#FB923C' },
      { metric: 'PICOT Ready', label: 'Clinical Framing', color: '#38BDF8' },
      { metric: 'Strict APA 7', label: 'MSN Heading Levels', color: '#34D399' },
    ],
    examRightTitle: 'NSG/510 CLINICAL WRITING CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Define Metaparadigm' },
      { step: 'STEP 02', label: 'Refine PICOT' },
      { step: 'STEP 03', label: 'Search CINAHL' },
      { step: 'STEP 04', label: 'Filter ≤ 5 Yrs' },
      { step: 'STEP 05', label: 'Match Theorist' },
      { step: 'STEP 06', label: 'Build Lit Matrix' },
      { step: 'STEP 07', label: 'Plan Unit Rollout' },
      { step: 'STEP 08', label: 'Audit APA 7th' },
    ],
    examSummary: 'MSN faculty in NSG/510 enforce strict currency of peer-reviewed nursing journals and exact APA 7th Edition formatting:',
    examCompetencies: [
      { title: '5-Year CINAHL & PubMed Currency:', detail: 'Using primary peer-reviewed nursing research published within the last five years (plus seminal theorist originals).' },
      { title: 'Clinical PICOT Precision:', detail: 'Framing measurable clinical outcomes (e.g., 30-day readmissions, CAUTI rates, fall incidence) over a realistic timeframe.' },
      { title: 'Strict APA 7th Nursing Formatting:', detail: 'Applying exact Level 1–3 headings, DOI hyperlinks, and objective scholarly nursing voice.' },
    ],
    sidebarReviewQuote: '“Working three 12-hour ICU shifts a week made NSG/510 intense—my MSN tutor helped me organize my PICOT and CINAHL synthesis matrix cleanly.”',
    sidebarReviewAuthor: '— Jessica R., RN, MSN Student',
    referenceGuideTitle: 'NSG/510 PICOT, Theory Matrix & EBP Outline (APA 7th)',
    referenceGuideLength: '1,600 Words + Lit Table',
    referenceGuideFit: 'NSG/510 Weeks 2–6',
    faqs: [
      { q: 'Are your NSG/510 tutors experienced with MSN and DNP nursing rubrics?', a: 'Yes. You work directly with MSN- and DNP-prepared nursing educators who understand CINAHL, PubMed, PICOT, and APA 7th.' },
      { q: 'Do you help verify that all journal articles meet the 5-year peer-reviewed rule?', a: 'Yes. We check publication dates, evidence levels, and exact DOI formatting in your reference list.' },
      { q: 'Can I book tutoring around 12-hour hospital shift schedules?', a: 'Absolutely—sessions and rubric reviews are available evenings, early mornings, and weekends.' },
    ],
    subpages: [
      makeSubpage('nsg-510', 'NSG/510', 'Theoretical Foundations of Nursing Practice', {
        slug: 'clinical-picot-worksheet',
        weekLabel: 'Week 2',
        title: 'NSG/510 Week 2: Clinical Practice Problem & PICOT Worksheet Guide',
        shortTitle: 'Clinical PICOT Worksheet',
        deliverableType: 'Clinical Worksheet & Rationale Paper',
        wordCountOrFormat: 'PICOT Matrix + 750-Word Rationale',
        toolsRequired: 'CINAHL / PubMed · PICOT Template · APA 7th',
        heroSummary: 'Formulate a sharp, searchable NSG/510 Week 2 clinical PICOT question grounded in your nursing unit’s patient-safety metrics.',
        steps: [
          'Identify a measurable clinical gap (e.g., falls, sepsis screening delay, medication errors, readmissions).',
          'Define Population (P), Intervention (I), Comparison (C), measurable Outcome (O), and Timeframe (T).',
          'Test Boolean search strings in CINAHL and PubMed to verify robust 5-year peer-reviewed evidence exists.',
          'Document clinical significance and stakeholder impact in clean APA 7th format.',
        ],
      }),
      makeSubpage('nsg-510', 'NSG/510', 'Theoretical Foundations of Nursing Practice', {
        slug: 'nursing-theory-comparison-matrix',
        weekLabel: 'Week 3',
        title: 'NSG/510 Week 3: Middle-Range Nursing Theory Comparison Matrix',
        shortTitle: 'Theory Comparison Matrix',
        deliverableType: 'Comparative Theory Matrix & Paper',
        wordCountOrFormat: 'Comparison Table + 1,050-Word Analysis',
        toolsRequired: 'Nursing Theory Literature · APA 7th',
        heroSummary: 'Compare two grand or middle-range nursing theories (e.g., Orem, Roy, Watson, Pender) and justify the strongest theoretical fit for your NSG/510 clinical problem.',
        steps: [
          'Select two distinct nursing theories relevant to your Week 2 PICOT population and intervention.',
          'Compare core assumptions, metaparadigm alignment, empirical testability, and clinical workflow utility in a structured matrix.',
          'Defend which single middle-range theory best guides your EBP clinical implementation plan.',
          'Cite both seminal theorist works and recent 5-year applied studies in APA 7th Edition.',
        ],
      }),
      makeSubpage('nsg-510', 'NSG/510', 'Theoretical Foundations of Nursing Practice', {
        slug: 'cinahl-pubmed-literature-synthesis',
        weekLabel: 'Week 4',
        title: 'NSG/510 Week 4: CINAHL & PubMed Literature Synthesis Table',
        shortTitle: 'Literature Synthesis Table',
        deliverableType: 'Evidence Appraisal Matrix & Synthesis',
        wordCountOrFormat: '5–8 Study Table + 1,050-Word Synthesis',
        toolsRequired: 'CINAHL / PubMed · Johns Hopkins EBP Levels · APA 7th',
        heroSummary: 'Appraise and synthesize 5-year peer-reviewed nursing studies into a clean NSG/510 Week 4 evidence matrix without article-by-article summarizing.',
        steps: [
          'Select 5–8 primary research articles or systematic reviews published within the last 5 years from CINAHL/PubMed.',
          'Extract study design, sample size, evidence level/quality rating, key findings, and limitations into an APA table.',
          'Synthesize overarching clinical themes across studies rather than writing disconnected single-article summaries.',
          'Audit all in-text citations and DOI reference entries to strict APA 7th standards.',
        ],
      }),
      makeSubpage('nsg-510', 'NSG/510', 'Theoretical Foundations of Nursing Practice', {
        slug: 'ebp-clinical-implementation-proposal',
        weekLabel: 'Week 6',
        title: 'NSG/510 Week 6: Evidence-Based Practice (EBP) Clinical Implementation Proposal',
        shortTitle: 'EBP Clinical Proposal',
        deliverableType: 'MSN Signature Clinical Proposal',
        wordCountOrFormat: '1,500–2,100 Words · APA 7th',
        toolsRequired: 'CINAHL / PubMed · Nursing Theory · APA 7th',
        heroSummary: 'Deliver a comprehensive NSG/510 Week 6 EBP Clinical Implementation Proposal integrating your PICOT question, chosen nursing theory, and 5-year evidence synthesis.',
        steps: [
          'Connect your Week 2 PICOT problem statement directly to your selected Week 3 middle-range nursing theory.',
          'Detail the clinical intervention protocol, nurse training plan, unit champions, and barrier-mitigation steps.',
          'Define pre- and post-implementation patient outcome metrics and ethical/HIPAA protection procedures.',
          'Verify all 5-year peer-reviewed references, headings, and APA 7th title/running-format rules.',
        ],
      }),
    ],
  },

  // 12. CIS/505
  {
    slug: 'cis-505',
    code: 'CIS/505',
    title: 'Information Systems & Enterprise Architecture',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks',
    department: 'Quant & Operations',
    citationStandard: 'APA 7th Edition + Architecture Diagrams',
    toolsSummary: 'TOGAF / Zachman · Lucidchart / Visio · Cloud Architecture · APA 7th',
    heroSubcopy:
      'Designing CIS/505 enterprise architecture blueprints, cloud migration strategies, cybersecurity governance frameworks, and IT-business alignment capstones? Match with a senior IT & MBA systems architect.',
    overviewParagraph1:
      'CIS/505 (Information Systems & Enterprise Architecture) bridges executive business strategy with scalable IT infrastructure—covering TOGAF/Zachman architecture models, ERP integration, cloud migration trade-offs, data governance, and NIST cybersecurity compliance.',
    overviewParagraph2:
      'Career Relevance: IT directors, solutions architects, and MBA managers use CIS/505 frameworks to modernize legacy systems, control cloud total cost of ownership (TCO), and govern enterprise risk.',
    coreDeliverablesSummary:
      'IT-Business Alignment Audit, TOGAF Enterprise Architecture Diagram, Cloud & ERP Migration Business Case, NIST Cybersecurity & Data Governance Plan & Capstone Blueprint',
    frameworkHeader: 'CIS/505 CORE FRAMEWORK: ENTERPRISE ARCHITECTURE LAYERS',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'B', title: 'Business Layer', color: 'orange', bullets: ['Strategic Capabilities', 'Value Stream Mapping', 'IT Governance Alignment'] },
      { badge: 'A', title: 'Application', color: 'amber', bullets: ['ERP / CRM Integration', 'API & Microservices', 'Legacy Modernization'] },
      { badge: 'D', title: 'Data & Cloud', color: 'emerald', bullets: ['Cloud IaaS / PaaS / SaaS', 'Data Lake Governance', 'TCO & SLA Benchmarks'] },
      { badge: 'S', title: 'Security & Risk', color: 'blue', bullets: ['Zero-Trust & NIST CSF', 'Disaster Recovery RTO', 'Compliance Controls'] },
    ],
    frameworkOutcome: 'Wk 1–2 Alignment & TOGAF Map → Wk 3–4 Cloud/ERP Case & Data → Wk 5–6 NIST Security & Enterprise Blueprint',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'IT-Business Strategic Alignment Audit', title: 'Strategic Role of Enterprise Information Systems', summary: 'Evaluates how legacy IT silos constrain business agility and maps IT investments to revenue and efficiency KPIs.' },
      { week: 'Week 2', deliverables: 'Enterprise Architecture Diagram (TOGAF / Zachman)', title: 'Enterprise Architecture Frameworks & Modeling', summary: 'Constructs a layered current-state vs. target-state architecture blueprint across Business, Data, Application, and Tech layers.', subpageSlug: 'enterprise-architecture-togaf-blueprint' },
      { week: 'Week 3', deliverables: 'Cloud & ERP Migration Business Case', title: 'Cloud Infrastructure, ERP & TCO Modeling', summary: 'Compares on-premise vs. AWS/Azure cloud migration across 3-year TCO, scalability, and vendor lock-in risks.', subpageSlug: 'cloud-erp-migration-business-case' },
      { week: 'Week 4', deliverables: 'Data Governance & Analytics Architecture Plan', title: 'Enterprise Data Governance & Master Data', summary: 'Establishes data stewardship, ETL quality standards, GDPR/CCPA privacy compliance, and BI access tiers.', subpageSlug: 'data-governance-security-framework' },
      { week: 'Week 5', deliverables: 'Cybersecurity & Business Continuity Plan', title: 'NIST Cybersecurity Framework & Disaster Recovery', summary: 'Defines Zero-Trust controls, RTO/RPO continuity targets, and incident-response playbooks.' },
      { week: 'Week 6', deliverables: 'Complete Enterprise Architecture Capstone Blueprint', title: 'Executive IT Modernization Roadmap & Capstone', summary: 'Presents a phased 18-month modernization roadmap, governance committee charter, and ROI business case.', subpageSlug: 'enterprise-modernization-capstone' },
    ],
    examHeader: 'WEEK 6 ENTERPRISE ARCHITECTURE BLUEPRINT & IT GOVERNANCE',
    examMetaRight: 'TOGAF LAYERS · NIST SECURITY',
    examCardTitle: 'CIS/505 Systems Mastery',
    examStats: [
      { metric: '4 EA Layers', label: 'Business → Tech', color: '#FB923C' },
      { metric: 'Cloud TCO', label: '3-Year ROI Case', color: '#38BDF8' },
      { metric: 'NIST / Zero-Trust', label: 'Risk Governance', color: '#34D399' },
    ],
    examRightTitle: 'CIS/505 ARCHITECTURE RUBRIC CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Audit Legacy Gaps' },
      { step: 'STEP 02', label: 'Draw TOGAF Map' },
      { step: 'STEP 03', label: 'Plan API / ERP' },
      { step: 'STEP 04', label: 'Calc Cloud TCO' },
      { step: 'STEP 05', label: 'Set Data Policy' },
      { step: 'STEP 06', label: 'Map NIST Controls' },
      { step: 'STEP 07', label: 'Set RTO / RPO' },
      { step: 'STEP 08', label: 'Polish APA 7th' },
    ],
    examSummary: 'CIS/505 faculty reward concrete architectural diagrams paired with executive-level TCO, SLA, and NIST security governance:',
    examCompetencies: [
      { title: 'Layered Visual Architecture Diagrams:', detail: 'Showing exact data flows, API gateways, cloud zones, and identity controls across all 4 EA layers.' },
      { title: 'Quantified Cloud & ERP ROI:', detail: 'Backing modernization proposals with realistic CapEx vs. OpEx TCO comparisons and risk mitigation.' },
      { title: 'NIST CSF & Regulatory Alignment:', detail: 'Integrating Zero-Trust identity, SOC 2 / HIPAA / GDPR privacy rules, and tested disaster-recovery metrics.' },
    ],
    sidebarReviewQuote: '“My CIS/505 tutor helped me turn a messy IT modernization draft into a crisp TOGAF layered diagram and 3-year cloud TCO proposal.”',
    sidebarReviewAuthor: '— Kevin P., Systems Analyst & MSIT Student',
    referenceGuideTitle: 'CIS/505 TOGAF Diagram & Cloud Migration Outline',
    referenceGuideLength: '1,750 Words + Diagram',
    referenceGuideFit: 'CIS/505 Weeks 2–6',
    faqs: [
      { q: 'Can you help create TOGAF or Zachman enterprise architecture diagrams for CIS/505?', a: 'Yes. We guide clean multi-layer architecture visuals in Lucidchart, Visio, or Draw.io ready to embed in APA 7th papers.' },
      { q: 'Do your CIS/505 tutors cover AWS/Azure cloud migration and NIST cybersecurity frameworks?', a: 'Yes—our senior IT architects and MSIT/MBA specialists cover cloud TCO, Zero-Trust security, and ERP integration.' },
      { q: 'Can you review my Week 6 Enterprise Modernization Capstone before Monday?', a: 'Yes, upload your rubric and draft for an end-to-end technical and APA 7th audit.' },
    ],
    subpages: [
      makeSubpage('cis-505', 'CIS/505', 'Information Systems & Enterprise Architecture', {
        slug: 'enterprise-architecture-togaf-blueprint',
        weekLabel: 'Week 2',
        title: 'CIS/505 Week 2: TOGAF Enterprise Architecture Current vs. Target Blueprint',
        shortTitle: 'TOGAF Architecture Blueprint',
        deliverableType: 'Architecture Diagram & Gap Analysis',
        wordCountOrFormat: 'EA Diagram + 1,050-Word Analysis',
        toolsRequired: 'TOGAF ADM · Lucidchart / Visio · APA 7th',
        heroSummary: 'Map Business, Data, Application, and Technology layers in your CIS/505 Week 2 TOGAF Enterprise Architecture blueprint.',
        steps: [
          'Document current-state legacy pain points (manual integrations, fragmented databases, downtime risks).',
          'Draw a crisp 4-layer target-state architecture diagram showing API gateways, identity providers, and cloud tiers.',
          'Execute a structured TOGAF gap matrix detailing retired, upgraded, and net-new system components.',
          'Cite TOGAF standards and peer-reviewed IT architecture literature in APA 7th.',
        ],
      }),
      makeSubpage('cis-505', 'CIS/505', 'Information Systems & Enterprise Architecture', {
        slug: 'cloud-erp-migration-business-case',
        weekLabel: 'Week 3',
        title: 'CIS/505 Week 3: Cloud & ERP Migration Business Case (TCO & ROI)',
        shortTitle: 'Cloud & ERP Business Case',
        deliverableType: 'IT Investment Business Case',
        wordCountOrFormat: '1,050–1,400 Words + TCO Table',
        toolsRequired: 'Excel TCO Model · AWS/Azure Pricing · APA 7th',
        heroSummary: 'Build a CFO-ready CIS/505 Week 3 cloud and ERP migration business case quantifying 3-year TCO, scalability gains, and vendor risk controls.',
        steps: [
          'Compare IaaS, PaaS, and SaaS deployment patterns against workload latency and customization requirements.',
          'Model 3-year Total Cost of Ownership (licensing, migration labor, training, cloud OpEx vs. hardware CapEx).',
          'Address cutover risks, parallel-run testing, and multi-cloud exit clauses to avoid vendor lock-in.',
          'Present executive ROI metrics and scholarly citations in APA 7th Edition.',
        ],
      }),
      makeSubpage('cis-505', 'CIS/505', 'Information Systems & Enterprise Architecture', {
        slug: 'data-governance-security-framework',
        weekLabel: 'Week 4',
        title: 'CIS/505 Week 4: Enterprise Data Governance & NIST Security Plan',
        shortTitle: 'Data Governance & NIST Plan',
        deliverableType: 'Governance & Cybersecurity Plan',
        wordCountOrFormat: '1,050–1,400 Words · APA 7th',
        toolsRequired: 'NIST CSF · Zero-Trust · GDPR/HIPAA · APA 7th',
        heroSummary: 'Design a rigorous CIS/505 Week 4 data governance charter and NIST Cybersecurity Framework control plan protecting enterprise assets.',
        steps: [
          'Define data ownership roles (Data Owners, Stewards, Custodians) and master-data quality KPIs.',
          'Map encryption at rest/in transit, RBAC/MFA identity controls, and Zero-Trust network segmentation.',
          'Align controls to NIST CSF functions (Govern, Identify, Protect, Detect, Respond, Recover) and RTO/RPO targets.',
          'Audit citations and governance tables to exact APA 7th formatting rules.',
        ],
      }),
      makeSubpage('cis-505', 'CIS/505', 'Information Systems & Enterprise Architecture', {
        slug: 'enterprise-modernization-capstone',
        weekLabel: 'Week 6',
        title: 'CIS/505 Week 6: Complete Enterprise Architecture Modernization Capstone',
        shortTitle: 'EA Modernization Capstone',
        deliverableType: 'Signature Architecture Capstone',
        wordCountOrFormat: '1,800–2,400 Words + Blueprints',
        toolsRequired: 'TOGAF · Cloud TCO · NIST CSF · APA 7th',
        heroSummary: 'Deliver an executive-grade CIS/505 Week 6 Enterprise Architecture Capstone unifying layered diagrams, migration roadmap, TCO budget, and governance.',
        steps: [
          'Integrate Weeks 1–5 architecture blueprints, cloud TCO models, and NIST security policies into one unified strategy.',
          'Build a phased 18-month migration roadmap (Quick Wins → Core ERP/Cloud → Analytics Optimization).',
          'Define Architecture Review Board (ARB) KPIs, SLA scorecards, and change-management adoption plans.',
          'Complete a thorough APA 7th citation, diagram-labeling, and originality check prior to upload.',
        ],
      }),
    ],
  },

  // 13. STR/581
  {
    slug: 'str-581',
    code: 'STR/581',
    title: 'Strategic Planning & Implementation (MBA Capstone)',
    college: 'College of Business & Information Technology',
    creditsAndDuration: '3 Graduate Credits · 6 Accelerated Weeks (MBA Capstone)',
    department: 'Leadership & HR',
    citationStandard: 'APA 7th Edition + Live Financial & Industry Filings',
    toolsSummary: 'Porter’s Five Forces · EFE/IFE/IE Matrices · Capsim / Capstone Plan · APA 7th',
    heroSubcopy:
      'Completing your University of Phoenix MBA Capstone in STR/581? Get executive 1-on-1 guidance across Porter’s Five Forces, EFE/IFE/SPACE matrices, financial projections, Balanced Scorecards, and boardroom decks.',
    overviewParagraph1:
      'STR/581 (Strategic Planning & Implementation) is the culminating 3-credit MBA Capstone at University of Phoenix. It synthesizes finance, marketing, operations, accounting, and leadership into an integrated multi-year corporate strategic plan for a real publicly traded company.',
    overviewParagraph2:
      'Career Relevance: Graduating MBA candidates use STR/581 strategic formulation and Balanced Scorecard implementation plans as executive portfolio pieces for VP, director, and strategy roles.',
    coreDeliverablesSummary:
      'Mission/Vision & Ethics Audit, External (PESTEL/Five Forces/EFE) Scan, Internal (VRIO/IFE/Financial) Audit, Strategic Matrix Selection (SWOT/SPACE), Implementation Plan & Executive Board Presentation',
    frameworkHeader: 'STR/581 CORE FRAMEWORK: MBA CAPSTONE STRATEGY PIPELINE',
    frameworkBadge: 'WEEKS 1–6',
    frameworkPillars: [
      { badge: 'E', title: 'External Audit', color: 'orange', bullets: ['Porter’s Five Forces', 'PESTEL & Competitor CPM', 'Weighted EFE Matrix'] },
      { badge: 'I', title: 'Internal Audit', color: 'amber', bullets: ['VRIO Core Competencies', '3-Year 10-K Financials', 'Weighted IFE Matrix'] },
      { badge: 'F', title: 'Formulation', color: 'emerald', bullets: ['TOWS / SPACE / BCG', 'QSPM Quantitative Score', 'Generic & Global Strategy'] },
      { badge: 'X', title: 'Execution', color: 'blue', bullets: ['3-Year Pro Forma P&L', 'Balanced Scorecard KPIs', 'Executive Board Deck'] },
    ],
    frameworkOutcome: 'Wk 1–2 Vision & External EFE → Wk 3–4 Internal IFE & QSPM Choice → Wk 5–6 Pro Forma Financials & Capstone Deck',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Company Charter, Vision/Mission & Governance Audit', title: 'Strategic Vision, Mission & Corporate Governance', summary: 'Selects a public corporation, critiques its mission/vision statement, and audits board governance and ESG alignment.' },
      { week: 'Week 2', deliverables: 'External Scan: Five Forces, CPM & EFE Matrix', title: 'External Environmental & Industry Analysis', summary: 'Quantifies industry attractiveness via Porter’s Five Forces, Competitive Profile Matrix (CPM), and weighted EFE scores.', subpageSlug: 'external-audit-five-forces-efe' },
      { week: 'Week 3', deliverables: 'Internal Audit: VRIO, 10-K Ratios & IFE Matrix', title: 'Internal Capabilities & Financial Health Audit', summary: 'Evaluates VRIO competitive advantages, SEC 10-K financial trends, and weighted Internal Factor Evaluation (IFE).', subpageSlug: 'internal-audit-vrio-ife-matrix' },
      { week: 'Week 4', deliverables: 'Strategic Alternatives & QSPM Selection Paper', title: 'Strategy Formulation (SWOT, SPACE & QSPM)', summary: 'Generates concrete strategic alternatives and scores them objectively via a Quantitative Strategic Planning Matrix (QSPM).', subpageSlug: 'strategy-formulation-qspm-selection' },
      { week: 'Week 5', deliverables: '3-Year Pro Forma Financials & Implementation Plan', title: 'Resource Allocation, Pro Forma & Change Plan', summary: 'Projects 3-year revenue/EBIT impact, funding requirements, org-structure updates, and Balanced Scorecard KPIs.' },
      { week: 'Week 6', deliverables: 'Final Strategic Plan Capstone & Board Deck', title: 'MBA Capstone Strategic Plan & Executive Deck', summary: 'Delivers the complete APA 7th MBA Strategic Plan plus a polished boardroom PowerPoint presentation with speaker notes.', subpageSlug: 'mba-capstone-strategic-plan-deck' },
    ],
    examHeader: 'WEEK 6 MBA CAPSTONE STRATEGIC PLAN & EXECUTIVE BOARD DECK',
    examMetaRight: 'LIVE 10-K · EFE/IFE/QSPM',
    examCardTitle: 'STR/581 MBA Capstone',
    examStats: [
      { metric: 'EFE/IFE/QSPM', label: 'Weighted Matrices', color: '#FB923C' },
      { metric: '3-Yr Pro Forma', label: 'Financial Proof', color: '#38BDF8' },
      { metric: 'Board Deck', label: 'Executive Synthesis', color: '#34D399' },
    ],
    examRightTitle: 'STR/581 CAPSTONE RUBRIC CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Audit Vision/ESG' },
      { step: 'STEP 02', label: 'Score EFE (1.00)' },
      { step: 'STEP 03', label: 'Score IFE (1.00)' },
      { step: 'STEP 04', label: 'Map Five Forces' },
      { step: 'STEP 05', label: 'Rank via QSPM' },
      { step: 'STEP 06', label: 'Build Pro Forma' },
      { step: 'STEP 07', label: 'Link Scorecard' },
      { step: 'STEP 08', label: 'Polish Board Deck' },
    ],
    examSummary: 'As the final MBA capstone, STR/581 requires exact matrix weight verification (weights must sum to 1.00!) and seamless financial-to-strategy integration:',
    examCompetencies: [
      { title: 'Mathematically Accurate Strategy Matrices:', detail: 'Ensuring EFE, IFE, CPM, and QSPM weights total exactly 1.00 with clear weighted-score justification.' },
      { title: 'Cross-Functional MBA Integration:', detail: 'Connecting finance (pro forma ROI), marketing (growth segments), and operations (execution capacity) coherently.' },
      { title: 'Boardroom Executive Polish:', detail: 'Presenting sharp visual slides, speaker notes, and current SEC 10-K + scholarly APA 7th citations.' },
    ],
    sidebarReviewQuote: '“STR/581 was my final MBA class—my capstone mentor verified every EFE/IFE/QSPM weight and 3-year pro forma tab so I graduated with honors.”',
    sidebarReviewAuthor: '— Daniel W., University of Phoenix MBA Graduate',
    referenceGuideTitle: 'STR/581 EFE, IFE, QSPM & Pro Forma Capstone Guide',
    referenceGuideLength: '2,400 Words + Matrices',
    referenceGuideFit: 'STR/581 Weeks 2–6',
    faqs: [
      { q: 'Do you help with EFE, IFE, CPM, SPACE, and QSPM strategic matrices in STR/581?', a: 'Yes. We verify every matrix weight sums to 1.00 and ensure ratings align logically with your SEC 10-K evidence.' },
      { q: 'Can a tutor review my 3-year Pro Forma financial projections and Capstone Board Deck?', a: 'Yes. Our strategy and corporate finance mentors audit both Excel pro formas and PowerPoint speaker notes.' },
      { q: 'Do you support Capsim or Capstone business simulations if included in my STR/581 cohort?', a: 'Yes—we provide 1-on-1 simulation strategy coaching covering R&D positioning, capacity, and finance rounds.' },
    ],
    subpages: [
      makeSubpage('str-581', 'STR/581', 'Strategic Planning & Implementation (MBA Capstone)', {
        slug: 'external-audit-five-forces-efe',
        weekLabel: 'Week 2',
        title: 'STR/581 Week 2: Porter’s Five Forces, CPM & Weighted EFE Matrix',
        shortTitle: 'External Audit & EFE Matrix',
        deliverableType: 'External Strategic Audit Paper',
        wordCountOrFormat: '1,400 Words + EFE/CPM Tables',
        toolsRequired: 'IBISWorld · Porter’s Five Forces · EFE Matrix · APA 7th',
        heroSummary: 'Score industry forces and build mathematically exact Competitive Profile (CPM) and External Factor Evaluation (EFE) matrices for STR/581 Week 2.',
        steps: [
          'Evaluate all five Porter forces (rivalry, entry barriers, substitutes, buyer/supplier power) with concrete industry data.',
          'List 10–14 external opportunities and threats, assigning weights totaling exactly 1.00 and response ratings (1–4).',
          'Benchmark your firm against 2 major rivals in a Competitive Profile Matrix (CPM) across critical success factors.',
          'Interpret total weighted scores (above/below 2.50 average) in clean APA 7th format.',
        ],
      }),
      makeSubpage('str-581', 'STR/581', 'Strategic Planning & Implementation (MBA Capstone)', {
        slug: 'internal-audit-vrio-ife-matrix',
        weekLabel: 'Week 3',
        title: 'STR/581 Week 3: VRIO Audit, SEC 10-K Ratios & Weighted IFE Matrix',
        shortTitle: 'Internal Audit & IFE Matrix',
        deliverableType: 'Internal Capability & Financial Audit',
        wordCountOrFormat: '1,400 Words + IFE & 10-K Tables',
        toolsRequired: 'SEC 10-K · VRIO Framework · IFE Matrix · APA 7th',
        heroSummary: 'Evaluate sustainable competitive advantages via VRIO, 3-year SEC 10-K ratios, and a weighted IFE Matrix in STR/581 Week 3.',
        steps: [
          'Extract 3 years of revenue, operating margin, ROE, and free cash flow from your firm’s audited SEC 10-K.',
          'Test core resources against Valuable, Rare, Inimitable, and Organized (VRIO) criteria.',
          'Build an Internal Factor Evaluation (IFE) matrix with weights summing to 1.00 and exact ratings (1–2 weaknesses, 3–4 strengths).',
          'Synthesize internal readiness for strategic expansion in APA 7th format.',
        ],
      }),
      makeSubpage('str-581', 'STR/581', 'Strategic Planning & Implementation (MBA Capstone)', {
        slug: 'strategy-formulation-qspm-selection',
        weekLabel: 'Week 4',
        title: 'STR/581 Week 4: TOWS, SPACE & QSPM Strategic Selection Paper',
        shortTitle: 'QSPM Strategy Selection',
        deliverableType: 'Strategy Formulation & Matrix Paper',
        wordCountOrFormat: '1,400 Words + QSPM Workbook',
        toolsRequired: 'Excel QSPM Matrix · SPACE / TOWS · APA 7th',
        heroSummary: 'Compare concrete growth strategies objectively using TOWS, SPACE, and a Quantitative Strategic Planning Matrix (QSPM) in STR/581 Week 4.',
        steps: [
          'Generate 2–3 mutually exclusive strategic alternatives (e.g., Market Development, Product Innovation, Strategic Acquisition).',
          'Transfer your exact Week 2 EFE and Week 3 IFE factors and weights directly into the QSPM matrix.',
          'Assign Attractiveness Scores (AS 1–4) objectively without duplicating scores across columns in the same row.',
          'Defend the highest Total Attractiveness Score (TAS) strategy with scholarly strategy citations in APA 7th.',
        ],
      }),
      makeSubpage('str-581', 'STR/581', 'Strategic Planning & Implementation (MBA Capstone)', {
        slug: 'mba-capstone-strategic-plan-deck',
        weekLabel: 'Week 6',
        title: 'STR/581 Week 6: Final MBA Capstone Strategic Plan & Executive Board Deck',
        shortTitle: 'MBA Capstone Plan & Deck',
        deliverableType: 'Cumulative Strategic Plan + Board Presentation',
        wordCountOrFormat: '2,800+ Words + 15-Slide Deck & Pro Forma',
        toolsRequired: 'Excel Pro Forma · PowerPoint · APA 7th',
        heroSummary: 'Deliver your culminating STR/581 MBA Capstone Strategic Plan, 3-year financial pro forma, Balanced Scorecard, and boardroom deck.',
        steps: [
          'Unify external EFE, internal IFE, QSPM strategic choice, and 3-year pro forma financial impact cleanly.',
          'Build a Balanced Scorecard assigning quarterly KPIs, executive owners, and risk-mitigation triggers.',
          'Design a 12–15 slide executive boardroom deck with crisp visuals and thorough APA-cited speaker notes.',
          'Verify all 10-K data, matrix sums, and APA 7th formatting for a top capstone score.',
        ],
      }),
    ],
  },

  // 14. RES/710
  {
    slug: 'res-710',
    code: 'RES/710',
    title: 'Statistical Research Methods & SPSS (Doctoral)',
    college: 'College of Doctoral Studies',
    creditsAndDuration: '3 Doctoral Credits · 8 Weeks (DBA / EdD / DHA / PhD)',
    department: 'Quant & Operations',
    citationStandard: 'APA 7th Edition Doctoral Quantitative Reporting',
    toolsSummary: 'IBM SPSS Statistics · G*Power · APA 7th Doctoral Tables',
    heroSubcopy:
      'Navigating doctoral SPSS datasets, G*Power a-priori sample size calculations, MANOVA/regression assumption testing, and APA 7th doctoral reporting in RES/710? Work 1-on-1 with PhD biostatisticians & methodologists.',
    overviewParagraph1:
      'RES/710 (Statistical Research Methods & SPSS) is a rigorous 3-credit University of Phoenix doctoral course preparing DBA, EdD, DHA, and PhD candidates to design quantitative dissertation methodologies, calculate statistical power in G*Power, test parametric assumptions, and execute advanced inferential analyses in IBM SPSS.',
    overviewParagraph2:
      'Career & Dissertation Relevance: RES/710 directly builds Chapter 3 (Methodology) and Chapter 4 (Data Analysis) competencies required for Institutional Review Board (IRB) approval and successful dissertation defense.',
    coreDeliverablesSummary:
      'G*Power Sample Size Justification, Parametric Assumption Diagnostics in SPSS, Factorial ANOVA / Non-Parametric Labs, Multiple & Logistic Regression Outputs & Doctoral Quantitative Critique',
    frameworkHeader: 'RES/710 CORE FRAMEWORK: DOCTORAL QUANTITATIVE DISSERTATION PIPELINE',
    frameworkBadge: 'DOCTORAL BLOCK',
    frameworkPillars: [
      { badge: 'G', title: 'Power & Design', color: 'orange', bullets: ['G*Power A-Priori N', 'Effect Size (f², d, w)', 'Internal/External Validity'] },
      { badge: 'A', title: 'Assumptions', color: 'amber', bullets: ['Shapiro-Wilk Normality', 'Levene Homogeneity', 'VIF Multicollinearity'] },
      { badge: 'I', title: 'SPSS Modeling', color: 'emerald', bullets: ['Factorial ANOVA / ANCOVA', 'Multiple & Logistic Reg', 'Mann-Whitney / Kruskal'] },
      { badge: 'D', title: 'APA 7 Ch. 4', color: 'blue', bullets: ['Exact F, t, β, CI Reporting', 'Doctoral APA Tables', 'Dissertation Alignment'] },
    ],
    frameworkOutcome: 'G*Power Sample Justification → SPSS Assumption Audit → Multivariate Modeling → Doctoral APA 7th Chapter 4 Report',
    weeklyModules: [
      { week: 'Week 1', deliverables: 'Quantitative Research Alignment & Variable Operationalization', title: 'Doctoral Research Alignment & Measurement Validity', summary: 'Aligns doctoral problem statements, research questions, hypotheses, Cronbach’s alpha reliability, and construct validity.' },
      { week: 'Week 2', deliverables: 'G*Power A-Priori Sample Size & Data Screening Lab', title: 'Statistical Power (G*Power) & Parametric Assumptions', summary: 'Calculates minimum sample sizes in G*Power (α = .05, power = .80) and screens SPSS datasets for outliers and normality.', subpageSlug: 'gpower-sample-size-assumptions-spss' },
      { week: 'Week 3', deliverables: 'Independent, Paired t-Tests & Non-Parametric Alternatives', title: 'Two-Group Parametric & Non-Parametric Comparisons', summary: 'Runs SPSS t-tests alongside Mann-Whitney U and Wilcoxon Signed-Rank tests when normality assumptions fail.' },
      { week: 'Week 4', deliverables: 'Factorial ANOVA, ANCOVA & Post-Hoc SPSS Lab', title: 'Multi-Factor Variance & Interaction Modeling', summary: 'Evaluates main effects, interaction plots, partial eta-squared (ηp²), and Tukey/Bonferroni post-hoc comparisons in SPSS.', subpageSlug: 'factorial-anova-ancova-spss-lab' },
      { week: 'Week 5', deliverables: 'Multiple Linear & Binary Logistic Regression Lab', title: 'Predictive Multivariate & Logistic Regression', summary: 'Tests hierarchical regression, odds ratios Exp(B), Nagelkerke R², and collinearity diagnostics in IBM SPSS.', subpageSlug: 'multiple-logistic-regression-spss' },
      { week: 'Week 6–8', deliverables: 'Doctoral Quantitative Methodology & Results Report', title: 'Dissertation Chapter 3/4 Quantitative Alignment', summary: 'Synthesizes G*Power, SPSS diagnostics, and APA 7th tables into a defense-ready doctoral results manuscript.', subpageSlug: 'doctoral-quantitative-results-apa7' },
    ],
    examHeader: 'DOCTORAL SPSS DIAGNOSTICS & APA 7TH CHAPTER 4 RIGOR',
    examMetaRight: 'IBM SPSS · G*POWER · DOCTORAL APA',
    examCardTitle: 'RES/710 Doctoral Rigor',
    examStats: [
      { metric: 'G*Power 3.1', label: 'A-Priori Sample N', color: '#FB923C' },
      { metric: 'IBM SPSS', label: 'Assumption + Models', color: '#38BDF8' },
      { metric: 'APA 7 Ch. 4', label: 'Exact Stat Tables', color: '#34D399' },
    ],
    examRightTitle: 'RES/710 DOCTORAL ANALYSIS CHECKLIST',
    examSteps: [
      { step: 'STEP 01', label: 'Align RQ & H₀' },
      { step: 'STEP 02', label: 'Run G*Power N' },
      { step: 'STEP 03', label: 'Screen Outliers' },
      { step: 'STEP 04', label: 'Test Normality' },
      { step: 'STEP 05', label: 'Check Levene/VIF' },
      { step: 'STEP 06', label: 'Run SPSS Model' },
      { step: 'STEP 07', label: 'Calc Effect Size' },
      { step: 'STEP 08', label: 'Format APA 7 Ch.4' },
    ],
    examSummary: 'Doctoral faculty in RES/710 scrutinize statistical power justification, assumption verification before running parametric models, and exact APA 7th doctoral reporting:',
    examCompetencies: [
      { title: 'Defensible G*Power Calculations:', detail: 'Documenting exact test family, effect size rationale (Cohen’s f² / d), α = .05, and 1 − β = .80 power screenshots.' },
      { title: 'Parametric Assumption Verification:', detail: 'Testing Shapiro-Wilk, Q-Q plots, Levene’s test, Mahalanobis distance, and VIF before interpreting p-values.' },
      { title: 'Dissertation-Grade APA 7th Reporting:', detail: 'Reporting exact statistics (e.g., F(2, 117) = 6.42, p = .002, ηp² = .10) with publication-ready doctoral tables.' },
    ],
    sidebarReviewQuote: '“My PhD statistics mentor in RES/710 made SPSS assumption testing, G*Power screenshots, and APA 7th Chapter 4 tables crystal clear.”',
    sidebarReviewAuthor: '— Dr. Marcus T. (DBA Candidate, University of Phoenix)',
    referenceGuideTitle: 'RES/710 SPSS Assumption & Doctoral APA 7th Reporting Guide',
    referenceGuideLength: '1,950 Words + SPSS Tables',
    referenceGuideFit: 'RES/710 Doctoral Block',
    faqs: [
      { q: 'Are your RES/710 tutors PhD-level quantitative methodologists experienced with IBM SPSS?', a: 'Yes. Doctoral candidates work directly with PhD statisticians and methodologists fluent in IBM SPSS, G*Power, and University of Phoenix doctoral rubrics.' },
      { q: 'Can you walk me through G*Power sample size calculations and assumption testing?', a: 'Yes. We explain every G*Power parameter and walk through normality, homoscedasticity, and VIF checks live in SPSS.' },
      { q: 'Will my RES/710 tables match University of Phoenix dissertation APA 7th requirements?', a: 'Yes—every table follows strict APA 7th doctoral formatting with italicized statistical symbols, exact p-values, and confidence intervals.' },
    ],
    subpages: [
      makeSubpage('res-710', 'RES/710', 'Statistical Research Methods & SPSS (Doctoral)', {
        slug: 'gpower-sample-size-assumptions-spss',
        weekLabel: 'Week 2',
        title: 'RES/710 Week 2: G*Power Sample Size & SPSS Parametric Assumptions Lab',
        shortTitle: 'G*Power & SPSS Assumptions',
        deliverableType: 'Doctoral Power & Data Screening Report',
        wordCountOrFormat: 'G*Power Output + SPSS Screening + 1,050 Words',
        toolsRequired: 'G*Power 3.1 · IBM SPSS · APA 7th',
        heroSummary: 'Justify minimum doctoral sample sizes in G*Power 3.1 and execute rigorous normality, linearity, and outlier screening in IBM SPSS for RES/710.',
        steps: [
          'Select the exact G*Power test family matching your primary hypothesis (e.g., F-tests Linear Multiple Regression, f² = .15, α = .05, power = .80).',
          'Screen your SPSS dataset for missing data mechanisms (MCAR/MAR), Z-score outliers, and Mahalanobis distance.',
          'Evaluate Shapiro-Wilk tests, skewness/kurtosis ratios, Q-Q plots, and Levene’s homogeneity of variance.',
          'Document whether parametric assumptions hold or justify non-parametric/bootstrapped alternatives in APA 7th.',
        ],
      }),
      makeSubpage('res-710', 'RES/710', 'Statistical Research Methods & SPSS (Doctoral)', {
        slug: 'factorial-anova-ancova-spss-lab',
        weekLabel: 'Week 4',
        title: 'RES/710 Week 4: Factorial ANOVA, ANCOVA & Post-Hoc SPSS Lab',
        shortTitle: 'Factorial ANOVA & ANCOVA',
        deliverableType: 'SPSS Multivariate Output & APA Report',
        wordCountOrFormat: 'SPSS Output + 1,200-Word Results Section',
        toolsRequired: 'IBM SPSS GLM · APA 7th Doctoral Tables',
        heroSummary: 'Run two-way ANOVA and ANCOVA in IBM SPSS, interpret interaction plots and partial eta-squared (ηp²), and format doctoral APA 7th tables.',
        steps: [
          'Verify homogeneity of regression slopes (for ANCOVA) and Levene’s equality of error variances in SPSS GLM.',
          'Interpret both main effects and interaction terms before examining Tukey HSD or Bonferroni pairwise post-hoc tests.',
          'Report exact F-ratios, degrees of freedom, exact p-values, and partial eta-squared (ηp²) effect sizes.',
          'Present clean doctoral APA 7th ANOVA summary tables and profile interaction plots.',
        ],
      }),
      makeSubpage('res-710', 'RES/710', 'Statistical Research Methods & SPSS (Doctoral)', {
        slug: 'multiple-logistic-regression-spss',
        weekLabel: 'Week 5',
        title: 'RES/710 Week 5: Multiple Linear & Binary Logistic Regression in SPSS',
        shortTitle: 'Multiple & Logistic Regression',
        deliverableType: 'Doctoral Predictive Modeling Lab',
        wordCountOrFormat: 'SPSS Regression Output + 1,400-Word Report',
        toolsRequired: 'IBM SPSS · VIF / Hosmer-Lemeshow · APA 7th',
        heroSummary: 'Execute hierarchical multiple regression and binary logistic regression in IBM SPSS with full collinearity, R², and odds-ratio reporting for RES/710.',
        steps: [
          'Check independence of errors (Durbin-Watson), residual homoscedasticity, and VIF (< 5) multicollinearity thresholds.',
          'For linear models, report R², Adjusted R², omnibus F, unstandardized B, SE, standardized β, 95% CI, and p.',
          'For binary logistic models, report omnibus χ², Hosmer-Lemeshow fit, Nagelkerke R², Wald χ², and Exp(B) odds ratios.',
          'Convert raw SPSS tables into concise, defense-ready APA 7th doctoral regression tables.',
        ],
      }),
      makeSubpage('res-710', 'RES/710', 'Statistical Research Methods & SPSS (Doctoral)', {
        slug: 'doctoral-quantitative-results-apa7',
        weekLabel: 'Weeks 6–8',
        title: 'RES/710 Final: Doctoral Quantitative Methodology & APA 7th Results Report',
        shortTitle: 'Doctoral Quantitative Results',
        deliverableType: 'Doctoral Capstone Quantitative Manuscript',
        wordCountOrFormat: '2,000–2,600 Words + SPSS & G*Power Appendices',
        toolsRequired: 'IBM SPSS · G*Power · APA 7th Doctoral Style',
        heroSummary: 'Synthesize your full RES/710 quantitative design, assumption diagnostics, inferential SPSS models, and APA 7th Chapter 4 tables for doctoral committee review.',
        steps: [
          'Ensure 100% alignment across Purpose Statement, Research Questions, Hypotheses, Instrumentation, and SPSS Test Choice.',
          'Present descriptive demographic statistics cleanly before reporting inferential assumption checks and hypothesis outcomes.',
          'Discuss statistical significance alongside practical effect size and methodological limitations.',
          'Audit every italicized statistic (M, SD, F, t, p, β, ηp²), table note, and peer-reviewed reference to strict APA 7th.',
        ],
      }),
    ],
  },
];

const UOP_TIER2_BY_SLUG = new Map<string, UopCourseDetail>(
  UOP_TIER2_COURSES.map((course) => [course.slug, course])
);

const ALL_UOP_SUBPAGES: UopDeliverableSubpage[] = [
  ...LDR_531_SUBPAGES,
  ...UOP_TIER2_COURSES.flatMap((course) => course.subpages),
];

const UOP_SUBPAGE_BY_KEY = new Map<string, UopDeliverableSubpage>(
  ALL_UOP_SUBPAGES.map((sub) => [`${sub.courseSlug}/${sub.slug}`, sub])
);

export function getUopTier2Course(courseSlug: string): UopCourseDetail | null {
  const clean = courseSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return UOP_TIER2_BY_SLUG.get(clean) || null;
}

export function isKnownUopTier2CourseSlug(courseSlug: string): boolean {
  const clean = courseSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return clean === 'ldr-531' || UOP_TIER2_BY_SLUG.has(clean);
}

export function getUopDeliverableSubpage(
  courseSlug: string,
  deliverableSlug: string
): UopDeliverableSubpage | null {
  const c = courseSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  const d = deliverableSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return UOP_SUBPAGE_BY_KEY.get(`${c}/${d}`) || null;
}

export function getUopSubpagesForCourse(courseSlug: string): UopDeliverableSubpage[] {
  const c = courseSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (c === 'ldr-531') return LDR_531_SUBPAGES;
  return UOP_TIER2_BY_SLUG.get(c)?.subpages || [];
}

export function getAllUopTier2Slugs(): string[] {
  return ['ldr-531', ...UOP_TIER2_COURSES.map((c) => c.slug)];
}

export function getAllUopTier3Routes(): Array<{ courseSlug: string; slug: string; path: string; title: string }> {
  return ALL_UOP_SUBPAGES.map((sub) => ({
    courseSlug: sub.courseSlug,
    slug: sub.slug,
    path: `/myuniversity/university-of-phoenix/${sub.courseSlug}/${sub.slug}`,
    title: sub.title,
  }));
}
