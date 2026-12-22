export type UopxPageType = 'hub' | 'service' | 'subject' | 'course' | 'guide';

export type UopxPageGroup =
  | 'hub'
  | 'core-services'
  | 'platform-formats'
  | 'subjects'
  | 'courses'
  | 'guides';

export type UopxVectorTheme =
  | 'hub'
  | 'homework'
  | 'online-class'
  | 'assignment'
  | 'brightspace'
  | 'capstone'
  | 'essay'
  | 'applied-project'
  | 'exams'
  | 'business'
  | 'nursing'
  | 'cybersecurity'
  | 'social-sciences'
  | 'gen-ed'
  | 'course'
  | 'guide';

export interface UopxStatItem {
  label: string;
  value: string;
  detail: string;
}

export interface UopxContentSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface UopxBreakdownRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface UopxFaqItem {
  question: string;
  answer: string;
}

export interface UopxCourseMeta {
  code: string;
  officialName: string;
  degreeLevel: string;
  termLength: string;
  credits: string;
  programTrack: string;
  lmsTools: string[];
}

export interface UopxSubjectCourseItem {
  code: string;
  title: string;
  focus: string;
  slug?: string;
}

export interface UopxGuideStep {
  stepNumber: number;
  title: string;
  timeframe: string;
  summary: string;
  actionItems: string[];
}

export interface UopxPageData {
  slug: string; // '' for hub, otherwise single segment e.g. 'homework-help'
  path: string; // '/myuniversity/university-of-phoenix' or '/myuniversity/university-of-phoenix/{slug}'
  canonicalUrl: string;
  type: UopxPageType;
  group: UopxPageGroup;
  breadcrumbLabel: string;
  title: string;
  metaDescription: string;
  h1: string;
  eyebrow: string;
  heroSubtitle: string;
  vectorTheme: UopxVectorTheme;
  defaultFormSubject: string;
  keywords: string[];
  priority: number;
  changefreq: 'weekly' | 'monthly';
  lastmod: string;
  stats: UopxStatItem[];
  sections: UopxContentSection[];
  breakdownTitle: string;
  breakdownIntro: string;
  breakdownColumns: [string, string, string];
  breakdownRows: UopxBreakdownRow[];
  checklistTitle: string;
  checklistItems: string[];
  faqs: UopxFaqItem[];
  relatedSlugs: string[];
  courseMeta?: UopxCourseMeta;
  subjectCourses?: UopxSubjectCourseItem[];
  guideSteps?: UopxGuideStep[];
}

export const UOPX_CANONICAL_BASE = 'https://university-tutors.com';
export const UOPX_HUB_PATH = '/myuniversity/university-of-phoenix';
export const UOPX_LASTMOD = '2026-04-20';

function makePath(slug: string): string {
  return slug ? `${UOPX_HUB_PATH}/${slug}` : UOPX_HUB_PATH;
}

function makeCanonical(slug: string): string {
  return `${UOPX_CANONICAL_BASE}${makePath(slug)}`;
}

export const UOPX_PAGES_LIST: UopxPageData[] = [
  // =========================================================================
  // 1. HUB PAGE
  // =========================================================================
  {
    slug: '',
    path: makePath(''),
    canonicalUrl: makeCanonical(''),
    type: 'hub',
    group: 'hub',
    breadcrumbLabel: 'University of Phoenix',
    title: 'University of Phoenix (UOPX) Coursework & Online Class Help',
    metaDescription:
      'Get 1-on-1 University of Phoenix (UOPX / UoP) tutoring, Brightspace discussion help, APA 7th papers, MBA & BSN support for 5-week and 6-week classes.',
    h1: 'University of Phoenix (UOPX) Coursework, Tutoring & Online Class Support',
    eyebrow: 'University of Phoenix · UOPX · UoP Academic Hub',
    heroSubtitle:
      'Dedicated 1-on-1 subject tutors built around the University of Phoenix 5-week undergraduate and 6-week graduate schedule—covering Brightspace discussions, Learning Team papers, APA 7th rubrics, and quantitative problem sets.',
    vectorTheme: 'hub',
    defaultFormSubject: 'University of Phoenix (UOPX) Coursework Support',
    keywords: [
      'University of Phoenix tutoring',
      'UOPX coursework help',
      'UoP online class help',
      'University of Phoenix Brightspace help',
      'UOPX assignment tutoring',
      'University of Phoenix APA 7th help',
    ],
    priority: 0.95,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Term Rhythm', value: '5 & 6 Wks', detail: 'Aligned to UOPX Tue–Mon deadlines' },
      { label: 'LMS Platforms', value: 'Brightspace', detail: 'Plus Blackboard Ultra & WileyPLUS' },
      { label: 'Core Coverage', value: '22+ Guides', detail: 'MBA, BSN/MSN, IT, Gen-Ed & Capstones' },
    ],
    sections: [
      {
        id: 'why-uopx-format-is-unique',
        heading: 'Built Specifically for the University of Phoenix 5-Week & 6-Week Format',
        paragraphs: [
          'Unlike traditional 15-week semester universities, University of Phoenix compresses an entire 3-credit curriculum into five intensive weeks for undergraduate cohorts and six weeks for graduate MBA, MSN, and leadership tracks. Missing even a single Thursday initial discussion post or Monday night written deliverable can pull a UOPX grade down by a full letter before Week 3 begins.',
          'Our UoP academic specialists work exclusively with adult learners, working nurses, active-duty military students, and corporate managers balancing 40-hour workweeks alongside Brightspace deadlines. Every tutoring walkthrough maps directly to your official University of Phoenix grading rubric so you earn maximum points on analytical depth, peer-reviewed Phoenix Library citations, and APA 7th formatting.',
        ],
        bullets: [
          'Synchronized to UOPX weekly cycles: Thursday initial Brightspace discussions, weekend substantive peer responses, and Monday 11:59 PM MST submission deadlines.',
          'Direct familiarity with University of Phoenix Center for Writing Excellence (CWE) standards, Grammarly/SafeAssign similarity checks, and APA 7th edition templates.',
          'Subject-matched PhD and Master’s mentors across the College of Business and Information Technology, College of Nursing, and College of Social and Behavioral Sciences.',
        ],
      },
      {
        id: 'brightspace-learning-teams-and-tools',
        heading: 'Navigating Brightspace, Blackboard Ultra, and UoP Integrated Labs',
        paragraphs: [
          'As University of Phoenix students transition across Blackboard Ultra and Brightspace (D2L) classrooms, coursework increasingly blends written deliverables with publisher simulations such as WileyPLUS, McGraw-Hill Connect, MyFinanceLab, and CompTIA virtual labs. Understanding how to translate raw quantitative output into executive-ready UOPX memos is where most students lose points.',
          'Whether you need help untangling an ACC/290 adjusted trial balance, defending a FIN/571 WACC valuation model, or organizing a 20-page MSN clinical capstone, our UOPX tutors walk you through each milestone with transparent step-by-step explanations rather than vague textbook summaries.',
        ],
        bullets: [
          'Step-by-step Excel workbook reviews with live formulas for FIN/571, ACC/290, and QNT/275.',
          'Learning Team charter coordination, slide deck synthesis, and individual reflection coaching.',
          'Rapid turnaround support when shift changes, family emergencies, or travel compress your study window.',
        ],
      },
    ],
    breakdownTitle: 'University of Phoenix Weekly Deliverable Cadence',
    breakdownIntro:
      'Every University of Phoenix (UOPX) course follows a tight Tuesday-to-Monday instructional calendar. Here is how our tutors help you stay ahead each week.',
    breakdownColumns: ['Weekly Window', 'Typical UOPX Requirement', 'How Our UoP Tutors Support You'],
    breakdownRows: [
      {
        col1: 'Tuesday – Wednesday',
        col2: 'Syllabus review, eText readings, Phoenix Library literature search',
        col3: 'Rubric unpacking, source curation, and outline architecture',
      },
      {
        col1: 'Thursday (Day 3)',
        col2: 'Initial Brightspace / Ultra substantive discussion post (175–250+ words)',
        col3: 'Peer-reviewed citation integration and thesis framing',
      },
      {
        col1: 'Friday – Sunday',
        col2: 'Two substantive peer replies + quantitative labs or quiz prep',
        col3: 'Analytical critique coaching, Excel/SPSS verification, concept drills',
      },
      {
        col1: 'Monday (Day 7, 11:59 PM MST)',
        col2: 'Signature assignment, case study, APA paper, or Learning Team deck',
        col3: 'Line-by-line rubric audit, APA 7th polish, and originality review',
      },
    ],
    checklistTitle: 'What Every University of Phoenix Tutoring Session Includes',
    checklistItems: [
      'Direct alignment to your exact UOPX course rubric and faculty grading criteria',
      'Verified scholarly sources from University of Phoenix Library databases (EBSCOhost, ProQuest, CINAHL)',
      'Clean APA 7th edition title pages, running headings, tables, and reference lists',
      'Confidential 1-on-1 scheduling via live sessions, annotated feedback, or WhatsApp check-ins',
    ],
    faqs: [
      {
        question: 'Do your tutors understand the University of Phoenix 5-week and 6-week grading rubrics?',
        answer:
          'Yes. Our University of Phoenix (UOPX) mentors work daily with UoP rubrics across undergraduate 5-week courses and graduate 6-week MBA/MSN modules, focusing on the exact point weights for content analysis, scholarly sources, and APA 7th conventions.',
      },
      {
        question: 'Can you help with both Brightspace and Blackboard Ultra classrooms at UOPX?',
        answer:
          'Absolutely. Whether your University of Phoenix program runs in Brightspace (D2L) or Blackboard Ultra—and whether it integrates WileyPLUS, Connect, or MyLab—we align all study plans and walkthroughs to your portal’s weekly structure.',
      },
      {
        question: 'How fast can I get matched with a UoP tutor before a Monday night deadline?',
        answer:
          'Most University of Phoenix students are matched with a vetted subject tutor within 15 to 30 minutes via our sticky quote form or WhatsApp desk, including urgent weekend and Monday evening slots.',
      },
      {
        question: 'Are your UOPX tutoring sessions confidential for working professionals?',
        answer:
          'Yes. Every inquiry, syllabus upload, and tutoring session is strictly private and protected under our student confidentiality policy—ideal for busy corporate managers, healthcare professionals, and adult learners.',
      },
    ],
    relatedSlugs: ['online-class-help', 'homework-help', 'brightspace-discussion-help'],
  },

  // =========================================================================
  // 2. HOMEWORK HELP
  // =========================================================================
  {
    slug: 'homework-help',
    path: makePath('homework-help'),
    canonicalUrl: makeCanonical('homework-help'),
    type: 'service',
    group: 'core-services',
    breadcrumbLabel: 'Homework Help',
    title: 'University of Phoenix (UOPX) Homework Help | 24/7 Tutors',
    metaDescription:
      'Stuck on University of Phoenix weekly homework? Get 1-on-1 UOPX & UoP homework help for WileyPLUS, Connect, Excel models, and APA written tasks.',
    h1: 'University of Phoenix (UOPX) Homework Help & Weekly Problem-Solving',
    eyebrow: 'Core Service · UOPX Weekly Homework Support',
    heroSubtitle:
      'Fast, concept-driven tutoring for University of Phoenix weekly worksheets, quantitative exercises, McGraw-Hill Connect sets, and short APA reflection tasks—delivered well ahead of your Monday MST cutoff.',
    vectorTheme: 'homework',
    defaultFormSubject: 'UOPX Homework Help',
    keywords: [
      'University of Phoenix homework help',
      'UOPX homework tutor',
      'UoP weekly homework help',
      'UOPX WileyPLUS help',
      'University of Phoenix Connect homework',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Match Speed', value: '< 20 Min', detail: 'Instant UOPX tutor pairing' },
      { label: 'Quantitative Tools', value: 'Excel & SPSS', detail: 'Live formula & lab walkthroughs' },
      { label: 'Deadline Fit', value: 'MST Aligned', detail: 'Built for UoP Monday cutoffs' },
    ],
    sections: [
      {
        id: 'weekly-homework-bottlenecks',
        heading: 'Breaking Through Weekly UOPX Homework Bottlenecks',
        paragraphs: [
          'In a University of Phoenix 5-week course, weekly homework is rarely busywork—it accounts for 40% to 65% of your final course grade and directly scaffolds your Week 5 signature assignment. When a single WileyPLUS accounting worksheet or QNT/275 hypothesis-testing set stalls your weekend, the backlog snowballs immediately into the next Tuesday module.',
          'Our UOPX homework tutors diagnose exactly where you are stuck and walk you step by step through each formula, journal entry, or analytical prompt. Instead of leaving you guessing over cryptic publisher error messages, your UoP tutor shows why each step works so you retain mastery for proctored quizzes and final projects.',
        ],
        bullets: [
          'Step-by-step guidance on WileyPLUS, McGraw-Hill Connect, MyLab Math, and Cengage MindTap homework portals.',
          'Annotated Excel templates for financial ratios, amortization schedules, ANOVA tables, and linear regressions.',
          'Clear breakdown of short-answer business memos, nursing care plans, and psychology case worksheets.',
        ],
      },
      {
        id: 'rubric-first-homework-coaching',
        heading: 'How Our UoP Homework Review Eliminates Easy Point Deductions',
        paragraphs: [
          'University of Phoenix faculty grade homework against structured rubric rows—frequently deducting 10% to 20% for minor missteps such as missing APA in-text citations, unrounded intermediate calculations, or failing to connect textbook theory to a workplace example.',
          'Before you hit submit in Brightspace, our tutors help you cross-check every prompt sub-question against the rubric. You finish with verified numbers, clean academic structure, and complete confidence in your weekly submission.',
        ],
      },
    ],
    breakdownTitle: 'Supported University of Phoenix Homework Formats',
    breakdownIntro:
      'From quantitative business workbooks to short-form APA worksheets, here is how we support weekly UOPX homework.',
    breakdownColumns: ['Homework Format', 'Common UOPX Courses', 'Tutoring Focus'],
    breakdownRows: [
      {
        col1: 'Publisher Problem Sets (WileyPLUS / Connect)',
        col2: 'ACC/290, ACC/291, FIN/571, QNT/275',
        col3: 'Formula verification, debits/credits logic, step-by-step walkthroughs',
      },
      {
        col1: 'Short APA Response Worksheets',
        col2: 'ENG/110, PSY/110, SOC/100, GEN/201',
        col3: 'Thesis clarity, CWE grammar standards, peer-reviewed citation checks',
      },
      {
        col1: 'Excel & Statistical Lab Sheets',
        col2: 'QNT/275, QNT/561, OPS/571, FIN/571',
        col3: 'Live spreadsheet formulas, Data Analysis ToolPak, interpretation notes',
      },
      {
        col1: 'Clinical & Case Study Worksheets',
        col2: 'NSG/302, NSG/456, MGT/521, LDR/531',
        col3: 'Evidence-based rationale, rubric mapping, executive synthesis',
      },
    ],
    checklistTitle: 'Pre-Submission UOPX Homework Quality Checks',
    checklistItems: [
      'Every sub-prompt in the Brightspace assignment directions addressed explicitly',
      'All numerical rounding rules and Excel cell formulas double-checked',
      'APA 7th citations verified for textbook chapters and Phoenix Library articles',
      'Uploaded in the exact file format requested (.docx, .xlsx, or .pptx)',
    ],
    faqs: [
      {
        question: 'Can you help with urgent same-day University of Phoenix homework?',
        answer:
          'Yes. Because UOPX deadlines cluster on Thursday and Monday nights (11:59 PM MST), we keep vetted business, nursing, IT, and general education tutors available for same-day and weekend homework coaching.',
      },
      {
        question: 'Do you support WileyPLUS and McGraw-Hill Connect homework for UoP?',
        answer:
          'Yes. Our tutors regularly guide University of Phoenix students through WileyPLUS accounting ledgers, Connect finance problems, and MindTap quizzes with full step-by-step working.',
      },
      {
        question: 'Will my tutor explain the concepts so I can pass my Week 5 exam too?',
        answer:
          'Every homework walkthrough emphasizes clear reasoning—formulas, rubric logic, and worked examples—so you build genuine command of the material for quizzes and finals.',
      },
    ],
    relatedSlugs: ['assignment-help', 'brightspace-discussion-help', 'qnt-275'],
  },

  // =========================================================================
  // 3. ONLINE CLASS HELP
  // =========================================================================
  {
    slug: 'online-class-help',
    path: makePath('online-class-help'),
    canonicalUrl: makeCanonical('online-class-help'),
    type: 'service',
    group: 'core-services',
    breadcrumbLabel: 'Online Class Help',
    title: 'University of Phoenix (UOPX) Online Class Help & Coaching',
    metaDescription:
      'Stay on track across all 5 or 6 weeks with dedicated University of Phoenix (UOPX / UoP) online class help, weekly milestone planning, and live coaching.',
    h1: 'University of Phoenix (UOPX) Full-Term Online Class Support',
    eyebrow: 'Core Service · 5-Week & 6-Week Term Management',
    heroSubtitle:
      'End-to-end academic coaching across your entire University of Phoenix online class—pairing you with one consistent subject mentor from Week 1 orientation through Week 5/6 final submissions.',
    vectorTheme: 'online-class',
    defaultFormSubject: 'UOPX Online Class Support (Full Term)',
    keywords: [
      'University of Phoenix online class help',
      'UOPX online class support',
      'UoP 5-week class tutor',
      'University of Phoenix Brightspace coaching',
      'UOPX full term academic support',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Dedicated Mentor', value: '1-to-1', detail: 'Same tutor from Week 1 to Final' },
      { label: 'Term Coverage', value: 'All 5–6 Wks', detail: 'Discussions, papers, labs & quizzes' },
      { label: 'Check-Ins', value: 'Weekly', detail: 'Proactive Tue & Fri progress syncs' },
    ],
    sections: [
      {
        id: 'staying-ahead-working-adults',
        heading: 'Consistent Weekly Structure for Working University of Phoenix Students',
        paragraphs: [
          'Over 80% of University of Phoenix students balance online coursework alongside full-time careers, rotating hospital shifts, or caregiving responsibilities. In an accelerated UOPX term, one hectic work week can quickly snowball into missed Brightspace participation credits and late-penalty deductions.',
          'Our UoP online class support pairs you with a dedicated subject specialist for the full five or six weeks of your course. On Day 1, your tutor audits the complete syllabus, maps out heavy milestone weeks (typically Weeks 3 and 5), and establishes a predictable weekly coaching rhythm so no deadline ever catches you off guard.',
        ],
        bullets: [
          'Complete Week 1 syllabus audit identifying high-point signature assignments and Learning Team dependencies.',
          'Scheduled coaching checkpoints before Thursday discussion prompts and Monday written submissions.',
          'Consistent voice, APA formatting continuity, and progressive rubric improvement from Week 1 to Week 6.',
        ],
      },
      {
        id: 'full-course-components',
        heading: 'Every Graded Component Covered Under One Cohesive Study Plan',
        paragraphs: [
          'Instead of scrambling for last-minute help from different sources each week, having a single UOPX mentor ensures your Week 2 literature outline feeds cleanly into your Week 4 draft and Week 5/6 capstone presentation. Your tutor tracks faculty feedback comments in Brightspace and adapts upcoming drafts immediately so instructor preferences are met every week.',
        ],
      },
    ],
    breakdownTitle: '5-Week & 6-Week UOPX Online Class Roadmap',
    breakdownIntro:
      'Here is how our structured online class coaching paces your University of Phoenix term from launch to final grade.',
    breakdownColumns: ['Term Phase', 'Key UOPX Milestones', 'Dedicated Mentor Support'],
    breakdownRows: [
      {
        col1: 'Week 1 (Launch)',
        col2: 'Syllabus review, Brightspace intro, foundational paper & Learning Team charter',
        col3: 'Full term calendar, rubric matrix, and initial discussion framing',
      },
      {
        col1: 'Weeks 2 – 3 (Core Build)',
        col2: 'Case studies, quantitative labs, mid-course quiz, annotated bibliography',
        col3: 'Concept drills, Excel/SPSS sessions, feedback-driven rubric adjustments',
      },
      {
        col1: 'Week 4 (Synthesis)',
        col2: 'Draft capstone sections, financial/clinical analysis, peer critiques',
        col3: 'Deep structural review, APA 7th verification, source gap filling',
      },
      {
        col1: 'Weeks 5 – 6 (Finals)',
        col2: 'Signature assignment, final slide deck, comprehensive exam',
        col3: 'Executive polish, rehearsal Q&A, exam readiness walkthroughs',
      },
    ],
    checklistTitle: 'Included With Full-Term UOPX Online Class Coaching',
    checklistItems: [
      'Single dedicated UOPX subject specialist matched to your exact degree track',
      'Weekly progress reminders timed to Mountain Standard Time (MST) deadlines',
      'Incorporation of weekly faculty rubric feedback into every subsequent deliverable',
      'Direct WhatsApp coordination for sudden schedule or work-shift changes',
    ],
    faqs: [
      {
        question: 'Can I start UOPX online class support if I am already in Week 3 or Week 4?',
        answer:
          'Yes. Many University of Phoenix students join mid-term to recover from a busy work stretch. We immediately triage your remaining high-weight deliverables and build a realistic catch-up plan.',
      },
      {
        question: 'Do you support both 5-week undergraduate and 6-week MBA/MSN UoP classes?',
        answer:
          'Yes. Our online class coaching adapts seamlessly to both 5-week undergraduate modules and 6-week graduate courses across Business, Nursing, IT, Education, and Behavioral Sciences.',
      },
      {
        question: 'How do I share my University of Phoenix syllabus and instructor feedback?',
        answer:
          'You can securely upload your PDF syllabus, assignment rubric, and anonymized instructor comments through your private student dashboard or share them with our coordinator on WhatsApp.',
      },
    ],
    relatedSlugs: ['how-to-catch-up-5-week-classes', 'brightspace-discussion-help', 'business-mba-coursework-help'],
  },

  // =========================================================================
  // 4. ASSIGNMENT HELP
  // =========================================================================
  {
    slug: 'assignment-help',
    path: makePath('assignment-help'),
    canonicalUrl: makeCanonical('assignment-help'),
    type: 'service',
    group: 'core-services',
    breadcrumbLabel: 'Assignment Help',
    title: 'University of Phoenix (UOPX) Assignment Help & Rubric Support',
    metaDescription:
      'Ace weekly University of Phoenix (UOPX / UoP) signature assignments, case studies, PowerPoints & APA 7th deliverables with 1-on-1 subject tutors.',
    h1: 'University of Phoenix (UOPX) Assignment Help & Signature Deliverables',
    eyebrow: 'Core Service · Rubric-Aligned UOPX Assignments',
    heroSubtitle:
      'Targeted 1-on-1 coaching for high-weight University of Phoenix individual assignments, executive case memos, PowerPoint speaker-note decks, and signature rubric deliverables.',
    vectorTheme: 'assignment',
    defaultFormSubject: 'UOPX Assignment Help',
    keywords: [
      'University of Phoenix assignment help',
      'UOPX signature assignment help',
      'UoP case study help',
      'University of Phoenix PowerPoint speaker notes',
      'UOPX rubric tutoring',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Rubric Focus', value: '100%', detail: 'Mapped row-by-row to UOPX criteria' },
      { label: 'Formatting', value: 'APA 7th', detail: 'CWE-compliant headers & citations' },
      { label: 'Deliverables', value: 'All Types', detail: 'Memos, PPTX decks, briefs & labs' },
    ],
    sections: [
      {
        id: 'signature-assignments-matter',
        heading: 'Mastering High-Weight University of Phoenix Signature Assignments',
        paragraphs: [
          'Every University of Phoenix curriculum features signature assignments—structured deliverables weighted between 150 and 300 points that measure program-level competencies. Unlike generic essays, UOPX signature assignments often combine multi-part executive memos, annotated PowerPoint decks with detailed speaker notes, SWOT matrices, or financial/clinical tables.',
          'Our UoP assignment specialists dissect your official prompt into a section-by-section blueprint before you write a single paragraph. By aligning each heading directly to a rubric row, faculty reviewers can locate every required analytical element immediately.',
        ],
        bullets: [
          'Direct alignment between APA Level 1/Level 2 headings and the exact UOPX grading rubric.',
          'Executive PowerPoint coaching: crisp visual slides paired with 150–250 words of scholarly speaker notes per slide.',
          'Seamless integration of peer-reviewed sources published within the last 5 years from UOPX Library databases.',
        ],
      },
      {
        id: 'originality-and-faculty-expectations',
        heading: 'Meeting SafeAssign, Turnitin, and CWE Academic Rigor',
        paragraphs: [
          'University of Phoenix enforces strict originality thresholds through SafeAssign and Turnitin inside Brightspace. Students often trigger high similarity flags unintentionally by over-quoting textbooks or copying boilerplate assignment prompts into their documents.',
          'Our UOPX assignment mentors coach you on crisp paraphrasing, proper block-quote restraint, and authentic workplace synthesis—ensuring your paper reads naturally in your own voice while passing academic integrity checks cleanly.',
        ],
      },
    ],
    breakdownTitle: 'Major University of Phoenix Assignment Types We Coach',
    breakdownIntro:
      'Every UOPX department uses distinct deliverable formats. Here is how our tutors structure your assignment support.',
    breakdownColumns: ['Assignment Deliverable', 'Typical Point Weight', 'Key Grading Levers'],
    breakdownRows: [
      {
        col1: 'Signature Case Study Analysis (1,050–1,750 words)',
        col2: '150 – 250 pts',
        col3: 'Problem framing, scholarly framework application, actionable recommendations',
      },
      {
        col1: 'Narrated PowerPoint Deck (10–15 Slides)',
        col2: '120 – 200 pts',
        col3: 'Clean visual hierarchy, thorough speaker notes, in-slide & note citations',
      },
      {
        col1: 'Executive Memo / Policy Brief',
        col2: '80 – 140 pts',
        col3: 'Concise business tone, data tables, stakeholder risk analysis',
      },
      {
        col1: 'Comparative Literature Matrix',
        col2: '100 – 175 pts',
        col3: '5+ recent peer-reviewed sources, thematic synthesis (not summary)',
      },
    ],
    checklistTitle: 'University of Phoenix Assignment Readiness Checklist',
    checklistItems: [
      'Word count falls cleanly inside the official UOPX target band (e.g., 1,050–1,400 words)',
      'Every rubric row receives a clear APA Level 1 or Level 2 heading',
      'Minimum required peer-reviewed scholarly references cited both in-text and in References',
      'Originality verified with minimal direct quotes and properly attributed paraphrases',
    ],
    faqs: [
      {
        question: 'Can you help with University of Phoenix PowerPoint assignments that require speaker notes?',
        answer:
          'Yes. UOPX courses like LDR/531, MGT/521, and NSG/456 frequently require 10- to 15-slide decks with detailed APA-cited speaker notes. Our tutors coach both slide visual design and substantive speaker scripts.',
      },
      {
        question: 'How do you make sure my UOPX assignment matches my specific instructor’s rubric?',
        answer:
          'We start every session by reviewing your uploaded Brightspace assignment rubric and any faculty announcements so every section aligns with your exact grading breakdown.',
      },
      {
        question: 'What if my University of Phoenix assignment was returned for revision?',
        answer:
          'Share the instructor’s rubric feedback and we will map every point deduction to targeted structural, analytical, and APA 7th fixes for a stronger resubmission or next-week deliverable.',
      },
    ],
    relatedSlugs: ['term-paper-essay-help', 'brightspace-apa-formatting-guide', 'ldr-531'],
  },

  // =========================================================================
  // 5. BRIGHTSPACE DISCUSSION HELP
  // =========================================================================
  {
    slug: 'brightspace-discussion-help',
    path: makePath('brightspace-discussion-help'),
    canonicalUrl: makeCanonical('brightspace-discussion-help'),
    type: 'service',
    group: 'platform-formats',
    breadcrumbLabel: 'Brightspace Discussion Help',
    title: 'UOPX Brightspace Discussion Post & Peer Response Help',
    metaDescription:
      'Earn full participation points in University of Phoenix (UOPX / UoP) Brightspace & Blackboard Ultra discussions—Thursday posts & substantive replies.',
    h1: 'University of Phoenix Brightspace & Ultra Discussion Post Help',
    eyebrow: 'Platform Support · UOPX Discussion Participation',
    heroSubtitle:
      'Turn weekly University of Phoenix Brightspace discussion boards from a Thursday-night chore into effortless full-credit participation with scholarly citations and substantive peer engagement.',
    vectorTheme: 'brightspace',
    defaultFormSubject: 'UOPX Brightspace Discussion Post Help',
    keywords: [
      'University of Phoenix Brightspace discussion help',
      'UOPX discussion post tutor',
      'UoP substantive response help',
      'University of Phoenix Thursday discussion post',
      'UOPX Blackboard Ultra discussions',
    ],
    priority: 0.85,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Initial Post Due', value: 'Thursday', detail: '175–250+ scholarly words' },
      { label: 'Peer Replies', value: '2+ Days', detail: 'Substantive replies by Monday' },
      { label: 'Grade Impact', value: '15–25%', detail: 'Of total UOPX course points' },
    ],
    sections: [
      {
        id: 'what-counts-as-substantive-at-uopx',
        heading: 'What University of Phoenix Faculty Actually Grade as “Substantive”',
        paragraphs: [
          'Across University of Phoenix Brightspace and Blackboard Ultra classrooms, weekly discussion forums routinely represent 15% to 25% of your total course grade. Yet many UOPX students lose steady points every week because brief agreement replies (“Great point, Sarah! I agree with your analysis.”) do not meet UoP’s substantive participation policy.',
          'Our Brightspace discussion tutors help you craft concise, high-impact initial posts by Thursday night—grounded in your weekly eText reading plus one peer-reviewed Phoenix Library source—followed by two analytical peer replies posted on separate days that introduce counter-perspectives, workplace applications, or fresh empirical evidence.',
        ],
        bullets: [
          'Structured 175–300 word Thursday initial posts answering every sub-question in the weekly discussion prompt.',
          'Substantive peer response frameworks (Acknowledge -> Extend with Theory -> Apply to Practice -> Pose Analytical Question).',
          'Clean inline APA 7th citations and matching reference entries formatted for Brightspace HTML text boxes.',
        ],
      },
      {
        id: 'avoiding-brightspace-participation-traps',
        heading: 'Avoiding Common UOPX Brightspace Participation Traps',
        paragraphs: [
          'University of Phoenix attendance and participation tracking ties directly to active posting across separate days of the instructional week (Tuesday through Monday). Posting all three messages on Monday night at 11:30 PM MST often triggers partial credit or attendance warnings.',
          'We help you schedule a lightweight 20-minute Tuesday/Thursday/Saturday workflow so your Brightspace discussions consistently hit 100% rubric marks without eating into your weekend paper writing time.',
        ],
      },
    ],
    breakdownTitle: 'UOPX Brightspace Discussion Rubric Architecture',
    breakdownIntro:
      'Use this weekly participation matrix to maximize discussion scores across every University of Phoenix module.',
    breakdownColumns: ['Discussion Element', 'Standard UOPX Requirement', 'High-Scoring Strategy'],
    breakdownRows: [
      {
        col1: 'Initial Response (Due Thursday)',
        col2: '175–250+ words addressing all prompt questions',
        col3: 'Lead with direct thesis, integrate 1–2 APA scholarly citations, add workplace example',
      },
      {
        col1: 'Peer / Faculty Reply #1 (Fri–Sat)',
        col2: '150+ words substantive contribution on a second day',
        col3: 'Connect classmate’s point to an alternate framework or recent industry data',
      },
      {
        col1: 'Peer / Faculty Reply #2 (Sun–Mon)',
        col2: '150+ words substantive contribution on a separate day',
        col3: 'Synthesize weekly theme, cite course eText, and ask a clarifying analytical question',
      },
      {
        col1: 'Formatting & Mechanics',
        col2: 'Clear academic tone & APA 7th citations',
        col3: 'Use short 3–4 sentence paragraphs for readability inside Brightspace threads',
      },
    ],
    checklistTitle: 'Substantive UOPX Discussion Post Checklist',
    checklistItems: [
      'Posted initial response before Thursday 11:59 PM MST to avoid late deductions',
      'Spread peer/faculty replies across at least 2–3 separate days of the week',
      'Included at least one scholarly citation (eText or UOPX Library journal) in APA 7th format',
      'Avoided generic praise—added new data, workplace context, or critical analysis',
    ],
    faqs: [
      {
        question: 'How long should a University of Phoenix Brightspace discussion post be?',
        answer:
          'Most UOPX rubrics specify a minimum of 175 words for initial posts and 100–175 words for substantive replies, though graduate MBA and MSN instructors often expect 225–300 words with scholarly citations.',
      },
      {
        question: 'Do Brightspace discussion posts at UoP require APA citations?',
        answer:
          'Yes. Even when a prompt does not explicitly state a citation minimum, citing the assigned textbook or a peer-reviewed University of Phoenix Library article is the fastest way to earn “Exemplary” rubric scores.',
      },
      {
        question: 'Can you help me respond to a challenging follow-up question from my UOPX professor?',
        answer:
          'Absolutely. Responding directly to faculty follow-up prompts is strongly favored in UOPX participation grading—our tutors help you craft sharp, evidence-backed replies quickly.',
      },
    ],
    relatedSlugs: ['brightspace-apa-formatting-guide', 'online-class-help', 'how-to-catch-up-5-week-classes'],
  },

  // =========================================================================
  // 6. CAPSTONE PROJECT HELP
  // =========================================================================
  {
    slug: 'capstone-project-help',
    path: makePath('capstone-project-help'),
    canonicalUrl: makeCanonical('capstone-project-help'),
    type: 'service',
    group: 'platform-formats',
    breadcrumbLabel: 'Capstone Project Help',
    title: 'University of Phoenix (UOPX) Capstone Project Help & Coaching',
    metaDescription:
      'Complete your University of Phoenix (UOPX / UoP) MBA, BSN, MSN, or IT capstone project with 1-on-1 faculty-level coaching, simulations & APA review.',
    h1: 'University of Phoenix (UOPX) Capstone Project & Simulation Coaching',
    eyebrow: 'Format Support · Graduation Capstones & Simulations',
    heroSubtitle:
      'High-touch mentorship for your culminating University of Phoenix capstone—covering strategic business simulations, MSN evidence-based practice change proposals, IT architecture capstones, and executive defense decks.',
    vectorTheme: 'capstone',
    defaultFormSubject: 'UOPX Capstone Project Help',
    keywords: [
      'University of Phoenix capstone help',
      'UOPX MBA capstone coaching',
      'UoP MSN capstone help',
      'University of Phoenix BUS 475 capstone',
      'UOPX STR 581 strategic planning capstone',
    ],
    priority: 0.85,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Program Scope', value: 'MBA · MSN · IT', detail: 'Undergrad & Graduate capstones' },
      { label: 'Milestone Plan', value: '6-Wk Phased', detail: 'Proposal to final presentation' },
      { label: 'Rigor Level', value: 'Boardroom', detail: 'Executive APA & quantitative depth' },
    ],
    sections: [
      {
        id: 'uopx-capstone-expectations',
        heading: 'Crossing the Finish Line on Your University of Phoenix Capstone',
        paragraphs: [
          'Your University of Phoenix capstone course—whether BUS/475 Integrated Business Topics, STR/581 Strategic Planning and Implementation, NSG/498 Senior Leadership Practicum, or MSN evidence-based capstone—synthesizes every competency from your entire degree into a single multi-week deliverable. Because graduation clearance depends on earning a strong passing grade (often a B or higher in graduate UOPX programs), there is zero room for weak methodology or disconnected sections.',
          'Our senior UoP capstone mentors guide you from Week 1 topic selection and problem statement framing through financial/clinical data modeling, literature synthesis, risk matrices, and your final narrated executive deck.',
        ],
        bullets: [
          'Strategic Planning & MBA Capstones (STR/581, BUS/475): SWOT/PESTEL, Balanced Scorecard, 3-year financial pro formas, and Capsim/Marketplace simulation coaching.',
          'Nursing Capstones (BSN/MSN/DNP): PICOT question refinement, Johns Hopkins EBP appraisal tables, implementation timelines, and stakeholder evaluation plans.',
          'IT & Cybersecurity Capstones (BSA/425, CYB/490): Network architecture diagrams, NIST/ISO compliance mappings, and system rollout risk assessments.',
        ],
      },
      {
        id: 'iterative-capstone-milestones',
        heading: 'Integrating Weekly Faculty Sign-Offs Without Rewriting From Scratch',
        paragraphs: [
          'In UOPX capstone classes, Weeks 1 through 4 serve as graded scaffolding blocks that assemble into your final Week 5 or Week 6 comprehensive report. Our tutors maintain a living master document with you so every professor comment from Week 2 is reconciled smoothly—eliminating the last-minute 30-page scramble during graduation week.',
        ],
      },
    ],
    breakdownTitle: 'University of Phoenix Capstone Milestone Architecture',
    breakdownIntro:
      'How our capstone tutors pace your culminating UOPX project across a 5-week or 6-week graduation term.',
    breakdownColumns: ['Capstone Stage', 'Core Deliverable', 'Mentor Coaching Focus'],
    breakdownRows: [
      {
        col1: 'Week 1: Charter & Scope',
        col2: 'Organization selection, problem statement / PICOT, strategic scope',
        col3: 'Feasibility audit, data availability check, rubric blueprint',
      },
      {
        col1: 'Weeks 2 – 3: Environmental & Lit Audit',
        col2: 'SWOT/Porter’s Five Forces, EBP synthesis matrix, gap analysis',
        col3: 'Scholarly source vetting (10–15+ journals), quantitative baseline setup',
      },
      {
        col1: 'Week 4: Implementation & Financials',
        col2: 'Action plan, budget/ROI forecast, Balanced Scorecard KPIs',
        col3: 'Excel financial model verification, stakeholder risk mitigation',
      },
      {
        col1: 'Weeks 5 – 6: Final Report & Deck',
        col2: 'Compiled 15–25 page APA capstone + narrated executive presentation',
        col3: 'Cohesion edit, executive summary polish, APA 7th & originality audit',
      },
    ],
    checklistTitle: 'Graduation-Ready UOPX Capstone Verification',
    checklistItems: [
      'Cohesive golden thread connecting problem statement, literature, financials, and KPIs',
      'All charts, financial tables, and appendices formatted strictly to APA 7th standards',
      'Minimum 10–15 peer-reviewed sources published within the past 5 years (unless seminal)',
      'Executive presentation deck aligned cleanly with written capstone metrics',
    ],
    faqs: [
      {
        question: 'Can you coach me through University of Phoenix MBA business simulations (STR/581)?',
        answer:
          'Yes. Our MBA mentors coach you through strategic simulation rounds, balanced scorecard metrics, R&D/marketing capital allocation, and the written strategic plan report.',
      },
      {
        question: 'Do you support BSN and MSN nursing capstones at University of Phoenix?',
        answer:
          'Yes. Our MSN- and DNP-credentialed tutors assist with PICOT framing, CINAHL literature matrices, change-theory integration (Kotter/Lewin), and practicum reflection deliverables.',
      },
      {
        question: 'How early should I book a UOPX capstone mentor?',
        answer:
          'Booking in Week 1 gives you the smoothest roadmap, though we also step in during Weeks 3–5 for intensive rescue editing, financial modeling, and presentation assembly.',
      },
    ],
    relatedSlugs: ['applied-project-help', 'business-mba-coursework-help', 'nursing-bsn-msn-help'],
  },

  // =========================================================================
  // 7. TERM PAPER & ESSAY HELP
  // =========================================================================
  {
    slug: 'term-paper-essay-help',
    path: makePath('term-paper-essay-help'),
    canonicalUrl: makeCanonical('term-paper-essay-help'),
    type: 'service',
    group: 'platform-formats',
    breadcrumbLabel: 'Term Paper & Essay Help',
    title: 'University of Phoenix (UOPX) Term Paper & APA Essay Help',
    metaDescription:
      'Write clearer, stronger University of Phoenix (UOPX / UoP) research papers, analytical essays & literature reviews with APA 7th & CWE rubric coaching.',
    h1: 'University of Phoenix (UOPX) Term Paper, Research & Essay Support',
    eyebrow: 'Format Support · Academic Writing & APA 7th Papers',
    heroSubtitle:
      '1-on-1 writing mentorship for University of Phoenix analytical essays, argumentative research papers, and scholarly literature reviews—calibrated to Center for Writing Excellence (CWE) and APA 7th standards.',
    vectorTheme: 'essay',
    defaultFormSubject: 'UOPX Term Paper & Essay Help',
    keywords: [
      'University of Phoenix essay help',
      'UOPX term paper tutor',
      'UoP research paper help',
      'University of Phoenix CWE writing help',
      'UOPX APA 7th essay coaching',
    ],
    priority: 0.85,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Style Standard', value: 'APA 7th', detail: 'Exact CWE student paper template' },
      { label: 'Research Depth', value: 'Peer-Rev', detail: 'EBSCOhost, ProQuest & PubMed' },
      { label: 'Paper Lengths', value: '700–4k Wds', detail: 'Essays to full literature reviews' },
    ],
    sections: [
      {
        id: 'writing-to-uopx-cwe-standards',
        heading: 'Aligning Every Paper to University of Phoenix CWE & APA 7th Expectations',
        paragraphs: [
          'Academic writing is the backbone of almost every University of Phoenix program—from Week 1 persuasive essays in ENG/110 to 3,500-word organizational analyses in graduate leadership and healthcare tracks. UOPX professors evaluate writing on three pillars: an arguable thesis tied directly to the prompt, synthesis of peer-reviewed literature rather than summary, and clean APA 7th edition mechanics.',
          'Our UoP writing coaches work with you across outlining, scholarly source selection, paragraph cohesion, and line-level APA editing. You learn how to turn scattered notes into persuasive, evidence-anchored prose that satisfies both your rubric and SafeAssign originality checks.',
        ],
        bullets: [
          'Thesis architecture and rubric-matched outline creation before drafting begins.',
          'Synthesis coaching: weaving multiple peer-reviewed UOPX Library articles into unified analytical paragraphs.',
          'Complete APA 7th polish: student title page, Level 1–3 headings, hanging indents, DOI formatting, and zero passive-voice bloat.',
        ],
      },
      {
        id: 'revising-drafts-and-feedback',
        heading: 'Turning Rough Drafts and Instructor Comments Into A-Grade Papers',
        paragraphs: [
          'Already have a rough draft or tough Week 2 feedback asking for “deeper critical analysis” or “stronger scholarly support”? Our University of Phoenix essay tutors provide annotated line-by-line critiques showing exactly where claims need empirical citations, where transitions break down, and how to tighten wordiness to stay cleanly inside UOPX word-count limits.',
        ],
      },
    ],
    breakdownTitle: 'University of Phoenix Essay & Term Paper Formats',
    breakdownIntro:
      'Targeted writing support across every essay genre assigned in University of Phoenix degree tracks.',
    breakdownColumns: ['Paper Genre', 'Typical Length', 'Key UOPX Rubric Focus'],
    breakdownRows: [
      {
        col1: 'Argumentative & Persuasive Essays',
        col2: '700 – 1,050 words',
        col3: 'Clear claim, counterargument rebuttal, credible UOPX Library evidence',
      },
      {
        col1: 'Case Analysis & Organizational Papers',
        col2: '1,050 – 1,750 words',
        col3: 'Theory-to-practice linkage, structured headings, executive recommendations',
      },
      {
        col1: 'Scholarly Literature Reviews',
        col2: '1,750 – 3,000 words',
        col3: 'Thematic grouping of 8–12 recent peer-reviewed journals, research gap ID',
      },
      {
        col1: 'Reflective & Ethical Position Papers',
        col2: '700 – 1,400 words',
        col3: 'Balanced professional reflection grounded in ethical frameworks & APA tone',
      },
    ],
    checklistTitle: 'UOPX Paper & APA 7th Pre-Flight Checklist',
    checklistItems: [
      'Focused thesis statement in the final sentence of the introduction',
      'Every body paragraph opens with a clear topic sentence and integrates cited evidence',
      'In-text citations match the References page 1-to-1 with valid DOIs or URLs',
      'Zero first-person casual slang unless explicitly requested in a reflection prompt',
    ],
    faqs: [
      {
        question: 'Can you review my rough draft against the University of Phoenix rubric before I submit?',
        answer:
          'Yes. Share your draft and Brightspace rubric, and a UOPX writing tutor will return detailed structural, analytical, and APA 7th line-by-line recommendations.',
      },
      {
        question: 'How strict are UOPX instructors about APA 7th formatting?',
        answer:
          'Very strict—typically 15% to 20% of your paper score comes from mechanics and APA formatting. We verify margins, fonts (Times New Roman 12pt or Calibri 11pt), headings, citations, and hanging indents.',
      },
      {
        question: 'Do you help find peer-reviewed articles from the University of Phoenix Library?',
        answer:
          'Yes. We coach you on Boolean search strings for EBSCOhost, ProQuest, and CINAHL so you quickly locate peer-reviewed journals published within the last 5 years.',
      },
    ],
    relatedSlugs: ['brightspace-apa-formatting-guide', 'eng-110', 'assignment-help'],
  },

  // =========================================================================
  // 8. APPLIED PROJECT HELP
  // =========================================================================
  {
    slug: 'applied-project-help',
    path: makePath('applied-project-help'),
    canonicalUrl: makeCanonical('applied-project-help'),
    type: 'service',
    group: 'platform-formats',
    breadcrumbLabel: 'Applied Project Help',
    title: 'University of Phoenix (UOPX) Applied Project & Workplace Help',
    metaDescription:
      'Excel in University of Phoenix (UOPX / UoP) applied projects, Learning Team deliverables, workplace case studies & business proposals with 1-on-1 tutors.',
    h1: 'University of Phoenix (UOPX) Applied Project & Learning Team Support',
    eyebrow: 'Format Support · Applied Workplace Deliverables',
    heroSubtitle:
      'Bridge academic theory and real-world workplace execution on University of Phoenix applied projects, operational improvement proposals, and Learning Team collaborative deliverables.',
    vectorTheme: 'applied-project',
    defaultFormSubject: 'UOPX Applied Project Help',
    keywords: [
      'University of Phoenix applied project help',
      'UOPX Learning Team help',
      'UoP workplace project tutor',
      'University of Phoenix business proposal help',
      'UOPX operational improvement project',
    ],
    priority: 0.85,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Real-World Fit', value: 'Applied', detail: 'Workplace & industry scenarios' },
      { label: 'Collaboration', value: 'Team Ready', detail: 'Learning Team synthesis & decks' },
      { label: 'Frameworks', value: '25+ Models', detail: 'SWOT, Kotter, Six Sigma & ROI' },
    ],
    sections: [
      {
        id: 'what-makes-uopx-applied-projects-distinct',
        heading: 'Turning Workplace Scenarios Into High-Scoring UOPX Applied Projects',
        paragraphs: [
          'University of Phoenix emphasizes practitioner-focused education, which means upper-division undergraduate and graduate modules heavily favor applied projects over abstract theory exams. Students are routinely asked to audit an actual employer workflow, design a departmental change-management rollout, evaluate a healthcare quality gap, or pitch a new IT security architecture.',
          'Our UoP applied project tutors bring both advanced academic credentials and real industry experience. We help you translate day-to-day operational knowledge into structured scholarly models—backing your practical recommendations with quantified KPIs, stakeholder impact tables, and current peer-reviewed research.',
        ],
        bullets: [
          'Practical application of Kotter’s 8-Step Model, Lean Six Sigma, Porter’s Five Forces, NIST CSF, and PDSA healthcare cycles.',
          'Confidential anonymization guidance so you can analyze your real workplace without exposing proprietary employer data.',
          'Executive deliverables: project charters, Gantt implementation timelines, cost-benefit spreadsheets, and C-suite pitch decks.',
        ],
      },
      {
        id: 'navigating-uopx-learning-team-projects',
        heading: 'Rescuing Stalled Learning Team Deliverables Without Losing Your Grade',
        paragraphs: [
          'University of Phoenix Learning Team assignments can become stressful when teammates span different time zones or deliver mismatched writing styles on Sunday night. Our UOPX mentors help you prepare your assigned section cleanly, harmonize disparate team drafts into one unified APA voice, and tighten executive summaries before final submission.',
        ],
      },
    ],
    breakdownTitle: 'Common UOPX Applied Project Components',
    breakdownIntro:
      'Key building blocks instructors look for across University of Phoenix applied and practitioner-based projects.',
    breakdownColumns: ['Project Component', 'Rubric Expectation', 'How We Coach You'],
    breakdownRows: [
      {
        col1: 'Organizational Context & Problem Audit',
        col2: 'Clear baseline gap supported by operational data or industry benchmarks',
        col3: 'Problem framing, KPI baseline tables, scope boundary setting',
      },
      {
        col1: 'Analytical Framework Application',
        col2: 'Rigorous linkage to course theory & peer-reviewed literature',
        col3: 'Selecting the best-fit model (SWOT, Kotter, PDSA, ITIL) with scholarly backing',
      },
      {
        col1: 'Implementation Plan & Budget',
        col2: 'Realistic timeline, owners, resource costs, and risk controls',
        col3: 'Milestone roadmap tables, Excel ROI/budget models, risk mitigation matrices',
      },
      {
        col1: 'Executive Presentation & Reflection',
        col2: 'Board-ready deck + critical self-assessment of leadership lessons',
        col3: 'Slide storytelling, detailed APA speaker notes, reflection synthesis',
      },
    ],
    checklistTitle: 'Applied Project Excellence Checklist for UOPX',
    checklistItems: [
      'Workplace or case company properly anonymized if employer policies require confidentiality',
      'Every recommendation linked to measurable KPIs, timelines, and budget impacts',
      'Unified terminology and APA 7th styling across merged Learning Team sections',
      'Visual appendices (charts, process maps, Gantt tables) referenced cleanly in body text',
    ],
    faqs: [
      {
        question: 'Can I use a hypothetical company if my employer restricts sharing internal data at UOPX?',
        answer:
          'Yes. Most University of Phoenix instructors allow either an anonymized version of your organization or a publicly traded company (using 10-K filings). Our tutors help you pick the strongest data-rich option.',
      },
      {
        question: 'Can you help stitch together my Learning Team’s separate drafts into one cohesive paper?',
        answer:
          'Yes. We coach you on harmonizing tone, eliminating duplicate paragraphs, standardizing APA headings, and verifying that every rubric requirement is covered across the merged document.',
      },
      {
        question: 'Do you support visual diagrams like Gantt charts, SWOT grids, and process maps?',
        answer:
          'Absolutely. We help you build crisp, APA-formatted tables, Excel charts, and clean visual matrices that elevate your applied project above plain-text submissions.',
      },
    ],
    relatedSlugs: ['capstone-project-help', 'mgt-521', 'ldr-531'],
  },

  // =========================================================================
  // 9. QUIZZES & EXAMS HELP
  // =========================================================================
  {
    slug: 'quizzes-exams-help',
    path: makePath('quizzes-exams-help'),
    canonicalUrl: makeCanonical('quizzes-exams-help'),
    type: 'service',
    group: 'platform-formats',
    breadcrumbLabel: 'Quizzes & Exams Help',
    title: 'University of Phoenix (UOPX) Quiz & Exam Prep Tutoring',
    metaDescription:
      'Prepare faster for University of Phoenix (UOPX / UoP) weekly Brightspace quizzes, timed midterms, and quantitative final exams with 1-on-1 study coaching.',
    h1: 'University of Phoenix (UOPX) Quiz Prep & Exam Readiness Coaching',
    eyebrow: 'Format Support · Timed Quizzes & Concept Mastery',
    heroSubtitle:
      'Focused, high-yield 1-on-1 exam preparation for University of Phoenix weekly knowledge checks, WileyPLUS/Connect quantitative exams, and cumulative Week 5/6 finals.',
    vectorTheme: 'exams',
    defaultFormSubject: 'UOPX Quiz & Exam Prep Tutoring',
    keywords: [
      'University of Phoenix exam prep',
      'UOPX quiz help',
      'UoP final exam tutor',
      'University of Phoenix Connect exam prep',
      'UOPX statistics and finance exam coaching',
    ],
    priority: 0.85,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Focus Method', value: 'High-Yield', detail: 'Targeted to exact weekly objectives' },
      { label: 'Timed Drills', value: 'Mock Q&A', detail: 'Build speed for timed Brightspace tests' },
      { label: 'Formula Sheets', value: 'Included', detail: 'Custom study guides for quant finals' },
    ],
    sections: [
      {
        id: 'rapid-exam-prep-5-week-pace',
        heading: 'High-Yield Exam Prep Built for the Accelerated UOPX Calendar',
        paragraphs: [
          'In a 5-week University of Phoenix course, you rarely have time to reread 300 pages of textbook chapters before a Sunday night quiz or Week 5 cumulative final. Quantitative courses like ACC/290, FIN/571, and QNT/275—as well as technical IT and nursing pharmacology modules—test multi-step application under tight countdown timers.',
          'Our UoP exam prep tutors compress your weekly learning objectives into targeted 60-minute live review sessions, worked practice problems, and custom formula/concept sheets. We pinpoint your exact weak spots—whether that is NPV/IRR cash flows, hypothesis p-values, or GAAP adjusting entries—so you walk into every Brightspace assessment calm and prepared.',
        ],
        bullets: [
          'Targeted concept walkthroughs mapped directly to UOPX weekly syllabus learning outcomes.',
          'Step-by-step practice drills mimicking WileyPLUS, McGraw-Hill Connect, and Brightspace question formats.',
          'Time-management tactics for multi-part calculation questions and clinical scenario MCQs.',
        ],
      },
      {
        id: 'diagnostic-error-review',
        heading: 'Turning Missed Practice Questions Into Locked-In Exam Points',
        paragraphs: [
          'Before your graded exam opens, bring your past quiz results or publisher study-plan screenshots to a University of Phoenix tutor. We analyze why each wrong answer tripped you up—distinguishing conceptual gaps from simple rounding or wording traps—so you never miss the same question pattern twice.',
        ],
      },
    ],
    breakdownTitle: 'UOPX Exam & Quiz Preparation Modules',
    breakdownIntro:
      'Tailored study coaching across the most heavily tested University of Phoenix assessment types.',
    breakdownColumns: ['Assessment Category', 'Target UOPX Courses', 'Prep Methodology'],
    breakdownRows: [
      {
        col1: 'Weekly Brightspace Knowledge Checks',
        col2: 'MGT/521, LDR/531, PSY/110, SOC/100',
        col3: 'Key terminology synthesis, scenario MCQs, rapid concept flashcards',
      },
      {
        col1: 'Quantitative & Financial Timed Exams',
        col2: 'FIN/571, ACC/290, QNT/275, MTH/215',
        col3: 'Formula reference sheets, Excel shortcut drills, worked multi-step problems',
      },
      {
        col1: 'Nursing & Clinical Scenario Quizzes',
        col2: 'NSG/302, NSG/415, NSG/456, HCS/451',
        col3: 'Priority-setting frameworks, clinical vignette breakdown, evidence rationales',
      },
      {
        col1: 'IT Certification & Technical Tests',
        col2: 'CYB/100, NTC/362, PRG/211, DBM/380',
        col3: 'Subnetting/SQL syntax labs, security control mapping, scenario practice',
      },
    ],
    checklistTitle: '24-Hour UOPX Exam Readiness Checklist',
    checklistItems: [
      'Reviewed all weekly learning objectives and end-of-chapter summary problems',
      'Practiced calculations with the exact calculator or Excel setup permitted by your syllabus',
      'Built a clean 1-page formula/concept summary sheet (where open-book exams allow)',
      'Tested internet stability and Brightspace browser compatibility before starting the timer',
    ],
    faqs: [
      {
        question: 'How many tutoring sessions do I need before a University of Phoenix final exam?',
        answer:
          'Most UOPX students see major gains from two focused 60-minute sessions—one mid-week diagnostic review and one pre-exam timed mock drill—paired with a custom study guide.',
      },
      {
        question: 'Can you help me learn how to use Excel formulas faster during FIN/571 or QNT/275 quizzes?',
        answer:
          'Yes. Knowing functions like NPV, IRR, PMT, STDEV.S, T.TEST, and CONFIDENCE.NORM cuts calculation time in half and drastically reduces manual rounding errors.',
      },
      {
        question: 'Do you help with both concept-based multiple-choice tests and open-response essay exams?',
        answer:
          'Yes. We coach MCQ distractor elimination for timed quizzes as well as rapid outlining and citation recall for timed essay assessments.',
      },
    ],
    relatedSlugs: ['fin-571', 'acc-290', 'qnt-275'],
  },

  // =========================================================================
  // 10. BUSINESS & MBA COURSEWORK HELP
  // =========================================================================
  {
    slug: 'business-mba-coursework-help',
    path: makePath('business-mba-coursework-help'),
    canonicalUrl: makeCanonical('business-mba-coursework-help'),
    type: 'subject',
    group: 'subjects',
    breadcrumbLabel: 'Business & MBA Help',
    title: 'University of Phoenix (UOPX) Business & MBA Coursework Help',
    metaDescription:
      'Specialized University of Phoenix (UOPX / UoP) BSBA & MBA coursework tutoring for LDR/531, MGT/521, FIN/571, ACC/290, QNT/275 & STR/581 capstones.',
    h1: 'University of Phoenix (UOPX) Business, BSBA & MBA Coursework Help',
    eyebrow: 'Subject Category · School of Business & MBA',
    heroSubtitle:
      'MBA- and CPA-credentialed tutors dedicated to University of Phoenix School of Business students—supporting 6-week graduate MBA modules, BSBA accounting/finance tracks, Excel valuation models, and executive case memos.',
    vectorTheme: 'business',
    defaultFormSubject: 'UOPX Business & MBA Coursework Help',
    keywords: [
      'University of Phoenix MBA help',
      'UOPX business coursework tutor',
      'UoP BSBA tutoring',
      'University of Phoenix FIN 571 LDR 531 MGT 521',
      'UOPX STR 581 capstone help',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Core Tracks', value: 'BSBA · MBA', detail: 'Accounting, Finance, Mgmt & Ops' },
      { label: 'Quant Tools', value: 'Excel Models', detail: 'DCF, WACC, ratios & regression' },
      { label: 'Tutors', value: 'MBA / CPA', detail: 'Practitioner-scholars on demand' },
    ],
    sections: [
      {
        id: 'uopx-business-mba-rigor',
        heading: 'Navigating University of Phoenix BSBA & MBA Quantitative and Executive Deliverables',
        paragraphs: [
          'The University of Phoenix School of Business is one of the largest adult business programs in the United States, combining quantitative financial analysis with executive leadership case studies. Across 6-week MBA modules like FIN/571, MGT/521, and LDR/531—and undergraduate core classes like ACC/290 and QNT/275—students must rapidly alternate between complex Excel workbooks and polished APA 7th boardroom proposals.',
          'Our UOPX Business and MBA tutors include CPAs, financial analysts, and management consultants who understand both corporate reality and UoP grading rubrics. Whether you are calculating free cash flows from a 10-K filing or crafting a change-management strategy for a Learning Team deck, you get direct practitioner mentorship.',
        ],
        bullets: [
          'Corporate Finance & Accounting: Financial statement ratio analysis, WACC, capital budgeting (NPV/IRR), and GAAP ledger mechanics.',
          'Leadership & Strategy: Organizational behavior diagnostics, SWOT/PESTEL matrices, Balanced Scorecards, and STR/581 strategic plans.',
          'Operations & Quantitative Analytics: Supply chain optimization, Six Sigma quality metrics, forecasting, and statistical decision-making.',
        ],
      },
      {
        id: 'executive-presentation-coaching',
        heading: 'Elevating Your UoP Business Memos and Executive Slide Decks',
        paragraphs: [
          'Graduate MBA instructors at University of Phoenix penalize generic textbook summaries heavily. Our tutors help you anchor every claim in real SEC 10-K metrics, Harvard Business Review / peer-reviewed strategy journals, and clear visual exhibits that read like authentic C-suite deliverables.',
        ],
      },
    ],
    breakdownTitle: 'UOPX Business & MBA Core Competency Map',
    breakdownIntro:
      'High-frequency deliverables across University of Phoenix undergraduate business and MBA courses.',
    breakdownColumns: ['Business Pillar', 'Representative UOPX Courses', 'Core Deliverable Types'],
    breakdownRows: [
      {
        col1: 'Leadership & Management',
        col2: 'LDR/531, MGT/521, ORG/536',
        col3: 'Leadership assessments, change memos, organizational design decks',
      },
      {
        col1: 'Corporate Finance & Accounting',
        col2: 'FIN/571, ACC/290, ACC/291, ACC/561',
        col3: '10-K ratio workbooks, NPV/WACC spreadsheets, WileyPLUS financial statements',
      },
      {
        col1: 'Quantitative & Operations',
        col2: 'QNT/275, QNT/561, OPS/571',
        col3: 'Regression & ANOVA labs, process flow diagrams, demand forecasting models',
      },
      {
        col1: 'Marketing & Capstone Strategy',
        col2: 'MKT/571, BUS/475, STR/581',
        col3: 'Go-to-market plans, Balanced Scorecards, full 20-page strategic capstones',
      },
    ],
    subjectCourses: [
      { code: 'LDR/531', title: 'Organizational Leadership', focus: 'Leadership theories, coaching plans & team strategy', slug: 'ldr-531' },
      { code: 'MGT/521', title: 'Management', focus: 'POLC framework, operational plans & management case briefs', slug: 'mgt-521' },
      { code: 'FIN/571', title: 'Corporate Finance', focus: 'WACC, capital budgeting, 10-K ratios & Excel valuation', slug: 'fin-571' },
      { code: 'ACC/290', title: 'Principles of Accounting I', focus: 'Journal entries, adjusting entries & GAAP financial statements', slug: 'acc-290' },
      { code: 'QNT/275', title: 'Statistics for Decision Making', focus: 'Descriptive stats, hypothesis tests & Excel regression', slug: 'qnt-275' },
      { code: 'STR/581', title: 'Strategic Planning Capstone', focus: 'SWOT, financial pro formas & executive implementation deck' },
    ],
    checklistTitle: 'UOPX Business & MBA Rubric Standards',
    checklistItems: [
      'Real corporate financial metrics pulled accurately from Yahoo Finance / SEC 10-K filings',
      'Live Excel formulas included rather than hardcoded static totals',
      'Peer-reviewed business journals (HBR, Academy of Management, JFE) cited in APA 7th',
      'Actionable executive recommendations tied to measurable ROI and timelines',
    ],
    faqs: [
      {
        question: 'Can one tutor help me across multiple University of Phoenix MBA courses?',
        answer:
          'Yes. Many UOPX MBA students stay with our Business & Finance specialist team across consecutive 6-week modules—from MGT/521 and LDR/531 straight through FIN/571 and STR/581.',
      },
      {
        question: 'Do you help with both the Excel spreadsheet AND the written executive summary?',
        answer:
          'Yes. UOPX finance and accounting rubrics grade both numerical accuracy in Excel and managerial interpretation in Word/PowerPoint. We coach both together so numbers and narrative match 100%.',
      },
      {
        question: 'Can you help non-finance professionals survive FIN/571 and ACC/290?',
        answer:
          'Definitely. Most of our UoP students come from management, healthcare, or operations backgrounds—our tutors explain accounting and corporate finance in plain, practical English.',
      },
    ],
    relatedSlugs: ['ldr-531', 'fin-571', 'mgt-521'],
  },

  // =========================================================================
  // 11. NURSING (BSN / MSN) HELP
  // =========================================================================
  {
    slug: 'nursing-bsn-msn-help',
    path: makePath('nursing-bsn-msn-help'),
    canonicalUrl: makeCanonical('nursing-bsn-msn-help'),
    type: 'subject',
    group: 'subjects',
    breadcrumbLabel: 'Nursing (BSN / MSN) Help',
    title: 'University of Phoenix (UOPX) Nursing BSN & MSN Help',
    metaDescription:
      '1-on-1 University of Phoenix (UOPX / UoP) RN-to-BSN & MSN tutoring for evidence-based practice papers, PICOT frameworks, care plans & nursing capstones.',
    h1: 'University of Phoenix (UOPX) Nursing (RN-to-BSN & MSN) Coursework Help',
    eyebrow: 'Subject Category · College of Nursing',
    heroSubtitle:
      'Built for working RNs advancing through University of Phoenix RN-to-BSN, MSN Nurse Administration, and FNP tracks—delivering flexible shift-friendly coaching on PICOT proposals, CINAHL literature syntheses, and clinical capstones.',
    vectorTheme: 'nursing',
    defaultFormSubject: 'UOPX Nursing (BSN / MSN) Coursework Help',
    keywords: [
      'University of Phoenix nursing help',
      'UOPX RN to BSN tutor',
      'UoP MSN coursework help',
      'University of Phoenix PICOT paper help',
      'UOPX NSG 456 NSG 302 tutoring',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Schedule Fit', value: '12-Hr Shifts', detail: 'Early AM, late night & weekend slots' },
      { label: 'Evidence Base', value: 'CINAHL', detail: 'PubMed, Cochrane & JHEBP tables' },
      { label: 'Programs', value: 'BSN · MSN', detail: 'RN-to-BSN, Admin, Ed & FNP' },
    ],
    sections: [
      {
        id: 'nursing-shift-friendly-support',
        heading: 'Academic Support Engineered Around 12-Hour Hospital Shifts',
        paragraphs: [
          'Working nurses enrolled in the University of Phoenix College of Nursing juggle grueling 3x12-hour shifts alongside dense 5-week and 6-week evidence-based practice (EBP) courses. Even experienced bedside clinicians find UOPX’s transition into scholarly nursing theory, Johns Hopkins EBP appraisal matrices, and strict APA 7th writing mentally exhausting after a night shift.',
          'Our MSN- and DNP-prepared University of Phoenix nursing tutors understand healthcare workflows firsthand. We help you structure PICOT clinical questions, appraise quantitative vs. qualitative nursing studies from CINAHL and PubMed, and write concise quality-improvement proposals without sacrificing your rest days.',
        ],
        bullets: [
          'PICOT question formulation and Johns Hopkins / Melnyk evidence level appraisal tables.',
          'Nursing theory integration (Orem, Watson, Benner, Roy) and healthcare change models (Kotter, Lewin, PDSA).',
          'Health policy briefs, patient safety root-cause analyses, community health windshield surveys, and FNP pathophysiology prep.',
        ],
      },
      {
        id: 'hipaa-and-clinical-practicum-writing',
        heading: 'Clean Practicum Logs, Capstone Proposals & APA 7th Nursing Formatting',
        paragraphs: [
          'University of Phoenix nursing faculty scrutinize scholarly currency—typically requiring peer-reviewed nursing journals published within the last 5 years—alongside HIPAA-compliant de-identification of clinical settings. Our UoP nursing coaches audit every rubric line and citation so your papers meet both clinical accuracy and CWE writing rigor.',
        ],
      },
    ],
    breakdownTitle: 'University of Phoenix Nursing Track Deliverables',
    breakdownIntro:
      'Core coursework support across UOPX RN-to-BSN and MSN specialties.',
    breakdownColumns: ['Nursing Competency', 'Common UOPX Courses', 'Tutoring Deliverables'],
    breakdownRows: [
      {
        col1: 'Evidence-Based Practice & Research',
        col2: 'NSG/456, NSG/510, NSG/521',
        col3: 'PICOT framing, CINAHL literature matrices, level-of-evidence critiques',
      },
      {
        col1: 'Nursing Leadership & Health Policy',
        col2: 'NSG/302, NSG/426, NSG/516',
        col3: 'Staffing/budget analyses, Magnet quality proposals, legislative policy briefs',
      },
      {
        col1: 'Community & Population Health',
        col2: 'NSG/482, NSG/498, HCS/451',
        col3: 'Windshield surveys, epidemiology assessments, vulnerable population plans',
      },
      {
        col1: 'Advanced Practice & Pathophysiology',
        col2: 'NSG/532, NSG/535, NSG/561',
        col3: 'Differential diagnosis case studies, pharmacology drills, SOAP note coaching',
      },
    ],
    subjectCourses: [
      { code: 'NSG/302', title: 'Professional Contemporary Nursing Role', focus: 'Professional identity, nursing theories & APA foundations' },
      { code: 'NSG/456', title: 'Research Outcomes Management', focus: 'PICOT development, EBP synthesis & quality outcomes' },
      { code: 'NSG/482', title: 'Promoting Healthy Communities', focus: 'Community health assessment, windshield survey & interventions' },
      { code: 'NSG/498', title: 'Senior Leadership Practicum', focus: 'BSN capstone change project & executive poster/deck' },
      { code: 'NSG/510', title: 'Theoretical Foundations of Practice', focus: 'MSN nursing metaparadigms & advanced scholarly writing' },
      { code: 'NSG/532', title: 'Advanced Pathophysiology', focus: 'Clinical case analyses, disease mechanisms & exam coaching' },
    ],
    checklistTitle: 'UOPX Nursing Paper Clinical & APA Checklist',
    checklistItems: [
      'All peer-reviewed nursing articles sourced from CINAHL/PubMed within the last 5 years',
      'Zero protected health information (PHI)—all facilities and patients properly de-identified',
      'PICOT elements explicitly defined and aligned to measurable clinical outcomes',
      'APA 7th edition headings, statistics, and tables formatted cleanly',
    ],
    faqs: [
      {
        question: 'Are your University of Phoenix nursing tutors actually qualified in healthcare?',
        answer:
          'Yes. Our UOPX nursing mentors hold MSN, DNP, or advanced clinical health degrees and specialize in RN-to-BSN and graduate nursing curricula.',
      },
      {
        question: 'Can you help with my NSG/456 or MSN PICOT literature synthesis matrix?',
        answer:
          'Absolutely. We guide you through CINAHL database filtering, selecting Level I–III evidence, populating appraisal tables, and synthesizing themes cleanly in APA 7th format.',
      },
      {
        question: 'Can I schedule nursing tutoring around rotating 12-hour shifts?',
        answer:
          'Yes. We support early morning, late evening, and weekend coaching sessions plus asynchronous annotated draft reviews when you are on consecutive shifts.',
      },
    ],
    relatedSlugs: ['capstone-project-help', 'brightspace-apa-formatting-guide', 'term-paper-essay-help'],
  },

  // =========================================================================
  // 12. IT & CYBERSECURITY HELP
  // =========================================================================
  {
    slug: 'it-cybersecurity-help',
    path: makePath('it-cybersecurity-help'),
    canonicalUrl: makeCanonical('it-cybersecurity-help'),
    type: 'subject',
    group: 'subjects',
    breadcrumbLabel: 'IT & Cybersecurity Help',
    title: 'University of Phoenix (UOPX) IT & Cybersecurity Coursework Help',
    metaDescription:
      'Get 1-on-1 University of Phoenix (UOPX / UoP) IT, Cybersecurity & Computer Science tutoring for labs, Python/Java, SQL, networking & NIST security papers.',
    h1: 'University of Phoenix (UOPX) IT, Cybersecurity & Computer Science Help',
    eyebrow: 'Subject Category · College of Business & Information Technology',
    heroSubtitle:
      'Hands-on technical coaching for University of Phoenix BSIT, Cybersecurity, and Data Science students—covering virtual labs, Python/Java/SQL debugging, subnetting, cloud architecture, and NIST risk assessments.',
    vectorTheme: 'cybersecurity',
    defaultFormSubject: 'UOPX IT & Cybersecurity Coursework Help',
    keywords: [
      'University of Phoenix cybersecurity help',
      'UOPX IT coursework tutor',
      'UoP BSIT programming help',
      'University of Phoenix CYB NTC PRG tutoring',
      'UOPX NIST risk assessment help',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Core Stacks', value: 'Py · SQL · Net', detail: 'Code, cloud, databases & SecOps' },
      { label: 'Frameworks', value: 'NIST · ISO', detail: 'Compliance & security governance' },
      { label: 'Lab Support', value: 'Hands-On', detail: 'Virtual labs, Packet Tracer & Linux' },
    ],
    sections: [
      {
        id: 'technical-labs-and-governance-papers',
        heading: 'Mastering Both Hands-On Labs and Executive Security Reports at UOPX',
        paragraphs: [
          'University of Phoenix IT and Cybersecurity degrees uniquely pair hands-on technical labs—such as Linux hardening, Wireshark packet inspection, SQL schema normalization, and Python scripting—with executive-level governance documentation mapped to NIST SP 800-53, ISO 27001, and CIS Controls.',
          'Many working technicians breeze through command-line labs but lose points on APA risk-assessment papers, while career-switchers struggle with debugging code or IPv4 subnetting inside a 5-week sprint. Our UoP IT and Cybersecurity tutors bridge both worlds so you excel on technical deliverables and management reports alike.',
        ],
        bullets: [
          'Cybersecurity & Governance (CYB/100–CYB/490): Threat modeling, incident response playbooks, vulnerability reports, and NIST CSF compliance matrices.',
          'Networking & Cloud (NTC/362, CMGT/410): IPv4/IPv6 subnetting, VLAN/firewall architecture diagrams, AWS/Azure cloud migration briefs.',
          'Programming & Databases (PRG/211, PRG/420, DBM/380, DAT/210): Python, Java, C#, ER diagrams, SQL joins/normalization, and clean code documentation.',
        ],
      },
      {
        id: 'debugging-and-lab-screenshots',
        heading: 'Live Debugging & Lab Documentation That Earns Full Technical Credit',
        paragraphs: [
          'UOPX virtual lab assignments require clean screenshot evidence, annotated command explanations, and reproducible scripts. Our tutors walk you through debugging live, verify edge cases, and coach you on presenting concise technical appendices that instructors can grade rapidly.',
        ],
      },
    ],
    breakdownTitle: 'UOPX IT & Cybersecurity Technical Support Matrix',
    breakdownIntro:
      'Specialized tutoring across University of Phoenix information technology, programming, and security tracks.',
    breakdownColumns: ['Technical Domain', 'Common UOPX Courses', 'Core Deliverables Coached'],
    breakdownRows: [
      {
        col1: 'Cybersecurity & Risk Management',
        col2: 'CYB/100, CYB/205, CYB/320, CYB/490',
        col3: 'NIST risk registers, incident response plans, SIEM/Wireshark lab reports',
      },
      {
        col1: 'Programming & Software Dev',
        col2: 'PRG/211, PRG/420, POS/409, DAT/210',
        col3: 'Algorithm design, Python/Java/C# debugging, unit test documentation',
      },
      {
        col1: 'Databases & Data Analytics',
        col2: 'DBM/380, DBM/405, BSA/385',
        col3: '3NF ERD diagrams, SQL queries, ETL pipelines & BI dashboards',
      },
      {
        col1: 'Networking, Linux & Cloud',
        col2: 'NTC/362, NTC/406, CMGT/410',
        col3: 'Subnetting worksheets, network topology diagrams, cloud security briefs',
      },
    ],
    subjectCourses: [
      { code: 'CYB/100', title: 'Cyber Domain Foundations', focus: 'CIA triad, threat actors & foundational security architecture' },
      { code: 'CYB/205', title: 'Infrastructure Administration', focus: 'Linux/Windows hardening, Active Directory & access control labs' },
      { code: 'NTC/362', title: 'Fundamentals of Networking', focus: 'OSI model, TCP/IP subnetting & enterprise topology design' },
      { code: 'DBM/380', title: 'Database Concepts', focus: 'Normalization (1NF–3NF), ER modeling & SQL query labs' },
      { code: 'PRG/211', title: 'Algorithms & Logic', focus: 'Pseudocode, flowcharts, loops & introductory Python/Java logic' },
      { code: 'CYB/490', title: 'Cybersecurity Capstone', focus: 'Full enterprise security audit, NIST mapping & executive brief' },
    ],
    checklistTitle: 'UOPX Technical Lab & Paper Quality Checklist',
    checklistItems: [
      'Code compiles/executes cleanly with clear inline comments and test-case outputs',
      'Lab screenshots legible, cropped cleanly, and annotated with timestamps/explanations',
      'Security controls mapped explicitly to NIST SP 800-53, NIST CSF, or ISO 27001',
      'Architecture diagrams paired with APA-formatted executive risk commentary',
    ],
    faqs: [
      {
        question: 'Can you help debug my University of Phoenix Python, Java, or SQL code live?',
        answer:
          'Yes. Our CS and IT tutors review your logic line by line, explain compiler or query errors, and help you test edge cases so your submission runs cleanly on the instructor’s machine.',
      },
      {
        question: 'Do you support University of Phoenix cybersecurity papers using NIST frameworks?',
        answer:
          'Yes. We regularly coach students on NIST CSF, NIST SP 800-53, MITRE ATT&CK, and risk-assessment templates across UOPX’s BS in Cybersecurity and MIS programs.',
      },
      {
        question: 'Can you help with both technical labs and the APA written reports attached to them?',
        answer:
          'Absolutely. Every IT tutor on our UOPX team supports both hands-on technical execution and clear executive writing in APA 7th format.',
      },
    ],
    relatedSlugs: ['capstone-project-help', 'applied-project-help', 'qnt-275'],
  },

  // =========================================================================
  // 13. SOCIAL SCIENCES HELP
  // =========================================================================
  {
    slug: 'social-sciences-help',
    path: makePath('social-sciences-help'),
    canonicalUrl: makeCanonical('social-sciences-help'),
    type: 'subject',
    group: 'subjects',
    breadcrumbLabel: 'Social Sciences Help',
    title: 'University of Phoenix (UOPX) Social Sciences & Psychology Help',
    metaDescription:
      '1-on-1 University of Phoenix (UOPX / UoP) tutoring for Psychology, Counseling, Criminal Justice, Sociology & Human Services APA research papers and case briefs.',
    h1: 'University of Phoenix (UOPX) Social Sciences, Psychology & Criminal Justice Help',
    eyebrow: 'Subject Category · College of Social & Behavioral Sciences',
    heroSubtitle:
      'Dedicated scholarly mentorship for University of Phoenix Psychology, Criminal Justice, Human Services, and Sociology students—mastering DSM-5-TR case analyses, ethical frameworks, research methods, and APA 7th literature reviews.',
    vectorTheme: 'social-sciences',
    defaultFormSubject: 'UOPX Social Sciences Coursework Help',
    keywords: [
      'University of Phoenix psychology help',
      'UOPX criminal justice tutor',
      'UoP social sciences coursework help',
      'University of Phoenix PSY 110 CJA SOC help',
      'UOPX counseling research paper tutor',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Core Fields', value: '4 Tracks', detail: 'Psych, Crim Justice, Soc & Human Svcs' },
      { label: 'Citation Rigor', value: 'APA 7th', detail: 'Strict behavioral science style' },
      { label: 'Research Focus', value: 'Empirical', detail: 'PsycINFO & ProQuest synthesis' },
    ],
    sections: [
      {
        id: 'behavioral-science-writing-standards',
        heading: 'Meeting APA Behavioral Science Standards Across UOPX Social Sciences',
        paragraphs: [
          'Because the American Psychological Association authored APA 7th style specifically for the behavioral sciences, University of Phoenix faculty in Psychology, Counseling, Criminal Justice, and Human Services enforce rigorous standards for scholarly precision, bias-free language, and empirical sourcing.',
          'Whether you are analyzing lifespan development in PSY/110, evaluating constitutional case law in Criminal Justice (CJA), or designing a quantitative research proposal in PSY/315, our UOPX social sciences tutors help you synthesize peer-reviewed findings from PsycINFO and ProQuest into persuasive, ethically grounded papers.',
        ],
        bullets: [
          'Psychology & Counseling (PSY/110, PSY/315, PSY/410, CCMH): Theoretical comparisons, DSM-5-TR vignette analyses, and research ethics reviews.',
          'Criminal Justice & Public Admin (CJA/204, CJA/315, CJA/484): Policy evaluations, criminological theory papers, and constitutional case briefs.',
          'Sociology & Human Services (SOC/100, BSHS/305): Cultural competency papers, systems-theory case plans, and grant/program evaluations.',
        ],
      },
      {
        id: 'research-methods-and-statistics-bridge',
        heading: 'Conquering Research Methods and Behavioral Statistics',
        paragraphs: [
          'Many social sciences majors love qualitative theory but hit a wall when UOPX introduces Research Methods and Statistical Reasoning (PSY/315, RES/351). Our tutors break down IV/DV variables, reliability vs. validity, t-tests, and ANOVA output into plain language so your methods section earns top marks.',
        ],
      },
    ],
    breakdownTitle: 'UOPX Social Sciences Subject & Deliverable Breakdown',
    breakdownIntro:
      'Targeted academic coaching across University of Phoenix behavioral and social science programs.',
    breakdownColumns: ['Program Area', 'Representative UOPX Courses', 'High-Value Deliverables'],
    breakdownRows: [
      {
        col1: 'Psychology & Behavioral Health',
        col2: 'PSY/110, PSY/203, PSY/315, PSY/410',
        col3: 'Developmental analyses, abnormal psych case briefs, statistical lab reports',
      },
      {
        col1: 'Criminal Justice & Law',
        col2: 'CJA/204, CJA/315, CJA/365, CJA/484',
        col3: 'Criminological theory papers, policing policy memos, judicial case briefs',
      },
      {
        col1: 'Human Services & Social Work',
        col2: 'BSHS/305, BSHS/345, BSHS/445',
        col3: 'Client intake/case plans, ethical dilemma analyses, program funding proposals',
      },
      {
        col1: 'Sociology & Cultural Studies',
        col2: 'SOC/100, SOC/262, ETH/125',
        col3: 'Sociological perspective essays, demographic trend analyses, reflection decks',
      },
    ],
    subjectCourses: [
      { code: 'PSY/110', title: 'Psychology of Learning', focus: 'Conditioning, memory models, motivation & applied learning papers', slug: 'psy-110' },
      { code: 'PSY/315', title: 'Statistical Reasoning in Psychology', focus: 'Descriptive stats, t-tests, ANOVA & SPSS/Excel interpretation' },
      { code: 'SOC/100', title: 'Introduction to Sociology', focus: 'Functionalist, conflict & symbolic interactionist analyses' },
      { code: 'CJA/204', title: 'Introduction to Criminal Justice', focus: 'Policing, courts, corrections & constitutional frameworks' },
      { code: 'BSHS/305', title: 'Foundations of Human Services', focus: 'Case management ethics, service delivery & client advocacy' },
      { code: 'PSY/410', title: 'Abnormal Psychology', focus: 'DSM-5-TR diagnostic criteria, etiology & treatment models' },
    ],
    checklistTitle: 'UOPX Behavioral Sciences Paper Quality Checks',
    checklistItems: [
      'APA 7th bias-free person-first language applied consistently throughout',
      'Peer-reviewed studies sourced from PsycINFO, ProQuest Psychology, or SAGE Journals',
      'Theoretical concepts explicitly applied to case vignettes rather than merely defined',
      'Ethical guidelines (APA, ACA, NOHS) accurately cited where prompts require',
    ],
    faqs: [
      {
        question: 'Can you help with University of Phoenix PSY/110 and upper-level psychology papers?',
        answer:
          'Yes. We support the full UOPX psychology sequence—from introductory PSY/110 learning essays to PSY/315 behavioral statistics and graduate counseling literature reviews.',
      },
      {
        question: 'Do your tutors understand bias-free language rules in APA 7th for social sciences?',
        answer:
          'Yes. Our social sciences mentors review every paper for APA 7th person-first phrasing, objective clinical tone, and accurate empirical attribution.',
      },
      {
        question: 'Can you help with Criminal Justice policy memos and legal case briefs at UoP?',
        answer:
          'Absolutely. We coach CJA students on IRAC case brief structure, criminological theory comparisons, and evidence-based policing/corrections policy proposals.',
      },
    ],
    relatedSlugs: ['psy-110', 'term-paper-essay-help', 'brightspace-apa-formatting-guide'],
  },

  // =========================================================================
  // 14. GENERAL EDUCATION HELP
  // =========================================================================
  {
    slug: 'general-education-help',
    path: makePath('general-education-help'),
    canonicalUrl: makeCanonical('general-education-help'),
    type: 'subject',
    group: 'subjects',
    breadcrumbLabel: 'General Education Help',
    title: 'University of Phoenix (UOPX) General Education Coursework Help',
    metaDescription:
      'Build a strong GPA from Week 1 with University of Phoenix (UOPX / UoP) General Education tutoring for ENG/110, MTH/215, HUM/115, GEN/201 & BIO/101.',
    h1: 'University of Phoenix (UOPX) General Education Coursework Support',
    eyebrow: 'Subject Category · Foundational Gen-Ed Courses',
    heroSubtitle:
      'Friendly, judgment-free 1-on-1 tutoring for adult learners returning to college—mastering University of Phoenix General Education writing, critical thinking, algebra, natural sciences, and Brightspace study habits.',
    vectorTheme: 'gen-ed',
    defaultFormSubject: 'UOPX General Education Coursework Help',
    keywords: [
      'University of Phoenix general education help',
      'UOPX Gen Ed tutor',
      'UoP ENG 110 MTH 215 HUM 115 help',
      'University of Phoenix GEN 201 tutoring',
      'returning adult student UOPX tutor',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Adult-Friendly', value: 'Zero Jargon', detail: 'Clear step-by-step guidance' },
      { label: 'Core Gen-Ed', value: 'Eng · Math · Sci', detail: 'Writing, algebra, bio & humanities' },
      { label: 'GPA Launch', value: 'Strong Start', detail: 'Build APA & Brightspace fluency early' },
    ],
    sections: [
      {
        id: 'returning-to-school-confidence',
        heading: 'Designed for Returning Adult Students Launching Their UOPX Degree',
        paragraphs: [
          'For many University of Phoenix students, General Education courses are their first college classes in five, ten, or twenty years. Jumping directly into 5-week courses like ENG/110 English Composition, MTH/215 Quantitative Reasoning, or HUM/115 Critical Thinking while learning Brightspace and APA 7th formatting at the same time can feel overwhelming.',
          'Our UoP General Education tutors create a patient, encouraging 1-on-1 space where no foundational question is too basic. We help you refresh algebra fundamentals, structure college-level essays, navigate virtual biology labs, and lock in reusable APA templates that will serve you through graduation.',
        ],
        bullets: [
          'English & Communication (ENG/110, ENG/210, COM/295): Thesis building, paragraph flow, persuasive essays, and CWE grammar fluency.',
          'College Math & Quantitative Reasoning (MTH/215, MTH/216, QNT/275): Fractions, linear equations, financial math, graphs, and Excel basics.',
          'Critical Thinking, Humanities & Science (HUM/115, GEN/201, BIO/101, ENV/100): Argument evaluation, virtual lab worksheets, and multimedia slides.',
        ],
      },
      {
        id: 'early-habits-pay-dividends',
        heading: 'Building Repeatable Study Systems During Your First Three UOPX Classes',
        paragraphs: [
          'Students who build clean habits in General Education—reading rubrics first, drafting Thursday discussion posts early, and saving a clean APA 7th Word template—move through upper-division Business, Nursing, and IT classes with far less stress. Our tutors coach both the immediate weekly assignment and these lasting study workflows.',
        ],
      },
    ],
    breakdownTitle: 'University of Phoenix General Education Core Map',
    breakdownIntro:
      'Foundational UOPX Gen-Ed courses where early 1-on-1 tutoring makes the biggest GPA difference.',
    breakdownColumns: ['Gen-Ed Area', 'Common UOPX Courses', 'Key Skills Built'],
    breakdownRows: [
      {
        col1: 'College Writing & Composition',
        col2: 'ENG/110, ENG/210, GEN/201',
        col3: 'Essay outlines, thesis statements, APA 7th citations, proofreading',
      },
      {
        col1: 'Quantitative Reasoning & Math',
        col2: 'MTH/215, MTH/216, QNT/275',
        col3: 'Algebra refresher, graphing, percentages, Excel formulas, problem-solving',
      },
      {
        col1: 'Critical Thinking & Humanities',
        col2: 'HUM/115, ETH/125, HIS/110',
        col3: 'Logical fallacy spotting, argument mapping, historical source analysis',
      },
      {
        col1: 'Introductory Natural Sciences',
        col2: 'BIO/101, ENV/100, SCI/163',
        col3: 'Virtual lab worksheets, scientific method reports, wellness/ecology briefs',
      },
    ],
    subjectCourses: [
      { code: 'ENG/110', title: 'English Composition I', focus: 'Persuasive essays, rhetorical structure & APA 7th basics', slug: 'eng-110' },
      { code: 'PSY/110', title: 'Psychology of Learning', focus: 'Learning theories, study psychology & applied reflection papers', slug: 'psy-110' },
      { code: 'QNT/275', title: 'Statistics for Decision Making', focus: 'Intro business statistics, charts & Excel hypothesis testing', slug: 'qnt-275' },
      { code: 'MTH/215', title: 'Quantitative Reasoning I', focus: 'Practical algebra, linear models, probability & Excel math' },
      { code: 'HUM/115', title: 'Critical Thinking in Everyday Life', focus: 'Argument analysis, cognitive biases & decision frameworks' },
      { code: 'GEN/201', title: 'Foundations for University Success', focus: 'Brightspace mastery, Phoenix Library research & time planning' },
    ],
    checklistTitle: 'First-Term UOPX General Education Success Checklist',
    checklistItems: [
      'Saved a verified APA 7th Word template to reuse across every upcoming UOPX class',
      'Practiced searching University of Phoenix Library peer-reviewed filters',
      'Scheduled fixed weekly blocks for Thursday discussion posts and Sunday drafts',
      'Confirmed math calculator and Excel formulas before timed weekly checks',
    ],
    faqs: [
      {
        question: 'I haven’t taken a math or writing class in over 10 years—can you still help me at UOPX?',
        answer:
          'Yes! Most of our University of Phoenix General Education students are returning adults. Our tutors explain concepts patiently from square one with zero judgment.',
      },
      {
        question: 'Which UOPX General Education classes do students request tutoring for most often?',
        answer:
          'ENG/110, MTH/215, QNT/275, HUM/115, and BIO/101 top the list—especially when students are simultaneously adjusting to the 5-week Brightspace pace.',
      },
      {
        question: 'Can you help me set up my reusable APA 7th Word template during our first session?',
        answer:
          'Yes. Setting up a clean, compliant APA 7th template takes 10 minutes with a tutor and saves hours across the rest of your UoP degree.',
      },
    ],
    relatedSlugs: ['eng-110', 'psy-110', 'brightspace-apa-formatting-guide'],
  },

  // =========================================================================
  // 15. COURSE: LDR/531
  // =========================================================================
  {
    slug: 'ldr-531',
    path: makePath('ldr-531'),
    canonicalUrl: makeCanonical('ldr-531'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'LDR/531',
    title: 'UOPX LDR/531 Organizational Leadership Coursework Help',
    metaDescription:
      'Ace University of Phoenix LDR/531 Organizational Leadership with 1-on-1 UOPX tutoring for Wk 1–6 coaching plans, leadership papers, decks & APA rubrics.',
    h1: 'University of Phoenix LDR/531: Organizational Leadership Coursework Help',
    eyebrow: 'Course Code Guide · UOPX MBA Core (6 Weeks)',
    heroSubtitle:
      'Week-by-week 1-on-1 mentorship for University of Phoenix LDR/531—covering transformational vs. transactional leadership analyses, employee coaching & mentoring plans, conflict-resolution memos, and your Week 6 organizational leadership capstone deck.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX LDR/531 Organizational Leadership Help',
    keywords: [
      'University of Phoenix LDR 531 help',
      'UOPX LDR/531 tutoring',
      'UoP Organizational Leadership coursework',
      'LDR 531 coaching and mentoring plan',
      'LDR 531 Week 1 to Week 6 assignments',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'LDR/531',
      officialName: 'Organizational Leadership',
      degreeLevel: 'Graduate (MBA / MML)',
      termLength: '6 Weeks',
      credits: '3 Credits',
      programTrack: 'School of Business (Graduate)',
      lmsTools: ['Brightspace / Blackboard Ultra', 'Phoenix Library', 'APA 7th', 'PowerPoint'],
    },
    stats: [
      { label: 'Course Code', value: 'LDR/531', detail: '6-Week Graduate MBA Core' },
      { label: 'Key Outputs', value: 'Papers & Decks', detail: 'Memos, coaching plans & PPTX' },
      { label: 'Rubric Weight', value: 'APA + Theory', detail: 'Heavy scholarly synthesis grading' },
    ],
    sections: [
      {
        id: 'ldr-531-course-overview',
        heading: 'What Makes University of Phoenix LDR/531 Demanding for Working Managers',
        paragraphs: [
          'LDR/531 (Organizational Leadership) is frequently the first or second graduate course University of Phoenix MBA students encounter—and it sets the scholarly benchmark for the entire degree. While experienced managers intuitively understand team motivation and conflict resolution, UOPX LDR/531 rubrics grade strictly on your ability to anchor workplace scenarios in peer-reviewed leadership frameworks such as Transformational Leadership, Servant Leadership, Path-Goal Theory, and Situational Leadership.',
          'Our UoP LDR/531 tutors help you bridge practical management instincts with graduate-level academic analysis. From Week 1 self-assessments to your Week 6 strategic leadership presentation with APA-cited speaker notes, every deliverable is mapped directly to your instructor’s point rubric.',
        ],
        bullets: [
          'Distinguishing leadership vs. management roles with peer-reviewed Academy of Management and Leadership Quarterly sources.',
          'Structuring actionable Employee Coaching & Mentoring Plans tied to measurable behavioral KPIs.',
          'Designing executive PowerPoint presentations with crisp slide visuals and substantive 175–225 word speaker notes.',
        ],
      },
      {
        id: 'ldr-531-common-pitfalls',
        heading: 'Avoiding the Top LDR/531 Grade Deductions in Brightspace',
        paragraphs: [
          'The two fastest ways students lose points in University of Phoenix LDR/531 are relying solely on personal workplace anecdotes without scholarly citations and treating PowerPoint speaker notes as brief bullet fragments. Our tutors help you integrate 3–5 current peer-reviewed articles per assignment and turn slide decks into cohesive boardroom narratives.',
        ],
      },
    ],
    breakdownTitle: 'LDR/531 Week-by-Week Syllabus & Assignment Breakdown',
    breakdownIntro:
      'Typical 6-week milestone progression across University of Phoenix LDR/531 classrooms (always cross-checked against your live Brightspace syllabus).',
    breakdownColumns: ['Week', 'Typical LDR/531 Deliverable', 'High-Scoring Focus'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Leadership vs. Management Analysis & Self-Assessment',
        col3: 'Compare theoretical models cleanly; cite Northouse/eText + 2 journal articles',
      },
      {
        col1: 'Week 2',
        col2: 'Organizational Culture, Power & Influence Paper',
        col3: 'Map French & Raven power bases and ethical influence to a real company case',
      },
      {
        col1: 'Week 3',
        col2: 'Team Dynamics, Motivation & Coaching Plan',
        col3: 'Integrate Tuckman stages, expectancy/equity theory, and structured mentoring milestones',
      },
      {
        col1: 'Week 4',
        col2: 'Conflict Resolution & Negotiation Case Memo',
        col3: 'Apply Thomas-Kilmann conflict modes and principled negotiation steps',
      },
      {
        col1: 'Week 5',
        col2: 'Leading Organizational Change Strategy',
        col3: 'Operationalize Kotter’s 8-Step Model or Lewin’s framework with resistance controls',
      },
      {
        col1: 'Week 6',
        col2: 'Signature Leadership Strategy Presentation (12–15 Slides)',
        col3: 'Executive slide visuals + full APA-cited speaker notes + comprehensive References',
      },
    ],
    checklistTitle: 'LDR/531 Rubric Mastery Checklist',
    checklistItems: [
      'Explicitly linked workplace examples to named peer-reviewed leadership theories',
      'Speaker notes on Week 6 slides written in full professional paragraphs with inline citations',
      'Minimum 3–5 peer-reviewed journals from the UOPX Library per major paper',
      'APA 7th formatting verified across title page, headings, and hanging-indent References',
    ],
    faqs: [
      {
        question: 'Can you help with the LDR/531 Week 6 Organizational Leadership PowerPoint deck?',
        answer:
          'Yes. We coach slide structure, executive visual clarity, and thorough APA-cited speaker notes so your Week 6 signature presentation hits full rubric credit.',
      },
      {
        question: 'How many scholarly references do UOPX LDR/531 papers typically require?',
        answer:
          'Most LDR/531 instructors expect at least 2–3 peer-reviewed scholarly articles on weekly papers and 5–7 scholarly references on the Week 6 signature deliverable, in addition to the course eText.',
      },
      {
        question: 'Do you help with LDR/531 Brightspace discussion posts too?',
        answer:
          'Yes. We coach weekly Thursday initial posts and substantive peer replies so you lock in 100% participation points across all 6 weeks.',
      },
    ],
    relatedSlugs: ['mgt-521', 'business-mba-coursework-help', 'applied-project-help'],
  },

  // =========================================================================
  // 16. COURSE: MGT/521
  // =========================================================================
  {
    slug: 'mgt-521',
    path: makePath('mgt-521'),
    canonicalUrl: makeCanonical('mgt-521'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'MGT/521',
    title: 'UOPX MGT/521 Management Coursework & Case Study Help',
    metaDescription:
      'Master University of Phoenix MGT/521 Management with 1-on-1 UOPX tutoring for POLC frameworks, operational plans, Connect quizzes & APA 7th case memos.',
    h1: 'University of Phoenix MGT/521: Management Coursework & Case Support',
    eyebrow: 'Course Code Guide · UOPX MBA Foundation (6 Weeks)',
    heroSubtitle:
      'Structured 1-on-1 tutoring for University of Phoenix MGT/521—helping you master the Planning, Organizing, Leading, and Controlling (POLC) framework, functional management memos, WileyPLUS/Connect assessments, and operational case studies.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX MGT/521 Management Help',
    keywords: [
      'University of Phoenix MGT 521 help',
      'UOPX MGT/521 tutoring',
      'UoP Management MBA coursework',
      'MGT 521 POLC paper help',
      'MGT 521 operational plan presentation',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'MGT/521',
      officialName: 'Management',
      degreeLevel: 'Graduate (MBA)',
      termLength: '6 Weeks',
      credits: '3 Credits',
      programTrack: 'School of Business (MBA Core)',
      lmsTools: ['Brightspace / Blackboard Ultra', 'McGraw-Hill Connect / Wiley', 'APA 7th'],
    },
    stats: [
      { label: 'Course Code', value: 'MGT/521', detail: '6-Week MBA Management Core' },
      { label: 'Core Model', value: 'POLC', detail: 'Plan, Organize, Lead & Control' },
      { label: 'Assessments', value: 'Cases + Quiz', detail: 'Written briefs & weekly checks' },
    ],
    sections: [
      {
        id: 'mgt-521-polc-focus',
        heading: 'Succeeding in University of Phoenix MGT/521 Across All Four POLC Pillars',
        paragraphs: [
          'MGT/521 (Management) anchors the University of Phoenix MBA curriculum by testing how managers plan strategy, design organizational structures, lead cross-functional teams, and implement operational control systems. Because MGT/521 mixes weekly adaptive quizzes with written functional memos and a cumulative operational plan, students who treat each week in isolation miss the continuity instructors reward.',
          'Our UoP MGT/521 tutors guide you through selecting a strong real-world or public target company in Week 1, building consistent strategic objectives across Weeks 2 through 5, and presenting a sharp, KPI-backed operational plan in Week 6.',
        ],
        bullets: [
          'Translating corporate mission/vision statements into SMART operational goals and balanced control metrics.',
          'Evaluating functional, divisional, and matrix organizational designs with clear pros/cons and scholarly citations.',
          'Targeted prep for MGT/521 weekly concept quizzes covering ethics, global management, HR compliance, and decision-making models.',
        ],
      },
      {
        id: 'mgt-521-quiz-and-paper-balance',
        heading: 'Balancing MGT/521 Adaptive Quizzes With Graduate APA Papers',
        paragraphs: [
          'Unlike purely essay-driven classes, MGT/521 often pairs timed publisher knowledge checks with 1,050- to 1,400-word management briefs. Our tutors help you streamline quiz prep using focused terminology review sheets so your weekend energy stays centered on high-point written deliverables.',
        ],
      },
    ],
    breakdownTitle: 'MGT/521 6-Week Assignment & Milestone Map',
    breakdownIntro:
      'Typical weekly progression for University of Phoenix MGT/521 (mapped directly to your live Brightspace syllabus).',
    breakdownColumns: ['Week', 'Typical MGT/521 Milestone', 'Tutoring Strategy'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Management Roles, Ethics & Decision-Making Brief',
        col3: 'Contrast classical vs. modern management theories with APA-cited case examples',
      },
      {
        col1: 'Week 2',
        col2: 'Planning Function & SWOT / Strategic Goals Paper',
        col3: 'Draft measurable SMART goals linked to environmental scan findings',
      },
      {
        col1: 'Week 3',
        col2: 'Organizing Function: Structure, Culture & HR Alignment',
        col3: 'Diagnose span-of-control, centralization, and talent governance',
      },
      {
        col1: 'Week 4',
        col2: 'Leading Function: Motivation, Teams & Communication',
        col3: 'Apply Maslow/Herzberg/expectancy models to employee engagement scenarios',
      },
      {
        col1: 'Week 5',
        col2: 'Controlling Function: KPIs, Quality & Financial Controls',
        col3: 'Design feedforward, concurrent, and feedback control dashboards',
      },
      {
        col1: 'Week 6',
        col2: 'Comprehensive Functional Operational Plan & Deck',
        col3: 'Synthesize Weeks 1–5 into a unified executive implementation roadmap',
      },
    ],
    checklistTitle: 'MGT/521 Submission Quality Checklist',
    checklistItems: [
      'All four POLC functions explicitly connected to the chosen target organization',
      'SMART operational metrics include concrete timelines, owners, and KPI targets',
      'Weekly Brightspace discussions and publisher quizzes completed ahead of cutoff',
      'Clean APA 7th structure with peer-reviewed management literature citations',
    ],
    faqs: [
      {
        question: 'What is the hardest week in University of Phoenix MGT/521?',
        answer:
          'Weeks 5 and 6 are usually the heaviest because students must connect control KPIs and quality systems to their comprehensive operational plan. Starting the Week 6 synthesis outline in Week 4 keeps stress low.',
      },
      {
        question: 'Can you help prepare for MGT/521 knowledge checks and final exam questions?',
        answer:
          'Yes. We provide targeted concept drills covering POLC frameworks, organizational structures, decision biases, and control metrics.',
      },
      {
        question: 'How does MGT/521 differ from LDR/531 at UOPX?',
        answer:
          'MGT/521 focuses on operational systems, organizational design, planning, and control metrics, whereas LDR/531 concentrates on human leadership theory, influence, coaching, and change culture.',
      },
    ],
    relatedSlugs: ['ldr-531', 'fin-571', 'business-mba-coursework-help'],
  },

  // =========================================================================
  // 17. COURSE: FIN/571
  // =========================================================================
  {
    slug: 'fin-571',
    path: makePath('fin-571'),
    canonicalUrl: makeCanonical('fin-571'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'FIN/571',
    title: 'UOPX FIN/571 Corporate Finance Tutoring & Excel Help',
    metaDescription:
      'Conquer University of Phoenix FIN/571 Corporate Finance with 1-on-1 UOPX tutors for WACC, NPV/IRR Excel models, 10-K ratio analyses & Connect problem sets.',
    h1: 'University of Phoenix FIN/571: Corporate Finance Tutoring & Excel Models',
    eyebrow: 'Course Code Guide · UOPX MBA Finance (6 Weeks)',
    heroSubtitle:
      'Step-by-step quantitative coaching for University of Phoenix FIN/571—demystifying Time Value of Money, financial ratio analysis, CAPM/WACC calculations, capital budgeting (NPV/IRR), and Excel valuation workbooks.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX FIN/571 Corporate Finance Help',
    keywords: [
      'University of Phoenix FIN 571 help',
      'UOPX FIN/571 tutor',
      'UoP Corporate Finance Excel help',
      'FIN 571 WACC NPV IRR help',
      'FIN 571 Connect problem set tutoring',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'FIN/571',
      officialName: 'Corporate Finance',
      degreeLevel: 'Graduate (MBA)',
      termLength: '6 Weeks',
      credits: '3 Credits',
      programTrack: 'School of Business (MBA Finance)',
      lmsTools: ['Brightspace / Blackboard Ultra', 'Microsoft Excel', 'McGraw-Hill Connect / WileyPLUS'],
    },
    stats: [
      { label: 'Course Code', value: 'FIN/571', detail: '6-Week MBA Corporate Finance' },
      { label: 'Primary Tool', value: 'Excel Live', detail: 'Dynamic NPV, IRR, PV & WACC' },
      { label: 'Data Source', value: 'SEC 10-K', detail: 'Real public company financials' },
    ],
    sections: [
      {
        id: 'fin-571-quantitative-hurdle',
        heading: 'Why FIN/571 Is the #1 Quantitative Hurdle in the UOPX MBA—and How to Beat It',
        paragraphs: [
          'Ask almost any University of Phoenix MBA graduate which 6-week class pushed them hardest, and FIN/571 (Corporate Finance) tops the list. Moving from introductory time-value-of-money formulas in Week 2 directly into bond/stock valuation, CAPM beta estimation, Weighted Average Cost of Capital (WACC), and multi-year capital budgeting models by Week 5 leaves zero time for trial and error.',
          'Our UoP FIN/571 tutors—including corporate financial analysts and CFA/MBA specialists—work side by side with you in Microsoft Excel. We show you how to pull clean figures from SEC 10-K statements, build error-free dynamic Excel formulas (`=NPV`, `=IRR`, `=PV`, `=RATE`), and translate those numbers into concise executive finance memos.',
        ],
        bullets: [
          'Liquidity, leverage, efficiency, and profitability ratio analysis (DuPont ROE decomposition) using live 10-K data.',
          'Step-by-step bond yields, dividend discount models (DDM), CAPM cost of equity, and after-tax WACC schedules.',
          'Capital budgeting cash-flow modeling (incremental operating cash flows, depreciation tax shields, NPV, IRR, Payback, and PI).',
        ],
      },
      {
        id: 'fin-571-excel-and-connect-accuracy',
        heading: 'Eliminating Formula Rounding Traps in Connect & Weekly Spreadsheets',
        paragraphs: [
          'Publisher platforms like McGraw-Hill Connect and WileyPLUS mark an entire problem wrong for a 0.02% rounding discrepancy or a misplaced negative sign on initial cash outlay. Your FIN/571 tutor teaches you exact Excel conventions and cash-flow sign rules so both your Connect sets and written executive briefs earn top marks.',
        ],
      },
    ],
    breakdownTitle: 'FIN/571 6-Week Financial Modeling & Assignment Schedule',
    breakdownIntro:
      'Typical University of Phoenix FIN/571 weekly progression (always aligned to your specific Brightspace section).',
    breakdownColumns: ['Week', 'Core FIN/571 Topic & Deliverable', 'Key Formulas & Deliverables'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Financial Statements & Ratio Analysis Memo',
        col3: 'Current ratio, Debt/Equity, ROE, Profit Margin & DuPont 10-K comparison',
      },
      {
        col1: 'Week 2',
        col2: 'Time Value of Money (TVM) & Cash Flows',
        col3: 'Excel `PV`, `FV`, `PMT`, `RATE`, `NPER`, EAR & loan amortization tables',
      },
      {
        col1: 'Week 3',
        col2: 'Bond Valuation, Stock Pricing & Risk-Return',
        col3: 'YTM, Gordon Growth Model, Beta & CAPM expected return calculations',
      },
      {
        col1: 'Week 4',
        col2: 'Cost of Capital (WACC) & Capital Structure',
        col3: 'Market-value weights of debt/equity, after-tax cost of debt & WACC model',
      },
      {
        col1: 'Week 5',
        col2: 'Capital Budgeting & Project Valuation',
        col3: 'Pro forma free cash flows, `NPV`, `IRR`, MIRR, sensitivity & accept/reject brief',
      },
      {
        col1: 'Week 6',
        col2: 'Working Capital, Dividend Policy & Final Executive Case',
        col3: 'Cash conversion cycle, corporate valuation synthesis & executive deck/report',
      },
    ],
    checklistTitle: 'FIN/571 Excel & Financial Memo Checklist',
    checklistItems: [
      'Every calculated cell uses live Excel formulas (never typed-over static numbers)',
      'Units consistent across tabs ($ in millions vs. thousands verified from 10-K)',
      'Initial investment entered as negative cash flow when using Excel `IRR` / `NPV`',
      'Written executive memo interprets what every ratio or NPV figure means for shareholders',
    ],
    faqs: [
      {
        question: 'I am not strong in Excel—can your FIN/571 tutor build formulas with me step by step?',
        answer:
          'Yes! We walk through every Excel cell reference, formula syntax, and financial concept live so you understand how your spreadsheet updates dynamically.',
      },
      {
        question: 'Can you help with both the FIN/571 Connect homework problems and the company analysis papers?',
        answer:
          'Absolutely. Our FIN/571 tutors cover quantitative Connect/WileyPLUS problem sets, 10-K ratio workbooks, WACC spreadsheets, and APA executive memos.',
      },
      {
        question: 'How do I choose the right public company for my FIN/571 assignments?',
        answer:
          'We recommend picking a stable S&P 500 company with positive earnings, regular dividends, and transparent 10-K debt footnotes—making DDM, CAPM, and WACC calculations far cleaner.',
      },
    ],
    relatedSlugs: ['acc-290', 'qnt-275', 'business-mba-coursework-help'],
  },

  // =========================================================================
  // 18. COURSE: ACC/290
  // =========================================================================
  {
    slug: 'acc-290',
    path: makePath('acc-290'),
    canonicalUrl: makeCanonical('acc-290'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'ACC/290',
    title: 'UOPX ACC/290 Principles of Accounting I Tutoring & WileyPLUS',
    metaDescription:
      'Master University of Phoenix ACC/290 Principles of Accounting I with 1-on-1 UOPX tutors for WileyPLUS ledgers, adjusting entries & GAAP financial statements.',
    h1: 'University of Phoenix ACC/290: Principles of Accounting I Help',
    eyebrow: 'Course Code Guide · UOPX Undergraduate Accounting (5 Weeks)',
    heroSubtitle:
      'Clear, practical 1-on-1 tutoring for University of Phoenix ACC/290—guiding you through debits and credits, WileyPLUS general journals, adjusting/closing entries, merchandising inventory (FIFO/LIFO), and GAAP financial statements.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX ACC/290 Principles of Accounting I Help',
    keywords: [
      'University of Phoenix ACC 290 help',
      'UOPX ACC/290 WileyPLUS tutor',
      'UoP Principles of Accounting I help',
      'ACC 290 adjusting entries trial balance',
      'ACC 290 financial statements tutoring',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'ACC/290',
      officialName: 'Principles of Accounting I',
      degreeLevel: 'Undergraduate (BSBA / BSA)',
      termLength: '5 Weeks',
      credits: '3 Credits',
      programTrack: 'School of Business (Accounting)',
      lmsTools: ['Brightspace / Blackboard Ultra', 'WileyPLUS', 'Microsoft Excel'],
    },
    stats: [
      { label: 'Course Code', value: 'ACC/290', detail: '5-Week Financial Accounting Core' },
      { label: 'Lab Portal', value: 'WileyPLUS', detail: 'Journals, T-accounts & worksheets' },
      { label: 'Standard', value: 'US GAAP', detail: 'Income, Equity & Balance Sheets' },
    ],
    sections: [
      {
        id: 'acc-290-accounting-cycle',
        heading: 'Cracking the Accounting Cycle in Just 5 Weeks at University of Phoenix',
        paragraphs: [
          'ACC/290 (Principles of Accounting I) introduces the full US GAAP financial accounting cycle inside a brisk 5-week University of Phoenix schedule. Because accounting is strictly cumulative—if your Week 1 debits and credits feel shaky, Week 2 adjusting entries and Week 3 multi-step income statements immediately stall—getting early clarity makes the entire course dramatically easier.',
          'Our CPA-trained UoP ACC/290 tutors walk you through real WileyPLUS journal entries, T-account postings, unadjusted vs. adjusted trial balances, and bank reconciliations with crystal-clear logic so every balance sheet balances on the first try.',
        ],
        bullets: [
          'Visual debits/credits cheat-sheet (Assets, Liabilities, Equity, Revenue, Expenses, Dividends) built for rapid recall.',
          'Step-by-step WileyPLUS guidance on accrued revenues, prepaid expenses, unearned revenue, and depreciation adjusting entries.',
          'Clean walkthroughs of perpetual inventory costing (FIFO, LIFO, Weighted Average), COGS, and internal cash controls.',
        ],
      },
      {
        id: 'acc-290-written-reflections-and-practice',
        heading: 'Pairing Accurate Ledgers With Strong ACC/290 Written Memos',
        paragraphs: [
          'Alongside WileyPLUS problem sets, University of Phoenix ACC/290 grades weekly Brightspace discussions and short analytical summaries on ethics, Sarbanes-Oxley internal controls, and financial statement users. Our tutors help you nail both the technical numbers and APA-formatted explanations.',
        ],
      },
    ],
    breakdownTitle: 'ACC/290 5-Week Curriculum & Deliverable Breakdown',
    breakdownIntro:
      'Week-by-week topic focus across University of Phoenix ACC/290 financial accounting modules.',
    breakdownColumns: ['Week', 'Core ACC/290 Accounting Topic', 'Key WileyPLUS & Paper Deliverables'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Accounting Equation & Financial Statements Intro',
        col3: 'Assets = Liabilities + Equity analysis, basic Income Statement & Balance Sheet',
      },
      {
        col1: 'Week 2',
        col2: 'The Recording Process: Debits, Credits & Ledgers',
        col3: 'General journal entries, T-account postings & Unadjusted Trial Balance',
      },
      {
        col1: 'Week 3',
        col2: 'Accrual Accounting, Adjusting & Closing Entries',
        col3: 'Deferrals, accruals, Adjusted Trial Balance, closing entries & post-closing TB',
      },
      {
        col1: 'Week 4',
        col2: 'Merchandising Operations & Inventory Costing',
        col3: 'Multi-step Income Statement, COGS, FIFO/LIFO/Average Cost calculations',
      },
      {
        col1: 'Week 5',
        col2: 'Internal Controls, Cash, Receivables & Final Review',
        col3: 'Bank reconciliation, allowance for doubtful accounts (bad debt) & final exam',
      },
    ],
    checklistTitle: 'ACC/290 Ledger & Financial Statement Verification',
    checklistItems: [
      'Total Debits equal Total Credits on every journal entry and trial balance',
      'Adjusting entries affect one Income Statement account and one Balance Sheet account (never Cash)',
      'Net Income flows cleanly into Retained Earnings before compiling the Balance Sheet',
      'Date formats, multi-step subtotals, and WileyPLUS rounding instructions verified',
    ],
    faqs: [
      {
        question: 'Can you help when my ACC/290 WileyPLUS trial balance refuses to balance?',
        answer:
          'Yes. Our accounting tutors pinpoint transposition errors, flipped debit/credit postings, and missing adjusting entries in minutes—showing you how to trace discrepancies methodically.',
      },
      {
        question: 'Do I need prior accounting background to pass University of Phoenix ACC/290?',
        answer:
          'Not at all. ACC/290 is an introductory course, and our tutors explain debits, credits, accruals, and inventory costing using simple everyday business examples.',
      },
      {
        question: 'Can you also help me when I move on to ACC/291 next month?',
        answer:
          'Yes! Many UOPX students continue directly with the same accounting mentor into ACC/291 (Principles of Accounting II) for fixed assets, bonds, cash flows, and managerial costing.',
      },
    ],
    relatedSlugs: ['fin-571', 'qnt-275', 'quizzes-exams-help'],
  },

  // =========================================================================
  // 19. COURSE: QNT/275
  // =========================================================================
  {
    slug: 'qnt-275',
    path: makePath('qnt-275'),
    canonicalUrl: makeCanonical('qnt-275'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'QNT/275',
    title: 'UOPX QNT/275 Statistics for Decision Making Tutor & Excel',
    metaDescription:
      'Pass University of Phoenix QNT/275 Statistics for Decision Making with 1-on-1 UOPX tutoring for Excel Data Analysis ToolPak, hypothesis tests & APA reports.',
    h1: 'University of Phoenix QNT/275: Statistics for Decision Making Help',
    eyebrow: 'Course Code Guide · UOPX Business Statistics (5 Weeks)',
    heroSubtitle:
      'Hands-on 1-on-1 tutoring for University of Phoenix QNT/275—guiding you through descriptive statistics, probability distributions, confidence intervals, hypothesis testing, linear regression, and Excel Data Analysis ToolPak reports.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX QNT/275 Statistics for Decision Making Help',
    keywords: [
      'University of Phoenix QNT 275 help',
      'UOPX QNT/275 statistics tutor',
      'UoP Statistics for Decision Making Excel',
      'QNT 275 hypothesis testing regression help',
      'QNT 275 Data Analysis ToolPak tutoring',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'QNT/275',
      officialName: 'Statistics for Decision Making',
      degreeLevel: 'Undergraduate (BSBA / General Quantitative)',
      termLength: '5 Weeks',
      credits: '3 Credits',
      programTrack: 'School of Business (Quantitative)',
      lmsTools: ['Brightspace / Blackboard Ultra', 'Excel Data Analysis ToolPak', 'Connect / MyStatLab'],
    },
    stats: [
      { label: 'Course Code', value: 'QNT/275', detail: '5-Week Applied Business Stats' },
      { label: 'Software', value: 'Excel ToolPak', detail: 'Histograms, t-tests & regression' },
      { label: 'Core Skill', value: 'Decision', detail: 'Turning p-values into business advice' },
    ],
    sections: [
      {
        id: 'qnt-275-excel-and-business-interpretation',
        heading: 'Turning Raw Statistical Output Into Clear UOPX Business Decisions',
        paragraphs: [
          'QNT/275 (Statistics for Decision Making) intimidates many University of Phoenix students—not because the arithmetic is impossible, but because Excel Data Analysis ToolPak produces dense tables of p-values, R-squared coefficients, and t-statistics that must be translated into clear managerial recommendations.',
          'Our UoP QNT/275 statistics tutors walk you through enabling the Excel Analysis ToolPak, selecting the exact statistical test your dataset requires, generating publication-clean scatterplots and histograms, and explaining clearly in APA format whether to reject or fail to reject the null hypothesis.',
        ],
        bullets: [
          'Descriptive stats & visualization: Mean, median, standard deviation, quartiles, boxplots, and histograms in Excel.',
          'Inferential reasoning: Normal distributions, z-scores, Central Limit Theorem, and 95% confidence intervals.',
          'Decision modeling: One-sample/two-sample t-tests, ANOVA, correlation (r), and simple/multiple linear regression forecasts.',
        ],
      },
      {
        id: 'qnt-275-eliminating-common-errors',
        heading: 'Eliminating the Classic QNT/275 Hypothesis Testing Mistakes',
        paragraphs: [
          'Students frequently lose points in QNT/275 by mixing up one-tailed vs. two-tailed p-values, misstating the null hypothesis (`H0`), or claiming a hypothesis is “proven true” instead of “statistically supported at alpha = 0.05.” Our tutors catch every statistical phrasing nuance before you submit.',
        ],
      },
    ],
    breakdownTitle: 'QNT/275 5-Week Statistics & Excel Deliverable Map',
    breakdownIntro:
      'Typical weekly structure for University of Phoenix QNT/275 classrooms.',
    breakdownColumns: ['Week', 'Core QNT/275 Statistical Focus', 'Excel & Written Deliverables'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Data Types, Sampling & Business Problem Framing',
        col3: 'Identify nominal/ordinal/interval/ratio variables & sampling bias memo',
      },
      {
        col1: 'Week 2',
        col2: 'Descriptive Statistics & Visual Charts',
        col3: 'Excel ToolPak Descriptive Stats table, mean/SD, histogram & interpretation',
      },
      {
        col1: 'Week 3',
        col2: 'Probability, Normal Distributions & Sampling',
        col3: 'Normal curve probabilities (`NORM.DIST`), z-scores & confidence intervals',
      },
      {
        col1: 'Week 4',
        col2: 'Hypothesis Testing (z-test, t-test, ANOVA)',
        col3: 'Formulate H0/Ha, run Excel t-test/ANOVA, interpret p-value vs. alpha = 0.05',
      },
      {
        col1: 'Week 5',
        col2: 'Correlation, Linear Regression & Decision Report',
        col3: 'Scatterplot with trendline, R², regression equation forecast & executive summary',
      },
    ],
    checklistTitle: 'QNT/275 Statistical Report Quality Checklist',
    checklistItems: [
      'Excel Data Analysis ToolPak output tables pasted cleanly with clear APA titles',
      'Null (H0) and alternative (Ha) hypotheses stated with exact mathematical symbols',
      'Explicit p-value vs. alpha comparison (e.g., p = 0.014 < 0.05, reject H0)',
      'Executive conclusion explains practical business impact—not just raw numbers',
    ],
    faqs: [
      {
        question: 'Can you help me install and run the Excel Data Analysis ToolPak for QNT/275?',
        answer:
          'Yes! Enabling the Analysis ToolPak takes less than two minutes on both Windows and Mac Excel, and our tutors guide you through every dialog box live.',
      },
      {
        question: 'I struggle with math—will QNT/275 require heavy manual algebra?',
        answer:
          'No. Modern University of Phoenix QNT/275 sections emphasize Excel computation and business interpretation over tedious hand calculations, and our tutors simplify every formula.',
      },
      {
        question: 'Can you also help with graduate QNT/561 Applied Business Research & Statistics?',
        answer:
          'Yes. Our quantitative tutors support both undergraduate QNT/275 and graduate MBA QNT/561 statistical decision-making courses.',
      },
    ],
    relatedSlugs: ['fin-571', 'acc-290', 'homework-help'],
  },

  // =========================================================================
  // 20. COURSE: ENG/110
  // =========================================================================
  {
    slug: 'eng-110',
    path: makePath('eng-110'),
    canonicalUrl: makeCanonical('eng-110'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'ENG/110',
    title: 'UOPX ENG/110 English Composition I Essay & APA 7th Help',
    metaDescription:
      'Succeed in University of Phoenix ENG/110 English Composition I with 1-on-1 UOPX writing tutoring for outlines, persuasive essays, CWE reviews & APA 7th.',
    h1: 'University of Phoenix ENG/110: English Composition I Writing Support',
    eyebrow: 'Course Code Guide · UOPX Foundational Writing (5 Weeks)',
    heroSubtitle:
      'Supportive, step-by-step writing coaching for University of Phoenix ENG/110—helping you brainstorm strong topics, craft arguable thesis statements, integrate Phoenix Library evidence, and polish APA 7th essays.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX ENG/110 English Composition I Help',
    keywords: [
      'University of Phoenix ENG 110 help',
      'UOPX ENG/110 essay tutor',
      'UoP English Composition I coursework',
      'ENG 110 persuasive essay outline',
      'ENG 110 APA 7th formatting help',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'ENG/110',
      officialName: 'English Composition I',
      degreeLevel: 'Undergraduate (General Education)',
      termLength: '5 Weeks',
      credits: '3 Credits',
      programTrack: 'General Education & Communication',
      lmsTools: ['Brightspace / Blackboard Ultra', 'Center for Writing Excellence (CWE)', 'APA 7th'],
    },
    stats: [
      { label: 'Course Code', value: 'ENG/110', detail: '5-Week Core Composition' },
      { label: 'Writing Flow', value: '5-Step', detail: 'Topic -> Outline -> Draft -> Final' },
      { label: 'Style Focus', value: 'APA 7th', detail: 'CWE grammar & citation mastery' },
    ],
    sections: [
      {
        id: 'eng-110-step-by-step-writing',
        heading: 'Mastering College Essay Structure in University of Phoenix ENG/110',
        paragraphs: [
          'ENG/110 (English Composition I) is the cornerstone writing course at University of Phoenix. Across five fast weeks, students learn to move from personal reflection into structured academic writing—developing focused thesis statements, integrating credible sources without accidental plagiarism, and revising drafts using Center for Writing Excellence (CWE) feedback.',
          'Our UoP ENG/110 writing tutors guide you patiently through every stage of the writing process. Rather than staring at a blank Microsoft Word document on Sunday night, you work with a tutor to turn your ideas into a clear outline, crisp topic sentences, smooth transitions, and a properly formatted APA 7th final essay.',
        ],
        bullets: [
          'Topic narrowing and thesis statement workshops so your essay stays focused and arguable.',
          'Paragraph architecture coaching (MEAL / PIE plan: Main Idea, Evidence, Analysis, Link).',
          'Hands-on APA 7th citation practice for in-text paraphrases, direct quotes, and References pages.',
        ],
      },
      {
        id: 'eng-110-peer-review-and-revision',
        heading: 'Turning Week 3 Rough Drafts Into Polished Week 5 Final Essays',
        paragraphs: [
          'In ENG/110, revision carries major grading weight—instructors want to see real structural and grammatical improvement between your Week 3 draft and Week 5 final paper. Our tutors walk through every instructor comment with you, fixing comma splices, run-on sentences, weak transitions, and citation formatting cleanly.',
        ],
      },
    ],
    breakdownTitle: 'ENG/110 5-Week Writing & Essay Progression',
    breakdownIntro:
      'Standard 5-week deliverable sequence in University of Phoenix ENG/110 English Composition I.',
    breakdownColumns: ['Week', 'Typical ENG/110 Milestone', 'Writing Coaching Focus'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Rhetorical Audience & Topic Selection Worksheet',
        col3: 'Choose a focused topic, identify audience/purpose, draft working thesis',
      },
      {
        col1: 'Week 2',
        col2: 'Research Evaluation & Structured Essay Outline',
        col3: 'Vet credible UOPX Library sources, map thesis to 3–4 logical body sections',
      },
      {
        col1: 'Week 3',
        col2: 'Complete Rough Draft (700–1,050 words)',
        col3: 'Flesh out MEAL paragraphs, weave cited evidence, check word-count pacing',
      },
      {
        col1: 'Week 4',
        col2: 'Revision Strategy, Counterargument & CWE Audit',
        col3: 'Strengthen rebuttal paragraph, tighten sentence clarity, fix APA mechanics',
      },
      {
        col1: 'Week 5',
        col2: 'Final Polished Essay & Writing Reflection',
        col3: 'Final APA 7th title/reference check, proofread flow & reflective wrap-up',
      },
    ],
    checklistTitle: 'ENG/110 Final Essay Quality Checklist',
    checklistItems: [
      'Clear, debatable thesis statement positioned at the end of the introduction',
      'Every body paragraph begins with an original topic sentence (never a quote)',
      'All borrowed facts and paraphrases cited accurately in APA 7th format',
      'Spell-checked, proofread aloud for flow, and formatted in 12pt Times New Roman / 11pt Calibri',
    ],
    faqs: [
      {
        question: 'Can you help me brainstorm a strong topic for my ENG/110 essay?',
        answer:
          'Yes. Picking a specific, researchable topic in Week 1 makes Weeks 2–5 twice as easy. We help you select an angle with plenty of UOPX Library sources.',
      },
      {
        question: 'How does ENG/110 handle APA 7th edition formatting?',
        answer:
          'ENG/110 teaches foundational APA 7th student paper formatting—title page, double spacing, page numbers, in-text citations, and hanging-indent References—and our tutors verify every detail.',
      },
      {
        question: 'Can you review my ENG/110 rough draft before I submit it to CWE or Brightspace?',
        answer:
          'Absolutely. We provide clear, constructive line-by-line feedback on organization, thesis strength, evidence integration, and grammar.',
      },
    ],
    relatedSlugs: ['term-paper-essay-help', 'brightspace-apa-formatting-guide', 'general-education-help'],
  },

  // =========================================================================
  // 21. COURSE: PSY/110
  // =========================================================================
  {
    slug: 'psy-110',
    path: makePath('psy-110'),
    canonicalUrl: makeCanonical('psy-110'),
    type: 'course',
    group: 'courses',
    breadcrumbLabel: 'PSY/110',
    title: 'UOPX PSY/110 Psychology of Learning Coursework & Essay Help',
    metaDescription:
      'Excel in University of Phoenix PSY/110 Psychology of Learning with 1-on-1 UOPX tutoring for conditioning models, memory papers, presentations & APA 7th.',
    h1: 'University of Phoenix PSY/110: Psychology of Learning Coursework Help',
    eyebrow: 'Course Code Guide · UOPX Psychology & Gen-Ed (5 Weeks)',
    heroSubtitle:
      'Engaging 1-on-1 tutoring for University of Phoenix PSY/110—covering classical and operant conditioning, cognitive memory systems, intrinsic motivation, and applied learning strategy papers in clean APA 7th style.',
    vectorTheme: 'course',
    defaultFormSubject: 'UOPX PSY/110 Psychology of Learning Help',
    keywords: [
      'University of Phoenix PSY 110 help',
      'UOPX PSY/110 tutoring',
      'UoP Psychology of Learning coursework',
      'PSY 110 conditioning and memory paper',
      'PSY 110 applied learning presentation',
    ],
    priority: 0.9,
    changefreq: 'weekly',
    lastmod: UOPX_LASTMOD,
    courseMeta: {
      code: 'PSY/110',
      officialName: 'Psychology of Learning',
      degreeLevel: 'Undergraduate (Psychology / Gen-Ed)',
      termLength: '5 Weeks',
      credits: '3 Credits',
      programTrack: 'College of Social & Behavioral Sciences',
      lmsTools: ['Brightspace / Blackboard Ultra', 'PsycINFO / Phoenix Library', 'APA 7th'],
    },
    stats: [
      { label: 'Course Code', value: 'PSY/110', detail: '5-Week Learning Psychology' },
      { label: 'Core Theories', value: 'Behav + Cog', detail: 'Conditioning, memory & motivation' },
      { label: 'Deliverables', value: 'Papers & PPT', detail: 'Applied scenarios & APA briefs' },
    ],
    sections: [
      {
        id: 'psy-110-theory-to-application',
        heading: 'Applying Behavioral & Cognitive Learning Theories Correctly in UOPX PSY/110',
        paragraphs: [
          'PSY/110 (Psychology of Learning) explores how humans acquire skills, form habits, encode memories, and sustain motivation across educational and workplace environments. While the topics feel relatable, University of Phoenix PSY/110 instructors deduct points quickly when students confuse key terminology—such as mixing up negative reinforcement with punishment, or conflating working memory with long-term semantic retrieval.',
          'Our UoP PSY/110 tutors clarify every core psychological mechanism using real-world workplace and study examples, then help you build APA 7th papers and narrated presentations backed by peer-reviewed PsycINFO research.',
        ],
        bullets: [
          'Crystal-clear distinctions across Classical Conditioning (Pavlov), Operant Conditioning (Skinner), and Social Learning (Bandura).',
          'Cognitive architecture mastery: sensory register, working memory load, encoding strategies, retrieval cues, and metacognition.',
          'Applied Week 5 Learning & Motivation Plans connecting psychological theory to real adult-learner or workplace training goals.',
        ],
      },
      {
        id: 'psy-110-apa-behavioral-precision',
        heading: 'Nailing APA 7th Citations & Scholarly Tone in Introductory Psychology',
        paragraphs: [
          'For many UOPX students, PSY/110 is their first course graded by behavioral-science faculty who check APA 7th mechanics closely. Our tutors help you write in objective academic prose, attribute seminal theorists accurately, and verify your References page before Monday submission.',
        ],
      },
    ],
    breakdownTitle: 'PSY/110 5-Week Syllabus & Deliverable Breakdown',
    breakdownIntro:
      'Typical weekly deliverables across University of Phoenix PSY/110 Psychology of Learning sections.',
    breakdownColumns: ['Week', 'Core PSY/110 Topic', 'Typical Deliverable & Rubric Focus'],
    breakdownRows: [
      {
        col1: 'Week 1',
        col2: 'Foundations of Learning & Scientific Method',
        col3: 'Introductory learning concepts worksheet + Brightspace discussion synthesis',
      },
      {
        col1: 'Week 2',
        col2: 'Behavioral Conditioning (Classical & Operant)',
        col3: 'Applied behavior modification paper distinguishing reinforcement vs. punishment',
      },
      {
        col1: 'Week 3',
        col2: 'Cognitive Learning, Attention & Memory Systems',
        col3: 'Memory encoding/retrieval strategy analysis citing cognitive psychology studies',
      },
      {
        col1: 'Week 4',
        col2: 'Social Learning, Self-Efficacy & Motivation',
        col3: 'Bandura observational learning & intrinsic/extrinsic motivation case brief',
      },
      {
        col1: 'Week 5',
        col2: 'Personal / Workplace Applied Learning Plan',
        col3: 'Comprehensive APA paper or narrated deck synthesizing all 4 learning domains',
      },
    ],
    checklistTitle: 'PSY/110 Rubric & Terminology Checklist',
    checklistItems: [
      'Negative reinforcement accurately distinguished from positive/negative punishment',
      'Seminal theorists (Pavlov, Skinner, Bandura, Atkinson-Shiffrin) paired with recent journal studies',
      'Applied examples clearly mapped back to named psychological mechanisms',
      'Clean APA 7th formatting and bias-free behavioral science language verified',
    ],
    faqs: [
      {
        question: 'What is the most common mistake students make on PSY/110 conditioning assignments?',
        answer:
          'Confusing negative reinforcement (removing an unpleasant stimulus to increase a behavior) with punishment (decreasing a behavior). Our tutors drill real examples until it clicks permanently.',
      },
      {
        question: 'Can you help with both the PSY/110 written papers and PowerPoint speaker-note assignments?',
        answer:
          'Yes. Many UOPX PSY/110 sections assign a Week 3 or Week 5 narrated presentation—we help structure both slides and APA-cited speaker scripts.',
      },
      {
        question: 'Do I need peer-reviewed articles outside the PSY/110 textbook?',
        answer:
          'Including 1–3 peer-reviewed psychology articles from the UOPX Library alongside your assigned eText consistently lifts scores into the top rubric tier.',
      },
    ],
    relatedSlugs: ['social-sciences-help', 'general-education-help', 'eng-110'],
  },

  // =========================================================================
  // 22. GUIDE: HOW TO CATCH UP IN 5-WEEK CLASSES
  // =========================================================================
  {
    slug: 'how-to-catch-up-5-week-classes',
    path: makePath('how-to-catch-up-5-week-classes'),
    canonicalUrl: makeCanonical('how-to-catch-up-5-week-classes'),
    type: 'guide',
    group: 'guides',
    breadcrumbLabel: 'Catch Up in 5-Week Classes',
    title: 'How to Catch Up in University of Phoenix 5-Week Classes',
    metaDescription:
      'Falling behind in a University of Phoenix (UOPX / UoP) 5-week class? Follow our step-by-step triage plan for late policies, Brightspace points & recovery.',
    h1: 'How to Catch Up in University of Phoenix (UOPX) 5-Week Classes: A Recovery Playbook',
    eyebrow: 'Student Strategy Guide · UOPX 5-Week Term Rescue',
    heroSubtitle:
      'Missed a week due to work overtime, illness, or family emergencies? Use this practical, point-weighted recovery system built specifically for University of Phoenix 5-week and 6-week accelerated courses.',
    vectorTheme: 'guide',
    defaultFormSubject: 'UOPX 5-Week Class Catch-Up Help',
    keywords: [
      'how to catch up University of Phoenix',
      'falling behind in UOPX 5-week class',
      'UoP late assignment policy recovery',
      'University of Phoenix missed week help',
      'catch up Brightspace assignments UOPX',
    ],
    priority: 0.85,
    changefreq: 'monthly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Recovery Window', value: '48–72 Hrs', detail: 'Rapid point-weighted triage' },
      { label: 'Late Policy', value: '10% / Day', detail: 'Typical UOPX 4-day late window' },
      { label: 'Priority Rule', value: 'Current 1st', detail: 'Stop new deductions immediately' },
    ],
    sections: [
      {
        id: 'why-5-week-backlogs-snowball',
        heading: 'Why Falling Behind in a University of Phoenix 5-Week Class Feels So Steep',
        paragraphs: [
          'In a traditional college semester, missing four days costs you roughly 3% of the course. In a University of Phoenix 5-week accelerated course, missing four days eats more than 10% of the entire term—and triggers simultaneous deadlines for Thursday Brightspace discussions, weekend publisher labs, and Monday written assignments.',
          'The single biggest mistake struggling UOPX students make is trying to finish overdue Week 2 homework while ignoring the live Week 3 assignment—turning one late penalty into two cascading late penalties. Recovering a UoP grade requires disciplined point-triage and proactive faculty communication.',
        ],
      },
      {
        id: 'protecting-attendance-and-grade-floor',
        heading: 'Protecting Your UOPX Attendance Status While Rebuilding Your Grade',
        paragraphs: [
          'University of Phoenix attendance policies track active academic participation inside Brightspace each week. Posting a substantive Thursday discussion response immediately secures your current week’s attendance and buys breathing room to submit high-weight papers with minimal late penalties.',
          'If you need rapid 1-on-1 help untangling a heavy Excel workbook, outlining a missed case study, or building a realistic 7-day rescue schedule, our UOPX catch-up tutors can step in the same evening.',
        ],
      },
    ],
    guideSteps: [
      {
        stepNumber: 1,
        title: 'Audit Points & Lock Down the Late-Policy Clock (30 Minutes)',
        timeframe: 'Hour 1',
        summary:
          'Open your Brightspace Grades tab and list every missed and upcoming deliverable by total point value—not chronological order.',
        actionItems: [
          'Check your syllabus late-work policy (most UOPX classes deduct 10% per day up to 4 days late, and do not accept late discussion posts).',
          'Calculate maximum recoverable points: a 200-point Week 3 paper submitted on time beats a 40-point Week 2 worksheet that is already 3 days late.',
          'Drop low-point closed discussions from your mental stress list—you cannot recover closed attendance points, so focus 100% on open written & quiz points.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Send a Concise, Professional Faculty Message Today',
        timeframe: 'Hour 2',
        summary:
          'University of Phoenix faculty work with adult learners daily and frequently grant short extensions when contacted proactively with a concrete submission date.',
        actionItems: [
          'Message your instructor inside Brightspace (keep a documented trail) stating the exact date and time (MST) you will submit the overdue deliverable.',
          'Keep it brief, accountable, and solution-oriented—confirm you are staying current on this week’s module simultaneously.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Secure Current-Week Participation First (Stop the Bleeding)',
        timeframe: 'Day 1 Evening',
        summary:
          'Before touching overdue work, post your current week’s initial Thursday Brightspace discussion to protect attendance and prevent a second late cycle.',
        actionItems: [
          'Write a focused 200-word initial post grounded in one eText section and one UOPX Library citation.',
          'Set a 15-minute phone timer on Friday and Sunday to drop two substantive peer replies.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Sprint High-Weight Deliverables Using Rubric-First Outlining',
        timeframe: 'Days 2 – 3',
        summary:
          'Eliminate perfectionism paralysis by turning each rubric row directly into an APA Level 1 heading and drafting in focused 45-minute sprints.',
        actionItems: [
          'Copy the rubric criteria into your Word template as bold section headers so every paragraph earns direct rubric points.',
          'Book a 60-minute UOPX tutor sprint if a quantitative lab (FIN/571, ACC/290, QNT/275) is blocking your momentum.',
        ],
      },
      {
        stepNumber: 5,
        title: 'Protect Week 5 / Week 6 Signature Points Early',
        timeframe: 'Remaining Weeks',
        summary:
          'Your final signature assignment typically carries 20% to 30% of the entire UOPX grade—nailing it can pull a C- recovery cleanly back into an A- or B+.',
        actionItems: [
          'Start gathering 5–6 peer-reviewed UOPX Library sources for your final project at least 10 days early.',
          'Run a final APA 7th and rubric check 24 hours before the final Monday 11:59 PM MST cutoff.',
        ],
      },
    ],
    breakdownTitle: 'UOPX Catch-Up Triage Matrix: What to Tackle First',
    breakdownIntro:
      'When time is tight in a 5-week University of Phoenix course, prioritize tasks by net recoverable points per hour.',
    breakdownColumns: ['Priority Tier', 'Deliverable Category', 'Recommended Action'],
    breakdownRows: [
      {
        col1: 'Tier 1 (Do First)',
        col2: 'Current-week Thursday discussion + 150–250 pt signature paper',
        col3: 'Complete on time to protect attendance and prevent compounding penalties',
      },
      {
        col1: 'Tier 2 (Do Next)',
        col2: 'Overdue major paper within the 1–4 day late window',
        col3: 'Submit rapidly with faculty notice to recover 60%–90% of high points',
      },
      {
        col1: 'Tier 3 (Batch)',
        col2: 'Open quantitative quizzes / WileyPLUS or Connect labs',
        col3: 'Use a 1-on-1 tutor walkthrough to clear stuck problem sets in one session',
      },
      {
        col1: 'Tier 4 (Let Go)',
        col2: 'Closed past-week discussions or tiny expired low-point checks',
        col3: 'Do not waste hours chasing unrecoverable points—invest in Week 5 finals',
      },
    ],
    checklistTitle: '48-Hour UOPX Course Rescue Checklist',
    checklistItems: [
      'Tallied exact open vs. overdue point values in the Brightspace Gradebook',
      'Sent concise faculty message with a firm MST submission timestamp',
      'Protected current-week attendance via Thursday initial discussion post',
      'Blocked two distraction-free 90-minute work sessions or booked a UOPX rescue tutor',
    ],
    faqs: [
      {
        question: 'Can you still pass a University of Phoenix 5-week class if you missed Week 2?',
        answer:
          'Yes—in most cases. Because Weeks 3, 4, and 5 carry the heaviest point weights (often 65%+ of the total grade), stopping the backlog immediately and communicating with your instructor can still yield a strong B or A-.',
      },
      {
        question: 'What is the standard University of Phoenix late assignment policy?',
        answer:
          'Standard UOPX policy typically deducts 10% per day for up to 4 days past the deadline (zero credit after Day 4) unless your instructor grants an approved extension—always verify your specific syllabus.',
      },
      {
        question: 'Can a University Tutors mentor help me execute a 48-hour UOPX catch-up sprint?',
        answer:
          'Yes. Share your syllabus and missing items via the sidebar quote card or WhatsApp, and we will pair you immediately with a subject tutor to triage and clear your highest-value deliverables.',
      },
    ],
    relatedSlugs: ['online-class-help', 'brightspace-discussion-help', 'brightspace-apa-formatting-guide'],
  },

  // =========================================================================
  // 23. GUIDE: BRIGHTSPACE & APA FORMATTING GUIDE
  // =========================================================================
  {
    slug: 'brightspace-apa-formatting-guide',
    path: makePath('brightspace-apa-formatting-guide'),
    canonicalUrl: makeCanonical('brightspace-apa-formatting-guide'),
    type: 'guide',
    group: 'guides',
    breadcrumbLabel: 'Brightspace & APA 7th Guide',
    title: 'UOPX Brightspace & APA 7th Formatting Guide (2026)',
    metaDescription:
      'Complete University of Phoenix (UOPX / UoP) Brightspace submission & APA 7th edition formatting guide—title pages, headings, citations, SafeAssign & CWE tips.',
    h1: 'University of Phoenix (UOPX) Brightspace & APA 7th Formatting Guide',
    eyebrow: 'Student Reference Guide · Brightspace & CWE Standards',
    heroSubtitle:
      'Everything University of Phoenix students need to format clean APA 7th student papers, cite Phoenix Library journals accurately, and submit error-free assignments inside Brightspace (D2L) without losing mechanical points.',
    vectorTheme: 'guide',
    defaultFormSubject: 'UOPX APA 7th & Brightspace Formatting Help',
    keywords: [
      'University of Phoenix APA 7th guide',
      'UOPX Brightspace formatting guide',
      'UoP student title page APA 7',
      'University of Phoenix CWE APA checklist',
      'UOPX SafeAssign Turnitin Brightspace tips',
    ],
    priority: 0.85,
    changefreq: 'monthly',
    lastmod: UOPX_LASTMOD,
    stats: [
      { label: 'Style Edition', value: 'APA 7th', detail: 'Student paper standard at UOPX' },
      { label: 'Grade Impact', value: '15–20%', detail: 'Mechanics & citation rubric weight' },
      { label: 'Fonts Allowed', value: 'TNR / Calibri', detail: '12pt Times New Roman or 11pt Calibri' },
    ],
    sections: [
      {
        id: 'why-apa-7-matters-at-uopx',
        heading: 'Why APA 7th Mastery Protects 15%–20% of Every University of Phoenix Grade',
        paragraphs: [
          'Across University of Phoenix undergraduate and graduate programs, formatting and scholarly mechanics consistently account for 15% to 20% of every written rubric. Even brilliant business or clinical analysis can drop from an A to a B- if your paper uses outdated APA 6th rules (like including “Running head:” on a student title page or listing publisher cities in book citations).',
          'Building one clean, CWE-verified APA 7th Microsoft Word template—and knowing how Brightspace processes uploaded files and similarity checks—eliminates preventable point deductions across every class in your UoP degree.',
        ],
      },
      {
        id: 'brightspace-upload-and-similarity-best-practices',
        heading: 'Brightspace File Upload & Similarity Check Best Practices',
        paragraphs: [
          'When submitting assignments in University of Phoenix Brightspace, always upload standard `.docx` Microsoft Word files (never Apple `.pages` files or uneditable image PDFs unless explicitly requested). Avoid copying assignment instructions or rubric tables into your final document, as doing so artificially inflates your SafeAssign/Turnitin similarity percentage.',
        ],
      },
    ],
    guideSteps: [
      {
        stepNumber: 1,
        title: 'Configure Your Global APA 7th Document Layout',
        timeframe: '2 Minutes',
        summary:
          'Set margins, font, spacing, and page numbering once before typing your title page.',
        actionItems: [
          'Set 1-inch margins on all four sides and left-aligned (ragged right) body text—never full justification.',
          'Use an approved APA 7th font: 12-pt Times New Roman, 11-pt Calibri, or 11-pt Arial consistently throughout.',
          'Set double spacing (2.0) across the entire document with 0 pt Before and 0 pt After paragraph spacing.',
          'Insert plain page numbers in the top-right header starting at page 1 (student papers do NOT need a running head unless requested by your instructor).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Build the Official UOPX Student Title Page',
        timeframe: '2 Minutes',
        summary:
          'Follow the clean APA 7th student title page order centered in the upper half of Page 1.',
        actionItems: [
          'Drop 3–4 blank double-spaced lines from the top margin, then center your Paper Title in Bold Title Case.',
          'Add one blank double-spaced line, then list: Your Full Name, University of Phoenix, Course Code & Name (e.g., LDR/531: Organizational Leadership), Instructor Name, and Assignment Due Date.',
          'Insert a Page Break (`Ctrl+Enter` / `Cmd+Enter`) so your body starts cleanly at the top of Page 2 with the exact Bold Title repeated at the top.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Format Level 1 & Level 2 Headings Mapped to Your Rubric',
        timeframe: '3 Minutes',
        summary:
          'APA 7th headings guide your UOPX instructor directly to every graded rubric requirement.',
        actionItems: [
          'Level 1 Headings: Centered, Bold, Title Case (text starts on a new indented paragraph below).',
          'Level 2 Headings: Flush Left, Bold, Title Case (use for sub-sections inside major rubric themes).',
          'Never label your opening paragraph “Introduction”—your repeated bold paper title serves as the introduction header.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Verify In-Text Citations & Hanging-Indent References',
        timeframe: '5 Minutes',
        summary:
          'Every in-text citation must match an entry on your References page 1-to-1.',
        actionItems: [
          'Use `(Author, Year)` for paraphrases and `(Author, Year, p. 42)` for direct quotes; for 3+ authors, use `et al.` from the very first citation (e.g., `(Smith et al., 2024)`).',
          'Start your References page on a fresh page break with centered, bold `References` at the top.',
          'Alphabetize by first author’s surname, apply a 0.5-inch Hanging Indent, italicize journal names and volume numbers, and include live `https://doi.org/...` links.',
        ],
      },
      {
        stepNumber: 5,
        title: 'Run a Clean Brightspace Pre-Submission Check',
        timeframe: '2 Minutes',
        summary:
          'Confirm file compatibility and originality before locking in your Monday 11:59 PM MST upload.',
        actionItems: [
          'Save as `LastName_CourseCode_Wk#_Assignment.docx` (avoid special symbols like `#`, `&`, or `%` in filenames).',
          'Verify your submission receipt email or Brightspace confirmation timestamp immediately after upload.',
        ],
      },
    ],
    breakdownTitle: 'APA 7th vs. Common Outdated APA 6th Errors at UOPX',
    breakdownIntro:
      'Quick side-by-side reference to avoid outdated formatting habits that cost easy points in University of Phoenix rubrics.',
    breakdownColumns: ['APA Element', 'Correct APA 7th Standard (UOPX)', 'Outdated Mistake to Avoid'],
    breakdownRows: [
      {
        col1: 'Student Title Page Header',
        col2: 'Page number only in top-right corner',
        col3: 'Adding “Running head:” text on undergraduate/grad student papers',
      },
      {
        col1: '3+ Author In-Text Citations',
        col2: '`(Garcia et al., 2024)` on the first and all later mentions',
        col3: 'Listing all 3–5 author surnames on the first citation',
      },
      {
        col1: 'Book Publisher Format',
        col2: 'Publisher name only (e.g., `McGraw-Hill.`)',
        col3: 'Including publisher city and state (`New York, NY:`)',
      },
      {
        col1: 'DOIs & URLs',
        col2: 'Full clickable link `https://doi.org/10.xxxx/...`',
        col3: 'Writing `Retrieved from` before standard stable URLs or `doi:` prefix',
      },
      {
        col1: 'Sentence Spacing',
        col2: 'One single space after a period',
        col3: 'Two spaces after periods',
      },
    ],
    checklistTitle: 'Final 60-Second Brightspace & APA 7th Pre-Upload Check',
    checklistItems: [
      'Double-spaced throughout with 0 pt extra paragraph spacing enabled',
      'First line of every body paragraph indented 0.5 inches; References use 0.5-inch hanging indent',
      'Every in-text citation appears in the References list (and vice versa)',
      'Uploaded as clean `.docx` file with Brightspace submission confirmation verified',
    ],
    faqs: [
      {
        question: 'Does University of Phoenix require an abstract on weekly APA 7th student papers?',
        answer:
          'Usually no. Under APA 7th rules, student papers do not include an abstract unless your specific UOPX instructor or capstone rubric explicitly requests one.',
      },
      {
        question: 'How do I cite an eText or Phoenix Library article in APA 7th?',
        answer:
          'Cite UOPX eTexts by author, year, italicized title, and publisher (no city needed). For Phoenix Library journal articles, include the article’s `https://doi.org/...` link rather than a session-expired EBSCOhost login URL.',
      },
      {
        question: 'Can a tutor audit my paper’s APA 7th formatting before I upload it to Brightspace?',
        answer:
          'Yes! Submit your draft via the sidebar form or WhatsApp and a University of Phoenix writing tutor will audit your citations, headings, layout, and rubric alignment rapidly.',
      },
    ],
    relatedSlugs: ['term-paper-essay-help', 'brightspace-discussion-help', 'eng-110'],
  },
];

export const UOPX_PAGES_BY_SLUG: Record<string, UopxPageData> = Object.fromEntries(
  UOPX_PAGES_LIST.map((page) => [page.slug, page])
);

export const UOPX_PAGES_BY_PATH: Record<string, UopxPageData> = Object.fromEntries(
  UOPX_PAGES_LIST.map((page) => [page.path, page])
);

export function getUopxPageBySlug(slug: string): UopxPageData | null {
  const clean = (slug || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return UOPX_PAGES_BY_SLUG[clean] || null;
}

export function getUopxPageByPath(pathname: string): UopxPageData | null {
  const clean = (pathname || '').trim().toLowerCase().replace(/\/+$/, '');
  if (clean === '/universities/university-of-phoenix') {
    return UOPX_PAGES_BY_PATH[UOPX_HUB_PATH] || null;
  }
  if (clean.startsWith('/universities/university-of-phoenix/')) {
    const rest = clean.slice('/universities/university-of-phoenix/'.length);
    return UOPX_PAGES_BY_SLUG[rest] || null;
  }
  return UOPX_PAGES_BY_PATH[clean] || null;
}

export function isKnownUopxSubpageSlug(slug: string): boolean {
  const clean = (slug || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return Boolean(clean && UOPX_PAGES_BY_SLUG[clean]);
}

export function getUopxRelatedPages(slugs: string[]): UopxPageData[] {
  return slugs
    .map((s) => getUopxPageBySlug(s))
    .filter((item): item is UopxPageData => Boolean(item));
}

export const UOPX_HUB_DIRECTORY_GROUPS: {
  group: UopxPageGroup;
  title: string;
  subtitle: string;
  pages: UopxPageData[];
}[] = [
  {
    group: 'core-services',
    title: 'Core UOPX Academic Services',
    subtitle: 'Flexible 1-on-1 tutoring built around the University of Phoenix weekly deadline rhythm.',
    pages: UOPX_PAGES_LIST.filter((p) => p.group === 'core-services'),
  },
  {
    group: 'platform-formats',
    title: 'Brightspace, Capstones & Deliverable Formats',
    subtitle: 'Specialized support for discussions, APA essays, applied projects, capstones, and exams.',
    pages: UOPX_PAGES_LIST.filter((p) => p.group === 'platform-formats'),
  },
  {
    group: 'subjects',
    title: 'Degree & Subject Categories',
    subtitle: 'Subject-matched UOPX mentors across Business/MBA, Nursing, IT, Social Sciences, and Gen-Ed.',
    pages: UOPX_PAGES_LIST.filter((p) => p.group === 'subjects'),
  },
  {
    group: 'courses',
    title: 'High-Demand UOPX Course Guides',
    subtitle: 'Week-by-week syllabus breakdowns, rubric tips, and tutoring for core University of Phoenix courses.',
    pages: UOPX_PAGES_LIST.filter((p) => p.group === 'courses'),
  },
  {
    group: 'guides',
    title: 'Student Playbooks & Formatting Guides',
    subtitle: 'Step-by-step recovery plans and APA 7th references for Brightspace success.',
    pages: UOPX_PAGES_LIST.filter((p) => p.group === 'guides'),
  },
];
