export type CsvKeywordCategory =
  | 'homework'
  | 'assignment'
  | 'coursework'
  | 'essay-tool'
  | 'writing-guide';

export type CsvKeywordPageKind = 'service' | 'guide' | 'tool';

export interface CsvKeywordPageFaq {
  question: string;
  answer: string;
}

export interface CsvKeywordPageTopic {
  title: string;
  detail: string;
}

export interface CsvKeywordPageExampleBox {
  label: string;
  title: string;
  items: Array<{ tag: string; text: string }>;
}

export interface CsvKeywordPageRecord {
  slug: string;
  path: string;
  category: CsvKeywordCategory;
  categoryLabel: string;
  pageKind: CsvKeywordPageKind;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  h1: string;
  heroIntro: string[];
  overviewHeading: string;
  overviewParagraphs: string[];
  topicsHeading: string;
  topics: CsvKeywordPageTopic[];
  exampleBox?: CsvKeywordPageExampleBox;
  stepsHeading: string;
  steps: Array<{ title: string; detail: string }>;
  integrityNote: string;
  faqs: CsvKeywordPageFaq[];
  relatedSlugs: string[];
  parentHub: { label: string; href: string; view: string };
  toolLink?: { label: string; href: string; view: string; desc: string };
}

export interface CompactKeywordSeed {
  slug: string;
  category: CsvKeywordCategory;
  pageKind: CsvKeywordPageKind;
  primaryKeyword: string;
  secondaryKeywords: string[];
  h1: string;
  eyebrow: string;
  heroLead: string;
  heroSupport: string;
  overviewLead: string;
  overviewSupport: string;
  topicsHeading?: string;
  topics: CsvKeywordPageTopic[];
  exampleBox?: CsvKeywordPageExampleBox;
  faqs: CsvKeywordPageFaq[];
  relatedSlugs: string[];
  parentHub: { label: string; href: string; view: string };
  toolLink?: { label: string; href: string; view: string; desc: string };
}

const CATEGORY_LABELS: Record<CsvKeywordCategory, string> = {
  homework: 'Homework Help',
  assignment: 'Assignment Guidance',
  coursework: 'Coursework & Class Support',
  'essay-tool': 'Essays, Dissertations & Free Tools',
  'writing-guide': 'Writing & Research Guides',
};

export function hydrateKeywordPage(seed: CompactKeywordSeed): CsvKeywordPageRecord {
  const path = `/${seed.slug}`;
  const isGuide = seed.pageKind === 'guide';
  const isTool = seed.pageKind === 'tool';

  const stepsHeading = isTool
    ? `How to Use Our ${seed.h1.split('&')[0].trim()} Ethically`
    : isGuide
      ? `How to Apply This Guide & Get 1-on-1 Feedback`
      : `How Our 1-on-1 Ethical ${CATEGORY_LABELS[seed.category]} Works`;

  const steps = isTool
    ? [
        {
          title: 'Paste Your Draft or Problem Locally',
          detail: `Launch the free browser-based workspace with zero sign-up walls—your text stays private on your device while you run ${seed.primaryKeyword} checks.`,
        },
        {
          title: 'Inspect Highlighted Improvements & Explanations',
          detail: `Review real-time diagnostics, structural notes, and originality metrics so you understand why each revision strengthens academic clarity.`,
        },
        {
          title: 'Optional 1-on-1 Human Mentor Review',
          detail: `Before final submission, pair automated checks with a vetted university tutor for line-by-line citation accuracy and rubric feedback.`,
        },
      ]
    : isGuide
      ? [
          {
            title: 'Map Your Prompt to the Core Structure',
            detail: `Use the ${seed.primaryKeyword} checklist and annotated breakdown above to plan your thesis, topic sentences, and scholarly evidence before drafting.`,
          },
          {
            title: 'Draft in Your Own Authentic Academic Voice',
            detail: `Write each paragraph clearly, verify smooth transitions, and attribute every concept using APA 7th, MLA 9th, Harvard, or Chicago referencing.`,
          },
          {
            title: 'Book a 1-on-1 Editing & Citation Walkthrough',
            detail: `Upload your draft to receive Turnitin-safe structural critique, grammar refinement, and rubric alignment from a vetted subject mentor.`,
          },
        ]
      : [
          {
            title: 'Share Your Prompt, Rubric & Deadline',
            detail: `Tell us your exact ${seed.primaryKeyword} topic, course level, and upcoming due date using the quick form above—no upfront commitment required.`,
          },
          {
            title: 'Match With a Vetted Subject Specialist',
            detail: `We pair you with a verified Master’s or PhD tutor experienced in ${seed.secondaryKeywords.slice(0, 2).join(' and ')} aligned to your local university syllabus.`,
          },
          {
            title: 'Learn Step by Step & Submit Confidently',
            detail: `Work through interactive whiteboard explanations, worked examples, and rubric outlines so every equation, line of code, or paragraph you submit is 100% yours.`,
          },
        ];

  const integrityNote = isGuide
    ? `Educational Resource & Academic Integrity: This ${seed.primaryKeyword} guide is built to strengthen independent university writing and research mastery—100% aligned with institutional honor codes.`
    : `100% Turnitin-Safe & University Honor-Code Compliant: We provide ethical 1-on-1 tutoring, rubric breakdowns, debugging walkthroughs, and developmental editing—never ghostwriting or academic misconduct.`;

  const seoTitle = `${seed.h1} | University Tutors`;
  const seoDescription = `${seed.heroLead} ${seed.heroSupport}`.slice(0, 160).trim();

  return {
    slug: seed.slug,
    path,
    category: seed.category,
    categoryLabel: CATEGORY_LABELS[seed.category],
    pageKind: seed.pageKind,
    primaryKeyword: seed.primaryKeyword,
    secondaryKeywords: seed.secondaryKeywords,
    seoTitle,
    seoDescription,
    eyebrow: seed.eyebrow,
    h1: seed.h1,
    heroIntro: [seed.heroLead, seed.heroSupport],
    overviewHeading: isGuide
      ? `Understanding ${seed.h1.split(':')[0].trim()}`
      : isTool
        ? `Why Students Use Our ${seed.h1.split('&')[0].trim()}`
        : `What You Get With Our ${seed.h1.split('&')[0].trim()}`,
    overviewParagraphs: [seed.overviewLead, seed.overviewSupport],
    topicsHeading:
      seed.topicsHeading ||
      (isGuide
        ? `Key Elements, Rules & Examples Covered`
        : isTool
          ? `Core Features Included Free in Your Browser`
          : `Core Topics, Formats & Deliverables Covered`),
    topics: seed.topics,
    exampleBox: seed.exampleBox,
    stepsHeading,
    steps,
    integrityNote,
    faqs: seed.faqs,
    relatedSlugs: seed.relatedSlugs,
    parentHub: seed.parentHub,
    toolLink: seed.toolLink,
  };
}
