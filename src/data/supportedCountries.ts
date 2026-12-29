export type SupportedCountryRegion =
  | 'North America'
  | 'Europe'
  | 'Gulf'
  | 'Asia-Pacific'
  | 'Africa';

export type SupportedCountrySlug =
  | 'usa'
  | 'canada'
  | 'uk'
  | 'uae'
  | 'ireland'
  | 'australia'
  | 'new-zealand'
  | 'singapore'
  | 'germany'
  | 'france'
  | 'netherlands'
  | 'saudi-arabia'
  | 'qatar'
  | 'kuwait'
  | 'malaysia'
  | 'japan'
  | 'spain'
  | 'italy'
  | 'bahrain'
  | 'oman'
  | 'south-korea'
  | 'india'
  | 'south-africa';

export interface SupportedCountryConfig {
  slug: SupportedCountrySlug;
  /** ISO 3166-1 alpha-2 country code (e.g. 'US', 'GB', 'DE', 'SA', 'ES', 'ZA') */
  countryCode: string;
  /** BCP 47 regional English hreflang code (e.g. 'en-US', 'en-DE', 'en-SA', 'en-ES') */
  hreflang: string;
  name: string;
  shortName: string;
  fullName: string;
  demonym: string;
  flag: string;
  region: SupportedCountryRegion;
  currencyCode: string;
  currencySymbol: string;
  hourlyRateDisplay: string;
  localLanguage: string;
  /** Explicit bilingual support note for non-Anglophone / multilingual campuses */
  bilingualSupportNote: string;
  educationSystem: string;
  keyInstitutions: string;
  referencingStyles: string;
  timezoneNote: string;
  academicFormats: string[];
  /** IANA timezone prefixes/names for optional client-side fallback when proxy GeoIP header is absent */
  ianaTimezones: string[];
  isBatch1: boolean;
}

export const SUPPORTED_COUNTRIES: readonly SupportedCountryConfig[] = [
  // ── EXISTING 8 COUNTRIES ────────────────────────────────────────────────
  {
    slug: 'usa',
    countryCode: 'US',
    hreflang: 'en-US',
    name: 'USA',
    shortName: 'USA',
    fullName: 'the United States',
    demonym: 'US',
    flag: '🇺🇸',
    region: 'North America',
    currencyCode: 'USD',
    currencySymbol: '$',
    hourlyRateDisplay: 'From $35 USD/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'All sessions are delivered in clear Academic English, with support for international ESL/multilingual students navigating US university rubrics.',
    educationSystem: 'US Common Core, AP, Honors, 4.0 GPA Undergraduate & Graduate Standards',
    keyInstitutions: 'Harvard, Stanford, MIT, UC Berkeley, NYU, Columbia, UCLA, and major state universities',
    referencingStyles: 'APA (7th ed.), MLA (9th ed.), Chicago/Turabian, and IEEE',
    timezoneNote: 'Eastern, Central, Mountain, and Pacific time zones (EST–PST)',
    academicFormats: ['Research Papers', 'Lab Reports', 'Capstone Projects', 'Problem Sets', 'Senior Theses'],
    ianaTimezones: [
      'America/New_York',
      'America/Chicago',
      'America/Denver',
      'America/Los_Angeles',
      'America/Phoenix',
      'Pacific/Honolulu',
      'America/Anchorage',
    ],
    isBatch1: false,
  },
  {
    slug: 'canada',
    countryCode: 'CA',
    hreflang: 'en-CA',
    name: 'Canada',
    shortName: 'Canada',
    fullName: 'Canada',
    demonym: 'Canadian',
    flag: '🇨🇦',
    region: 'North America',
    currencyCode: 'CAD',
    currencySymbol: 'CA$',
    hourlyRateDisplay: 'From CA$45 CAD/hr',
    localLanguage: 'English & French',
    bilingualSupportNote:
      'Students at bilingual Canadian campuses (such as McGill, uOttawa, or Montréal institutions) can share briefs or discuss concepts in English or French.',
    educationSystem: 'Provincial K-12 Curricula & Canadian University Honours / GPA Frameworks',
    keyInstitutions: 'University of Toronto, UBC, McGill, University of Waterloo, McMaster, and University of Alberta',
    referencingStyles: 'APA (7th ed.), Chicago, IEEE, and Canadian McGill Guide (Law)',
    timezoneNote: 'Pacific to Atlantic Canadian time zones (PST–AST)',
    academicFormats: ['Honours Essays', 'Policy Briefs', 'Engineering Labs', 'Case Analyses', 'Research Proposals'],
    ianaTimezones: [
      'America/Toronto',
      'America/Vancouver',
      'America/Edmonton',
      'America/Winnipeg',
      'America/Halifax',
      'America/St_Johns',
    ],
    isBatch1: false,
  },
  {
    slug: 'uk',
    countryCode: 'GB',
    hreflang: 'en-GB',
    name: 'UK',
    shortName: 'UK',
    fullName: 'the United Kingdom',
    demonym: 'UK',
    flag: '🇬🇧',
    region: 'Europe',
    currencyCode: 'GBP',
    currencySymbol: '£',
    hourlyRateDisplay: 'From £28 GBP/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'Coaching is calibrated to British Academic English, Russell Group marking descriptors (First-Class 70%+), and international student writing support.',
    educationSystem: 'GCSE, A-Levels, Russell Group Honours (1st / 2:1) & QAA Higher Education Standards',
    keyInstitutions: 'Oxford, Cambridge, Imperial College London, UCL, LSE, Edinburgh, Manchester, and King’s College London',
    referencingStyles: 'Harvard (Cite Them Right), OSCOLA (Law), MHRA, APA (7th ed.), and Vancouver',
    timezoneNote: 'UK Greenwich Mean Time / British Summer Time (GMT/BST)',
    academicFormats: ['2,500-Word Critical Essays', 'OSCOLA Law Problem Questions', 'Honours Dissertations', 'Extended Essays', 'Lab Reports'],
    ianaTimezones: ['Europe/London'],
    isBatch1: false,
  },
  {
    slug: 'uae',
    countryCode: 'AE',
    hreflang: 'en-AE',
    name: 'UAE',
    shortName: 'UAE',
    fullName: 'the UAE',
    demonym: 'UAE',
    flag: '🇦🇪',
    region: 'Gulf',
    currencyCode: 'AED',
    currencySymbol: 'AED ',
    hourlyRateDisplay: 'From 125 AED/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students can upload assignment briefs or discuss complex academic problems in either English or Arabic, with all written coaching aligned to English-medium campus standards.',
    educationSystem: 'IB, British (IGCSE/A-Level), American & UAE Higher-Education Branch Campus Frameworks',
    keyInstitutions: 'Khalifa University, UAEU, NYU Abu Dhabi, American University of Sharjah, Heriot-Watt Dubai, and University of Birmingham Dubai',
    referencingStyles: 'Harvard, APA (7th ed.), IEEE, MLA, and IB Extended Essay standards',
    timezoneNote: 'Gulf Standard Time (GST / UTC+4) evening & weekend slots',
    academicFormats: ['MBA Strategy Reports', 'Engineering Design Projects', 'IB Extended Essays & IAs', 'UK/US Branch Campus Dissertations'],
    ianaTimezones: ['Asia/Dubai'],
    isBatch1: false,
  },
  {
    slug: 'ireland',
    countryCode: 'IE',
    hreflang: 'en-IE',
    name: 'Ireland',
    shortName: 'Ireland',
    fullName: 'Ireland',
    demonym: 'Irish',
    flag: '🇮🇪',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €32 EUR/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'Instruction is aligned to Irish university academic English, Leaving Certificate (H1–H8) mark schemes, and European ECTS degree frameworks.',
    educationSystem: 'Leaving Certificate, Junior Cycle, Irish Honours Degrees (1.1 / 2.1) & ECTS Credits',
    keyInstitutions: 'Trinity College Dublin (TCD), UCD, UCC, University of Galway, DCU, and University of Limerick',
    referencingStyles: 'Harvard, OSCOLA Ireland, APA (7th ed.), and Chicago',
    timezoneNote: 'Irish Standard Time / GMT (IST/GMT) flexible slots',
    academicFormats: ['ECTS Module Essays', 'OSCOLA Ireland Legal Briefs', 'Final-Year Capstones', 'Leaving Cert Exam Drills'],
    ianaTimezones: ['Europe/Dublin'],
    isBatch1: false,
  },
  {
    slug: 'australia',
    countryCode: 'AU',
    hreflang: 'en-AU',
    name: 'Australia',
    shortName: 'Australia',
    fullName: 'Australia',
    demonym: 'Australian',
    flag: '🇦🇺',
    region: 'Asia-Pacific',
    currencyCode: 'AUD',
    currencySymbol: 'A$',
    hourlyRateDisplay: 'From A$50 AUD/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'All mentoring follows Australian Academic English, Group of Eight (Go8) High Distinction (HD) rubrics, and dedicated ESL clarity coaching for international cohorts.',
    educationSystem: 'ATAR (HSC, VCE, QCE, WACE), AQF & Group of Eight (Go8) University Curricula',
    keyInstitutions: 'University of Melbourne, University of Sydney, UNSW, ANU, Monash University, and University of Queensland',
    referencingStyles: 'APA (7th ed.), Australian Harvard, AGLC4 (Law), and Vancouver',
    timezoneNote: 'AEST / AEDT / AWST across Sydney, Melbourne, Brisbane, and Perth',
    academicFormats: ['Go8 Critical Literature Reviews', 'AGLC4 Legal Essays', 'Clinical Nursing Case Studies', 'Honours Theses'],
    ianaTimezones: [
      'Australia/Sydney',
      'Australia/Melbourne',
      'Australia/Brisbane',
      'Australia/Perth',
      'Australia/Adelaide',
      'Australia/Hobart',
      'Australia/Darwin',
    ],
    isBatch1: false,
  },
  {
    slug: 'new-zealand',
    countryCode: 'NZ',
    hreflang: 'en-NZ',
    name: 'New Zealand',
    shortName: 'New Zealand',
    fullName: 'New Zealand',
    demonym: 'New Zealand',
    flag: '🇳🇿',
    region: 'Asia-Pacific',
    currencyCode: 'NZD',
    currencySymbol: 'NZ$',
    hourlyRateDisplay: 'From NZ$55 NZD/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'Sessions align with New Zealand Academic English, NCEA Excellence criteria, and Aotearoa New Zealand university scholarship expectations.',
    educationSystem: 'NCEA Levels 1–3, NZQF & New Zealand University Honours Frameworks',
    keyInstitutions: 'University of Auckland, University of Otago, Victoria University of Wellington, University of Canterbury, and Massey University',
    referencingStyles: 'APA (7th ed.), New Zealand Law Style Guide (NZLSG), Harvard, and Chicago',
    timezoneNote: 'New Zealand Standard / Daylight Time (NZST/NZDT)',
    academicFormats: ['NCEA Scholarship Portfolios', 'APA 7th Research Papers', 'NZLSG Law Opinions', 'Postgraduate Dissertations'],
    ianaTimezones: ['Pacific/Auckland', 'Pacific/Chatham'],
    isBatch1: false,
  },
  {
    slug: 'singapore',
    countryCode: 'SG',
    hreflang: 'en-SG',
    name: 'Singapore',
    shortName: 'Singapore',
    fullName: 'Singapore',
    demonym: 'Singapore',
    flag: '🇸🇬',
    region: 'Asia-Pacific',
    currencyCode: 'SGD',
    currencySymbol: 'S$',
    hourlyRateDisplay: 'From S$45 SGD/hr',
    localLanguage: 'English',
    bilingualSupportNote:
      'Tutoring is delivered in rigorous Singapore Academic English tailored to NUS/NTU/SMU analytical standards and GCE A-Level/IB mark schemes.',
    educationSystem: 'Singapore-Cambridge GCE O/A-Levels, IB Diploma & NUS/NTU/SMU Honours Standards',
    keyInstitutions: 'NUS, NTU, SMU, SUTD, SIT, and leading international schools across Singapore',
    referencingStyles: 'APA (7th ed.), IEEE, Chicago, Harvard, and Singapore Academy of Law styles',
    timezoneNote: 'Singapore Standard Time (SGT / UTC+8) weekday & weekend slots',
    academicFormats: ['NUS/NTU Capstone Reports', 'Quantitative Finance Cases', 'H2/H3 A-Level Drills', 'SMU Seminar Papers'],
    ianaTimezones: ['Asia/Singapore'],
    isBatch1: false,
  },

  // ── BATCH 1 EXPANSION (8 NEW COUNTRIES) ─────────────────────────────────
  {
    slug: 'germany',
    countryCode: 'DE',
    hreflang: 'en-DE',
    name: 'Germany',
    shortName: 'Germany',
    fullName: 'Germany',
    demonym: 'German',
    flag: '🇩🇪',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €30 EUR/hr',
    localLanguage: 'German',
    bilingualSupportNote:
      'Students may share assignment briefs, seminar guidelines, or discuss academic problems in either English or German, with full support for English-taught degrees and bilingual citations.',
    educationSystem: 'German Bologna ECTS System (1.0–4.0 Grading), TU9 / Excellence Universities & Fachhochschulen',
    keyInstitutions: 'TU Munich (TUM), LMU Munich, RWTH Aachen, Heidelberg University, Humboldt University Berlin, and Frankfurt School',
    referencingStyles: 'APA (7th ed.), Harvard, IEEE, DIN ISO 690, and German Footnote (Deutsche Zitierweise)',
    timezoneNote: 'Central European Time (CET/CEST) afternoon, evening & weekend slots',
    academicFormats: ['Hausarbeit (Term Papers)', 'Seminararbeit', 'Bachelorarbeit & Masterarbeit', 'ECTS Übungsblätter (Problem Sets)', 'Exposé Proposals'],
    ianaTimezones: ['Europe/Berlin', 'Europe/Busingen'],
    isBatch1: true,
  },
  {
    slug: 'france',
    countryCode: 'FR',
    hreflang: 'en-FR',
    name: 'France',
    shortName: 'France',
    fullName: 'France',
    demonym: 'French',
    flag: '🇫🇷',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €30 EUR/hr',
    localLanguage: 'French',
    bilingualSupportNote:
      'Students at Grandes Écoles and international programs can upload assignment briefs or discuss concepts in either English or French while producing polished English-medium academic submissions.',
    educationSystem: 'French LMD (Licence–Master–Doctorat), Grandes Écoles (HEC/ESSEC/Sciences Po) & 20-Point Scale',
    keyInstitutions: 'Sorbonne University, Sciences Po Paris, HEC Paris, ESSEC, École Polytechnique, PSL, and Université Paris-Saclay',
    referencingStyles: 'APA (7th ed.), Harvard, Chicago, IEEE, and French AFNOR / Sciences Po citation standards',
    timezoneNote: 'Central European Time (CET/CEST) Paris-aligned evening & weekend slots',
    academicFormats: ['Mémoire de Master', 'Dissertation & Commentaire de Texte', 'Note de Synthèse', 'Grandes Écoles Case Studies', 'Rapport de Stage'],
    ianaTimezones: ['Europe/Paris'],
    isBatch1: true,
  },
  {
    slug: 'netherlands',
    countryCode: 'NL',
    hreflang: 'en-NL',
    name: 'Netherlands',
    shortName: 'Netherlands',
    fullName: 'the Netherlands',
    demonym: 'Dutch',
    flag: '🇳🇱',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €30 EUR/hr',
    localLanguage: 'Dutch',
    bilingualSupportNote:
      'Students across Dutch research universities (WO) and hogescholen (HBO) can share course manuals or discuss complex concepts in either English or Dutch.',
    educationSystem: 'Dutch WO Research Universities & HBO Applied Sciences (1–10 Grading Scale, ECTS & BSA Standards)',
    keyInstitutions: 'University of Amsterdam (UvA), TU Delft, Erasmus University Rotterdam (EUR), Leiden University, Utrecht University, and University of Groningen',
    referencingStyles: 'APA (7th ed.), Leidraad voor Juridische Auteurs (Law), Harvard, and IEEE',
    timezoneNote: 'Central European Time (CET/CEST) Amsterdam-aligned flexible scheduling',
    academicFormats: ['ECTS Block Papers', 'WO Bachelor & Master Theses', 'HBO Praktijkgericht Onderzoek', 'Problem-Based Learning (PBL) Briefs', 'Econometrics & R/SPSS Labs'],
    ianaTimezones: ['Europe/Amsterdam'],
    isBatch1: true,
  },
  {
    slug: 'saudi-arabia',
    countryCode: 'SA',
    hreflang: 'en-SA',
    name: 'Saudi Arabia',
    shortName: 'Saudi Arabia',
    fullName: 'Saudi Arabia',
    demonym: 'Saudi',
    flag: '🇸🇦',
    region: 'Gulf',
    currencyCode: 'SAR',
    currencySymbol: 'SAR ',
    hourlyRateDisplay: 'From 120 SAR/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students can share assignment briefs or explain questions in either English or Arabic, receiving clear coaching tailored to Saudi English-medium STEM, medical, and Vision 2030 business degrees.',
    educationSystem: 'Saudi 5.0 / 4.0 GPA Frameworks, English-Medium STEM/Business Degrees & Vision 2030 Scholarship Tracks',
    keyInstitutions: 'KAUST, KFUPM, King Saud University (KSU), King Abdulaziz University (KAU), Alfaisal University, and Prince Sultan University',
    referencingStyles: 'APA (7th ed.), IEEE, Harvard, Vancouver (Medical), and Chicago',
    timezoneNote: 'Arabia Standard Time (AST / UTC+3) Sunday–Saturday evening & weekend slots',
    academicFormats: ['KAUST/KFUPM Engineering Labs', 'Vision 2030 Strategy & Finance Cases', 'Senior Graduation Capstones', 'Medical & Nursing Literature Reviews', 'Preparatory Year STEM Drills'],
    ianaTimezones: ['Asia/Riyadh'],
    isBatch1: true,
  },
  {
    slug: 'qatar',
    countryCode: 'QA',
    hreflang: 'en-QA',
    name: 'Qatar',
    shortName: 'Qatar',
    fullName: 'Qatar',
    demonym: 'Qatari',
    flag: '🇶🇦',
    region: 'Gulf',
    currencyCode: 'QAR',
    currencySymbol: 'QAR ',
    hourlyRateDisplay: 'From 115 QAR/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students across Education City and Qatar University can upload assignment instructions or discuss academic topics in either English or Arabic while writing to strict US/UK/Qatari rubrics.',
    educationSystem: 'Education City US/UK Branch Campuses (4.0 GPA), Qatar University & IB/British International Curricula',
    keyInstitutions: 'Qatar University, HBKU, Carnegie Mellon Qatar, Georgetown Qatar, Texas A&M Qatar, Northwestern Qatar, and Weill Cornell Medicine-Qatar',
    referencingStyles: 'APA (7th ed.), Chicago, MLA (9th ed.), IEEE, and Harvard',
    timezoneNote: 'Arabia Standard Time (AST / UTC+3) Doha evening & weekend availability',
    academicFormats: ['Education City Seminar Papers', 'CMU-Q Computer Science & Finance Projects', 'GU-Q International Politics Briefs', 'HBKU Research Theses', 'IB Extended Essays'],
    ianaTimezones: ['Asia/Qatar'],
    isBatch1: true,
  },
  {
    slug: 'kuwait',
    countryCode: 'KW',
    hreflang: 'en-KW',
    name: 'Kuwait',
    shortName: 'Kuwait',
    fullName: 'Kuwait',
    demonym: 'Kuwaiti',
    flag: '🇰🇼',
    region: 'Gulf',
    currencyCode: 'KWD',
    currencySymbol: 'KWD ',
    hourlyRateDisplay: 'From 9.5 KWD/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students may share course prompts, syllabus notes, or ask questions in either English or Arabic, with structured academic guidance aligned to Kuwait’s English-medium university programs.',
    educationSystem: 'Kuwait Higher Education Credit-Hour System (4.0 GPA), US/UK Accredited Private Universities & IGCSE/IB Tracks',
    keyInstitutions: 'Kuwait University (KU), American University of Kuwait (AUK), GUST, Australian University (AU Kuwait), and American University of the Middle East (AUM)',
    referencingStyles: 'APA (7th ed.), Harvard, IEEE, and MLA (9th ed.)',
    timezoneNote: 'Arabia Standard Time (AST / UTC+3) Kuwait City afternoon & evening slots',
    academicFormats: ['Engineering & Petroleum Systems Labs', 'AACSB Business & Finance Reports', 'Liberal Arts Research Essays', 'Graduation Capstone Projects', 'IGCSE/IB Exam Coaching'],
    ianaTimezones: ['Asia/Kuwait'],
    isBatch1: true,
  },
  {
    slug: 'malaysia',
    countryCode: 'MY',
    hreflang: 'en-MY',
    name: 'Malaysia',
    shortName: 'Malaysia',
    fullName: 'Malaysia',
    demonym: 'Malaysian',
    flag: '🇲🇾',
    region: 'Asia-Pacific',
    currencyCode: 'MYR',
    currencySymbol: 'RM ',
    hourlyRateDisplay: 'From RM 110 MYR/hr',
    localLanguage: 'Malay',
    bilingualSupportNote:
      'Students at Malaysian public universities and UK/Australian branch campuses can share assignment briefs or discuss concepts in either English or Malay (Bahasa Melayu).',
    educationSystem: 'Malaysian Qualifications Framework (MQF / CGPA 4.0), UK/Australian Twinning & Branch Degrees, STPM/A-Levels',
    keyInstitutions: 'Universiti Malaya (UM), Monash University Malaysia, University of Nottingham Malaysia, Taylor’s University, Sunway University, UTM, and USM',
    referencingStyles: 'APA (7th ed.), Harvard, IEEE, and Australian Harvard (Monash/Curtin)',
    timezoneNote: 'Malaysia Time (MYT / UTC+8) Kuala Lumpur & Penang evening/weekend slots',
    academicFormats: ['Final Year Projects (FYP)', 'UK/Australian Twinning Coursework', 'MQF Honours Dissertations', 'ACCA/Finance Case Reports', 'SPSS & Engineering Lab Reports'],
    ianaTimezones: ['Asia/Kuala_Lumpur', 'Asia/Kuching'],
    isBatch1: true,
  },
  {
    slug: 'japan',
    countryCode: 'JP',
    hreflang: 'en-JP',
    name: 'Japan',
    shortName: 'Japan',
    fullName: 'Japan',
    demonym: 'Japanese',
    flag: '🇯🇵',
    region: 'Asia-Pacific',
    currencyCode: 'JPY',
    currencySymbol: '¥',
    hourlyRateDisplay: 'From ¥4,500 JPY/hr',
    localLanguage: 'Japanese',
    bilingualSupportNote:
      'Students in Japan’s English-taught degree tracks (PEAK, G30, SILS, FLA) or international schools can share assignment briefs or clarify tricky concepts in either English or Japanese.',
    educationSystem: 'Japanese English-Taught Degree Programs (Top Global University / G30), GPA 4.0 & IB/AP International Tracks',
    keyInstitutions: 'University of Tokyo (PEAK), Kyoto University (iUP), Waseda University (SILS), Keio University (PEARL), Sophia University (FLA), and Temple University Japan',
    referencingStyles: 'APA (7th ed.), Chicago, MLA (9th ed.), IEEE, and Harvard',
    timezoneNote: 'Japan Standard Time (JST / UTC+9) Tokyo, Kyoto & Osaka flexible slots',
    academicFormats: ['Senior Graduation Theses (Sotsugyo Ronbun)', 'English-Taught Seminar Papers', 'Econometrics & STEM Lab Reports', 'Peer-Reviewed Literature Syntheses', 'IB/SAT/AP Exam Prep'],
    ianaTimezones: ['Asia/Tokyo'],
    isBatch1: true,
  },

  // ── BATCH 2 EXPANSION (7 NEW COUNTRIES) ─────────────────────────────────
  {
    slug: 'spain',
    countryCode: 'ES',
    hreflang: 'en-ES',
    name: 'Spain',
    shortName: 'Spain',
    fullName: 'Spain',
    demonym: 'Spanish',
    flag: '🇪🇸',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €28 EUR/hr',
    localLanguage: 'Spanish',
    bilingualSupportNote:
      'Students at bilingual or English-taught Spanish university programs can share assignment briefs or discuss concepts in either English or Spanish, with final coaching tailored to English-medium rubrics.',
    educationSystem: 'Spanish Bologna Grado & Máster (0–10 Scale, ECTS), TFG / TFM Theses & English-Taught Business/STEM Degrees',
    keyInstitutions: 'IE University, ESADE, IESE, Universidad Carlos III de Madrid (UC3M), Pompeu Fabra (UPF), Complutense Madrid, and University of Barcelona',
    referencingStyles: 'APA (7th ed.), Harvard, IEEE, MLA (9th ed.), and Chicago',
    timezoneNote: 'Central European Time (CET/CEST) Madrid & Barcelona evening & weekend slots',
    academicFormats: ['Trabajo de Fin de Grado (TFG)', 'Trabajo de Fin de Máster (TFM)', 'IE & ESADE Case Studies', 'UC3M / UPF English Seminar Papers', 'ECTS Quantitative Problem Sets'],
    ianaTimezones: ['Europe/Madrid', 'Atlantic/Canary'],
    isBatch1: false,
  },
  {
    slug: 'italy',
    countryCode: 'IT',
    hreflang: 'en-IT',
    name: 'Italy',
    shortName: 'Italy',
    fullName: 'Italy',
    demonym: 'Italian',
    flag: '🇮🇹',
    region: 'Europe',
    currencyCode: 'EUR',
    currencySymbol: '€',
    hourlyRateDisplay: 'From €28 EUR/hr',
    localLanguage: 'Italian',
    bilingualSupportNote:
      'Students across Italy’s English-taught Laurea and Laurea Magistrale degrees can upload course guidelines or clarify complex concepts in either English or Italian.',
    educationSystem: 'Italian Bologna Laurea Triennale / Magistrale (18–30/30L & 110L Scale), Tesi di Laurea & Esami Orali',
    keyInstitutions: 'Bocconi University, Politecnico di Milano, Politecnico di Torino, University of Bologna, Sapienza University of Rome, LUISS Guido Carli, and University of Padua',
    referencingStyles: 'APA (7th ed.), Chicago, Harvard, IEEE, and OSCOLA / Italian academic citation standards',
    timezoneNote: 'Central European Time (CET/CEST) Milan, Rome & Bologna flexible slots',
    academicFormats: ['Tesi di Laurea (Triennale & Magistrale)', 'Esami Orali (Oral Exam) Concept Prep', 'Bocconi & LUISS Quantitative Finance Cases', 'Politecnico Engineering & MATLAB Labs', 'English-Taught ECTS Research Papers'],
    ianaTimezones: ['Europe/Rome'],
    isBatch1: false,
  },
  {
    slug: 'bahrain',
    countryCode: 'BH',
    hreflang: 'en-BH',
    name: 'Bahrain',
    shortName: 'Bahrain',
    fullName: 'Bahrain',
    demonym: 'Bahraini',
    flag: '🇧🇭',
    region: 'Gulf',
    currencyCode: 'BHD',
    currencySymbol: 'BHD ',
    hourlyRateDisplay: 'From 11 BHD/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students in Manama and Muharraq can share assignment briefs, rubrics, or discuss academic problems in either English or Arabic, backed by 24/7 WhatsApp support.',
    educationSystem: 'Bahraini BQA Higher Education (4.0 GPA), UK/US Branch Campuses, Islamic Finance & British/IB International Curricula',
    keyInstitutions: 'University of Bahrain (UoB), RCSI Bahrain, Bahrain Polytechnic, Ahlia University, BIBF, and British University of Bahrain (BUB)',
    referencingStyles: 'Harvard, APA (7th ed.), Vancouver (Medical/RCSI), IEEE, and MLA (9th ed.)',
    timezoneNote: 'Arabia Standard Time (AST / UTC+3) Sunday–Saturday evening & weekend slots',
    academicFormats: ['RCSI Bahrain Medical & Nursing Case Studies', 'BIBF Islamic Finance & Banking Reports', 'UoB Engineering Capstone Projects', 'Bahrain Polytechnic PBL Portfolios', 'IGCSE, A-Level & IB Extended Essays'],
    ianaTimezones: ['Asia/Bahrain'],
    isBatch1: false,
  },
  {
    slug: 'oman',
    countryCode: 'OM',
    hreflang: 'en-OM',
    name: 'Oman',
    shortName: 'Oman',
    fullName: 'Oman',
    demonym: 'Omani',
    flag: '🇴🇲',
    region: 'Gulf',
    currencyCode: 'OMR',
    currencySymbol: 'OMR ',
    hourlyRateDisplay: 'From 11 OMR/hr',
    localLanguage: 'Arabic',
    bilingualSupportNote:
      'Students across Muscat, Sohar, and Nizwa can upload assignment briefs or ask questions in either English or Arabic, with clear coaching aligned to Omani English-medium university programs.',
    educationSystem: 'Omani Higher Education Credit-Hour System (4.0 GPA), UK/European-Affiliated Colleges & British/IB International Tracks',
    keyInstitutions: 'Sultan Qaboos University (SQU), German University of Technology in Oman (GUtech), Sohar University, Muscat University, University of Nizwa, and NUST Oman',
    referencingStyles: 'Harvard, APA (7th ed.), IEEE, DIN/European STEM standards, and Vancouver',
    timezoneNote: 'Gulf Standard Time (GST / UTC+4) Muscat afternoon, evening & weekend slots',
    academicFormats: ['SQU Engineering & Earth Sciences Labs', 'GUtech Bologna-Aligned Thesis & Reports', 'Petroleum & Process Engineering Projects', 'AACSB Business & Logistics Capstones', 'IGCSE / GED / IB Exam Preparation'],
    ianaTimezones: ['Asia/Muscat'],
    isBatch1: false,
  },
  {
    slug: 'south-korea',
    countryCode: 'KR',
    hreflang: 'en-KR',
    name: 'South Korea',
    shortName: 'South Korea',
    fullName: 'South Korea',
    demonym: 'South Korean',
    flag: '🇰🇷',
    region: 'Asia-Pacific',
    currencyCode: 'KRW',
    currencySymbol: '₩',
    hourlyRateDisplay: 'From ₩42,000 KRW/hr',
    localLanguage: 'Korean',
    bilingualSupportNote:
      'Students across Seoul, Daejeon, and Incheon Global Campus can share assignment briefs or clarify challenging STEM and seminar questions in either English or Korean.',
    educationSystem: 'Korean SKY / KAIST / POSTECH 4.3 & 4.5 GPA Tracks, Songdo Global Campus Degrees, International Divisions (UIC) & IB/AP Prep',
    keyInstitutions: 'Seoul National University (SNU), KAIST, Yonsei University (UIC), Korea University (DIS), POSTECH, SKKU, and Incheon Global Campus (IGC)',
    referencingStyles: 'APA (7th ed.), IEEE, Chicago, MLA (9th ed.), and ACM',
    timezoneNote: 'Korea Standard Time (KST / UTC+9) Seoul, Daejeon & Incheon flexible slots',
    academicFormats: ['KAIST & POSTECH STEM / AI Research Labs', 'Yonsei UIC & Korea DIS Seminar Papers', 'Incheon Global Campus (IGC) US/EU Modules', 'English Master’s & PhD Journal Manuscripts', 'AP, IB & Overseas Admissions Prep'],
    ianaTimezones: ['Asia/Seoul'],
    isBatch1: false,
  },
  {
    slug: 'india',
    countryCode: 'IN',
    hreflang: 'en-IN',
    name: 'India',
    shortName: 'India',
    fullName: 'India',
    demonym: 'Indian',
    flag: '🇮🇳',
    region: 'Asia-Pacific',
    currencyCode: 'INR',
    currencySymbol: '₹',
    hourlyRateDisplay: 'From ₹1,800 INR/hr',
    localLanguage: 'Hindi / English',
    bilingualSupportNote:
      'Sessions are delivered in clear Academic English, and students can also share background notes or discuss tricky conceptual steps in Hindi or English across STEM, business, and humanities curricula.',
    educationSystem: 'Indian 10.0 CGPA Credit Systems (IITs/NITs/IIITs/IIMs), Liberal Arts Honours, CBSE/ISC & IB/Cambridge International Tracks',
    keyInstitutions: 'IIT Bombay, IIT Delhi, IIT Madras, IISc Bengaluru, Delhi University (DU), Ashoka University, BITS Pilani, IIM Ahmedabad, and NMIMS',
    referencingStyles: 'IEEE, APA (7th ed.), Harvard, Chicago, and ACM',
    timezoneNote: 'India Standard Time (IST / UTC+5:30) evening, late-night & weekend slots',
    academicFormats: ['BTech / MTech Capstone & IEEE Papers', 'Ashoka & DU Honours Research Essays', 'Quantitative Economics, ML & Python Projects', 'IIM / MBA Finance & Strategy Case Briefs', 'IB Extended Essays, SAT, GRE & GMAT Prep'],
    ianaTimezones: ['Asia/Kolkata', 'Asia/Calcutta'],
    isBatch1: false,
  },
  {
    slug: 'south-africa',
    countryCode: 'ZA',
    hreflang: 'en-ZA',
    name: 'South Africa',
    shortName: 'South Africa',
    fullName: 'South Africa',
    demonym: 'South African',
    flag: '🇿🇦',
    region: 'Africa',
    currencyCode: 'ZAR',
    currencySymbol: 'R',
    hourlyRateDisplay: 'From R480 ZAR/hr',
    localLanguage: 'English / local languages',
    bilingualSupportNote:
      'Coaching is delivered in clear South African Academic English, with welcoming support for multilingual learners navigating NQF Honours, Master’s, and IEB/NSC academic standards.',
    educationSystem: 'South African NQF Levels 7–9 (Honours & Master’s), 75%+ Distinction Standards, NSC/IEB Matric & Cambridge International',
    keyInstitutions: 'University of Cape Town (UCT), University of the Witwatersrand (Wits), Stellenbosch University, University of Pretoria (UP), University of Johannesburg (UJ), and UKZN',
    referencingStyles: 'UCT / Stellenbosch Harvard, APA (7th ed.), SALJ (South African Law Journal / OSCOLA-ZA), and IEEE',
    timezoneNote: 'South Africa Standard Time (SAST / UTC+2) Cape Town, Johannesburg & Durban slots',
    academicFormats: ['NQF Level 8 Honours Research Proposals', 'UCT & Wits Critical Literature Reviews', 'Chartered Accountancy (SAICA) & Actuarial Stats', 'SALJ Legal Problem Questions', 'IEB / NSC & Cambridge A-Level Exam Prep'],
    ianaTimezones: ['Africa/Johannesburg'],
    isBatch1: false,
  },
] as const;

export const ALL_COUNTRY_SLUGS: SupportedCountrySlug[] = SUPPORTED_COUNTRIES.map((c) => c.slug);

export const SUPPORTED_COUNTRIES_BY_SLUG: Record<SupportedCountrySlug, SupportedCountryConfig> =
  SUPPORTED_COUNTRIES.reduce(
    (acc, country) => {
      acc[country.slug] = country;
      return acc;
    },
    {} as Record<SupportedCountrySlug, SupportedCountryConfig>
  );

export const SUPPORTED_COUNTRIES_BY_ISO: Record<string, SupportedCountryConfig> =
  SUPPORTED_COUNTRIES.reduce(
    (acc, country) => {
      acc[country.countryCode.toUpperCase()] = country;
      return acc;
    },
    {} as Record<string, SupportedCountryConfig>
  );

export const SUPPORTED_COUNTRY_REGIONS: SupportedCountryRegion[] = [
  'North America',
  'Europe',
  'Gulf',
  'Asia-Pacific',
  'Africa',
];

export function getSupportedCountryBySlug(slug?: string | null): SupportedCountryConfig | undefined {
  if (!slug) return undefined;
  const normalized = slug.trim().toLowerCase() as SupportedCountrySlug;
  return SUPPORTED_COUNTRIES_BY_SLUG[normalized];
}

export function getSupportedCountryByIso(isoCode?: string | null): SupportedCountryConfig | undefined {
  if (!isoCode) return undefined;
  const normalized = isoCode.trim().toUpperCase();
  if (normalized === 'UK') return SUPPORTED_COUNTRIES_BY_ISO['GB'];
  return SUPPORTED_COUNTRIES_BY_ISO[normalized];
}

export function inferSupportedCountryFromTimezone(tz?: string | null): SupportedCountryConfig | undefined {
  if (!tz) return undefined;
  const normalized = tz.trim();
  return SUPPORTED_COUNTRIES.find((c) => c.ianaTimezones.includes(normalized));
}

export interface HreflangAlternateLink {
  hreflang: string;
  href: string;
}

export const CORE_LOCALIZED_SERVICE_SLUGS = [
  '1-on-1-live-tutoring',
  'assignment-guidance',
  'coursework-track',
  'essay-reference-checks',
] as const;

export const NATIVE_SERVICE_LOCALES = ['de', 'fr', 'es', 'it', 'ar'] as const;

/**
 * Dynamically builds reciprocal hreflang links from SUPPORTED_COUNTRIES for:
 * - '/', '/de/online-nachhilfe', '/fr/soutien-universitaire', '/ar/online-tutoring',
 *   and '/online-tutoring-{slug}' (routeBase = 'online-tutoring')
 * - '/assignment-guidance' and '/assignment-guidance-{slug}'
 * - '/coursework-tutoring' and '/coursework-tutoring-{slug}'
 * - '/writing-tutoring' and '/writing-tutoring-{slug}'
 */
export function buildRegionalHreflangLinks(
  routeBase: 'online-tutoring' | 'assignment-guidance' | 'coursework-tutoring' | 'writing-tutoring',
  siteOrigin = 'https://university-tutors.com'
): HreflangAlternateLink[] {
  const origin = siteOrigin.replace(/\/+$/, '');
  const xDefaultHref = routeBase === 'online-tutoring' ? `${origin}/` : `${origin}/${routeBase}`;

  const baseLinks: HreflangAlternateLink[] = [
    { hreflang: 'x-default', href: xDefaultHref },
    { hreflang: 'en', href: xDefaultHref },
  ];

  if (routeBase === 'online-tutoring') {
    baseLinks.push(
      { hreflang: 'de', href: `${origin}/de/online-nachhilfe` },
      { hreflang: 'fr', href: `${origin}/fr/soutien-universitaire` },
      { hreflang: 'ar', href: `${origin}/ar/online-tutoring` }
    );
  }

  return [
    ...baseLinks,
    ...SUPPORTED_COUNTRIES.map((country) => ({
      hreflang: country.hreflang,
      href: `${origin}/${routeBase}-${country.slug}`,
    })),
  ];
}

/**
 * Builds the complete reciprocal hreflang cluster for /services and /{de,fr,es,it,ar}/services.
 */
export function buildServicesHubHreflangLinks(
  siteOrigin = 'https://university-tutors.com'
): HreflangAlternateLink[] {
  const origin = siteOrigin.replace(/\/+$/, '');
  return [
    { hreflang: 'x-default', href: `${origin}/services` },
    { hreflang: 'en', href: `${origin}/services` },
    ...NATIVE_SERVICE_LOCALES.map((lang) => ({
      hreflang: lang,
      href: `${origin}/${lang}/services`,
    })),
  ];
}

/**
 * Builds the complete reciprocal hreflang cluster for /services/{slug} and /{de,fr,es,it,ar}/services/{slug}
 * for the 4 core localized services. Returns undefined if the slug has no localized equivalents.
 */
export function buildCoreServiceHreflangLinks(
  serviceSlugOrPath: string,
  siteOrigin = 'https://university-tutors.com'
): HreflangAlternateLink[] | undefined {
  const normalizedSlug = String(serviceSlugOrPath || '')
    .trim()
    .toLowerCase()
    .replace(/^\/?(?:(?:de|fr|es|it|ar)\/)?services\//, '')
    .replace(/^\/+|\/+$/g, '');

  if (
    !(CORE_LOCALIZED_SERVICE_SLUGS as readonly string[]).includes(normalizedSlug)
  ) {
    return undefined;
  }

  const origin = siteOrigin.replace(/\/+$/, '');
  return [
    { hreflang: 'x-default', href: `${origin}/services/${normalizedSlug}` },
    { hreflang: 'en', href: `${origin}/services/${normalizedSlug}` },
    ...NATIVE_SERVICE_LOCALES.map((lang) => ({
      hreflang: lang,
      href: `${origin}/${lang}/services/${normalizedSlug}`,
    })),
  ];
}
