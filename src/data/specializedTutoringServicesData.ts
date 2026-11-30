import {
  ALL_COUNTRY_SLUGS,
  SUPPORTED_COUNTRIES,
  SUPPORTED_COUNTRIES_BY_SLUG,
  SupportedCountryConfig,
} from './supportedCountries';
import type { RegionalSeoKeywordClusters } from '../components/RegionalSeoKeywordsSection';

export type SpecializedServiceCategory = 'assignment-guidance' | 'coursework-tutoring' | 'writing-tutoring';

export interface SpecializedServicePageData {
  slug: string; // e.g. 'assignment-guidance-germany' or 'assignment-guidance'
  category: SpecializedServiceCategory;
  countrySlug?: string;
  countryName: string;
  flagEmoji: string;
  url: string;
  path: string;
  seoTitle: string;
  h1: string;
  badge: string;
  summary: string;
  targetKeywords: string[];
  currencyCode?: string;
  hourlyRateDisplay?: string;
  localLanguage?: string;
  bilingualSupportNote?: string;
  seoKeywords: RegionalSeoKeywordClusters;
  features: {
    title: string;
    description: string;
    iconName?: string;
  }[];
  curriculumDisciplines: string[];
  learningMethodology: {
    step: string;
    title: string;
    desc: string;
  }[];
  ethicalGuidanceNotice: string;
  parentCountryHub?: {
    name: string;
    path: string;
    slug: string;
  };
  siblingServices: {
    name: string;
    path: string;
    category: SpecializedServiceCategory;
    desc: string;
  }[];
  countryExpansions: {
    name: string;
    flag: string;
    path: string;
    slug: string;
  }[];
  faqs: {
    q: string;
    a: string;
  }[];
}

export const COUNTRIES_CONFIG: Record<
  string,
  {
    name: string;
    flag: string;
    demonym: string;
    educationSystem: string;
    keyInstitutions: string;
    currencyCode: string;
    hourlyRateDisplay: string;
    localLanguage: string;
    bilingualSupportNote: string;
    referencingStyles: string;
    timezoneNote: string;
    academicFormats: string[];
  }
> = SUPPORTED_COUNTRIES.reduce(
  (acc, c: SupportedCountryConfig) => {
    acc[c.slug] = {
      name: c.name,
      flag: c.flag,
      demonym: c.demonym,
      educationSystem: c.educationSystem,
      keyInstitutions: c.keyInstitutions,
      currencyCode: c.currencyCode,
      hourlyRateDisplay: c.hourlyRateDisplay,
      localLanguage: c.localLanguage,
      bilingualSupportNote: c.bilingualSupportNote,
      referencingStyles: c.referencingStyles,
      timezoneNote: c.timezoneNote,
      academicFormats: c.academicFormats,
    };
    return acc;
  },
  {} as Record<
    string,
    {
      name: string;
      flag: string;
      demonym: string;
      educationSystem: string;
      keyInstitutions: string;
      currencyCode: string;
      hourlyRateDisplay: string;
      localLanguage: string;
      bilingualSupportNote: string;
      referencingStyles: string;
      timezoneNote: string;
      academicFormats: string[];
    }
  >
);

export const CORE_SERVICE_CONFIGS: Record<
  SpecializedServiceCategory,
  {
    name: string;
    slugBase: string;
    defaultTitle: string;
    defaultH1: string;
    targetKeywords: string[];
    description: string;
  }
> = {
  'assignment-guidance': {
    name: 'Assignment Guidance',
    slugBase: 'assignment-guidance',
    defaultTitle: 'Assignment Guidance & Academic Planning Tutors | 1-on-1 Support',
    defaultH1: '1-on-1 Academic Assignment Guidance & Planning Support',
    targetKeywords: [
      'assignment guidance',
      'assignment help',
      'assignment support',
      'assignment planning',
      'academic assignment guidance',
    ],
    description:
      'Personalized 1-on-1 assignment guidance, rubric deconstruction, problem-solving derivation, and structured planning sessions with top-tier university mentors.',
  },
  'coursework-tutoring': {
    name: 'Coursework Tutoring',
    slugBase: 'coursework-tutoring',
    defaultTitle: 'Coursework Tutoring | Expert University Coursework Tutors',
    defaultH1: '1-on-1 University & High School Coursework Tutoring',
    targetKeywords: [
      'coursework tutor',
      'coursework tutoring',
      'university coursework support',
      'online coursework tutor',
    ],
    description:
      'Comprehensive 1-on-1 coursework mentoring covering STEM problem sets, lab report methodologies, coding modules, business case studies, and continuous assessment.',
  },
  'writing-tutoring': {
    name: 'Writing Tutoring',
    slugBase: 'writing-tutoring',
    defaultTitle: 'Academic Writing Tutor | Essay & Research Paper Tutoring',
    defaultH1: '1-on-1 Academic Essay & Research Writing Tutoring',
    targetKeywords: [
      'writing tutor',
      'academic writing tutor',
      'essay writing tutor',
      'university writing support',
    ],
    description:
      'Expert 1-on-1 academic writing guidance covering thesis development, critical arguments, citation styles (APA, MLA, Harvard, Chicago, OSCOLA), and structural revision.',
  },
};

interface CountryCategoryCopyOverride {
  seoTitle?: string;
  h1?: string;
  summary: string;
  extraFeature?: { title: string; description: string; iconName?: string };
  seoKeywords: RegionalSeoKeywordClusters;
}

/**
 * Genuinely distinct, country- and category-specific editorial summaries & keyword clusters
 * for all 8 Batch 1 countries so no page reads like a template find-and-replace.
 */
const BATCH1_CATEGORY_COPY: Record<
  string,
  Record<SpecializedServiceCategory, CountryCategoryCopyOverride>
> = {
  germany: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Germany | Hausarbeit & ECTS Planning Tutors',
      h1: '1-on-1 University Assignment Guidance in Germany',
      summary:
        'Decode demanding German university briefs—from TU9 quantitative Übungsblätter and Informatik labs to multi-source Hausarbeit prompts at TUM, LMU, RWTH Aachen, and Heidelberg. Our vetted postgraduate mentors help you map ECTS milestones, verify derivations, and structure arguments in CET/CEST from €30 EUR/hr, with full freedom to share briefs or discuss concepts in English or German.',
      extraFeature: {
        title: 'Hausarbeit & Übungsblätter Prompt Breakdown',
        description:
          'Translate dense German Lehrstuhl (chair) requirements into step-by-step analytical outlines and verifiable mathematical proofs.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Germany',
          'Hausarbeit help Germany',
          'TUM assignment tutor',
          'RWTH Aachen problem set tutor',
          'ECTS assignment coaching',
        ],
        longTail: [
          'ethical 1-on-1 Hausarbeit planning and rubric breakdown for German universities',
          'how to solve TU9 Übungsblätter engineering and calculus assignments with a live mentor',
          'bilingual English and German assignment guidance priced in EUR for international students',
        ],
        lsi: [
          'Hausarbeit outline',
          'Übungsblätter derivations',
          'Bologna ECTS assessment',
          '1.0 German grading rubric',
          'Lehrstuhl guidelines',
          'TU9 STEM mentorship',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Germany | Bologna ECTS & STEM Module Tutors',
      h1: '1-on-1 Bologna ECTS Coursework Tutoring in Germany',
      summary:
        'Stay ahead of cumulative winter and summer semester assessments across Germany’s Excellence Universities and Fachhochschulen. Whether you are balancing Höhere Mathematik tutorials, mechanical engineering labs at RWTH Aachen, or econometrics modules in Berlin and Frankfurt, our mentors deliver weekly 1-on-1 ECTS coaching from €30 EUR/hr—allowing you to discuss tricky concepts in English or German.',
      extraFeature: {
        title: 'Semester-Long ECTS & Klausur Readiness',
        description:
          'Pair weekly tutorial sheet coaching with systematic Klausur (final exam) past-paper drills aligned to German university mark schemes.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Germany',
          'ECTS module tutor Germany',
          'German university STEM tutor',
          'Klausur exam prep Germany',
          'English-taught degree tutor Germany',
        ],
        longTail: [
          'weekly 1-on-1 Bologna ECTS coursework tutoring for TUM and LMU Munich students',
          'Höhere Mathematik and Python coursework coaching in CET/CEST time zone',
          'structured semester coursework mentorship in EUR for English-taught Master’s degrees in Germany',
        ],
        lsi: [
          'Wintersemester coursework',
          'Klausur exam strategy',
          'TU9 engineering tutorials',
          'Fachhochschule applied labs',
          'econometrics R and Stata',
          'German ECTS credit tracks',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Germany | Hausarbeit, Bachelorarbeit & Thesis',
      h1: '1-on-1 Academic Writing & Thesis Tutoring in Germany',
      summary:
        'Elevate your English academic writing for a Hausarbeit, Seminararbeit, Exposé, Bachelorarbeit, or Masterarbeit at German research universities. Our doctoral writing mentors coach you on research question formulation, critical literature synthesis, and exact APA 7th, Harvard, IEEE, or DIN ISO 690 referencing from €30 EUR/hr—while letting you discuss source material in either English or German.',
      extraFeature: {
        title: 'Exposé, Bachelorarbeit & Masterarbeit Coaching',
        description:
          'Refine your Forschungsfrage (research question), empirical chapter flow, and academic register without compromising authentic student authorship.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Germany',
          'Bachelorarbeit writing coach',
          'Masterarbeit mentor English',
          'Hausarbeit editing guidance',
          'DIN ISO 690 citation tutor',
        ],
        longTail: [
          '1-on-1 English academic writing tutor for Bachelorarbeit and Masterarbeit in Germany',
          'how to structure an Exposé and Hausarbeit for Humboldt and Heidelberg universities',
          'APA 7th and DIN ISO 690 referencing workshops priced in EUR for students in Germany',
        ],
        lsi: [
          'Bachelorarbeit methodology',
          'Masterarbeit literature review',
          'Forschungsfrage framing',
          'Seminararbeit register',
          'DIN ISO 690 bibliography',
          'Deutsche Zitierweise comparison',
        ],
      },
    },
  },

  france: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance France | Grandes Écoles & LMD Planning Tutors',
      h1: '1-on-1 University Assignment Guidance in France',
      summary:
        'Navigate high-stakes business cases, econometric problem sets, and policy briefs across HEC Paris, ESSEC, Sciences Po, Sorbonne, and Université Paris-Saclay. Our vetted mentors unpack French LMD and Grande École marking rubrics step by step in CET/CEST from €30 EUR/hr—and you can share assignment briefs or clarify questions in either English or French.',
      extraFeature: {
        title: 'Grande École Case & Note de Synthèse Structuring',
        description:
          'Deconstruct multi-document policy dossiers and corporate strategy briefs into sharp, rubric-aligned analytical frameworks.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance France',
          'Grandes Écoles assignment tutor',
          'HEC and ESSEC case tutor',
          'Sciences Po essay planning',
          'Paris university mentor',
        ],
        longTail: [
          '1-on-1 assignment planning for English-taught MiM and MSc programs in Paris',
          'ethical corporate finance and strategy case guidance for HEC and ESSEC students',
          'bilingual English and French assignment brief coaching priced in EUR across France',
        ],
        lsi: [
          'Note de Synthèse',
          'Grandes Écoles rubrics',
          '20-point grading criteria',
          'Sciences Po policy memos',
          'LMD credit assignments',
          'quantitative case modeling',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring France | MiM, MSc, Engineering & LMD Tutors',
      h1: '1-on-1 University Coursework Tutoring in France',
      summary:
        'Build steady mastery across intensive French semester modules—from quantitative finance, corporate valuation, and data science in Parisian business schools to applied mathematics and systems engineering at Polytechnique, Centrale, and Grenoble INP. Live 1-on-1 sessions start from €30 EUR/hr in Paris time, with seamless bilingual English/French concept discussion.',
      extraFeature: {
        title: 'Quantitative Finance & Engineering Module Mastery',
        description:
          'Work through live financial modeling, stochastic calculus, Python/R labs, and LMD continuous assessments (contrôle continu).',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring France',
          'MiM and MBA coursework tutor Paris',
          'Sciences Po coursework help',
          'French LMD university tutor',
          'engineering coursework France',
        ],
        longTail: [
          'weekly 1-on-1 quantitative finance and econometrics coursework tutoring in Paris',
          'contrôle continu STEM and data science coaching for English-taught degrees in France',
          'live Grande École business analytics and strategy coursework mentorship in EUR',
        ],
        lsi: [
          'contrôle continu prep',
          'Grandes Écoles MSc modules',
          'HEC corporate valuation',
          'Polytechnique applied math',
          'LMD ECTS semesters',
          'Python and Stata labs',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor France | Mémoire de Master & Essay Coaching',
      h1: '1-on-1 Academic Writing & Mémoire Tutoring in France',
      summary:
        'Master the clarity, problematization (problématique), and critical depth expected in English-medium essays, Rapport de Stage reports, and Mémoire de Master dissertations across France. Our published academic writing tutors coach thesis synthesis, argumentation flow, and APA/Chicago/Sciences Po referencing from €30 EUR/hr—welcoming discussions in English or French.',
      extraFeature: {
        title: 'Mémoire de Master & Problématique Coaching',
        description:
          'Bridge French dialectical rigor with crisp English academic prose for MiM, MSc, and Sciences Po research dissertations.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor France',
          'Mémoire de Master writing coach',
          'English essay tutor Paris',
          'Sciences Po writing mentor',
          'Rapport de Stage coaching',
        ],
        longTail: [
          '1-on-1 English Mémoire de Master writing and methodology coaching in France',
          'how to sharpen your problématique and literature review for HEC and Sciences Po',
          'APA 7th and Chicago academic writing mentorship priced in EUR in Paris time',
        ],
        lsi: [
          'Mémoire de Master',
          'problématique development',
          'Rapport de Stage structure',
          'Sciences Po citation style',
          'critical literature synthesis',
          'mention Très Bien prose',
        ],
      },
    },
  },

  netherlands: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Netherlands | WO, HBO & ECTS Planning Tutors',
      h1: '1-on-1 University Assignment Guidance in the Netherlands',
      summary:
        'Keep pace with compressed 7-week Dutch ECTS blocks and rigorous WO/HBO assessment briefs at UvA, TU Delft, Erasmus University Rotterdam, Leiden, Utrecht, and Groningen. Our vetted mentors guide you through assignment deconstruction, econometric/engineering derivations, and empirical study planning from €30 EUR/hr in CET/CEST—with bilingual English or Dutch brief discussion.',
      extraFeature: {
        title: 'Fast-Turnaround 7-Week ECTS Block Planning',
        description:
          'Break high-weight block papers and PBL group deliverables into actionable weekly milestones before exam week hits.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Netherlands',
          'UvA and TU Delft assignment tutor',
          'Dutch ECTS paper planning',
          'HBO assignment coaching',
          'Erasmus Rotterdam tutor',
        ],
        longTail: [
          'ethical 1-on-1 assignment planning for 7-week Dutch ECTS university blocks in EUR',
          'bilingual English and Dutch brief analysis for UvA, Leiden, and Utrecht students',
          'quantitative econometrics and engineering problem-set guidance for TU Delft and EUR',
        ],
        lsi: [
          '7-week ECTS blocks',
          'Dutch 1-10 grading scale',
          'WO assignment rubrics',
          'HBO Praktijkgericht Onderzoek',
          'Maastricht PBL briefs',
          'APA 7th empirical design',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Netherlands | ECTS, BSA & STEM Module Tutors',
      h1: '1-on-1 ECTS Coursework Tutoring in the Netherlands',
      summary:
        'Protect your first-year BSA (Bindend Studieadvies) credits and raise your 1–10 grade average across Dutch WO and HBO programs. From TU Delft aerospace and electrical engineering labs to RSM finance, UvA psychology statistics (SPSS/R), and Maastricht PBL tutorials, our subject mentors deliver structured weekly coaching from €30 EUR/hr—supporting both English and Dutch course materials.',
      extraFeature: {
        title: 'BSA Credit Protection & Resit (Herkansing) Strategy',
        description:
          'Target weak block modules early with focused tutorial walkthroughs and structured past-exam coaching ahead of resits.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Netherlands',
          'BSA exam tutor Netherlands',
          'TU Delft coursework tutor',
          'SPSS and R tutor Amsterdam',
          'Dutch WO coursework support',
        ],
        longTail: [
          'weekly 1-on-1 ECTS coursework tutoring to pass Dutch Binding Study Advice BSA',
          'live TU Delft engineering and Erasmus RSM econometrics coursework coaching in EUR',
          'SPSS, R, and Stata statistics coursework support for Dutch psychology and business degrees',
        ],
        lsi: [
          'Bindend Studieadvies BSA',
          'Herkansing exam coaching',
          'WO research university modules',
          'PBL Problem-Based Learning',
          'SPSS and R quantitative labs',
          'Dutch ECTS continuous assessment',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Netherlands | WO & HBO Thesis Coaching',
      h1: '1-on-1 Academic Writing & Thesis Tutoring in the Netherlands',
      summary:
        'Produce clear, publication-grade English academic writing for WO Bachelor/Master theses, pre-Master research proposals, and HBO Praktijkgericht Onderzoek across the Netherlands. Our doctoral writing mentors coach empirical structure, critical synthesis, and strict APA 7th or Dutch legal referencing from €30 EUR/hr—with seamless English or Dutch concept discussions.',
      extraFeature: {
        title: 'WO Thesis & Empirical Research Reporting',
        description:
          'Sharpen theoretical frameworks, hypotheses, SPSS/R results reporting, and academic tone aligned to Dutch university rubrics.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Netherlands',
          'WO thesis writing coach',
          'APA 7th tutor Amsterdam',
          'HBO scriptie English mentor',
          'academic writing coach Rotterdam',
        ],
        longTail: [
          '1-on-1 English WO Bachelor and Master thesis writing coaching in the Netherlands',
          'how to report SPSS and R empirical findings in APA 7th for Dutch universities',
          'ethical literature review and thesis defense coaching priced in EUR in CET/CEST',
        ],
        lsi: [
          'WO Bachelor thesis',
          'HBO applied research thesis',
          'APA 7th results reporting',
          'Leidraad voor Juridische Auteurs',
          'pre-Master research proposal',
          'critical academic cohesion',
        ],
      },
    },
  },

  'saudi-arabia': {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Saudi Arabia | KAUST, KFUPM & Vision 2030 Tutors',
      h1: '1-on-1 University Assignment Guidance in Saudi Arabia',
      summary:
        'Receive ethical, rubric-focused 1-on-1 assignment planning for Saudi Arabia’s top English-medium degrees at KAUST, KFUPM, King Saud University (KSU), King Abdulaziz University (KAU), Alfaisal University, and Prince Sultan University. Working in Arabia Standard Time (UTC+3) from 120 SAR/hr, our mentors break down engineering labs, Vision 2030 strategy briefs, and medical case reports—and you can share prompts or discuss questions in English or Arabic.',
      extraFeature: {
        title: 'Engineering, Medical & Vision 2030 Brief Coaching',
        description:
          'Master technical MATLAB/Python problem sets, clinical literature analyses, and executive finance cases with clear milestone roadmaps.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Saudi Arabia',
          'KFUPM assignment tutor',
          'Riyadh university assignment help',
          'Jeddah academic planning tutor',
          'KAUST research assignment mentor',
        ],
        longTail: [
          'ethical 1-on-1 engineering and STEM assignment guidance for KFUPM and KAUST in SAR',
          'bilingual English and Arabic assignment brief planning for Riyadh and Jeddah universities',
          'Vision 2030 business, finance, and medical assignment coaching in Arabia Standard Time',
        ],
        lsi: [
          'Saudi 5.0 GPA standards',
          'KFUPM MATLAB and STEM labs',
          'Vision 2030 strategy briefs',
          'Alfaisal medical case studies',
          'IEEE and APA 7th rubrics',
          'honor-code compliant coaching',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Saudi Arabia | PYP, STEM & MBA Module Tutors',
      h1: '1-on-1 University Coursework Tutoring in Saudi Arabia',
      summary:
        'Build consistent high-GPA momentum across Preparatory Year (PYP) STEM courses, petroleum and computer engineering modules, clinical health sciences, and Vision 2030 MBA curricula in Riyadh, Jeddah, Dhahran, and Dammam. Live interactive whiteboard sessions start from 120 SAR/hr in AST, allowing students to discuss challenging derivations in either English or Arabic.',
      extraFeature: {
        title: 'Preparatory Year (PYP) to Senior Capstone Continuity',
        description:
          'Stay ahead of weekly quizzes, lab reports, and midterm exams across Saudi Arabia’s credit-hour semester calendar.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Saudi Arabia',
          'PYP math and physics tutor KSA',
          'KFUPM engineering coursework',
          'Riyadh MBA coursework tutor',
          'Alfaisal medical coursework help',
        ],
        longTail: [
          'weekly 1-on-1 Preparatory Year calculus and physics coursework tutoring in Saudi Arabia',
          'live petroleum, chemical, and computer engineering coursework support priced in SAR',
          'bilingual English and Arabic university coursework mentorship in Riyadh and Dhahran',
        ],
        lsi: [
          'Preparatory Year Program PYP',
          'ABET engineering coursework',
          'Saudi credit-hour GPA',
          'KSU and KAU STEM labs',
          'Vision 2030 finance modules',
          'Arabia Standard Time tutoring',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Saudi Arabia | Capstone, IEEE & APA Coaching',
      h1: '1-on-1 Academic Writing & Research Tutoring in Saudi Arabia',
      summary:
        'Strengthen your academic English for senior graduation capstones, IEEE technical reports, Vancouver medical literature reviews, and postgraduate theses at Saudi universities and international scholarship programs. Our doctoral writing specialists coach clarity, argument depth, and citation accuracy from 120 SAR/hr—welcoming discussions in English or Arabic.',
      extraFeature: {
        title: 'Capstone Reports, IEEE Technical Writing & Scholarship Essays',
        description:
          'Polish English academic register, empirical methodology sections, and strict APA 7th, IEEE, or Vancouver citations.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Saudi Arabia',
          'graduation capstone coach KSA',
          'IEEE technical writing Saudi Arabia',
          'APA 7th tutor Riyadh',
          'English academic writing Jeddah',
        ],
        longTail: [
          '1-on-1 English academic writing tutor for Saudi university senior capstones in SAR',
          'bilingual English and Arabic research paper and Vancouver medical writing coaching',
          'ethical IEEE and APA 7th thesis mentorship for KAUST, KFUPM, and Alfaisal students',
        ],
        lsi: [
          'senior graduation capstone',
          'IEEE engineering format',
          'Vancouver medical citations',
          'APA 7th literature review',
          'Custodian scholarship essays',
          'English-medium research prose',
        ],
      },
    },
  },

  qatar: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Qatar | Education City & Qatar University Tutors',
      h1: '1-on-1 University Assignment Guidance in Qatar',
      summary:
        'Tackle demanding US and UK home-campus assignment briefs across Doha’s Education City—including CMU-Q, Georgetown Qatar (GU-Q), Texas A&M Qatar, Northwestern Qatar, and WCM-Q—plus Qatar University and HBKU. Live 1-on-1 planning and problem-solving sessions start from 115 QAR/hr in AST, and students can upload prompts or discuss problems in English or Arabic.',
      extraFeature: {
        title: 'Education City Home-Campus Rubric Alignment',
        description:
          'Calibrate policy memos, computer science specs, and engineering briefs directly to strict US/UK branch-campus grading rubrics.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Qatar',
          'Education City assignment tutor',
          'Doha university planning mentor',
          'CMU-Q and GU-Q assignment help',
          'Qatar University tutor',
        ],
        longTail: [
          'ethical 1-on-1 assignment guidance for Education City branch campuses in Doha priced in QAR',
          'bilingual English and Arabic rubric analysis for Georgetown Qatar and Qatar University',
          'computer science, finance, and chemical engineering assignment planning in AST time zone',
        ],
        lsi: [
          'Education City Doha rubrics',
          'Georgetown policy briefs',
          'CMU-Q coding specifications',
          'TAMUQ engineering design',
          'HBKU graduate research',
          'IB Internal Assessments Doha',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Qatar | Doha Branch Campus & IB Module Tutors',
      h1: '1-on-1 University Coursework Tutoring in Qatar',
      summary:
        'Stay ahead of weekly problem sets, laboratory write-ups, quantitative economics tutorials, and seminar assessments at Education City, Qatar University, and Doha’s leading IB and British international schools. Our vetted mentors deliver structured weekly coaching from 115 QAR/hr in Doha time, with open English or Arabic concept explanations.',
      extraFeature: {
        title: 'Continuous STEM, Finance & Policy Seminar Coaching',
        description:
          'Combine live whiteboard problem-solving with structured exam preparation tailored to US 4.0 GPA and IB 45-point standards.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Qatar',
          'Doha STEM coursework tutor',
          'Texas A&M Qatar tutor',
          'Qatar University coursework help',
          'IB coursework mentor Doha',
        ],
        longTail: [
          'weekly 1-on-1 engineering and computer science coursework tutoring in Doha priced in QAR',
          'pre-med biochemistry and statistics coursework coaching for Education City students',
          'bilingual English and Arabic seminar and lab coursework support in Arabia Standard Time',
        ],
        lsi: [
          '4.0 GPA branch campus modules',
          'WCM-Q pre-med sciences',
          'TAMUQ petroleum and chemical labs',
          'Qatar University honours',
          'IB HL SL coursework',
          'Doha evening tutoring slots',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Qatar | Education City, HBKU & Essay Coaching',
      h1: '1-on-1 Academic Writing & Research Tutoring in Qatar',
      summary:
        'Sharpen critical argumentation, diplomatic and policy writing, and research thesis structure for Georgetown Qatar, Northwestern Qatar, HBKU, Qatar University, and IB Extended Essays. Our doctoral writing mentors coach Chicago, APA 7th, MLA 9th, and Harvard formatting from 115 QAR/hr—welcoming discussions in either English or Arabic.',
      extraFeature: {
        title: 'International Relations, Media & HBKU Thesis Coaching',
        description:
          'Develop authoritative analytical prose, primary-source synthesis, and disciplined citation accuracy for high-band seminar papers.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Qatar',
          'Doha academic writing coach',
          'GU-Q essay writing tutor',
          'HBKU thesis mentor Qatar',
          'IB Extended Essay tutor Doha',
        ],
        longTail: [
          '1-on-1 English academic writing and Chicago citation tutoring for Georgetown Qatar in QAR',
          'bilingual English and Arabic thesis and literature review mentorship for HBKU students',
          'ethical IB Extended Essay and seminar paper revision coaching in Doha AST time',
        ],
        lsi: [
          'Chicago footnote citations',
          'international politics essays',
          'HBKU postgraduate thesis',
          'IB Extended Essay rubric',
          'MLA and APA 7th style',
          'critical policy argumentation',
        ],
      },
    },
  },

  kuwait: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Kuwait | KU, AUK, GUST & AUM Planning Tutors',
      h1: '1-on-1 University Assignment Guidance in Kuwait',
      summary:
        'Unpack complex engineering problem sets, AACSB business cases, and liberal arts briefs across Kuwait University (KU), AUK, GUST, Australian University (AU Kuwait), and AUM. Our vetted postgraduate mentors deliver ethical, step-by-step planning and concept verification in Arabia Standard Time from 9.5 KWD/hr—allowing students to share prompts or discuss concepts in English or Arabic.',
      extraFeature: {
        title: 'KU, AUK, GUST & AUM Rubric Deconstruction',
        description:
          'Translate syllabus learning outcomes into clear outlines, mathematical derivation steps, and verified source matrices.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Kuwait',
          'AUK and GUST assignment tutor',
          'Kuwait University assignment help',
          'AUM project guidance Kuwait',
          'Kuwait City academic tutor',
        ],
        longTail: [
          'ethical 1-on-1 assignment planning for Kuwait University, AUK, and GUST priced in KWD',
          'bilingual English and Arabic engineering and finance assignment guidance in Kuwait',
          'step-by-step calculus, Python, and accounting brief coaching in Arabia Standard Time',
        ],
        lsi: [
          '4.0 credit-hour rubrics',
          'ABET engineering briefs',
          'AACSB finance case analysis',
          'AUK liberal arts papers',
          'AUM graduation capstones',
          'Kuwait academic integrity',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Kuwait | Engineering, Finance & IGCSE Tutors',
      h1: '1-on-1 University Coursework Tutoring in Kuwait',
      summary:
        'Build steady mastery across Kuwait’s credit-hour university modules—from petroleum and civil engineering at KU and AUM to corporate finance, accounting, and computer science at GUST and AUK. Interactive 1-on-1 whiteboard sessions run in AST evening and weekend slots from 9.5 KWD/hr, with seamless English or Arabic discussion.',
      extraFeature: {
        title: 'ABET Engineering & AACSB Business Weekly Tracks',
        description:
          'Stay on top of weekly quizzes, laboratory calculations, database coding projects, and midterm exam revisions.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Kuwait',
          'Kuwait engineering coursework tutor',
          'GUST finance coursework help',
          'AUK computer science tutor',
          'IGCSE and IB coursework Kuwait',
        ],
        longTail: [
          'weekly 1-on-1 petroleum and electrical engineering coursework tutoring in Kuwait in KWD',
          'corporate finance, accounting, and statistics coursework mentorship for GUST and AUK',
          'bilingual English and Arabic university coursework coaching in Kuwait City and Salmiya',
        ],
        lsi: [
          'petroleum engineering labs',
          'AACSB accounting modules',
          'Java Python SQL projects',
          'KU midterm exam prep',
          'AU Kuwait diploma to degree',
          'Arabia Standard Time slots',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Kuwait | University Essays & Capstone Coaching',
      h1: '1-on-1 Academic Writing & Essay Tutoring in Kuwait',
      summary:
        'Strengthen your English academic writing, critical thesis structure, and APA 7th, MLA 9th, Harvard, or IEEE citation precision for university essays and senior graduation capstones across Kuwait. Live 1-on-1 writing mentorship starts from 9.5 KWD/hr—and students can discuss outlines and source ideas in either English or Arabic.',
      extraFeature: {
        title: 'English Academic Register & Capstone Structure Coaching',
        description:
          'Bridge conceptual fluency into polished, logically structured university essays and senior capstone reports.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Kuwait',
          'academic writing coach Kuwait City',
          'AUK essay writing tutor',
          'capstone writing mentor Kuwait',
          'APA 7th citation tutor Kuwait',
        ],
        longTail: [
          '1-on-1 English essay and research paper writing tutoring for AUK and GUST in KWD',
          'bilingual English and Arabic graduation capstone coaching for Kuwait universities',
          'ethical APA 7th and MLA 9th citation and argument structure mentorship in Kuwait',
        ],
        lsi: [
          'senior capstone dissertation',
          'APA 7th and MLA 9th',
          'liberal arts argumentation',
          'academic register refinement',
          'literature synthesis matrix',
          'Kuwait scholarship essays',
        ],
      },
    },
  },

  malaysia: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Malaysia | UM, Monash, Nottingham & FYP Tutors',
      h1: '1-on-1 University Assignment Guidance in Malaysia',
      summary:
        'Navigate both Malaysian Qualifications Framework (MQF) rubrics and UK/Australian branch-campus assessment criteria at Universiti Malaya (UM), Monash University Malaysia, University of Nottingham Malaysia, Taylor’s, Sunway, UTM, and USM. Our mentors provide ethical 1-on-1 brief deconstruction and problem-solving from RM 110 MYR/hr in MYT—welcoming discussions in English or Malay.',
      extraFeature: {
        title: 'UK/Australian Branch & MQF Rubric Calibration',
        description:
          'Align outlines, quantitative derivations, and analytical frameworks directly to High Distinction / First-Class marking descriptors.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Malaysia',
          'Monash Malaysia assignment tutor',
          'Nottingham Malaysia assignment help',
          'UM and UTM assignment coach',
          'FYP planning tutor Malaysia',
        ],
        longTail: [
          'ethical 1-on-1 assignment planning for Monash Malaysia and Sunway University in MYR',
          'bilingual English and Bahasa Melayu brief breakdown for Kuala Lumpur and Penang students',
          'UK and Australian twinning degree rubric coaching in Malaysia Time MYT',
        ],
        lsi: [
          'MQF CGPA 4.0 criteria',
          'High Distinction Australian rubric',
          'UK First-Class descriptors',
          'Final Year Project FYP',
          'Taylor’s and Sunway modules',
          'ethical academic mentorship',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Malaysia | STEM, Finance & Twinning Tutors',
      h1: '1-on-1 University Coursework Tutoring in Malaysia',
      summary:
        'Master continuous coursework, engineering laboratories, actuarial mathematics, ACCA accounting, and SPSS/Python analytics across Malaysia’s public universities and UK/Australian twinning programs. Weekly 1-on-1 coaching runs in Malaysia Time (UTC+8) from RM 110 MYR/hr, with flexible English or Bahasa Melayu explanations.',
      extraFeature: {
        title: 'Actuarial, Engineering & Twinning Continuous Assessment',
        description:
          'Build consistent exam and lab mastery across semester coursework, coding deliverables, and quantitative finance modules.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Malaysia',
          'Kuala Lumpur coursework tutor',
          'engineering coursework Malaysia',
          'actuarial and finance tutor MY',
          'A-Level and AUSMAT tutor Malaysia',
        ],
        longTail: [
          'weekly 1-on-1 university engineering and computer science coursework tutoring in MYR',
          'SPSS, R, and Python coursework support for Monash Malaysia and UM students',
          'UK and Australian twinning degree continuous assessment coaching in Malaysia Time MYT',
        ],
        lsi: [
          'UK Australian twinning tracks',
          'actuarial mathematics labs',
          'ACCA finance case studies',
          'AUSMAT and A-Level prep',
          'SPSS quantitative analysis',
          'MYT evening tutoring slots',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Malaysia | FYP, Honours Thesis & Essays',
      h1: '1-on-1 Academic Writing & FYP Thesis Tutoring in Malaysia',
      summary:
        'Elevate your Final Year Project (FYP), Honours dissertation, literature review, and critical university essays to top-band clarity across Malaysian public and international branch campuses. Our doctoral writing mentors coach APA 7th, Australian Harvard, UK Harvard, and IEEE referencing from RM 110 MYR/hr—supporting discussions in English or Malay.',
      extraFeature: {
        title: 'Final Year Project (FYP) & Honours Dissertation Mentorship',
        description:
          'Structure problem statements, systematic literature reviews, and empirical discussion chapters with authentic student authorship.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Malaysia',
          'FYP thesis writing coach Malaysia',
          'academic writing tutor KL',
          'Harvard and APA 7th tutor MY',
          'Honours dissertation mentor Malaysia',
        ],
        longTail: [
          '1-on-1 Final Year Project FYP writing and methodology coaching in Malaysia priced in MYR',
          'bilingual English and Malay academic writing and citation support for UM and Monash',
          'ethical Honours dissertation and literature synthesis coaching in Kuala Lumpur and Penang',
        ],
        lsi: [
          'Final Year Project chapters',
          'Australian Harvard style',
          'APA 7th literature synthesis',
          'IEEE technical reporting',
          'MQF Honours dissertation',
          'critical academic voice',
        ],
      },
    },
  },

  japan: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Japan | PEAK, G30, SILS & English Degree Tutors',
      h1: '1-on-1 University Assignment Guidance in Japan',
      summary:
        'Receive structured 1-on-1 assignment planning tailored specifically to Japan’s English-taught degree programs—including University of Tokyo (PEAK), Kyoto University (iUP), Waseda (SILS/FSE), Keio (PEARL/GIGA), Sophia (FLA), ICU, and Temple University Japan. Working in JST (UTC+9) from ¥4,500 JPY/hr, our mentors unpack complex prompts and quantitative sets while letting you share briefs or discuss ideas in English or Japanese.',
      extraFeature: {
        title: 'English-Taught G30 / PEAK Seminar & Problem-Set Planning',
        description:
          'Bridge high-level international seminar expectations with clear outlines, data analysis roadmaps, and rigorous source synthesis.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Japan',
          'Waseda SILS assignment tutor',
          'Keio PEARL assignment help',
          'UTokyo PEAK academic coach',
          'Tokyo English university tutor',
        ],
        longTail: [
          'ethical 1-on-1 assignment planning for Waseda SILS, Keio PEARL, and UTokyo PEAK in JPY',
          'bilingual English and Japanese assignment brief coaching for G30 university students',
          'econometrics, computer science, and policy assignment guidance in Japan Standard Time',
        ],
        lsi: [
          'Top Global University G30',
          'UTokyo PEAK seminar papers',
          'Waseda SILS rubrics',
          'Keio PEARL economics sets',
          'Sophia FLA essays',
          'Temple University Japan TUJ',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Japan | English-Taught STEM & Economics Tutors',
      h1: '1-on-1 University Coursework Tutoring in Japan',
      summary:
        'Build consistent mastery across English-taught STEM, robotics, econometrics, and international relations courses in Tokyo, Kyoto, Osaka, and Tsukuba—plus IB Diploma and AP coursework at Japan’s international schools. Interactive 1-on-1 sessions run in JST from ¥4,500 JPY/hr with bilingual English or Japanese conceptual clarification.',
      extraFeature: {
        title: 'G30 STEM, Econometrics & International School Tracks',
        description:
          'Work through live calculus, Python/R labs, quantitative trade modeling, and semester exam drills with vetted PhD mentors.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Japan',
          'Tokyo STEM coursework tutor',
          'Kyoto iUP coursework help',
          'econometrics tutor Japan',
          'IB and AP coursework Tokyo',
        ],
        longTail: [
          'weekly 1-on-1 English-taught STEM and economics coursework tutoring in Tokyo priced in JPY',
          'bilingual English and Japanese calculus, physics, and Python coursework support in JST',
          'IB Diploma and AP continuous assessment coaching for international schools in Japan',
        ],
        lsi: [
          'Japan Standard Time JST',
          'Kyoto iUP STEM modules',
          'Waseda FSE engineering',
          'Keio GIGA computing labs',
          'econometrics R and Stata',
          'international school IB HL',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Japan | English Thesis & Sotsugyo Ronbun Coach',
      h1: '1-on-1 Academic Writing & English Thesis Tutoring in Japan',
      summary:
        'Produce clear, publication-standard English prose for senior graduation theses (Sotsugyo Ronbun), graduate research proposals, and liberal arts seminar papers across Japan’s Top Global Universities. Our doctoral writing tutors coach argument structure, critical depth, and APA 7th, Chicago, MLA 9th, or IEEE formatting from ¥4,500 JPY/hr—with bilingual English or Japanese discussion.',
      extraFeature: {
        title: 'Senior Graduation Thesis (Sotsugyo Ronbun) Mentorship',
        description:
          'Develop sharp English thesis statements, cohesive literature reviews, and rigorous scholarly tone without losing your authentic voice.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Japan',
          'English thesis coach Tokyo',
          'Sotsugyo Ronbun English mentor',
          'Waseda essay writing tutor',
          'APA and Chicago tutor Japan',
        ],
        longTail: [
          '1-on-1 English graduation thesis Sotsugyo Ronbun writing mentorship in Japan priced in JPY',
          'bilingual English and Japanese academic writing coaching for Sophia FLA and ICU students',
          'ethical Chicago, MLA, and APA 7th research paper revision in Japan Standard Time',
        ],
        lsi: [
          'Sotsugyo Ronbun thesis',
          'English-medium seminar prose',
          'Chicago and APA 7th styles',
          'ICU senior thesis coaching',
          'East Asian studies citations',
          'graduate research proposals',
        ],
      },
    },
  },

  // ── BATCH 2 SPECIALIZED SERVICE OVERRIDES (7 COUNTRIES × 3 SERVICES) ─────
  spain: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Spain | IE, ESADE, UC3M & TFG Planning Tutors',
      h1: '1-on-1 Academic Assignment Guidance in Spain',
      summary:
        'Unpack Spanish Bologna Grado and Máster rubrics (0–10 ECTS grading), IE and ESADE strategy case briefs, and Trabajo de Fin de Grado (TFG) proposals with vetted PhD and Master’s mentors. Sessions run in CET/CEST from €28 EUR/hr—and students can upload assignment briefs or discuss concepts in either English or Spanish.',
      extraFeature: {
        title: 'TFG / TFM Blueprinting & Spanish ECTS Rubrics',
        description:
          'Decode 0–10 Spanish faculty marking matrices, formulate rigorous research questions, and structure milestones across Madrid, Barcelona, and Valencia programs.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Spain',
          'TFG planning mentor Madrid',
          'IE University assignment coach',
          'ESADE case study tutor',
          'UC3M rubric guidance Spain',
        ],
        longTail: [
          'ethical 1-on-1 TFG and TFM assignment planning in Spain priced in EUR',
          'bilingual English and Spanish assignment brief coaching for UC3M and UPF students',
          'IE University and ESADE quantitative case study rubric breakdown in CET',
        ],
        lsi: [
          'Trabajo de Fin de Grado TFG',
          'Trabajo de Fin de Máster TFM',
          'Spanish 0-10 ECTS grading',
          'IE and ESADE case rubrics',
          'APA 7th and Harvard styles',
          'Madrid and Barcelona campuses',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Spain | Econometrics, Finance & Engineering Tutors',
      h1: '1-on-1 University Coursework Tutoring in Spain',
      summary:
        'Stay ahead of continuous evaluation (evaluación continua), econometrics R/Stata labs, corporate finance models, and STEM ECTS modules across Spain’s English-taught and bilingual degrees. Interactive sessions run in CET/CEST from €28 EUR/hr with English or Spanish conceptual clarification.',
      extraFeature: {
        title: 'Evaluación Continua & Quantitative Lab Mastery',
        description:
          'Master weekly problem sets, corporate valuation sheets, and engineering derivations ahead of midterm and final Bologna exams.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Spain',
          'econometrics tutor Madrid',
          'ESADE finance coursework help',
          'UC3M STEM coursework tutor',
          'Barcelona IB and A-Level tutor',
        ],
        longTail: [
          '1-on-1 English-taught econometrics and corporate finance coursework tutoring in Spain in EUR',
          'bilingual English and Spanish continuous evaluation tutoring for UPF and Madrid degrees',
          'engineering calculus and Python lab coaching in Central European Time CET',
        ],
        lsi: [
          'evaluación continua ECTS',
          'R and Stata econometrics',
          'IE corporate finance labs',
          'UC3M engineering sets',
          'Barcelona international schools',
          'Madrid evening slots',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Spain | TFG, TFM & English Research Coach',
      h1: '1-on-1 Academic Writing & TFG/TFM Tutoring in Spain',
      summary:
        'Elevate your English academic prose for Trabajo de Fin de Grado (TFG), Trabajo de Fin de Máster (TFM), and bilingual seminar essays across Madrid, Barcelona, Valencia, and Seville. From €28 EUR/hr, doctoral writing tutors coach thesis clarity, critical synthesis, and APA 7th, Harvard, or Chicago formatting—with English or Spanish discussion.',
      extraFeature: {
        title: 'English TFG & TFM Thesis Structure Coaching',
        description:
          'Refine scholarly register, synthesize international literature without translation artefacts, and polish citations to distinction standard.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Spain',
          'English TFG writing coach',
          'TFM dissertation tutor Madrid',
          'IE and ESADE essay tutor',
          'APA and Chicago tutor Spain',
        ],
        longTail: [
          '1-on-1 English TFG and TFM academic writing mentorship in Spain priced in EUR',
          'bilingual English and Spanish essay structure and literature review coaching in Barcelona',
          'ethical APA 7th and Harvard citation revision for Spanish bilingual degrees',
        ],
        lsi: [
          'TFG literature review',
          'TFM empirical thesis prose',
          'bilingual English-Spanish degrees',
          'APA 7th and Chicago styles',
          'critical academic register',
          'ESADE executive reports',
        ],
      },
    },
  },

  italy: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Italy | Bocconi, Politecnico & Tesi di Laurea Planning',
      h1: '1-on-1 Academic Assignment Guidance in Italy',
      summary:
        'Decode complex English-taught Laurea Triennale and Magistrale briefs, Bocconi and LUISS analytical prompts, and Politecnico technical project specifications with vetted PhD mentors. Priced from €28 EUR/hr in CET/CEST—and students can share syllabi or discuss questions in either English or Italian.',
      extraFeature: {
        title: 'Laurea Triennale & Tesi di Laurea Blueprinting',
        description:
          'Structure persuasive research proposals, empirical hypotheses, and 110 e Lode capstone outlines aligned to Italian Bologna faculty expectations.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Italy',
          'Bocconi assignment coach',
          'Politecnico di Milano tutor',
          'Tesi di Laurea planning Italy',
          'LUISS coursework guidance Rome',
        ],
        longTail: [
          'ethical 1-on-1 Bocconi and LUISS assignment planning in Italy priced in EUR',
          'bilingual English and Italian tesi di laurea proposal mentorship in Milan and Rome',
          'Politecnico engineering and architecture project brief deconstruction in CET',
        ],
        lsi: [
          'Tesi di Laurea proposals',
          'Laurea Magistrale rubrics',
          '30 e Lode and 110L scale',
          'Bocconi Milan case studies',
          'Bologna ECTS standards',
          'APA and Chicago citations',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Italy | Esami Orali, Bocconi Finance & Politecnico STEM',
      h1: '1-on-1 University Coursework & Esami Orali Tutoring in Italy',
      summary:
        'Prepare confidently for rigorous Italian esami orali (oral exams), quantitative finance modules, econometrics, and Politecnico MATLAB/engineering problem sets. Live 1-on-1 sessions operate in CET/CEST from €28 EUR/hr with seamless English or Italian conceptual clarification.',
      extraFeature: {
        title: 'Esami Orali Concept & Viva Drill Coaching',
        description:
          'Rehearse articulating proofs, theoretical frameworks, and analytical arguments clearly under Italian oral examination questioning.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Italy',
          'Esami Orali prep tutor Italy',
          'Bocconi quantitative finance tutor',
          'Politecnico MATLAB STEM tutor',
          'Milan and Bologna exam coach',
        ],
        longTail: [
          '1-on-1 esami orali oral exam and quantitative finance coursework tutoring in Italy in EUR',
          'bilingual English and Italian MATLAB, calculus, and engineering tutoring for Politecnico',
          'Laurea Triennale econometrics and corporate finance mentoring in Milan and Rome',
        ],
        lsi: [
          'Esami Orali oral defense',
          'Politecnico di Milano STEM',
          'Bocconi derivatives and stats',
          'MATLAB and Python labs',
          'Italian 18-30L grading',
          'Bologna and Padua courses',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Italy | English Tesi di Laurea & Research Coach',
      h1: '1-on-1 Academic Writing & Tesi di Laurea Tutoring in Italy',
      summary:
        'Produce clear, scholarly English prose for your Tesi di Laurea (Triennale or Magistrale), LUISS policy papers, and graduate research manuscripts across Milan, Rome, Bologna, and Turin. From €28 EUR/hr, mentors refine argument cohesion, empirical reporting, and APA 7th, Chicago, or IEEE citations—with English or Italian discussion.',
      extraFeature: {
        title: 'English Tesi di Laurea Literature & Methodology Polish',
        description:
          'Turn Italian conceptual drafts into idiomatic, rigorous Academic English ready for Laurea Magistrale thesis committees.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Italy',
          'English Tesi di Laurea coach',
          'Bocconi thesis writing mentor',
          'LUISS essay tutor Rome',
          'academic English mentor Milan',
        ],
        longTail: [
          '1-on-1 English tesi di laurea academic writing mentorship in Italy priced in EUR',
          'bilingual English and Italian dissertation literature review coaching in Milan and Rome',
          'ethical Chicago, APA 7th, and IEEE paper revision for English-taught Italian degrees',
        ],
        lsi: [
          'Tesi di Laurea Magistrale',
          '110 e Lode thesis quality',
          'English-taught Italian degrees',
          'critical academic prose',
          'Chicago and APA 7th styles',
          'empirical methodology chapters',
        ],
      },
    },
  },

  bahrain: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Bahrain | UoB, RCSI Bahrain & BIBF Academic Support',
      h1: '1-on-1 Academic Assignment Guidance in Bahrain',
      summary:
        'Get ethical 1-on-1 rubric decoding, clinical/financial case structuring, and milestone planning tailored to University of Bahrain (UoB), RCSI Bahrain, BIBF, Ahlia, and Bahrain Polytechnic. Available in AST from 11 BHD/hr with 24/7 WhatsApp support—and students can share briefs or ask questions in either English or Arabic.',
      extraFeature: {
        title: 'RCSI Medical, BIBF Finance & BQA Rubric Alignment',
        description:
          'Break down UK-validated assessment criteria, clinical reflection models, and Problem-Based Learning (PBL) portfolios step by step.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Bahrain',
          'RCSI Bahrain assignment coach',
          'BIBF finance rubric tutor',
          'University of Bahrain tutor',
          'Manama academic mentor',
        ],
        longTail: [
          'ethical 1-on-1 RCSI Bahrain and BIBF assignment guidance priced in BHD',
          'bilingual English and Arabic assignment brief coaching in Manama and Muharraq',
          'Bahrain Polytechnic PBL portfolio and engineering rubric support in AST',
        ],
        lsi: [
          'Bahrain BQA academic standards',
          'RCSI Bahrain Vancouver style',
          'BIBF Islamic finance cases',
          'Bahrain Polytechnic PBL',
          '24/7 WhatsApp Gulf support',
          'Arabia Standard Time AST',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Bahrain | RCSI Medical, Finance & Engineering Tutors',
      h1: '1-on-1 University Coursework Tutoring in Bahrain',
      summary:
        'Master continuous assessment modules in anatomy, pharmacology, Islamic banking, ACCA accounting, engineering calculus, and IGCSE/A-Level/IB tracks across Manama, Riffa, and Muharraq. Live 1-on-1 coaching runs in AST from 11 BHD/hr with bilingual English or Arabic explanation and 24/7 WhatsApp scheduling.',
      extraFeature: {
        title: 'Medical Sciences, Islamic Finance & Engineering Labs',
        description:
          'Interactive whiteboard walkthroughs for quantitative finance models, clinical physiology, and ABET/BQA engineering problem sets.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Bahrain',
          'RCSI Bahrain physiology tutor',
          'Islamic finance tutor Manama',
          'UoB engineering coursework help',
          'IB and IGCSE tutor Bahrain',
        ],
        longTail: [
          '1-on-1 RCSI Bahrain medical and nursing coursework tutoring priced in BHD',
          'bilingual English and Arabic Islamic banking and ACCA coursework support in Manama',
          'University of Bahrain calculus and engineering lab mentoring in AST time zone',
        ],
        lsi: [
          'RCSI Bahrain curriculum',
          'BIBF banking and ACCA',
          'UoB 4.0 GPA modules',
          'IGCSE and IB HL Manama',
          'GCC WhatsApp coordination',
          'Arabia Standard Time',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Bahrain | Harvard, APA & Vancouver Medical Coach',
      h1: '1-on-1 Academic Writing & Dissertation Tutoring in Bahrain',
      summary:
        'Strengthen clinical literature reviews, Islamic finance dissertations, and UK-validated undergraduate essays across Bahrain with doctoral writing mentors. Starting from 11 BHD/hr in AST with 24/7 WhatsApp support, we coach argument logic and Harvard, APA 7th, or Vancouver referencing—with English or Arabic discussion.',
      extraFeature: {
        title: 'Clinical Vancouver & UK Harvard Citation Precision',
        description:
          'Master evidence synthesis for RCSI medical papers, BIBF banking dissertations, and reflective healthcare portfolios without losing authentic voice.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Bahrain',
          'RCSI Vancouver citation coach',
          'BIBF dissertation tutor',
          'Harvard essay mentor Manama',
          'academic writing coach Bahrain',
        ],
        longTail: [
          '1-on-1 Harvard and Vancouver academic writing tutoring in Bahrain priced in BHD',
          'bilingual English and Arabic dissertation structure coaching for UoB and BIBF students',
          'ethical RCSI Bahrain reflective essay and literature review mentoring in AST',
        ],
        lsi: [
          'Vancouver medical referencing',
          'UK Harvard citation rules',
          'clinical literature synthesis',
          'BIBF finance dissertation',
          'Arabic-English academic bridge',
          'Manama university writing',
        ],
      },
    },
  },

  oman: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance Oman | SQU, GUtech & Muscat University Support',
      h1: '1-on-1 Academic Assignment Guidance in Oman',
      summary:
        'Navigate Sultan Qaboos University (SQU), GUtech Muscat, Sohar University, and UK-affiliated college briefs with structured 1-on-1 rubric analysis and milestone planning. Running in Gulf Standard Time (GST) from 11 OMR/hr with 24/7 WhatsApp support—students can share prompts or ask questions in either English or Arabic.',
      extraFeature: {
        title: 'SQU, GUtech Bologna & UK-Affiliated Rubric Coaching',
        description:
          'Deconstruct technical engineering specifications, logistics case briefs, and Foundation Year prompts with verified subject specialists.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance Oman',
          'SQU assignment planner Muscat',
          'GUtech Muscat rubric coach',
          'Muscat University tutor',
          'Oman academic guidance',
        ],
        longTail: [
          'ethical 1-on-1 SQU and GUtech assignment guidance in Oman priced in OMR',
          'bilingual English and Arabic assignment brief coaching in Muscat and Sohar',
          'UK-affiliated business and petroleum engineering rubric support in GST time zone',
        ],
        lsi: [
          'Sultan Qaboos University SQU',
          'GUtech Bologna rubrics',
          'Gulf Standard Time GST',
          'Oman GFP foundation year',
          '24/7 WhatsApp Gulf support',
          'Harvard and IEEE styles',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring Oman | Petroleum Engineering, GFP & STEM Tutors',
      h1: '1-on-1 University Coursework Tutoring in Oman',
      summary:
        'Excel in petroleum and chemical engineering, earth sciences, General Foundation Program (GFP) math, AACSB business modules, and IGCSE/IB tracks across Muscat, Seeb, Sohar, and Salalah. Sessions run in GST (UTC+4) from 11 OMR/hr with responsive 24/7 WhatsApp support and bilingual English or Arabic clarity.',
      extraFeature: {
        title: 'Energy Engineering, GFP Math & International Tracks',
        description:
          'Work through live thermodynamics, process modeling, MATLAB labs, and foundational quantitative skills step by step.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring Oman',
          'petroleum engineering tutor Muscat',
          'SQU calculus and physics tutor',
          'GFP math tutor Oman',
          'IGCSE and IB tutor Muscat',
        ],
        longTail: [
          '1-on-1 petroleum and civil engineering coursework tutoring in Oman priced in OMR',
          'bilingual English and Arabic GFP math and STEM coaching for SQU and Sohar students',
          'GUtech and Muscat University logistics and finance tutoring in GST time zone',
        ],
        lsi: [
          'Oman Vision 2040 engineering',
          'General Foundation Program GFP',
          'SQU earth sciences labs',
          'GUtech STEM modules',
          'Gulf Standard Time GST',
          'Muscat international schools',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor Oman | Graduation Theses, IEEE & Harvard Coach',
      h1: '1-on-1 Academic Writing & Thesis Tutoring in Oman',
      summary:
        'Craft well-structured engineering capstone reports, GUtech Bologna theses, and UK-affiliated undergraduate essays across Oman. Starting from 11 OMR/hr in GST with 24/7 WhatsApp coordination, our mentors coach critical synthesis and Harvard, APA 7th, or IEEE citations—with English or Arabic discussion.',
      extraFeature: {
        title: 'Technical IEEE & UK-Affiliated Dissertation Prose',
        description:
          'Transform experimental findings and literature notes into concise, well-cited academic chapters.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor Oman',
          'SQU thesis writing coach',
          'GUtech dissertation tutor',
          'IEEE report mentor Muscat',
          'Harvard essay tutor Oman',
        ],
        longTail: [
          '1-on-1 English capstone and thesis writing tutoring in Oman priced in OMR',
          'bilingual English and Arabic research report coaching for SQU and Muscat University',
          'ethical Harvard and IEEE academic writing revision in Gulf Standard Time',
        ],
        lsi: [
          'GUtech graduation thesis',
          'IEEE technical reporting',
          'Harvard and APA 7th styles',
          'Oman Arabic-English writing',
          'UK-affiliated Honours essays',
          'Muscat research mentoring',
        ],
      },
    },
  },

  'south-korea': {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance South Korea | SKY, KAIST, Yonsei UIC & IGC Tutors',
      h1: '1-on-1 Academic Assignment Guidance in South Korea',
      summary:
        'Decode strict 4.3/4.5 GPA grading rubrics, Yonsei UIC and Korea DIS seminar prompts, KAIST engineering design specs, and Incheon Global Campus (IGC) briefs with verified PhD mentors. Scheduled in KST from ₩42,000 KRW/hr—and students can share briefs or ask questions in either English or Korean.',
      extraFeature: {
        title: 'SKY / KAIST / Songdo IGC Rubric Alignment',
        description:
          'Navigate US, European, and Korean English-medium expectations across Seoul, Daejeon, and Songdo campuses.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance South Korea',
          'Yonsei UIC assignment tutor',
          'KAIST project mentor Daejeon',
          'Incheon Global Campus coach',
          'Seoul university rubric tutor',
        ],
        longTail: [
          'ethical 1-on-1 Yonsei UIC and Korea DIS assignment guidance priced in KRW',
          'bilingual English and Korean assignment brief coaching for SNU and Songdo IGC',
          'KAIST and POSTECH engineering capstone planning in Korea Standard Time KST',
        ],
        lsi: [
          'Yonsei Underwood UIC',
          'Incheon Global Campus IGC',
          'Korea 4.3 GPA rubrics',
          'KAIST STEM specifications',
          'Korea Standard Time KST',
          'APA 7th and IEEE styles',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring South Korea | KAIST STEM, AI & Economics Tutors',
      h1: '1-on-1 University Coursework Tutoring in South Korea',
      summary:
        'Excel in English-taught computer science, AI/machine learning, semiconductor physics, econometrics, and AP/IB HL coursework across Seoul, Daejeon, Busan, Pohang, and Songdo. Interactive sessions run in KST from ₩42,000 KRW/hr with English or Korean conceptual clarification.',
      extraFeature: {
        title: 'AI, Semiconductor STEM & Quantitative Economics',
        description:
          'Work through live Python/PyTorch debugging, linear algebra proofs, and econometrics modeling alongside vetted research mentors.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring South Korea',
          'KAIST AI and STEM tutor',
          'Seoul econometrics online tutor',
          'IGC Songdo coursework help',
          'IB HL and AP tutor Seoul',
        ],
        longTail: [
          '1-on-1 English-medium AI, Python, and engineering coursework tutoring in Korea in KRW',
          'bilingual English and Korean calculus and econometrics mentoring for SKY students',
          'AP and IB Diploma continuous assessment tutoring in Seoul and Jeju',
        ],
        lsi: [
          'KAIST and POSTECH STEM',
          'Korean English-medium EMI',
          'Incheon Songdo modules',
          'PyTorch and Python labs',
          'econometrics R and Stata',
          'Korea Standard Time KST',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor South Korea | English Thesis & IEEE/APA Coach',
      h1: '1-on-1 Academic Writing & Research Paper Tutoring in South Korea',
      summary:
        'Produce publication-grade English prose for Yonsei UIC senior theses, Korea University DIS policy essays, and KAIST/SNU IEEE or journal manuscripts. Priced from ₩42,000 KRW/hr in KST, doctoral mentors coach argument depth and APA 7th, IEEE, ACM, or Chicago formatting—with English or Korean discussion.',
      extraFeature: {
        title: 'EMI Senior Theses & IEEE/Journal Manuscript Coaching',
        description:
          'Eliminate subtle English phrasing friction and sharpen literature synthesis for competitive Korean and international grading curves.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor South Korea',
          'English thesis tutor Seoul',
          'KAIST IEEE paper mentor',
          'Yonsei UIC essay writing tutor',
          'Korean grad school writing coach',
        ],
        longTail: [
          '1-on-1 English thesis and IEEE journal writing mentorship in South Korea in KRW',
          'bilingual English and Korean essay structure coaching for Yonsei UIC and SKKU',
          'ethical APA 7th and Chicago seminar paper revision in Korea Standard Time',
        ],
        lsi: [
          'English-medium thesis Korea',
          'IEEE and ACM manuscripts',
          'Yonsei UIC senior thesis',
          'Korea University DIS essays',
          'APA 7th and Chicago styles',
          'graduate research English',
        ],
      },
    },
  },

  india: {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance India | IIT, Ashoka, DU, IIM & IB Planning Tutors',
      h1: '1-on-1 Academic Assignment Guidance in India',
      summary:
        'Decode demanding university prompts, BTech/MTech capstone briefs, Ashoka and DU Honours essays, and IB Internal Assessments across New Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, and Pune. Priced transparently from ₹1,800 INR/hr in IST—with English academic delivery plus Hindi or English conceptual clarification.',
      extraFeature: {
        title: 'IIT / BITS Technical Briefs & Honours Rubric Planning',
        description:
          'Break down complex system specifications, economic policy prompts, and IB Extended Essay criteria into clear execution milestones.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance India',
          'IIT and BITS project mentor',
          'Ashoka Honours rubric tutor',
          'IB IA and EE guide India',
          'Delhi University assignment help',
        ],
        longTail: [
          'ethical 1-on-1 BTech capstone and Honours assignment guidance in India priced in INR',
          'IB Internal Assessment and Extended Essay planning in Mumbai, Delhi, and Bengaluru',
          'econometrics and IIM MBA case brief coaching in India Standard Time IST',
        ],
        lsi: [
          '10.0 CGPA Indian rubrics',
          'Ashoka and DU Honours',
          'IB Extended Essay India',
          'IEEE BTech specifications',
          'India Standard Time IST',
          'Hindi and English clarity',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring India | Algorithms, ML, Econometrics & IB/A-Level',
      h1: '1-on-1 University Coursework Tutoring in India',
      summary:
        'Master data structures and algorithms, machine learning, advanced calculus, corporate finance, and IB HL/Cambridge A-Level STEM coursework with vetted PhD and Master’s mentors. Interactive whiteboard sessions run in IST from ₹1,800 INR/hr with clear English instruction and optional Hindi clarification.',
      extraFeature: {
        title: 'DSA, Machine Learning & Quantitative Finance Labs',
        description:
          'Live debugging walkthroughs in Python, C++, R, and MATLAB alongside rigorous derivations for IIT, BITS, DU, and global twinning degrees.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring India',
          'DSA and ML online tutor India',
          'IIT engineering coursework tutor',
          'econometrics Stata tutor Delhi',
          'Bengaluru IB and A-Level tutor',
        ],
        longTail: [
          '1-on-1 algorithms, Python, and machine learning coursework tutoring in India in INR',
          'econometrics, linear algebra, and quantitative finance coaching in IST time zone',
          'IB HL, Cambridge A-Level, and global twinning degree tutoring in Mumbai and Bengaluru',
        ],
        lsi: [
          'DSA and Python debugging',
          'IIT and NIT STEM courses',
          'IIM quantitative finance',
          'India Standard Time IST',
          'Cambridge A-Level Mumbai',
          'R and MATLAB modeling',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor India | IEEE Capstones, Theses & Global Essays',
      h1: '1-on-1 Academic Writing & Research Paper Tutoring in India',
      summary:
        'Refine critical arguments, literature synthesis, and IEEE, APA 7th, or Chicago formatting for BTech/MTech IEEE papers, Ashoka/DU Honours dissertations, and overseas graduate admissions across India. Available in IST from ₹1,800 INR/hr with English academic coaching and optional Hindi discussion.',
      extraFeature: {
        title: 'IEEE Conference Papers & Honours Literature Reviews',
        description:
          'Move from descriptive summaries to analytical synthesis and publication-grade technical reporting for Indian and global universities.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor India',
          'IEEE research paper tutor India',
          'Ashoka thesis writing mentor',
          'DU Honours essay tutor',
          'graduate SOP and research coach',
        ],
        longTail: [
          '1-on-1 IEEE capstone and Honours thesis writing mentorship in India priced in INR',
          'ethical APA 7th and Chicago literature review coaching for DU and Ashoka students',
          'research methodology and journal manuscript editing guidance in IST time zone',
        ],
        lsi: [
          'IEEE BTech paper structure',
          'Ashoka Honours dissertation',
          'critical literature synthesis',
          'APA 7th and Chicago styles',
          'global university applications',
          'technical prose clarity',
        ],
      },
    },
  },

  'south-africa': {
    'assignment-guidance': {
      seoTitle: 'Assignment Guidance South Africa | UCT, Wits, Stellenbosch & NQF Tutors',
      h1: '1-on-1 Academic Assignment Guidance in South Africa',
      summary:
        'Unpack UCT, Wits, Stellenbosch, UP, and UNISA marking rubrics, NQF Level 8 Honours research proposals, and SALJ legal problem briefs with vetted postgraduate mentors. Live sessions run in SAST (UTC+2) from R480 ZAR/hr—with welcoming support for South Africa’s multilingual academic learners.',
      extraFeature: {
        title: 'NQF Honours Proposals & 75%+ Distinction Rubrics',
        description:
          'Bridge the gap from pass marks to First-Class Distinctions (75%+) with structured hypothesis framing and rubric verification.',
        iconName: 'Compass',
      },
      seoKeywords: {
        shortTail: [
          'assignment guidance South Africa',
          'UCT assignment planning tutor',
          'Wits Honours rubric coach',
          'Stellenbosch research proposal help',
          'NQF Level 8 mentor South Africa',
        ],
        longTail: [
          'ethical 1-on-1 NQF Level 8 Honours assignment planning in South Africa in ZAR',
          'UCT Harvard and SALJ legal problem question guidance in Cape Town and Johannesburg',
          'Wits, UP, and UNISA rubric deconstruction in South Africa Standard Time SAST',
        ],
        lsi: [
          'NQF Level 8 Honours',
          '75 percent university distinction',
          'UCT Harvard referencing',
          'SALJ legal problem questions',
          'South Africa Standard Time SAST',
          'Wits and Stellenbosch rubrics',
        ],
      },
    },
    'coursework-tutoring': {
      seoTitle: 'Coursework Tutoring South Africa | SAICA CTA, Actuarial & STEM Tutors',
      h1: '1-on-1 University Coursework Tutoring in South Africa',
      summary:
        'Build mastery in SAICA Chartered Accountancy (CTA) financial reporting, actuarial statistics, econometrics, engineering calculus, and IEB/NSC/Cambridge exam preparation across Cape Town, Johannesburg, Pretoria, Durban, and Stellenbosch. Sessions run in SAST from R480 ZAR/hr.',
      extraFeature: {
        title: 'SAICA CTA, Actuarial Stats & IEB/Cambridge Tracks',
        description:
          'Work through live accounting consolidations, statistical R/Excel derivations, and past-paper sprints tailored to South African syllabi.',
        iconName: 'BookOpen',
      },
      seoKeywords: {
        shortTail: [
          'coursework tutoring South Africa',
          'SAICA CTA accounting tutor',
          'actuarial science tutor UCT',
          'Wits econometrics coursework help',
          'IEB and Cambridge tutor Cape Town',
        ],
        longTail: [
          '1-on-1 SAICA CTA accounting and actuarial statistics tutoring in South Africa in ZAR',
          'UCT, Wits, and Stellenbosch STEM and econometrics coursework coaching in SAST',
          'IEB Matric and Cambridge A-Level mathematics tutoring in Johannesburg and Cape Town',
        ],
        lsi: [
          'SAICA CTA financial reporting',
          'actuarial probability and stats',
          'UCT and Wits STEM modules',
          'IEB and NSC Matric prep',
          'South Africa Standard Time SAST',
          'R and Excel econometrics',
        ],
      },
    },
    'writing-tutoring': {
      seoTitle: 'Academic Writing Tutor South Africa | UCT Harvard, SALJ & Thesis Coach',
      h1: '1-on-1 Academic Writing & Honours Thesis Tutoring in South Africa',
      summary:
        'Elevate critical argumentation, NQF Honours and Master’s literature reviews, and exact UCT/Stellenbosch Harvard, APA 7th, or SALJ (OSCOLA-ZA) citations across South Africa. Priced from R480 ZAR/hr in SAST, doctoral mentors guide every revision step while keeping work 100% yours.',
      extraFeature: {
        title: 'NQF Level 8/9 Literature Synthesis & SALJ / Harvard Precision',
        description:
          'Sharpen theoretical critique, empirical methodology chapters, and South African institutional citation compliance.',
        iconName: 'FileCheck',
      },
      seoKeywords: {
        shortTail: [
          'writing tutor South Africa',
          'UCT Harvard citation tutor',
          'NQF Honours thesis coach',
          'SALJ LLB law writing tutor',
          'Wits essay mentor Johannesburg',
        ],
        longTail: [
          '1-on-1 NQF Level 8 Honours and Master’s thesis writing mentorship in South Africa in ZAR',
          'ethical UCT Harvard and SALJ legal essay coaching in Cape Town and Pretoria',
          'multilingual South African academic prose clarity and literature review coaching in SAST',
        ],
        lsi: [
          'NQF Level 8 and 9 theses',
          'UCT and Stellenbosch Harvard',
          'South African Law Journal SALJ',
          'critical literature synthesis',
          'LLB legal writing clarity',
          'postgraduate research proposals',
        ],
      },
    },
  },
};

function buildDefaultSeoKeywords(
  category: SpecializedServiceCategory,
  countrySlug?: string,
  country?: (typeof COUNTRIES_CONFIG)[string] | null
): RegionalSeoKeywordClusters {
  const serviceLabel = CORE_SERVICE_CONFIGS[category].name;
  if (!countrySlug || !country) {
    return {
      shortTail: [
        serviceLabel.toLowerCase(),
        `online ${serviceLabel.toLowerCase()}`,
        `1-on-1 ${serviceLabel.toLowerCase()} tutor`,
        'university academic mentorship',
        'ethical study coaching',
      ],
      longTail: [
        `ethical 1-on-1 ${serviceLabel.toLowerCase()} for undergraduate and postgraduate university students`,
        `live interactive whiteboard ${serviceLabel.toLowerCase()} across US, UK, European, Gulf, Asia-Pacific, and African time zones`,
        `rubric-aligned ${serviceLabel.toLowerCase()} with APA 7th, Harvard, MLA 9th, Chicago, IEEE, and OSCOLA coaching`,
      ],
      lsi: [
        'rubric deconstruction',
        '1-on-1 academic mentorship',
        'honor-code compliance',
        'critical argumentation',
        'literature synthesis',
        'quantitative problem solving',
      ],
    };
  }

  return {
    shortTail: [
      `${serviceLabel.toLowerCase()} ${country.name}`,
      `${country.demonym} ${serviceLabel.toLowerCase()} tutor`,
      `1-on-1 ${serviceLabel.toLowerCase()} ${country.name}`,
      `${country.name} university mentor`,
      `online academic coaching ${country.name}`,
    ],
    longTail: [
      `ethical 1-on-1 ${serviceLabel.toLowerCase()} aligned to ${country.name} university rubrics (${country.currencyCode})`,
      `live ${serviceLabel.toLowerCase()} for students at ${country.keyInstitutions.split(',').slice(0, 3).join(', ')}`,
      `${country.referencingStyles.split(',')[0]} and critical depth coaching in ${country.timezoneNote}`,
    ],
    lsi: [
      ...country.academicFormats.slice(0, 3),
      ...country.referencingStyles.split(',').slice(0, 2).map((s) => s.trim()),
      `${country.demonym} grading rubrics`,
    ],
  };
}

export function generateSpecializedServicePage(
  category: SpecializedServiceCategory,
  countrySlug?: string
): SpecializedServicePageData {
  const base = CORE_SERVICE_CONFIGS[category];
  const isGlobal = !countrySlug || countrySlug === 'global';
  const country = !isGlobal ? COUNTRIES_CONFIG[countrySlug] : null;
  const override = !isGlobal && countrySlug ? BATCH1_CATEGORY_COPY[countrySlug]?.[category] : undefined;

  const countryName = country ? country.name : 'Global';
  const flagEmoji = country ? country.flag : '🌐';
  const slug = isGlobal ? base.slugBase : `${base.slugBase}-${countrySlug}`;
  const path = `/${slug}`;
  const url = `https://university-tutors.com${path}`;

  let seoTitle = '';
  let h1 = '';
  let badge = '';
  let summary = '';
  let ethicalNotice = '';

  if (category === 'assignment-guidance') {
    seoTitle =
      override?.seoTitle ||
      (isGlobal
        ? 'Assignment Guidance & Planning Support | 1-on-1 Academic Tutors'
        : `Assignment Guidance ${countryName} | 1-on-1 Academic Support & Planning`);
    h1 =
      override?.h1 ||
      (isGlobal
        ? '1-on-1 Academic Assignment Guidance & Planning Support'
        : `1-on-1 Academic Assignment Guidance in ${countryName}`);
    badge = isGlobal ? 'Academic Assignment Support' : `${countryName} Assignment Guidance`;
    summary =
      override?.summary ||
      (isGlobal
        ? 'University Tutors provides ethical, rigorous 1-on-1 assignment guidance and academic planning for students across high schools, colleges, and top universities worldwide. Our subject experts work directly with you to unpack complex briefs, interpret grading rubrics, formulate analytical outlines, and derive mathematical or computational solutions step by step.'
        : `University Tutors provides dedicated 1-on-1 academic assignment guidance tailored specifically to ${country?.educationSystem}. Available in ${country?.timezoneNote} (${country?.hourlyRateDisplay}), our qualified subject specialists help students across ${countryName} comprehend difficult prompts, plan milestones, structure methodologies, and verify solutions in full compliance with institutional academic integrity policies.`);
    ethicalNotice =
      'Strict Academic Integrity Guarantee: University Tutors does not ghostwrite or complete graded work on behalf of students. Our tutors deliver pedagogically sound 1-on-1 mentorship, conceptual coaching, outline reviews, and error explanations designed to build your independent academic mastery.';
  } else if (category === 'coursework-tutoring') {
    seoTitle =
      override?.seoTitle ||
      (isGlobal
        ? 'Coursework Tutoring | 1-on-1 University Coursework Support'
        : `Coursework Tutoring ${countryName} | Expert 1-on-1 Coursework Support`);
    h1 =
      override?.h1 ||
      (isGlobal
        ? '1-on-1 Online Coursework Tutoring & Modular Mentorship'
        : `1-on-1 Coursework Tutoring Services in ${countryName}`);
    badge = isGlobal ? 'University Coursework Support' : `${countryName} Coursework Mentorship`;
    summary =
      override?.summary ||
      (isGlobal
        ? 'Master your modular coursework, lab assignments, quantitative problem sets, and continuous assessment units with 1-on-1 guidance from top-tier university scholars. We provide hands-on concept reinforcement, analytical review, code debugging walkthroughs, and syllabus-aligned coursework tutorials.'
        : `Excel in your continuous assessment, laboratory write-ups, engineering projects, and semester coursework across ${countryName} institutions (${country?.keyInstitutions}). Priced transparently (${country?.hourlyRateDisplay}) in ${country?.timezoneNote}, our verified tutors guide you through challenging theoretical frameworks, problem-set derivation, and syllabus criteria.`);
    ethicalNotice =
      'Academic Rigor & Integrity: All coursework tutoring sessions are interactive learning masterclasses where tutors explain underlying formulas, review student-written drafts, and provide constructive pedagogical feedback.';
  } else {
    seoTitle =
      override?.seoTitle ||
      (isGlobal
        ? 'Academic Writing Tutor | 1-on-1 Essay & Research Writing Support'
        : `Writing Tutor ${countryName} | 1-on-1 Essay & University Writing Support`);
    h1 =
      override?.h1 ||
      (isGlobal
        ? '1-on-1 Academic Essay & Research Writing Tutoring'
        : `1-on-1 Academic Writing & Essay Tutoring in ${countryName}`);
    badge = isGlobal ? 'Academic & Essay Writing' : `${countryName} Writing Support`;
    summary =
      override?.summary ||
      (isGlobal
        ? 'Elevate your critical prose, essay argumentation, dissertation research design, and scholarly writing with guidance from published researchers and doctoral-level writing tutors. Learn how to construct persuasive theses, synthesize literature, and apply exact citation standards.'
        : `Develop superior academic writing and research communication tailored to ${countryName} university requirements (${country?.referencingStyles}). Starting ${country?.hourlyRateDisplay} in ${country?.timezoneNote}, our writing tutors support undergraduate and postgraduate students with literature synthesis, essay structure, argumentation logic, and precise formatting.`);
    ethicalNotice =
      'Transparent Writing Mentorship: We do not write essays for students. We coach you on rhetorical clarity, argument structure, evidence synthesis, thesis formulation, and citation formatting so you write with absolute confidence.';
  }

  // All 23 country expansion links derived from SUPPORTED_COUNTRIES
  const countryExpansions = SUPPORTED_COUNTRIES.map((c) => ({
    name: c.name,
    flag: c.flag,
    path: `/${base.slugBase}-${c.slug}`,
    slug: c.slug,
  }));

  const allCategories: SpecializedServiceCategory[] = [
    'assignment-guidance',
    'coursework-tutoring',
    'writing-tutoring',
  ];
  const siblingServices = allCategories
    .filter((c) => c !== category)
    .map((c) => {
      const cBase = CORE_SERVICE_CONFIGS[c];
      return {
        name: isGlobal ? cBase.name : `${countryName} ${cBase.name}`,
        path: isGlobal ? `/${cBase.slugBase}` : `/${cBase.slugBase}-${countrySlug}`,
        category: c,
        desc: cBase.description,
      };
    });

  const parentCountryHub = !isGlobal
    ? {
        name: `Online Tutoring ${countryName}`,
        path: `/online-tutoring-${countrySlug}`,
        slug: countrySlug!,
      }
    : undefined;

  const baseFeatures = [
    ...(override?.extraFeature ? [override.extraFeature] : []),
    {
      title: 'Prompt & Rubric Deconstruction',
      description:
        'Break down assignment and coursework briefs to identify grading criteria, learning outcomes, and structural expectations.',
      iconName: 'FileCheck',
    },
    {
      title: '1-on-1 Step-by-Step Problem Solving',
      description:
        'Work through complex theoretical derivations, algorithmic proofs, and quantitative exercises with live whiteboard guidance.',
      iconName: 'HelpCircle',
    },
    {
      title: 'Structural Planning & Outlining',
      description:
        'Develop comprehensive project roadmaps, paragraph-by-paragraph arguments, and milestone schedules to finish ahead of deadlines.',
      iconName: 'Compass',
    },
    {
      title: 'Citation & Methodological Rigor',
      description: `Ensure flawless adherence to required academic formatting (${country ? country.referencingStyles : 'APA 7, Harvard, IEEE, MLA 9, Chicago, OSCOLA'}).`,
      iconName: 'BookOpen',
    },
    {
      title: 'Formative Feedback & Revisions',
      description:
        'Receive detailed annotations on clarity, flow, critical depth, and logical coherence before submitting your work.',
      iconName: 'Sparkles',
    },
    {
      title: country ? `${country.name} Timezone & Bilingual Flexibility` : '24/7 Scheduling Flexibility',
      description: country
        ? `${country.hourlyRateDisplay} in ${country.timezoneNote}. ${country.bilingualSupportNote}`
        : 'Connect with verified tutors matching your exact subject domain and local timezone across the semester.',
      iconName: 'Clock',
    },
  ].slice(0, 6);

  const curriculumDisciplines = [
    ...(country ? country.academicFormats.slice(0, 2) : []),
    'STEM & Engineering Problem Sets',
    'Computer Science & Programming Projects',
    'Economics, Econometrics & Quantitative Finance',
    'Biochemistry, Medical Sciences & Lab Reports',
    'Business Management & Case Study Analysis',
    'Law & Legal Case Briefing (IRAC / OSCOLA)',
    'Social Sciences, Psychology & Literature Reviews',
    'Mathematics, Calculus, Linear Algebra & Statistics',
    'Dissertation & Master’s Capstone Methodologies',
    'Data Science, Machine Learning & Python / R Analytics',
  ].slice(0, 10);

  const learningMethodology = [
    {
      step: '01',
      title: 'Upload Brief & Syllabus',
      desc: country
        ? `Submit your prompt, rubric criteria, or lecture notes through our secure portal. ${country.bilingualSupportNote}`
        : 'Submit your prompt, rubric criteria, lecture notes, or code specifications through our secure student portal.',
    },
    {
      step: '02',
      title: 'Match with a Verified Subject Specialist',
      desc: country
        ? `Connect with a vetted Master’s or PhD mentor familiar with ${country.educationSystem} and ${country.keyInstitutions}.`
        : 'Connect with a tutor holding a Masters or PhD from top global institutions who specializes in your exact academic module.',
    },
    {
      step: '03',
      title: '1-on-1 Live Interactive Session',
      desc: 'Collaborate in real time using audio/video, shared screens, interactive code notebooks, and derivation whiteboards.',
    },
    {
      step: '04',
      title: 'Actionable Study Plan & Mastery',
      desc: 'Receive clear session notes, step-by-step derivations, and structured rubric feedback to complete your submissions with confidence.',
    },
  ];

  const faqs = [
    {
      q: `What is the difference between ${base.name} and ghostwriting?`,
      a: 'University Tutors provides 100% ethical academic guidance. Our tutors never write or solve graded assignments on your behalf. Instead, mentors explain difficult concepts, guide your problem-solving process, brainstorm thesis arguments, and review your drafts against grading rubrics.',
    },
    {
      q: country
        ? `Can I share my assignment brief or discuss questions in ${country.localLanguage} as well as English?`
        : 'Can I get urgent 1-on-1 tutoring before my submission deadline?',
      a: country
        ? `${country.bilingualSupportNote} Live sessions are scheduled in ${country.timezoneNote} (${country.hourlyRateDisplay}).`
        : 'Yes. Our global tutor network operates 24/7 across North America, Europe, the Gulf, Asia-Pacific, and Africa time zones. You can book same-day priority sessions or weekly semester support.',
    },
    {
      q: `Are the tutors familiar with ${countryName} institutional standards?`,
      a: isGlobal
        ? 'Yes, all tutors are vetted university scholars with advanced degrees from Ivy League, Russell Group, TU9, Grandes Écoles, and top international universities.'
        : `Yes, our mentors specialize in ${country?.educationSystem} and understand assessment standards at institutions including ${country?.keyInstitutions}.`,
    },
    {
      q: `How do I book a ${isGlobal ? 'specialized' : countryName} session?`,
      a: country
        ? `Use our quick enquiry form or browse verified tutors to share your course module and deadline. Rates start ${country.hourlyRateDisplay} with transparent milestone quotes.`
        : 'Click Get Free Quote or Browse Available Tutors to specify your course topic, target deadline, and specific guidance needs for instant mentor matching.',
    },
  ];

  const seoKeywords =
    override?.seoKeywords || buildDefaultSeoKeywords(category, countrySlug, country);

  return {
    slug,
    category,
    countrySlug: isGlobal ? undefined : countrySlug,
    countryName,
    flagEmoji,
    url,
    path,
    seoTitle,
    h1,
    badge,
    summary,
    targetKeywords: base.targetKeywords,
    currencyCode: country?.currencyCode,
    hourlyRateDisplay: country?.hourlyRateDisplay,
    localLanguage: country?.localLanguage,
    bilingualSupportNote: country?.bilingualSupportNote,
    seoKeywords,
    features: baseFeatures,
    curriculumDisciplines,
    learningMethodology,
    ethicalGuidanceNotice: ethicalNotice,
    parentCountryHub,
    siblingServices,
    countryExpansions,
    faqs,
  };
}

// Generate complete dictionary of all pages (3 global + 3 × 23 regional = 72 pages)
export const SPECIALIZED_SERVICE_PAGES_MAP: Record<string, SpecializedServicePageData> = {};

const ALL_CATEGORIES: SpecializedServiceCategory[] = [
  'assignment-guidance',
  'coursework-tutoring',
  'writing-tutoring',
];
export const ALL_COUNTRIES: string[] = [...ALL_COUNTRY_SLUGS];

// 1. Core global pages
ALL_CATEGORIES.forEach((cat) => {
  const page = generateSpecializedServicePage(cat);
  SPECIALIZED_SERVICE_PAGES_MAP[cat] = page;
  SPECIALIZED_SERVICE_PAGES_MAP[`/${cat}`] = page;
});

// 2. All 23 country expansions for each category (69 regional pages)
ALL_CATEGORIES.forEach((cat) => {
  ALL_COUNTRIES.forEach((cKey) => {
    const slug = `${cat}-${cKey}`;
    const page = generateSpecializedServicePage(cat, cKey);
    SPECIALIZED_SERVICE_PAGES_MAP[slug] = page;
    SPECIALIZED_SERVICE_PAGES_MAP[`/${slug}`] = page;
  });
});

export { SUPPORTED_COUNTRIES_BY_SLUG };
