export interface MasseyDistanceFaq {
  question: string;
  answer: string;
}

export interface MasseyDistancePaper {
  code: string;
  title: string;
  college: 'Business & Finance' | 'Computing & IT' | 'Sciences & Chemistry' | 'Humanities & Psych';
  credits: string;
  deliverables: string;
  href?: string;
  view?: string;
}

export const MASSEY_DISTANCE_SEO = {
  path: '/myuniversity/massey-university-distance-learning',
  title: 'Massey University Distance Learning: Coursework Help & Tutoring',
  description:
    'Get Massey University distance learning coursework help, Stream (Moodle) assignment support, and 1-on-1 tutoring across NZ extramural papers & free tools.',
  h1: 'Massey University Distance Learning — Coursework Help, Tutoring & Assignment Support',
  lead:
    'Flexible 1-on-1 extramural tutoring, Stream (Moodle) rubric guidance, and exam preparation for Massey University distance learning students across New Zealand and worldwide.',
};

export const MASSEY_DISTANCE_PAPERS: MasseyDistancePaper[] = [
  {
    code: '115.112',
    title: 'Accounting for Business',
    college: 'Business & Finance',
    credits: '15 Credits',
    deliverables: 'Financial statements, ratio analysis, Stream quizzes & case essays',
    href: '/myuniversity/massey-university/115-112',
    view: 'uni-course:massey-university/115-112',
  },
  {
    code: '115.113',
    title: 'Economics for Business',
    college: 'Business & Finance',
    credits: '15 Credits',
    deliverables: 'Supply-demand modeling, market structure essays & macro policy briefs',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '115.114',
    title: 'Finance Fundamentals',
    college: 'Business & Finance',
    credits: '15 Credits',
    deliverables: 'Time value of money, NPV/IRR valuation, CAPM & portfolio problems',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '158.100',
    title: 'Information Technology Principles',
    college: 'Computing & IT',
    credits: '15 Credits',
    deliverables: 'Systems architecture reports, SQL/database exercises & Stream tests',
    href: '/myuniversity/massey-university/158-100',
    view: 'uni-course:massey-university/158-100',
  },
  {
    code: '159.101',
    title: 'Applied Programming',
    college: 'Computing & IT',
    credits: '15 Credits',
    deliverables: 'Python/C++ lab assignments, debugging walkthroughs & code reviews',
    href: '/myuniversity/massey-university/159-101',
    view: 'uni-course:massey-university/159-101',
  },
  {
    code: '158.247',
    title: 'Database Design & Management',
    college: 'Computing & IT',
    credits: '15 Credits',
    deliverables: 'ER diagrams, 3NF normalization, SQL queries & transaction design',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '123.101',
    title: 'Chemistry and Living Systems',
    college: 'Sciences & Chemistry',
    credits: '15 Credits',
    deliverables: 'Stoichiometry, concentration & buffer calculations, lab write-ups',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '161.120',
    title: 'Introductory Statistics',
    college: 'Sciences & Chemistry',
    credits: '15 Credits',
    deliverables: 'Hypothesis testing, confidence intervals, R Studio outputs & reports',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '175.102',
    title: 'Psychology as a Natural Science',
    college: 'Humanities & Psych',
    credits: '15 Credits',
    deliverables: 'APA 7th literature reviews, research methods critiques & exam prep',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
  {
    code: '219.100',
    title: 'Introduction to Business Communication',
    college: 'Humanities & Psych',
    credits: '15 Credits',
    deliverables: 'Analytical business reports, executive summaries & APA citations',
    href: '/myuniversity/massey-university',
    view: 'myuniversity-hub:massey-university',
  },
];

export const MASSEY_DISTANCE_FAQS: MasseyDistanceFaq[] = [
  {
    question: 'How does 1-on-1 tutoring support Massey University distance learning students?',
    answer:
      'We match extramural Massey students with subject-specialist tutors who work directly with your Stream (Moodle) study guides, assessment rubrics, and past exam formats. Sessions schedule around NZST/NZDT evenings, weekends, or overseas time zones.',
  },
  {
    question: 'Which Massey University distance subjects and papers are covered?',
    answer:
      'Our tutors cover Massey Business School papers (Accounting 115.112, Finance, Economics, Management), College of Sciences (Chemistry 123.101, Statistics 161.120, Biology, IT & Programming 158.100 / 159.101), Psychology, Nursing, and Education.',
  },
  {
    question: 'Do you help with Massey Stream assessments, APA 7th referencing, and exam prep?',
    answer:
      'Yes. We walk through assessment criteria, structure research outlines, verify APA 7th edition citations, troubleshoot quantitative/coding exercises, and run timed mock reviews ahead of Massey online supervised exams.',
  },
  {
    question: 'Can I use free study calculators alongside my Massey distance coursework?',
    answer:
      'Yes—every student gets unlimited free browser access to our NZ/international GPA & Grade Converter, APA 7th Citation Generator, Hypothesis Testing Suite, SQL Playground, and Chemistry concentration & Tris buffer calculators.',
  },
];
