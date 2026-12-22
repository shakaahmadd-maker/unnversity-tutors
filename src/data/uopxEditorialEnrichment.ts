export interface UopxChallengeSolution {
  challenge: string;
  solution: string;
}

export interface UopxEditorialEnrichment {
  collegeLabel: string;
  reviewQuote: string;
  reviewAuthor: string;
  reviewOutcome: string;
  guideTitle: string;
  guideFormat: string;
  guideFit: string;
  guideSummary: string;
  challenges: UopxChallengeSolution[];
  quickQuoteTopics: string[];
}

export const UOPX_EDITORIAL_ENRICHMENT: Record<string, UopxEditorialEnrichment> = {
  '': {
    collegeLabel: 'All UOPX Colleges · 5 & 6-Week Terms',
    reviewQuote:
      'Working 45 hours a week made the 5-week UOPX pace feel impossible until my tutor mapped out every Thursday post and Monday rubric. I finished three straight classes with A grades.',
    reviewAuthor: 'Marcus D., BSBA Student (Phoenix Online)',
    reviewOutcome: '3 consecutive A grades across 5-week terms',
    guideTitle: 'UOPX 5-Week & 6-Week Master Survival Planner',
    guideFormat: 'PDF + Word Template',
    guideFit: 'All UOPX Programs',
    guideSummary:
      'Weekly Tue–Mon deadline calendar, Brightspace discussion checklist, and reusable APA 7th template.',
    challenges: [
      {
        challenge: 'Compressed 5-week deadlines collide with full-time work shifts',
        solution: 'Day-by-day Tue–Mon milestone coaching that front-loads outlines and prevents Monday night rushes.',
      },
      {
        challenge: 'Strict APA 7th and Center for Writing Excellence (CWE) deductions',
        solution: 'Line-by-line heading, citation, and Phoenix Library peer-reviewed source audits before upload.',
      },
      {
        challenge: 'Mixed quantitative labs (WileyPLUS/Connect) and executive papers',
        solution: 'Dual-trained tutors who verify live Excel/SPSS workbooks and align them cleanly to your written brief.',
      },
    ],
    quickQuoteTopics: [
      'Full 5-Week UOPX Online Class Coaching',
      'Weekly Brightspace Discussions & Peer Replies',
      'Signature APA 7th Paper & Rubric Audit',
      'Quantitative Excel / WileyPLUS Walkthrough',
    ],
  },

  'homework-help': {
    collegeLabel: 'Core Support · Weekly Homework & Labs',
    reviewQuote:
      'WileyPLUS kept flagging my adjusting entries with zero explanation. One 45-minute homework session cleared the entire worksheet and showed me why my trial balance was off.',
    reviewAuthor: 'Tanya R., UOPX Accounting Undergraduate',
    reviewOutcome: '98% average on Weeks 2–5 WileyPLUS homework',
    guideTitle: 'UOPX Weekly Homework & Publisher Lab Formula Sheet',
    guideFormat: 'Annotated Excel + PDF',
    guideFit: 'WileyPLUS · Connect · MindTap',
    guideSummary:
      'Common UOPX rounding rules, Excel shortcuts, and rubric cross-checks for fast weekly homework completion.',
    challenges: [
      {
        challenge: 'Publisher portals reject answers for tiny rounding or sign errors',
        solution: 'Live step-by-step verification of intermediate decimals, Excel cell syntax, and cash-flow signs.',
      },
      {
        challenge: 'Short weekly worksheets still carry strict APA citation requirements',
        solution: 'Quick integration of eText and Phoenix Library journal citations into every written response.',
      },
      {
        challenge: 'Weekend work overtime compresses homework into Sunday evening',
        solution: 'Same-day weekend and Monday MST tutor matching so every worksheet lands cleanly before cutoff.',
      },
    ],
    quickQuoteTopics: [
      'WileyPLUS / Connect Problem Set Walkthrough',
      'Weekly Excel Quantitative Homework Review',
      'Short APA Reflection & Case Worksheet Help',
      'Urgent Monday 11:59 PM MST Homework Sprint',
    ],
  },

  'online-class-help': {
    collegeLabel: 'Core Support · Full 5-Week & 6-Week Terms',
    reviewQuote:
      'Having the exact same MBA tutor from Week 1 through Week 6 changed everything. She tracked every professor comment in Brightspace and kept me ahead of every deadline.',
    reviewAuthor: 'Devon K., UOPX MBA Candidate',
    reviewOutcome: 'Maintained 3.92 GPA while working full-time',
    guideTitle: 'Full-Term UOPX 5- & 6-Week Syllabus Milestone Tracker',
    guideFormat: 'Editable Tracker + Checklist',
    guideFit: 'Undergrad & Graduate Terms',
    guideSummary:
      'Maps all discussions, quizzes, Learning Team tasks, and signature assignments across Weeks 1–6.',
    challenges: [
      {
        challenge: 'Losing track of overlapping Thursday posts, labs, and Week 5 capstones',
        solution: 'Week 1 syllabus audit that turns every graded deliverable into a predictable weekly coaching plan.',
      },
      {
        challenge: 'Repeating instructor feedback mistakes from Week 1 into Week 4',
        solution: 'One consistent UOPX mentor incorporates every faculty rubric comment into upcoming drafts.',
      },
      {
        challenge: 'Sudden travel or shift changes mid-term derail weekly momentum',
        solution: 'Flexible rescheduling and rapid WhatsApp check-ins keep attendance and grades protected.',
      },
    ],
    quickQuoteTopics: [
      'Full 5-Week Undergraduate Class Coaching',
      'Full 6-Week MBA / MSN Term Support',
      'Mid-Term Week 3–5 Grade Recovery Plan',
      'Weekly Syllabus Audit & Rubric Alignment',
    ],
  },

  'assignment-help': {
    collegeLabel: 'Core Support · Signature Assignments & Decks',
    reviewQuote:
      'My professor wanted a 14-slide executive presentation with full APA speaker notes by Monday night. My UOPX tutor helped structure every slide directly to the rubric and I scored 196/200.',
    reviewAuthor: 'Angela M., UOPX Healthcare Administration',
    reviewOutcome: '196/200 on Week 5 Signature Presentation',
    guideTitle: 'UOPX Signature Assignment & Speaker-Note Blueprint',
    guideFormat: 'PPTX + APA Word Template',
    guideFit: '150–300 Pt Deliverables',
    guideSummary:
      'Rubric-to-heading mapping guide for case studies, executive memos, and narrated PowerPoint decks.',
    challenges: [
      {
        challenge: 'Missing hidden sub-prompts buried inside long Brightspace directions',
        solution: 'Every rubric row becomes an explicit APA Level 1 or Level 2 heading before drafting starts.',
      },
      {
        challenge: 'PowerPoint speaker notes graded down for thin bullet fragments',
        solution: 'Structured 175–225 word scholarly speaker scripts paired with clean executive visual slides.',
      },
      {
        challenge: 'High SafeAssign similarity scores from over-quoting textbooks',
        solution: 'Paraphrasing and scholarly synthesis coaching that keeps originality spotless.',
      },
    ],
    quickQuoteTopics: [
      'Signature Case Study Paper (1,050–1,750 Words)',
      'Narrated PowerPoint Deck With APA Speaker Notes',
      'Executive Memo & Rubric Line-by-Line Audit',
      'Revision Help After Faculty Feedback',
    ],
  },

  'brightspace-discussion-help': {
    collegeLabel: 'Platform Support · Brightspace & Blackboard Ultra',
    reviewQuote:
      'I kept getting 7/10 on weekly discussions for “not substantive enough.” Once my tutor showed me the 4-part scholarly reply framework, I hit full credit every week.',
    reviewAuthor: 'Rachel S., UOPX RN-to-BSN Student',
    reviewOutcome: '100% Brightspace participation across 5 weeks',
    guideTitle: 'Substantive Brightspace Post & Peer Reply Framework',
    guideFormat: 'Quick-Reference PDF',
    guideFit: 'Brightspace & Ultra Forums',
    guideSummary:
      'Exact Thursday initial post structure and 2-day substantive peer reply formulas with APA citations.',
    challenges: [
      {
        challenge: 'Brief agreement replies lose steady weekly participation points',
        solution: 'Structured Acknowledge → Extend with Theory → Workplace Example → Analytical Question method.',
      },
      {
        challenge: 'Missing Thursday 11:59 PM MST initial post triggers automatic penalties',
        solution: 'Fast Wednesday/Thursday drafting workflow with ready-to-cite Phoenix Library journal picks.',
      },
      {
        challenge: 'Tricky faculty follow-up questions left unanswered in Brightspace',
        solution: 'Rapid evidence-backed coaching for instructor follow-ups that boosts rubric standing.',
      },
    ],
    quickQuoteTopics: [
      'Thursday Initial Discussion Post Coaching',
      'Substantive Peer & Faculty Reply Frameworks',
      'Full-Term Weekly Brightspace Participation Plan',
      'APA Citation Integration for Discussion Threads',
    ],
  },

  'capstone-project-help': {
    collegeLabel: 'Graduation Milestone · MBA, BSN, MSN & IT Capstones',
    reviewQuote:
      'STR/581 felt like writing a book in six weeks while running Capsim rounds. My capstone mentor kept my financials, SWOT, and 22-page APA report completely aligned from Week 1.',
    reviewAuthor: 'Carlos V., UOPX MBA Graduate',
    reviewOutcome: 'A grade on STR/581 graduation capstone',
    guideTitle: 'UOPX Graduation Capstone 6-Week Master Blueprint',
    guideFormat: 'Milestone Guide + Outline',
    guideFit: 'STR/581 · BUS/475 · MSN · CYB/490',
    guideSummary:
      'Phase-by-phase blueprint connecting problem statement, literature synthesis, ROI model, and final deck.',
    challenges: [
      {
        challenge: 'Disconnected weekly drafts create a massive Week 6 rewrite panic',
        solution: 'Living master document methodology that reconciles faculty comments each week automatically.',
      },
      {
        challenge: 'Graduation grade floors (B or higher) leave zero margin for weak methodology',
        solution: 'Senior MBA, DNP, and IT architect mentors audit financial pro formas, PICOTs, and KPIs.',
      },
      {
        challenge: 'Final executive presentation fails to mirror written capstone data',
        solution: 'Cohesive executive summary, visual exhibits, and boardroom speaker-note alignment.',
      },
    ],
    quickQuoteTopics: [
      'MBA Capstone (STR/581 / BUS/475) & Simulation',
      'BSN / MSN Evidence-Based Practice Capstone',
      'IT & Cybersecurity Architecture Capstone',
      'Final Capstone Cohesion Edit & Executive Deck',
    ],
  },

  'term-paper-essay-help': {
    collegeLabel: 'Academic Writing · CWE & APA 7th Research Papers',
    reviewQuote:
      'My professor told me my Week 2 draft read like a summary instead of critical analysis. One revision walkthrough showed me how to synthesize three journals per paragraph cleanly.',
    reviewAuthor: 'Brianna L., UOPX Psychology Senior',
    reviewOutcome: 'Jumped from 78% draft to 96% final term paper',
    guideTitle: 'UOPX Literature Synthesis & APA 7th Essay Kit',
    guideFormat: 'Word Template + Guide',
    guideFit: '700–3,500 Word Papers',
    guideSummary:
      'Thesis builder, MEAL paragraph blueprint, Boolean library search strings, and APA 7th checklist.',
    challenges: [
      {
        challenge: 'Drafts summarize sources one-by-one instead of synthesizing themes',
        solution: 'Thematic matrix outlining that pairs multiple peer-reviewed studies behind each argument.',
      },
      {
        challenge: 'Losing 15–20% to APA 7th headings, DOIs, and hanging-indent errors',
        solution: 'Complete CWE-aligned formatting verification before you upload to Brightspace.',
      },
      {
        challenge: 'Finding recent peer-reviewed sources quickly in UOPX Library',
        solution: 'Targeted EBSCOhost, ProQuest, and PubMed search strategies returning 5-year journals fast.',
      },
    ],
    quickQuoteTopics: [
      'Argumentative & Persuasive Essay Coaching',
      'Scholarly Literature Review (8–12 Sources)',
      'Annotated Draft Critique & Rubric Revision',
      'APA 7th Citations & CWE Polish Review',
    ],
  },

  'applied-project-help': {
    collegeLabel: 'Practitioner Track · Workplace & Learning Team Projects',
    reviewQuote:
      'Two members of my Learning Team dropped off on Saturday night. My UOPX mentor helped me unify our remaining sections, fix the budget table, and deliver a clean executive deck.',
    reviewAuthor: 'Jordan P., UOPX Organizational Management',
    reviewOutcome: 'Full credit on Week 5 Learning Team Applied Project',
    guideTitle: 'UOPX Applied Workplace & Learning Team Charter Pack',
    guideFormat: 'Proposal + Gantt Template',
    guideFit: 'Upper-Division & MBA Projects',
    guideSummary:
      'Workplace anonymization guide, KPI dashboard tables, and Learning Team voice-unification checklist.',
    challenges: [
      {
        challenge: 'Translating everyday job knowledge into scholarly academic models',
        solution: 'Map real operational pain points directly onto Kotter, Six Sigma, PDSA, or Porter frameworks.',
      },
      {
        challenge: 'Employer confidentiality rules prevent naming internal company data',
        solution: 'Clean anonymization standards or SEC 10-K public-company case selection strategies.',
      },
      {
        challenge: 'Mismatched writing tones across Learning Team collaborator drafts',
        solution: 'Executive cohesion audit that aligns headings, citations, and metrics into one unified voice.',
      },
    ],
    quickQuoteTopics: [
      'Workplace Operational Improvement Proposal',
      'Learning Team Paper Synthesis & Editing',
      'SWOT, Gantt Timeline & ROI Cost-Benefit Model',
      'Executive Pitch Deck & Stakeholder Analysis',
    ],
  },

  'quizzes-exams-help': {
    collegeLabel: 'Assessment Prep · Timed Quizzes & Quantitative Finals',
    reviewQuote:
      'Two 60-minute mock drill sessions before my FIN/571 final taught me every Excel shortcut I needed. I finished with 18 minutes left on the clock and scored 94%.',
    reviewAuthor: 'Kevin H., UOPX MBA Student',
    reviewOutcome: '94% on timed quantitative final exam',
    guideTitle: 'High-Yield UOPX Timed Exam & Excel Shortcut Guide',
    guideFormat: 'Formula Sheet + Drills',
    guideFit: 'Brightspace · Connect · WileyPLUS',
    guideSummary:
      'High-frequency exam concepts, Excel calculation shortcuts, and timed MCQ pacing tactics.',
    challenges: [
      {
        challenge: 'Running out of time on multi-step finance, accounting, or stats questions',
        solution: 'Timed mock drills using live Excel formulas (`NPV`, `IRR`, `T.TEST`) that cut solve time in half.',
      },
      {
        challenge: 'No time to reread hundreds of textbook pages inside a 5-week term',
        solution: 'Objective-mapped 1-page concept summaries focused strictly on high-weight exam topics.',
      },
      {
        challenge: 'Repeating the same conceptual mistakes across weekly knowledge checks',
        solution: 'Diagnostic review of past missed questions to close exact knowledge gaps permanently.',
      },
    ],
    quickQuoteTopics: [
      '1-on-1 Live Final Exam Mock Drill Session',
      'Finance, Accounting & Stats Formula Coaching',
      'Weekly Brightspace Knowledge Check Prep',
      'Custom High-Yield Study Sheet & Review',
    ],
  },

  'business-mba-coursework-help': {
    collegeLabel: 'School of Business · BSBA & MBA Tracks',
    reviewQuote:
      'As an operations supervisor with zero finance background, FIN/571 and QNT/561 terrified me. Working with one MBA/CPA tutor team carried me smoothly through both with A- and A.',
    reviewAuthor: 'Stephanie G., UOPX MBA Student',
    reviewOutcome: 'A- in FIN/571 & A in QNT/561',
    guideTitle: 'UOPX BSBA & MBA Financial Modeling & Case Playbook',
    guideFormat: 'Excel Workbook + Case Guide',
    guideFit: 'LDR · MGT · FIN · ACC · STR',
    guideSummary:
      'SEC 10-K extraction workflow, WACC/NPV Excel models, Balanced Scorecard exhibits, and MBA APA standards.',
    challenges: [
      {
        challenge: 'Switching rapidly between heavy Excel spreadsheets and C-suite memos',
        solution: 'MBA & CPA mentors verify live formulas first, then translate numbers into crisp executive insights.',
      },
      {
        challenge: 'Generic textbook summaries fail graduate MBA critical-thinking rubrics',
        solution: 'Anchor every case memo in real SEC 10-K data and peer-reviewed strategy journals.',
      },
      {
        challenge: 'Back-to-back 6-week MBA modules leave zero recovery lag',
        solution: 'Seamless multi-course mentorship from MGT/521 and LDR/531 through STR/581 capstone.',
      },
    ],
    quickQuoteTopics: [
      'MBA Finance & Accounting Excel Modeling',
      'Leadership & Management Case Study Briefs',
      'Quantitative Business Statistics & Operations',
      'STR/581 Strategic Capstone & Capsim Coaching',
    ],
  },

  'nursing-bsn-msn-help': {
    collegeLabel: 'College of Nursing · RN-to-BSN & MSN Tracks',
    reviewQuote:
      'Coming off three consecutive 12-hour ICU shifts, structuring a CINAHL Johns Hopkins appraisal matrix felt impossible. My MSN tutor met me at 6 AM and made the entire PICOT click.',
    reviewAuthor: 'Denise W., RN · UOPX MSN Candidate',
    reviewOutcome: '98% on NSG/456 & MSN EBP Proposal',
    guideTitle: 'UOPX Nursing PICOT & CINAHL EBP Appraisal Toolkit',
    guideFormat: 'EBP Matrix + APA 7th Kit',
    guideFit: 'RN-to-BSN · MSN Admin · FNP',
    guideSummary:
      'PICOT framing template, Johns Hopkins evidence hierarchy guide, and HIPAA-safe clinical writing rules.',
    challenges: [
      {
        challenge: 'Rotating 12-hour hospital shifts leave narrow, unpredictable study windows',
        solution: 'Shift-friendly early morning, late night, and asynchronous annotated draft reviews.',
      },
      {
        challenge: 'Strict 5-year peer-reviewed CINAHL/PubMed currency & evidence grading',
        solution: 'MSN/DNP tutors guide targeted CINAHL filtering and Level I–III quantitative appraisals.',
      },
      {
        challenge: 'Connecting nursing grand theories cleanly to quality improvement projects',
        solution: 'Clear theory-to-bedside linkages using Orem, Watson, Benner, and PDSA/Kotter models.',
      },
    ],
    quickQuoteTopics: [
      'PICOT Framing & CINAHL Literature Matrix',
      'RN-to-BSN Leadership & Community Health Papers',
      'MSN Evidence-Based Practice Capstone Coaching',
      'Advanced Pathophysiology & Pharmacology Review',
    ],
  },

  'it-cybersecurity-help': {
    collegeLabel: 'College of Business & IT · BSIT & Cybersecurity',
    reviewQuote:
      'I could configure the Linux firewall lab in an hour, but writing the NIST SP 800-53 executive risk report was tanking my grade. My UOPX cyber tutor bridged both effortlessly.',
    reviewAuthor: 'Derrick T., UOPX BS Cybersecurity',
    reviewOutcome: 'A grades across CYB/320, NTC/362 & CYB/490',
    guideTitle: 'UOPX NIST Security Mapping & Technical Lab Pack',
    guideFormat: 'NIST Matrix + Lab Checklist',
    guideFit: 'CYB · NTC · PRG · DBM Tracks',
    guideSummary:
      'NIST CSF / 800-53 risk register templates, SQL 3NF normalization tips, and clean lab screenshot standards.',
    challenges: [
      {
        challenge: 'Code bugs or subnetting errors stall 5-week virtual lab deadlines',
        solution: 'Live screen-share debugging in Python, Java, SQL, Linux, and Cisco/Wireshark environments.',
      },
      {
        challenge: 'Technical students lose points on executive governance & APA reports',
        solution: 'Translate technical controls into board-ready NIST, ISO 27001, and risk-register narratives.',
      },
      {
        challenge: 'Incomplete lab screenshots or missing ERD documentation lose easy credit',
        solution: 'Pre-submission technical appendix verification for diagrams, queries, and command logs.',
      },
    ],
    quickQuoteTopics: [
      'NIST / ISO Cybersecurity Risk Assessment Papers',
      'Python, Java & C# Live Debugging Sessions',
      'SQL Database 3NF Normalization & ERD Labs',
      'Networking Subnetting, Linux & Cloud Architecture',
    ],
  },

  'social-sciences-help': {
    collegeLabel: 'College of Social & Behavioral Sciences',
    reviewQuote:
      'PSY/315 statistics and DSM-5-TR vignette papers hit me back to back. My psychology tutor explained t-tests in plain English and caught every APA 7th bias-free phrasing rule.',
    reviewAuthor: 'Natalie B., UOPX BS Psychology',
    reviewOutcome: '3.9 GPA across upper-division Psych & CJA',
    guideTitle: 'UOPX Behavioral Sciences APA 7th & PsycINFO Guide',
    guideFormat: 'APA 7th + Case Brief Kit',
    guideFit: 'PSY · CJA · SOC · BSHS',
    guideSummary:
      'Bias-free language checklist, DSM-5-TR & IRAC brief structures, and PsycINFO search strategies.',
    challenges: [
      {
        challenge: 'Strict behavioral-science APA 7th scrutiny on citations and tone',
        solution: 'Dedicated psychology and CJA mentors audit person-first phrasing and empirical attribution.',
      },
      {
        challenge: 'Research methods and PSY/315 statistical outputs intimidate qualitative learners',
        solution: 'Plain-language breakdowns of IV/DV design, t-tests, ANOVA, and APA statistical reporting.',
      },
      {
        challenge: 'Applying theory to clinical or criminal justice vignettes without over-summarizing',
        solution: 'Structured analytical frameworks linking case evidence directly to peer-reviewed studies.',
      },
    ],
    quickQuoteTopics: [
      'Psychology Case Vignettes & Literature Reviews',
      'PSY/315 Behavioral Statistics & Research Methods',
      'Criminal Justice Policy Memos & IRAC Briefs',
      'Human Services & Sociology APA Papers',
    ],
  },

  'general-education-help': {
    collegeLabel: 'Foundational Gen-Ed · Returning Adult Support',
    reviewQuote:
      'I hadn’t written a college paper or solved an algebra equation in 14 years. My UOPX tutor was patient, encouraging, and built an APA template I still use every single class.',
    reviewAuthor: 'Michelle A., First-Year UOPX Student',
    reviewOutcome: 'Completed first 4 Gen-Ed classes with 4.0 GPA',
    guideTitle: 'Returning Adult Starter Kit for University of Phoenix',
    guideFormat: 'APA Word Template + Guide',
    guideFit: 'ENG/110 · MTH/215 · HUM/115 · GEN/201',
    guideSummary:
      'Step-by-step Brightspace navigation, reusable APA 7th template, and gentle algebra & writing refreshers.',
    challenges: [
      {
        challenge: 'Returning to college after years away makes APA and Brightspace overwhelming',
        solution: 'Patient, judgment-free 1-on-1 onboarding that builds confidence from Week 1.',
      },
      {
        challenge: 'Rusty algebra skills stall MTH/215 and QNT/275 quantitative modules',
        solution: 'Clear visual walkthroughs starting from fundamentals with practical Excel shortcuts.',
      },
      {
        challenge: 'Uncertainty about college-level essay structure and library research',
        solution: 'Repeatable outline, thesis, and Phoenix Library workflows you can reuse through graduation.',
      },
    ],
    quickQuoteTopics: [
      'ENG/110 & ENG/210 Essay & Outline Coaching',
      'MTH/215 Quantitative Reasoning Math Refresher',
      'HUM/115 Critical Thinking & GEN/201 Support',
      'Reusable APA 7th Template Setup Session',
    ],
  },

  'ldr-531': {
    collegeLabel: 'School of Business · MBA Core (6 Weeks)',
    reviewQuote:
      'LDR/531 set the bar for my entire MBA. My tutor helped me connect Kotter’s 8-Step model and peer-reviewed journals directly to my workplace team—scoring 98% on the Week 6 deck.',
    reviewAuthor: 'Brian C., UOPX MBA Student',
    reviewOutcome: '98% on Week 6 Signature Leadership Deck',
    guideTitle: 'LDR/531 Week 1–6 Leadership Theory & Rubric Kit',
    guideFormat: 'Outline + Speaker-Note Guide',
    guideFit: 'LDR/531 Organizational Leadership',
    guideSummary:
      'Maps Transformational, Servant, Path-Goal, Thomas-Kilmann, and Kotter models to Wk 1–6 prompts.',
    challenges: [
      {
        challenge: 'Personal management anecdotes lose points without peer-reviewed theory',
        solution: 'Pair every workplace example with named frameworks and recent Academy of Management journals.',
      },
      {
        challenge: 'Week 6 narrated deck requires deep APA-cited speaker notes on every slide',
        solution: 'Slide-by-slide executive script coaching with cohesive visual hierarchy.',
      },
      {
        challenge: 'Balancing Learning Team coordination with weekly individual reflections',
        solution: 'Clear delegation checklists and unified voice editing prior to submission.',
      },
    ],
    quickQuoteTopics: [
      'LDR/531 Week 1–2 Leadership & Culture Papers',
      'LDR/531 Employee Coaching & Mentoring Plan',
      'LDR/531 Conflict Resolution & Kotter Change Paper',
      'LDR/531 Week 6 Signature Leadership Presentation',
    ],
  },

  'mgt-521': {
    collegeLabel: 'School of Business · MBA Foundation (6 Weeks)',
    reviewQuote:
      'Connecting Weeks 1 through 5 into one cohesive Week 6 Operational Plan made all the difference. Having a tutor review my SMART goals and KPI controls saved hours every weekend.',
    reviewAuthor: 'Laura P., UOPX MBA Candidate',
    reviewOutcome: 'A grade across all 6 weeks of MGT/521',
    guideTitle: 'MGT/521 POLC Operational Plan & Quiz Study Kit',
    guideFormat: 'POLC Blueprint + Quiz Sheet',
    guideFit: 'MGT/521 Management',
    guideSummary:
      'Full 6-week Planning, Organizing, Leading, and Controlling rubric matrix plus high-yield quiz notes.',
    challenges: [
      {
        challenge: 'Treating Weeks 1–5 separately breaks continuity in the Week 6 Operational Plan',
        solution: 'Select one data-rich target firm in Week 1 and thread cohesive KPIs through every milestone.',
      },
      {
        challenge: 'Juggling timed publisher knowledge checks alongside 1,400-word memos',
        solution: 'Concise terminology drill sheets accelerate quiz completion so weekends focus on papers.',
      },
      {
        challenge: 'Vague management goals miss SMART and Balanced Scorecard rubric criteria',
        solution: 'Quantified timelines, owners, and feedforward/feedback control tables in every brief.',
      },
    ],
    quickQuoteTopics: [
      'MGT/521 POLC & Organizational Design Papers',
      'MGT/521 SMART Goals & Control Dashboard KPIs',
      'MGT/521 Adaptive Quiz & Final Exam Prep',
      'MGT/521 Week 6 Comprehensive Operational Plan',
    ],
  },

  'fin-571': {
    collegeLabel: 'School of Business · MBA Finance (6 Weeks)',
    reviewQuote:
      'FIN/571 was the class I dreaded most in my MBA. My finance tutor walked me live through SEC 10-K ratios, CAPM, WACC, and Excel NPV/IRR until every formula clicked.',
    reviewAuthor: 'Jason M., UOPX MBA Student',
    reviewOutcome: '95% overall grade in FIN/571 Corporate Finance',
    guideTitle: 'FIN/571 Excel WACC, NPV/IRR & 10-K Modeling Pack',
    guideFormat: 'Live Excel + Memo Guide',
    guideFit: 'FIN/571 Corporate Finance',
    guideSummary:
      'Dynamic Excel formula templates (`PV`, `NPV`, `IRR`, WACC) and 10-K financial ratio walkthroughs.',
    challenges: [
      {
        challenge: 'One wrong cash-flow sign or rounding mismatch fails Connect problems',
        solution: 'Exact Excel formula syntax and sign-convention checks across TVM, bonds, and capital budgeting.',
      },
      {
        challenge: 'Pulling consistent debt/equity figures from dense SEC 10-K filings',
        solution: 'Fast guided extraction from Yahoo Finance and SEC EDGAR balance sheets and footnotes.',
      },
      {
        challenge: 'Translating quantitative spreadsheet output into executive shareholder advice',
        solution: 'Clear narrative templates explaining ROE, WACC, and accept/reject NPV decisions.',
      },
    ],
    quickQuoteTopics: [
      'FIN/571 SEC 10-K Ratio & DuPont Analysis',
      'FIN/571 Bond, Stock & CAPM Valuation Excel',
      'FIN/571 WACC & Capital Budgeting (NPV/IRR)',
      'FIN/571 Connect Problem Sets & Exam Drills',
    ],
  },

  'acc-290': {
    collegeLabel: 'School of Business · Undergraduate Accounting (5 Weeks)',
    reviewQuote:
      'My Week 3 adjusted trial balance refused to balance for four hours straight. My ACC/290 tutor spotted two flipped accruals in ten minutes and taught me how to verify every ledger fast.',
    reviewAuthor: 'Hannah K., UOPX BSBA Student',
    reviewOutcome: 'A in ACC/290 & smooth transition to ACC/291',
    guideTitle: 'ACC/290 Debits/Credits & Adjusting Entries Cheat Sheet',
    guideFormat: 'Visual PDF + Excel Ledger',
    guideFit: 'ACC/290 · WileyPLUS Ready',
    guideSummary:
      'Normal-balance visual grid, 6 classic adjusting entry patterns, and FIFO/LIFO inventory steps.',
    challenges: [
      {
        challenge: 'Week 1–2 debit/credit confusion snowballs into Week 3 adjusting entries',
        solution: 'Visual normal-balance framework and T-account walkthroughs that lock in GAAP logic early.',
      },
      {
        challenge: 'WileyPLUS multi-step income statements reject slight classification errors',
        solution: 'Line-by-line review of COGS, gross profit, operating expenses, and balance sheet links.',
      },
      {
        challenge: 'Perpetual FIFO vs. LIFO vs. Average Cost inventory tables cause calculation slips',
        solution: 'Clean structured Excel cost-layer schedules that make COGS and ending inventory crystal clear.',
      },
    ],
    quickQuoteTopics: [
      'ACC/290 Journal Entries & Unadjusted Trial Balance',
      'ACC/290 Accrual Adjusting & Closing Entries',
      'ACC/290 FIFO/LIFO Inventory & Multi-Step Income',
      'ACC/290 Bank Reconciliation & Final Exam Prep',
    ],
  },

  'qnt-275': {
    collegeLabel: 'School of Business · Applied Statistics (5 Weeks)',
    reviewQuote:
      'I had never touched Excel Data Analysis ToolPak before Week 2 of QNT/275. My stats tutor guided every click, t-test, and regression table—and helped me write clean business interpretations.',
    reviewAuthor: 'Trevor W., UOPX Business Undergraduate',
    reviewOutcome: '96% on Week 4 Hypothesis Test & Week 5 Regression',
    guideTitle: 'QNT/275 Excel ToolPak & Hypothesis Testing Playbook',
    guideFormat: 'Excel + Interpretation Guide',
    guideFit: 'QNT/275 Business Statistics',
    guideSummary:
      'Step-by-step ToolPak setup, test-selection decision tree, and APA-ready p-value phrasing rules.',
    challenges: [
      {
        challenge: 'Choosing the wrong statistical test (z-test vs. t-test vs. ANOVA vs. regression)',
        solution: 'Simple 3-question test-selector tree mapped directly to your dataset variables.',
      },
      {
        challenge: 'Misinterpreting p-values and alpha = 0.05 in written business reports',
        solution: 'Exact statistical wording formulas that translate p-values and R² into managerial action.',
      },
      {
        challenge: 'Excel Data Analysis ToolPak missing or producing unreadable raw tables',
        solution: 'Live 2-minute Mac/Windows setup plus APA-formatted chart and table presentation tips.',
      },
    ],
    quickQuoteTopics: [
      'QNT/275 Excel ToolPak Setup & Descriptive Stats',
      'QNT/275 Normal Probability & Confidence Intervals',
      'QNT/275 Hypothesis Testing (t-Test & ANOVA)',
      'QNT/275 Linear Regression Forecast & Final Report',
    ],
  },

  'eng-110': {
    collegeLabel: 'General Education · Foundational Writing (5 Weeks)',
    reviewQuote:
      'Returning to school made ENG/110 intimidating, especially APA 7th citations. My writing tutor broke every week into simple outlines and turned my rough draft into an A-grade final essay.',
    reviewAuthor: 'Samantha E., UOPX Undergraduate',
    reviewOutcome: '97% on Week 5 Final Persuasive Essay',
    guideTitle: 'ENG/110 5-Week Essay Outline & APA 7th Starter Pack',
    guideFormat: 'Word Template + MEAL Guide',
    guideFit: 'ENG/110 English Composition I',
    guideSummary:
      'Thesis builder, MEAL paragraph blueprint, counterargument structure, and CWE revision checklist.',
    challenges: [
      {
        challenge: 'Blank-page paralysis when turning broad prompts into an arguable thesis',
        solution: '15-minute topic narrowing and 3-pillar outline workshops before writing begins.',
      },
      {
        challenge: 'Losing points between Week 3 rough draft and Week 5 final revision',
        solution: 'Line-by-line CWE grammar, transition, and counterargument strengthening.',
      },
      {
        challenge: 'First-time APA 7th title page, paraphrase citation, and References errors',
        solution: 'Hands-on verification of every in-text citation and hanging-indent reference entry.',
      },
    ],
    quickQuoteTopics: [
      'ENG/110 Topic Selection & Thesis Workshop',
      'ENG/110 Week 2 Essay Outline & Library Sources',
      'ENG/110 Week 3 Rough Draft Critique & Revision',
      'ENG/110 Week 5 Final Essay & APA 7th Polish',
    ],
  },

  'psy-110': {
    collegeLabel: 'Social & Behavioral Sciences · Learning Psychology (5 Weeks)',
    reviewQuote:
      'I kept mixing up negative reinforcement and punishment in Week 2. One session with my psychology tutor cleared up every conditioning and memory theory and lifted my Week 5 plan to 98%.',
    reviewAuthor: 'Alicia N., UOPX Psychology Major',
    reviewOutcome: '98% on Week 5 Applied Learning Plan',
    guideTitle: 'PSY/110 Learning Theories & APA 7th Comparison Sheet',
    guideFormat: 'Visual Matrix + APA Kit',
    guideFit: 'PSY/110 Psychology of Learning',
    guideSummary:
      'Side-by-side matrix for Pavlov, Skinner, Bandura, memory systems, and applied workplace examples.',
    challenges: [
      {
        challenge: 'Confusing negative reinforcement with punishment on Week 2 papers',
        solution: 'Clear 2x2 operant conditioning grid anchored in everyday workplace and study examples.',
      },
      {
        challenge: 'Defining memory theories without applying them to real learning scenarios',
        solution: 'Explicit scenario-mapping linking encoding, retrieval cues, and metacognition to outcomes.',
      },
      {
        challenge: 'Meeting behavioral-science APA 7th standards for citations and speaker notes',
        solution: 'PsycINFO journal integration and clean APA formatting across papers and slide decks.',
      },
    ],
    quickQuoteTopics: [
      'PSY/110 Classical & Operant Conditioning Paper',
      'PSY/110 Cognitive Memory & Encoding Analysis',
      'PSY/110 Social Learning & Motivation Case Brief',
      'PSY/110 Week 5 Applied Learning Plan / Deck',
    ],
  },

  'how-to-catch-up-5-week-classes': {
    collegeLabel: 'Student Playbook · 5-Week Term Rescue Strategy',
    reviewQuote:
      'After a family emergency in Week 2, I was ready to drop my class. Following this point-triage plan with a 2-session rescue tutor pulled me from a 54% right back up to a B+.',
    reviewAuthor: 'Anthony R., UOPX BSIT Student',
    reviewOutcome: 'Recovered from 54% in Week 2 to final B+',
    guideTitle: '48-Hour UOPX Course Rescue & Faculty Email Kit',
    guideFormat: 'Checklist + Email Templates',
    guideFit: 'All 5- & 6-Week UOPX Classes',
    guideSummary:
      'Point-value triage spreadsheet, ready-to-send Brightspace instructor extension message, and sprint schedule.',
    challenges: [
      {
        challenge: 'Working on old low-point tasks causes current high-point papers to go late too',
        solution: 'Strict Tier-1 point triage that locks current attendance first and stops cascading penalties.',
      },
      {
        challenge: 'Waiting too long to message your UOPX instructor about a missed deadline',
        solution: 'Concise, accountable Brightspace message framework with firm MST submission commitments.',
      },
      {
        challenge: 'Overwhelm from staring at multiple overdue papers and quantitative labs at once',
        solution: 'Structured 45-minute rubric-heading sprints paired with rapid 1-on-1 tutor unblock sessions.',
      },
    ],
    quickQuoteTopics: [
      'Urgent 48-Hour UOPX Catch-Up Triage Session',
      'Overdue Signature Paper Rescue Sprint',
      'Current-Week Brightspace + Paper Catch-Up',
      'Quantitative Lab Unblock Session (Excel/Wiley)',
    ],
  },

  'brightspace-apa-formatting-guide': {
    collegeLabel: 'Student Playbook · Brightspace & CWE APA 7th Standards',
    reviewQuote:
      'I was losing 15 points every paper on APA 6th habits I learned years ago. Following this 5-step APA 7th guide and having a tutor verify my template bumped every paper over 95%.',
    reviewAuthor: 'Melissa J., UOPX BSN Graduate',
    reviewOutcome: 'Zero APA mechanical deductions across final 6 classes',
    guideTitle: 'UOPX CWE-Verified APA 7th Student Paper Template',
    guideFormat: 'Ready-to-Use .DOCX + Guide',
    guideFit: 'All Brightspace Written Tasks',
    guideSummary:
      'Pre-configured 12pt Times New Roman, student title page, Level 1–2 headings, and hanging-indent References.',
    challenges: [
      {
        challenge: 'Outdated APA 6th habits (“Running head:”, publisher cities, 2 spaces) cost points',
        solution: 'Clear APA 7th vs. APA 6th audit table that catches every legacy formatting trap.',
      },
      {
        challenge: 'Broken EBSCOhost session links instead of permanent DOIs on References pages',
        solution: 'Exact `https://doi.org/...` lookup rules and 1-to-1 in-text citation cross-checking.',
      },
      {
        challenge: 'Accidental high SafeAssign similarity from pasted rubrics or incompatible files',
        solution: 'Clean `.docx` upload standards and brightspace submission receipt verification.',
      },
    ],
    quickQuoteTopics: [
      'APA 7th Full Paper Formatting & Citation Audit',
      'Reusable UOPX Word Template Setup Session',
      'SafeAssign / Turnitin Originality & Paraphrase Help',
      'Phoenix Library DOI & Reference List Cleanup',
    ],
  },
};

export function getUopxEnrichment(slug: string): UopxEditorialEnrichment {
  const clean = (slug || '').trim().toLowerCase();
  return UOPX_EDITORIAL_ENRICHMENT[clean] || UOPX_EDITORIAL_ENRICHMENT[''];
}
