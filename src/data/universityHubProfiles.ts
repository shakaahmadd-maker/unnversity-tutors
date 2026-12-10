import {
  UNIVERSITIES_DATA,
  type CountryRegion,
  type UniversityItem,
} from './universities54';

export interface UniversityDetailedCourse {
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
}

export interface GradingScaleRow {
  grade: string;
  percentage: string;
  points: string;
  tone: 'emerald' | 'slate' | 'amber' | 'rose';
}

export interface UniversityHubProfile {
  university: UniversityItem;
  courses: UniversityDetailedCourse[];
  departments: string[];
  overviewHeadline: string;
  overviewParagraphs: [string, string];
  cadenceHeader: string;
  cadenceTag: string;
  cadencePhases: [
    { label: string; title: string; subtitle: string },
    { label: string; title: string; subtitle: string },
    { label: string; title: string; subtitle: string },
  ];
  rhythmHeading: string;
  rhythmPillLeft: string;
  rhythmPillRight: string;
  academicHighlights: [
    { eyebrow: string; title: string; desc: string },
    { eyebrow: string; title: string; desc: string },
    { eyebrow: string; title: string; desc: string },
  ];
  colleges: [
    { name: string; tracks: string },
    { name: string; tracks: string },
    { name: string; tracks: string },
  ];
  lmsRhythmSteps: [
    { title: string; desc: string },
    { title: string; desc: string },
    { title: string; desc: string },
  ];
  enrollmentSteps: string[];
  gradingScaleHeading: string;
  gradingScaleColumns: [string, string, string];
  gradingScaleRows: GradingScaleRow[];
  citationStandard: string;
  faqs: Array<{ q: string; a: string }>;
  regionalHub: { label: string; view: string; href: string };
  siblingUniversities: UniversityItem[];
}

function detectCourseDomain(code: string, title: string): {
  dept: string;
  weeks: { label: string; text: string }[];
  rubric: string;
  extraTools: string;
  desc: string;
} {
  const combined = `${code} ${title}`.toLowerCase();

  if (
    /\b(cs|csc|csci|cosc|compx|comp|it|info|damg|tech|netw|sec|cys|ctch|itc|bit|m250|m251|tm35|cm10|cm20|dlbcs|c949|c950|en\.605|158\.100|159\.101|sit7|cst4|wi-204|mod 16|program|algorithm|data structure|cyber|operating system|software|python|java|cloud|network|database|machine learning|artificial intelligence|deep learning|security)\b/.test(
      combined
    )
  ) {
    return {
      dept: 'Computer Science & IT',
      desc: `Hands-on technical coursework in ${title} covering algorithm design, clean architecture, automated test-suite verification, and structured lab documentation.`,
      weeks: [
        {
          label: 'Early Modules:',
          text: `Core ${title} fundamentals, environment configuration, and foundational coding or architecture labs`,
        },
        {
          label: 'Mid-Term Labs:',
          text: 'Applied implementation projects, debugging edge cases, complexity/security analysis, and peer code walkthroughs',
        },
        {
          label: 'Final Project & Exam:',
          text: 'End-to-end capstone submission, unit-test verification, technical report, and timed assessment preparation',
        },
      ],
      rubric:
        'Clean, well-commented code passing automated unit tests, time/space complexity justification, and clear technical documentation.',
      extraTools: 'Python / Java / SQL · Git & Automated Test Suites',
    };
  }

  if (
    /\b(fin|fnce|acc|acct|acg|afm|econ|eco|mpf|mbam|badm 7030|gb 550|busi 530|busu 305|gsb751|115\.112|mod 31001|finance|accounting|economics|valuation|financial)\b/.test(
      combined
    )
  ) {
    return {
      dept: 'Finance, Accounting & Economics',
      desc: `Quantitative business training in ${title} focused on financial statement modeling, valuation ratios, cost analysis, and executive decision memos.`,
      weeks: [
        {
          label: 'Early Modules:',
          text: 'Financial statement analysis, accounting/economic fundamentals, and structured Excel workbook setup',
        },
        {
          label: 'Mid-Term Models:',
          text: 'Ratio benchmarking, valuation/elasticity calculations, CVP or WACC modeling, and scenario sensitivity tables',
        },
        {
          label: 'Final Capstone & Exam:',
          text: 'Boardroom investment or variance recommendation report, dynamic Excel deliverables, and timed exam review',
        },
      ],
      rubric:
        'Formula-driven spreadsheets (no hard-coded outputs), GAAP/IFRS or market data citations, and executive-ready analytical memos.',
      extraTools: 'Microsoft Excel Financial Functions · Financial Filings',
    };
  }

  if (
    /\b(stat|mat|math|qmb|qnt|qrb|daan|dtsc|rsch|res-510|res 510|mba-fpx5008|scm|ops|c720|qlt|statistics|probability|analytics|quantitative|data mining|predictive|research methods|operations|supply chain|quality)\b/.test(
      combined
    )
  ) {
    return {
      dept: 'Analytics, Quant & Operations',
      desc: `Applied analytical coursework in ${title} uniting statistical modeling, hypothesis testing, data visualization, and evidence-backed operational strategy.`,
      weeks: [
        {
          label: 'Early Modules:',
          text: 'Problem framing, descriptive statistics, sampling design, and clean dataset preparation',
        },
        {
          label: 'Mid-Term Analysis:',
          text: 'Inferential tests (t-tests, ANOVA, regression), process optimization models, and diagnostic chart interpretation',
        },
        {
          label: 'Final Report & Exam:',
          text: 'Comprehensive data-driven executive briefing, annotated statistical tables, and cumulative quantitative exam prep',
        },
      ],
      rubric:
        'Accurate statistical output interpretation (p-values, R², confidence intervals), dynamic formulas, and publication-grade tables.',
      extraTools: 'Excel Data Analysis · R / SPSS / Python Pandas',
    };
  }

  if (
    /\b(nurs|nsg|edu|psy|psyc|his|law|nursing|pathophysiology|evidence-based|education|pedagogy|psychology|history)\b/.test(
      combined
    )
  ) {
    return {
      dept: 'Nursing, Health, Law & Humanities',
      desc: `Evidence-based academic coursework in ${title} emphasizing scholarly literature synthesis, applied clinical or legal reasoning, and strict citation standards.`,
      weeks: [
        {
          label: 'Early Modules:',
          text: 'Theoretical foundations, problem/PICOT or IRAC framing, and peer-reviewed scholarly database search',
        },
        {
          label: 'Mid-Term Synthesis:',
          text: 'Critical literature review matrix, applied case diagnostics, and structured reflective or legal briefs',
        },
        {
          label: 'Final Proposal & Exam:',
          text: 'Capstone implementation paper, evidence-backed recommendations, and full citation/originality review',
        },
      ],
      rubric:
        'Current peer-reviewed journal evidence (within 5 years), clear section headings, critical synthesis, and exact referencing compliance.',
      extraTools: 'CINAHL / PubMed / Academic Databases · Reference Manager',
    };
  }

  return {
    dept: 'Leadership, Management & Strategy',
    desc: `Graduate and undergraduate management coursework in ${title} examining strategic frameworks, organizational behavior, stakeholder communication, and case execution.`,
    weeks: [
      {
        label: 'Early Modules:',
        text: 'Core theoretical frameworks, organizational audit, and structured discussion or case brief foundations',
      },
      {
        label: 'Mid-Term Casework:',
        text: 'Comparative leadership or strategy analysis, team chartering, and applied workplace problem-solving papers',
      },
      {
        label: 'Final Strategy & Exam:',
        text: 'Executive strategic implementation roadmap, slide deck with speaker notes, and comprehensive final review',
      },
    ],
    rubric:
      'Peer-reviewed scholarly citations, clear linkage between theory and organizational case metrics, and executive-grade structure.',
    extraTools: 'Case Study Templates · Executive Slide Decks',
  };
}

function getRegionalConfig(country: CountryRegion): {
  citation: string;
  creditLabel: string;
  gradingHeading: string;
  gradingColumns: [string, string, string];
  gradingRows: GradingScaleRow[];
  regionalHub: { label: string; view: string; href: string };
  aidLine: string;
} {
  switch (country) {
    case 'UK':
      return {
        citation: 'Harvard / Cite Them Right Referencing',
        creditLabel: '30 UK Credits',
        gradingHeading: 'UK University Classification Scale',
        gradingColumns: ['Classification', 'Mark Band', 'Standard'],
        gradingRows: [
          { grade: 'First-Class (1st)', percentage: '70% – 100%', points: 'Distinction', tone: 'emerald' },
          { grade: 'Upper Second (2:1)', percentage: '60% – 69%', points: 'Merit', tone: 'slate' },
          { grade: 'Lower Second (2:2)', percentage: '50% – 59%', points: 'Pass (PG)', tone: 'amber' },
          { grade: 'Third / Fail', percentage: 'Below 50% (PG)', points: 'Resit Required', tone: 'rose' },
        ],
        regionalHub: { label: 'Online Tutoring UK Hub', view: 'online-tutoring-uk', href: '/online-tutoring-uk' },
        aidLine: 'Confirm Student Finance England/UK tuition loan eligibility, employer sponsorship, or modular instalments.',
      };
    case 'Australia':
      return {
        citation: 'APA 7th / Australian Harvard Style',
        creditLabel: '12 Credit Points',
        gradingHeading: 'Australian University Grading Scale',
        gradingColumns: ['Grade', 'Mark Range', 'GPA (7-Point)'],
        gradingRows: [
          { grade: 'High Distinction (HD)', percentage: '80% – 100%', points: '7.0', tone: 'emerald' },
          { grade: 'Distinction (D)', percentage: '70% – 79%', points: '6.0', tone: 'slate' },
          { grade: 'Credit (C) / Pass (P)', percentage: '50% – 69%', points: '5.0 / 4.0', tone: 'amber' },
          { grade: 'Fail (N)', percentage: 'Below 50%', points: '0.0', tone: 'rose' },
        ],
        regionalHub: {
          label: 'Online Tutoring Australia Hub',
          view: 'online-tutoring-australia',
          href: '/online-tutoring-australia',
        },
        aidLine: 'Verify HECS-HELP / FEE-HELP eligibility, Commonwealth Supported Place (CSP), or upfront payment options.',
      };
    case 'New Zealand':
      return {
        citation: 'APA 7th Edition',
        creditLabel: '15 NZ Credits',
        gradingHeading: 'New Zealand University Grading Scale',
        gradingColumns: ['Grade', 'Percentage', 'GPA (9-Point)'],
        gradingRows: [
          { grade: 'A+ / A / A-', percentage: '80% – 100%', points: '9.0 / 8.0 / 7.0', tone: 'emerald' },
          { grade: 'B+ / B / B-', percentage: '65% – 79%', points: '6.0 / 5.0 / 4.0', tone: 'slate' },
          { grade: 'C+ / C / C-', percentage: '50% – 64%', points: '3.0 / 2.0 / 1.0', tone: 'amber' },
          { grade: 'D / E (Fail)', percentage: 'Below 50%', points: '0.0', tone: 'rose' },
        ],
        regionalHub: { label: `All ${UNIVERSITIES_DATA.length} Online Universities`, view: 'myuniversity', href: '/myuniversity' },
        aidLine: 'Complete StudyLink student loan verification, Fees Free check, or employer training approval.',
      };
    case 'Canada':
      return {
        citation: 'APA 7th / MLA / IEEE',
        creditLabel: '3 Credits',
        gradingHeading: 'Canadian University Grading Scale',
        gradingColumns: ['Letter Grade', 'Percentage', 'GPA Points'],
        gradingRows: [
          { grade: 'A+ / A / A-', percentage: '85% – 100%', points: '4.00 / 3.90 / 3.70', tone: 'emerald' },
          { grade: 'B+ / B / B-', percentage: '70% – 84%', points: '3.30 / 3.00 / 2.70', tone: 'slate' },
          { grade: 'C+ / C', percentage: '60% – 69%', points: '2.30 / 2.00', tone: 'amber' },
          { grade: 'D / F', percentage: 'Below 60%', points: '1.00 / 0.00', tone: 'rose' },
        ],
        regionalHub: {
          label: 'Online Tutoring Canada Hub',
          view: 'online-tutoring-canada',
          href: '/online-tutoring-canada',
        },
        aidLine: 'Verify provincial student aid (OSAP / Alberta Student Aid / StudentAid BC) or transfer credit Letter of Permission.',
      };
    case 'Germany':
      return {
        citation: 'APA 7th / German Harvard (DIN ISO 690)',
        creditLabel: '5 ECTS Credits',
        gradingHeading: 'German Academic Grading Scale (Note)',
        gradingColumns: ['German Grade', 'Evaluation', 'Percentage'],
        gradingRows: [
          { grade: '1.0 – 1.5', percentage: 'Sehr gut (Very Good)', points: '90% – 100%', tone: 'emerald' },
          { grade: '1.6 – 2.5', percentage: 'Gut (Good)', points: '75% – 89%', tone: 'slate' },
          { grade: '2.6 – 4.0', percentage: 'Befriedigend – Ausreichend', points: '50% – 74%', tone: 'amber' },
          { grade: '5.0', percentage: 'Nicht bestanden (Fail)', points: 'Below 50%', tone: 'rose' },
        ],
        regionalHub: { label: 'Online-Nachhilfe Deutschland', view: 'localized-de', href: '/de/online-nachhilfe' },
        aidLine: 'Choose your full-time or part-time ECTS study track and confirm BAföG, employer funding, or monthly tuition plan.',
      };
    case 'Ireland':
      return {
        citation: 'Harvard / APA 7th Edition',
        creditLabel: '5–10 ECTS Credits',
        gradingHeading: 'Irish NFQ Honours Grading Scale',
        gradingColumns: ['Award Class', 'Mark Range', 'Level'],
        gradingRows: [
          { grade: 'First Class Honours (1.1)', percentage: '70% – 100%', points: 'H1 / Distinction', tone: 'emerald' },
          { grade: 'Second Class Upper (2.1)', percentage: '60% – 69%', points: 'H2.1 / Merit', tone: 'slate' },
          { grade: 'Second Class Lower (2.2)', percentage: '50% – 59%', points: 'H2.2', tone: 'amber' },
          { grade: 'Pass / Fail', percentage: '40% – 49% / <40%', points: 'Pass / Repeat', tone: 'rose' },
        ],
        regionalHub: {
          label: 'Online Tutoring Ireland Hub',
          view: 'online-tutoring-ireland',
          href: '/online-tutoring-ireland',
        },
        aidLine: 'Confirm Springboard+, SUSI grant, or employer CPD funding and verify your QQI / NFQ prior qualifications.',
      };
    case 'UAE':
    case 'KSA':
      return {
        citation: 'APA 7th Edition (English & Bilingual Support)',
        creditLabel: '3 Credit Hours',
        gradingHeading: 'Gulf / Regional 4.0 GPA Grading Scale',
        gradingColumns: ['Grade', 'Percentage', 'GPA Points'],
        gradingRows: [
          { grade: 'A / A-', percentage: '90% – 100%', points: '4.00 / 3.70', tone: 'emerald' },
          { grade: 'B+ / B / B-', percentage: '80% – 89%', points: '3.30 / 3.00 / 2.70', tone: 'slate' },
          { grade: 'C+ / C', percentage: '70% – 79%', points: '2.30 / 2.00', tone: 'amber' },
          { grade: 'D / F', percentage: 'Below 70%', points: '1.00 / 0.00', tone: 'rose' },
        ],
        regionalHub: { label: 'Arabic & Gulf Online Tutoring Hub', view: 'localized-ar', href: '/ar/online-tutoring' },
        aidLine: 'Verify Ministry of Education equivalency, employer sponsorship, or scholarship registration before term add/drop.',
      };
    case 'USA':
    default:
      return {
        citation: 'APA 7th Edition / IEEE',
        creditLabel: '3 Credits',
        gradingHeading: 'U.S. University Grading Scale Reference',
        gradingColumns: ['Grade', 'Percentage', 'GPA Points'],
        gradingRows: [
          { grade: 'A / A-', percentage: '90% – 100%', points: '4.00 / 3.67', tone: 'emerald' },
          { grade: 'B+ / B / B-', percentage: '80% – 89%', points: '3.33 / 3.00 / 2.67', tone: 'slate' },
          { grade: 'C+ / C', percentage: '70% – 79%', points: '2.33 / 2.00', tone: 'amber' },
          { grade: 'F / Not Competent', percentage: 'Below 70% (Grad)', points: '0.00', tone: 'rose' },
        ],
        regionalHub: { label: 'Online Tutoring USA Hub', view: 'online-tutoring-usa', href: '/online-tutoring-usa' },
        aidLine: 'Complete FAFSA, military/veteran GI Bill verification, or employer tuition-assistance approval.',
      };
  }
}

function getLmsCadenceDetails(uni: UniversityItem): {
  cadenceHeader: string;
  cadenceTag: string;
  cadencePhases: [
    { label: string; title: string; subtitle: string },
    { label: string; title: string; subtitle: string },
    { label: string; title: string; subtitle: string },
  ];
  rhythmHeading: string;
  rhythmPillLeft: string;
  rhythmPillRight: string;
  lmsRhythmSteps: [
    { title: string; desc: string },
    { title: string; desc: string },
    { title: string; desc: string },
  ];
} {
  const lms = uni.lmsPlatform;
  const format = uni.termFormatBadge;
  const lower = `${lms} ${format}`.toLowerCase();

  if (lower.includes('competency') || lower.includes('flexpath') || lower.includes('direct assessment')) {
    return {
      cadenceHeader: `${uni.logoText} COMPETENCY-BASED CADENCE`,
      cadenceTag: 'SELF-PACED MASTERY',
      cadencePhases: [
        { label: 'STAGE 1', title: 'Pre-Assessment', subtitle: 'Diagnostic & Gap Plan' },
        { label: 'STAGE 2', title: 'Performance Tasks', subtitle: 'Rubric-Scored Projects' },
        { label: 'STAGE 3', title: 'Final Mastery', subtitle: 'Proctored OA / Capstone' },
      ],
      rhythmHeading: `${lms} Mastery Milestone Flow`,
      rhythmPillLeft: 'Diagnostic + Study Plan',
      rhythmPillRight: 'Evaluator Rubric Pass',
      lmsRhythmSteps: [
        {
          title: 'Competency Pre-Assessment & Gap Audit',
          desc: `Map your existing workplace knowledge against ${uni.shortName}’s exact competency units inside ${lms} so you focus study hours only on untested objectives.`,
        },
        {
          title: 'Performance Assessment (PA) Rubric Submissions',
          desc: 'Address every criterion explicitly in evaluator-ready structure—reducing revision loops and accelerating your term pace.',
        },
        {
          title: 'Objective Assessment (OA) & Proctored Exam Prep',
          desc: 'Targeted concept drills, scenario walkthroughs, and timed mock reviews before scheduling your proctored competency exam.',
        },
      ],
    };
  }

  if (lower.includes('moodle') || lower.includes('iqualify') || lower.includes('mycampus') || lower.includes('ecampus')) {
    return {
      cadenceHeader: `${uni.logoText} DISTANCE MODULE CADENCE`,
      cadenceTag: format.toUpperCase().slice(0, 22),
      cadencePhases: [
        { label: 'UNITS 1–3', title: 'Core Readings', subtitle: 'Quizzes & Forum Posts' },
        { label: 'UNITS 4–6', title: 'Marked Coursework', subtitle: 'TMAs / Case Workbooks' },
        { label: 'FINAL BLOCK', title: 'Capstone & Exam', subtitle: 'EMA / Online Exam' },
      ],
      rhythmHeading: `${lms} Assessment Deadlines`,
      rhythmPillLeft: 'Module Coursework / TMA',
      rhythmPillRight: 'Final Assessment / EMA',
      lmsRhythmSteps: [
        {
          title: `${lms} Study Unit Checkpoints`,
          desc: `Work methodically through ${uni.shortName}’s digital study scripts, interactive Moodle activities, and formative knowledge checks.`,
        },
        {
          title: 'Tutor-Marked Assignments & Case Workbooks',
          desc: 'Submit critically argued essays, quantitative workbooks, or coding portfolios fully aligned to university marking bands.',
        },
        {
          title: 'End-of-Module Assessment (EMA) & Exam Prep',
          desc: 'Synthesize full-term theories into high-scoring final essays, oral defences, or proctored online exams.',
        },
      ],
    };
  }

  return {
    cadenceHeader: `${uni.logoText} ONLINE TERM CADENCE`,
    cadenceTag: format.toUpperCase().slice(0, 22),
    cadencePhases: [
      { label: 'EARLY TERM', title: 'Foundations', subtitle: 'Discussions & Setup' },
      { label: 'MID-TERM', title: 'Applied Labs', subtitle: 'Case / Code Milestones' },
      { label: 'FINAL WEEKS', title: 'Capstone & Exam', subtitle: 'Final Paper + Review' },
    ],
    rhythmHeading: `Weekly ${lms} Deadline Rhythm`,
    rhythmPillLeft: 'Mid-Week: Discussion / Lab',
    rhythmPillRight: 'Sun/Mon: Major Submission',
    lmsRhythmSteps: [
      {
        title: `Mid-Week ${lms} Discussion & Peer Replies`,
        desc: `Post substantive, source-backed responses inside ${lms} and engage constructively with cohort peers before the weekly cutoff.`,
      },
      {
        title: 'Weekly Labs, Problem Sets & Milestones',
        desc: `Stay ahead of ${uni.shortName}’s milestone rubrics across quantitative spreadsheets, programming labs, and case analyses.`,
      },
      {
        title: 'Signature Capstone & Proctored Exam Prep',
        desc: 'Combine weekly feedback into polished capstone submissions and structured practice sessions ahead of your final exam.',
      },
    ],
  };
}

function buildSupplementalCourses(uni: UniversityItem, creditLabel: string, citation: string): UniversityDetailedCourse[] {
  const existingCodes = new Set(uni.popularCourses.map((c) => c.code.toLowerCase()));
  const baseCourses: UniversityDetailedCourse[] = uni.popularCourses.map((course, idx) => {
    const info = detectCourseDomain(course.code, course.title);
    return {
      code: course.code,
      title: course.title,
      meta: `${creditLabel} · ${uni.termFormatBadge}`,
      dept: info.dept,
      slug: course.slug,
      isFeatured: idx === 0,
      desc: info.desc,
      searchTokens: `${course.code} ${course.title} ${info.dept} ${uni.lmsPlatform} ${uni.name}`.toLowerCase(),
      weeks: info.weeks,
      rubric: info.rubric,
      tools: `${uni.lmsPlatform} · ${info.extraTools} · ${citation}`,
    };
  });

  // Add 2 tailored institutional support tracks so every university hub has at least 5-6 rich searchable cards
  const extras: Array<{ code: string; title: string; slug: string }> = [
    {
      code: `${uni.logoText}-CAP`,
      title: `${uni.shortName} Capstone & Applied Research Seminar`,
      slug: `${uni.logoText.toLowerCase()}-capstone`,
    },
    {
      code: `${uni.logoText}-QNT`,
      title: `${uni.shortName} Quantitative Methods, Excel & Statistics Workshop`,
      slug: `${uni.logoText.toLowerCase()}-quant`,
    },
  ];

  for (const extra of extras) {
    if (!existingCodes.has(extra.code.toLowerCase())) {
      const info = detectCourseDomain(extra.code, extra.title);
      baseCourses.push({
        code: extra.code,
        title: extra.title,
        meta: `${creditLabel} · Cross-Program Support`,
        dept: info.dept,
        slug: extra.slug,
        desc: `Dedicated 1-on-1 mentoring for ${uni.name} learners completing final-term capstones, empirical data models, and rubric-graded synthesis projects.`,
        searchTokens: `${extra.code} ${extra.title} capstone thesis research statistics excel ${uni.name}`.toLowerCase(),
        weeks: info.weeks,
        rubric: `Full alignment with ${uni.shortName} evaluator rubrics, empirical source rigor, and ${citation} formatting.`,
        tools: `${uni.lmsPlatform} · ${info.extraTools} · ${citation}`,
      });
    }
  }

  return baseCourses;
}

function buildColleges(uni: UniversityItem): [
  { name: string; tracks: string },
  { name: string; tracks: string },
  { name: string; tracks: string },
] {
  const div = uni.schoolDivision;
  return [
    {
      name: div,
      tracks: `Core undergraduate and postgraduate degree tracks delivered via ${uni.lmsPlatform} in ${uni.termFormatBadge.toLowerCase()}.`,
    },
    {
      name: 'Business, Analytics & Management Programs',
      tracks: 'MBA, Accounting, Corporate Finance, Project Management, Supply Chain & Strategic Leadership modules.',
    },
    {
      name: 'Computing, STEM & Applied Professional Studies',
      tracks: 'Computer Science, Data Science, Cybersecurity, Healthcare/Nursing, and Research Capstone tracks.',
    },
  ];
}

export function getUniversityHubProfile(slug: string): UniversityHubProfile | null {
  const normalizedSlug = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  const university = UNIVERSITIES_DATA.find((u) => u.slug === normalizedSlug);
  if (!university) return null;

  const regional = getRegionalConfig(university.country);
  const cadence = getLmsCadenceDetails(university);
  const courses = buildSupplementalCourses(university, regional.creditLabel, regional.citation);
  const departments = Array.from(new Set(courses.map((c) => c.dept)));

  // Pick 4 sibling universities (prioritizing same region, then top global hubs)
  const sameCountrySiblings = UNIVERSITIES_DATA.filter(
    (u) => u.country === university.country && u.slug !== university.slug
  );
  const fallbackSiblings = UNIVERSITIES_DATA.filter(
    (u) => u.country !== university.country && u.slug !== university.slug
  );
  const siblingUniversities = [...sameCountrySiblings, ...fallbackSiblings].slice(0, 4);

  return {
    university,
    courses,
    departments,
    overviewHeadline: `How ${university.name}’s ${university.termFormatBadge} Format Works`,
    overviewParagraphs: [
      `${university.name} delivers accredited distance education through ${university.lmsPlatform}, structured around ${university.termFormatBadge.toLowerCase()} tailored for career-focused learners. Across ${university.schoolDivision}, students balance rigorous weekly rubrics, quantitative labs, and capstone deliverables.`,
      `Because ${university.shortName} courses compress technical mastery and scholarly writing into tightly scheduled assessment windows, falling behind by even one milestone can affect overall standing. Our vetted Master’s and PhD specialists align 1-on-1 coaching directly to your ${university.lmsPlatform} calendar and grading rubric.`,
    ],
    cadenceHeader: cadence.cadenceHeader,
    cadenceTag: cadence.cadenceTag,
    cadencePhases: cadence.cadencePhases,
    rhythmHeading: cadence.rhythmHeading,
    rhythmPillLeft: cadence.rhythmPillLeft,
    rhythmPillRight: cadence.rhythmPillRight,
    academicHighlights: [
      {
        eyebrow: 'LMS Platform',
        title: university.lmsPlatform,
        desc: `All module rubrics, discussion threads, quizzes, and submission portals managed inside ${university.lmsPlatform}.`,
      },
      {
        eyebrow: 'Program Structure',
        title: university.termFormatBadge,
        desc: `${university.category} pacing designed to keep full-time and part-time working students progressing steadily.`,
      },
      {
        eyebrow: 'Academic Style',
        title: regional.citation,
        desc: 'Peer-reviewed scholarly citations, structured headings, and originality verification across every written submission.',
      },
    ],
    colleges: buildColleges(university),
    lmsRhythmSteps: cadence.lmsRhythmSteps,
    enrollmentSteps: [
      `Submit your online admissions application for ${university.name} and select your upcoming intake window.`,
      'Request official prior transcripts or credit-transfer evaluations to maximize recognized prior learning.',
      regional.aidLine,
      `Confirm your degree plan and first-term modules (${university.popularCourses.map((c) => c.code).slice(0, 3).join(', ')}) with your academic advisor.`,
      `Log into ${university.lmsPlatform} before Day 1 to download syllabi, rubrics, and assessment due dates.`,
    ],
    gradingScaleHeading: regional.gradingHeading,
    gradingScaleColumns: regional.gradingColumns,
    gradingScaleRows: regional.gradingRows,
    citationStandard: regional.citation,
    faqs: [
      {
        q: `Do your tutors understand ${university.name}’s ${university.lmsPlatform} rubrics and deadlines?`,
        a: `Yes. Our subject specialists work regularly with ${university.shortName} learners inside ${university.lmsPlatform}, mapping every 1-on-1 session, outline review, and lab walkthrough directly to your course rubric and ${university.termFormatBadge.toLowerCase()} deadlines.`,
      },
      {
        q: `Can you help with specific ${university.shortName} courses like ${university.popularCourses
          .slice(0, 3)
          .map((c) => c.code)
          .join(', ')}?`,
        a: `Absolutely. We match you with a vetted Master’s or PhD specialist in your exact subject—covering coding labs, financial/statistical models, case studies, and exam prep across ${university.totalSupportedCourses}+ ${university.shortName} courses.`,
      },
      {
        q: `Do you check ${regional.citation} formatting and originality before submission?`,
        a: `Yes. Every written outline, research paper, and capstone draft is reviewed against ${regional.citation} guidelines, peer-reviewed source standards, and strict originality requirements.`,
      },
    ],
    regionalHub: regional.regionalHub,
    siblingUniversities,
  };
}

export function isKnownUniversitySlug(slug: string): boolean {
  const clean = slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return UNIVERSITIES_DATA.some((u) => u.slug === clean);
}
