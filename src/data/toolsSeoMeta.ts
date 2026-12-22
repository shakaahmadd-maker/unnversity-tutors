export interface ToolSeoFaq {
  question: string;
  answer: string;
}

export interface ToolSeoCta {
  heading: string;
  subtext: string;
  buttonLabel: string;
  href: string;
  view: string;
}

export interface ToolSeoMeta {
  path: string;
  category: string;
  title: string;
  h1?: string;
  valueProp?: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  keywords?: string[];
  faqs?: ToolSeoFaq[];
  serviceCta?: ToolSeoCta;
}

export const TOOLS_SEO_META_LIST: ToolSeoMeta[] = [
  {
    "path": "/tools/academic-paraphraser",
    "category": "Writing & Citations",
    "title": "Academic Paraphraser, Grammar Flow & Originality Checker",
    "h1": "Free Grammar Check, Academic Paraphraser & Tone Corrector",
    "valueProp": "Check grammar clarity, smooth awkward phrasing, and paraphrase university essays across 4 scholarly modes—plus sentence burstiness analysis and source originality checks 100% locally in your browser.",
    "seoTitle": "Free Grammar Check, Academic Paraphraser & Tone Corrector | University Tutors",
    "seoDescription": "Check grammar clarity, refine sentence flow, and paraphrase university essays 100% free in your browser. Includes scholarly modes, AI-pattern burstiness check, and source originality scan.",
    "summary": "Free online grammar clarity & 4-mode academic paraphraser with live sentence burstiness, AI cliché detector, and 3-gram/4-gram source originality checker.",
    "keywords": [
      "check for grammar",
      "grammar checker free",
      "grammar corrector",
      "free online grammar check and correction",
      "online grammar check tool",
      "grammar check my paper",
      "assignment grammar checker",
      "fix grammar free online",
      "academic paraphraser",
      "sentence flow checker",
      "academic writing clarity tool"
    ],
    "faqs": [
      {
        "question": "Can I use this free tool to check grammar and polish my university paper online?",
        "answer": "Yes. Paste any paragraph into the editor above and choose Natural Human Flow, Scholarly Academic, or Concise mode to clean up wordy phrasing, fix awkward sentence rhythm, and flag repetitive academic clichés instantly in your browser."
      },
      {
        "question": "Is this online grammar and paraphrasing tool completely free and private?",
        "answer": "Yes—100% free with no account required. All text processing, burstiness analysis, and 3-gram/4-gram originality checks run locally inside your browser so your essay draft is never stored on third-party servers."
      },
      {
        "question": "What is the difference between a grammar checker and an academic paraphraser?",
        "answer": "A grammar checker fixes punctuation, tense agreement, and mechanical errors, while an academic paraphraser restructures sentence syntax and scholarly tone. For high-stakes dissertations or graded essays, pairing automated checks with a 1-on-1 human editor delivers the strongest result."
      },
      {
        "question": "Do I still need to cite a source after paraphrasing it cleanly?",
        "answer": "Always. Even when a passage is rewritten completely in your own words and passes every similarity check, the underlying idea still requires an accurate in-text citation and reference list entry."
      }
    ],
    "serviceCta": {
      "heading": "Need a Human PhD Editor to Proofread Grammar & Verify Citations?",
      "subtext": "Pair browser-based checks with 1-on-1 academic essay editing, APA/MLA/Harvard citation review, and thesis coherence coaching.",
      "buttonLabel": "Book 1-on-1 Essay Review",
      "href": "/services/essay-reference-checks",
      "view": "service-essay"
    }
  },
  {
    "path": "/tools/merge-pdf",
    "category": "PDF & Docs",
    "title": "Free PDF Merger",
    "seoTitle": "Free Online PDF Merger for Students — Combine Assignments | University Tutors",
    "seoDescription": "Combine multiple assignment PDFs, cover sheets, and appendices in seconds. 100% free, private browser-based PDF merger with zero watermarks or sign-ups.",
    "summary": "Combine multiple assignment PDFs, reorder chapters, and download one submission-ready file."
  },
  {
    "path": "/tools/split-pdf",
    "category": "PDF & Docs",
    "title": "Free PDF Splitter & Page Extractor",
    "seoTitle": "Free PDF Splitter & Page Extractor for Textbooks & Lectures | University Tutors",
    "seoDescription": "Extract exact page ranges or chapters from bulky textbooks, syllabi, and lecture PDFs locally in your browser. Fast, private, and free with no sign-up.",
    "summary": "Extract exact page numbers or chapter ranges from bulky textbooks and lecture decks."
  },
  {
    "path": "/tools/images-to-pdf",
    "category": "PDF & Docs",
    "title": "Images & Notes to PDF Converter",
    "seoTitle": "Free Images & Handwritten Notes to A4 PDF Converter | University Tutors",
    "seoDescription": "Convert JPG and PNG photos of handwritten math derivations, whiteboard notes, and lab worksheets into a clean A4 PDF for university portal submission.",
    "summary": "Convert JPG/PNG photos of handwritten math & lecture notes into a neat multi-page A4 PDF."
  },
  {
    "path": "/tools/whiteboard",
    "category": "Math & Charts",
    "title": "Online Student Whiteboard",
    "seoTitle": "Free Online Student Whiteboard — Diagrams, Mind Maps & Math | University Tutors",
    "seoDescription": "High-DPI digital study whiteboard for sketching math derivations, organic chemistry mechanisms, system diagrams, and mind maps with 1-click PNG export.",
    "summary": "High-DPI canvas with pen, highlighter, shapes, arrows, text labels, and instant PNG export."
  },
  {
    "path": "/tools/graph-builder",
    "category": "Math & Charts",
    "title": "Academic Graph & Chart Builder",
    "seoTitle": "Free Academic Graph & Chart Builder — Lab Reports & CSV to PNG | University Tutors",
    "seoDescription": "Create publication-ready Bar, Line, Area, and Pie charts from spreadsheet tables or CSV data for university lab reports and dissertations. Export high-res PNGs free.",
    "summary": "Turn lab tables or CSV data into labeled Bar, Line, Area, or Pie charts with PNG export."
  },
  {
    "path": "/tools/graph-theory-network-builder",
    "category": "Math & Charts",
    "title": "Graph Theory & Network Builder",
    "seoTitle": "Free Graph Theory & Network Topology Visualizer — Dijkstra, MST, BFS/DFS & 3D | University Tutors",
    "seoDescription": "Interactive Discrete Math, Data Structures (DSA), and 2D/3D Network Topology Visualizer. Run Dijkstra, Prim’s MST, BFS, DFS, and Topological Sort with live Adjacency Matrices and LaTeX export.",
    "summary": "Interactive 2D/3D Discrete Math & DSA graph studio with min-to-max vertex/degree scaling, random graph generators, Dijkstra, MST, and LaTeX matrices."
  },
  {
    "path": "/tools/cv-maker",
    "category": "Writing & Citations",
    "title": "ATS-Friendly Student CV & Resume Maker",
    "seoTitle": "Free ATS-Friendly Student CV & Academic Resume Maker | University Tutors",
    "seoDescription": "Build a clean, recruiter-approved ATS student resume or Europass-style academic CV with custom sections, live A4 preview, color themes, JSON backup, and instant PDF download.",
    "summary": "Split-screen A4 ATS resume builder with custom sections, Europass color schemes, JSON backup, and instant PDF download."
  },
  {
    "path": "/tools/image-compressor",
    "category": "Image Tools",
    "title": "Admission Portal Image Compressor",
    "seoTitle": "Free Admission Portal Image Compressor — Shrink to 50KB, 100KB, 200KB | University Tutors",
    "seoDescription": "Compress ID scans, degree certificates, and application photos to exact university portal limits (50KB, 100KB, 200KB) 100% privately in your browser.",
    "summary": "Shrink photos and document scans to strict 50KB, 100KB, or 200KB university portal limits."
  },
  {
    "path": "/tools/passport-photo-resizer",
    "category": "Image Tools",
    "title": "University Portal ID & Passport Photo Resizer",
    "seoTitle": "Free University ID & Passport Photo Resizer (35x45mm & 600x600px) | University Tutors",
    "seoDescription": "Crop, center, and resize student ID photos and visa portraits to exact 35x45mm (413x531px), 2x2 inch (600x600px), or custom pixel dimensions in JPG, PNG, or WebP.",
    "summary": "Crop & resize portraits to 35×45mm (413×531px), 600×600px US/Visa square, or custom pixels."
  },
  {
    "path": "/tools/ocr-image-to-text",
    "category": "Image Tools",
    "title": "Lecture Notes OCR (Image to Text)",
    "seoTitle": "Free Lecture Notes OCR — Extract Text from Textbook Photos | University Tutors",
    "seoDescription": "Extract editable, searchable text from photos of textbook pages, projector slides, and printed handouts locally in your browser using Tesseract OCR.",
    "summary": "Extract editable text from textbook snapshots and lecture slides locally via Tesseract.js."
  },
  {
    "path": "/tools/study-translator",
    "category": "Writing & Citations",
    "title": "Academic Multi-Language Translator",
    "seoTitle": "Free Academic Study Translator — English, German, French, Arabic, Chinese | University Tutors",
    "seoDescription": "Translate academic abstracts, seminar readings, and vocabulary across English, German, French, Spanish, Arabic, Urdu, and Chinese instantly with zero sign-up.",
    "summary": "Instant side-by-side translation across English, German, French, Spanish, Arabic, Urdu & Chinese."
  },
  {
    "path": "/tools/citation-generator",
    "category": "Writing & Citations",
    "title": "APA, MLA, Harvard & IEEE Citation Generator",
    "seoTitle": "Free APA 7th, MLA 9th, Harvard, Chicago & IEEE Citation Generator | University Tutors",
    "seoDescription": "Generate accurate in-text citations and full bibliography references in APA 7th, MLA 9th, Harvard, Chicago, and IEEE styles for websites, journals, and books.",
    "summary": "Instant in-text citations & full bibliography list builder for APA 7, MLA 9, Harvard, Chicago & IEEE."
  },
  {
    "path": "/tools/cgpa-word-pomodoro",
    "category": "Study & GPA",
    "title": "CGPA Calculator, Essay Word Counter & Pomodoro Timer",
    "seoTitle": "Free University CGPA Calculator, Essay Word Counter & Pomodoro Timer | University Tutors",
    "seoDescription": "3-in-1 daily student study desk: 4.0 scale Semester/CGPA & Percentage Calculator, live Essay Word Counter with target bar, and 25-min Pomodoro Focus Timer.",
    "summary": "4.0 CGPA & percentage calculator, live essay word counter with target progress, and Pomodoro timer."
  },
  {
    "path": "/tools/university-grade-converter",
    "category": "Study & GPA",
    "title": "Universal 6-System University Grade & Credit Converter",
    "h1": "International University Grade, GPA & ECTS Credit Converter",
    "valueProp": "Convert your home CGPA, percentage, 10/20/30-point, or German grade into US 4.0 GPA, UK Honours, Australian 7.0, and ECTS credits with A4 PDF export.",
    "seoTitle": "Free University Grade, GPA & ECTS Credit Converter (Global)",
    "seoDescription": "Convert international university grades, CGPA, percentages, and German marks to US 4.0 GPA, UK 1st/2:1 honours, Australia 7.0, and ECTS credits free.",
    "summary": "Convert CGPA, percentages, 10/20/30-point & German grades into UK 1st/2:1, US/Canada 4.0, Australia 7.0 & ECTS credits.",
    "keywords": [
      "university grade converter",
      "international gpa converter",
      "cgpa to uk honours",
      "ects credit converter",
      "german grade to gpa converter",
      "wes gpa calculator",
      "study abroad grade equivalence"
    ],
    "faqs": [
      {
        "question": "How does this university grade converter handle different passing marks (40%, 50%, 60%)?",
        "answer": "Instead of simple raw scaling, the converter normalizes your score between your home institution’s minimum passing mark (Nmin) and maximum grade (Nmax) using passing-ratio and Modified Bavarian equivalence formulas."
      },
      {
        "question": "How do UK Honours classifications (1st, 2:1, 2:2) convert to a US 4.0 GPA?",
        "answer": "In typical graduate admissions benchmarks, a UK First-Class Honours (70%+) maps near a 3.7–4.0 US GPA, an Upper Second (2:1, 60–69%) maps near 3.3–3.6, and a Lower Second (2:2, 50–59%) maps near 2.7–3.2."
      },
      {
        "question": "How are home university credit hours converted into ECTS and UK CATS credits?",
        "answer": "Each country preset maps standard workload hours per credit—for example, 1 US semester credit ≈ 1.76–2.0 ECTS, 1 ECTS ≈ 25–30 study hours, and 2 UK CATS credits equal 1 ECTS."
      },
      {
        "question": "What is the difference between Absolute and Relative (Bell-Curve) grading?",
        "answer": "Absolute grading uses fixed numeric score cutoffs regardless of class performance, while Relative (Bell-Curve) grading ranks students against cohort percentiles so admissions teams weigh top-percentile ranks more heavily."
      }
    ],
    "serviceCta": {
      "heading": "Preparing for graduate applications or aiming to boost your GPA?",
      "subtext": "Stay on track for a First-Class or 4.0 term with weekly syllabus-mapped mentoring from verified faculty.",
      "buttonLabel": "Explore Semester Coursework Mentoring",
      "href": "/services/coursework-track",
      "view": "service-coursework"
    }
  },
  {
    "path": "/tools/biology/punnett-square-calculator",
    "category": "Biology",
    "title": "Punnett Square & Genetics Inheritance Calculator",
    "seoTitle": "Punnett Square Calculator & Real-Life Genetics Examples (Eye Color, Dihybrid, Blood Type) | University-Tutors.com",
    "seoDescription": "Interactive Monohybrid (2×2) and Dihybrid (4×4) Punnett Square calculator with real-life eye color probability charts, 9:3:3:1 pea genetics, ABO blood type codominance examples, and instant branded PDF reports by University-Tutors.com.",
    "summary": "Simulate Monohybrid (Aa × Aa) and Dihybrid (AaBb × AaBb) crosses with color-coded Punnett grids, exact genotype ratios, and dominant/recessive phenotype percentages."
  },
  {
    "path": "/tools/biology/dna-rna-protein-translator",
    "category": "Biology",
    "title": "DNA → RNA → Protein Sequence Translator",
    "seoTitle": "DNA to RNA to Protein Translator & Real-Life Mutation Examples | University-Tutors.com",
    "seoDescription": "Transcribe 5′→3′ DNA sequences into mRNA codons and amino acid chains with real-life Sickle-Cell (HbS) & Insulin examples, mobile full-screen mode, and branded PDF reports by University-Tutors.com.",
    "summary": "Transcribe 5′→3′ coding or template DNA into mRNA codon triplets and translate into 1-letter and 3-letter amino acid chains using the standard genetic code."
  },
  {
    "path": "/tools/biology/pcr-master-mix-calculator",
    "category": "Biology",
    "title": "PCR Master Mix & Primer Annealing (Tm) Calculator",
    "seoTitle": "PCR Master Mix & Primer Tm Calculator with Real-Life Assay Examples | University-Tutors.com",
    "seoDescription": "Calculate PCR master mix volumes with 10% overage, primer GC% and annealing Tm, real-life 96-well diagnostic and 16S rRNA presets, and formatted PDF protocols by University-Tutors.com.",
    "summary": "Compute per-tube and scaled PCR master mix reagent volumes with 10% pipetting overage, plus primer GC% and melting/annealing temperatures (Tm / Ta)."
  },
  {
    "path": "/tools/biology/hardy-weinberg-calculator",
    "category": "Biology",
    "title": "Hardy-Weinberg Equilibrium Calculator",
    "seoTitle": "Hardy-Weinberg Equilibrium & Chi-Square Calculator with Real-Life Examples | University-Tutors.com",
    "seoDescription": "Solve allele frequencies (p, q), genotype ratios (p², 2pq, q²), and Chi-square (df = 1) tests with Peppered Moth, Malaria HbS, and Cystic Fibrosis examples by University-Tutors.com.",
    "summary": "Enter observed AA, Aa, and aa counts to solve allele frequencies (p, q), expected genotype frequencies (p², 2pq, q²), and Chi-square (χ²) population equilibrium."
  },
  {
    "path": "/tools/biology/restriction-digest-gel-simulator",
    "category": "Biology",
    "title": "Restriction Enzyme Digest & Gel Electrophoresis Simulator",
    "seoTitle": "Restriction Enzyme Digest & Agarose Gel Simulator with Examples | University-Tutors.com",
    "seoDescription": "Simulate DNA restriction digests with EcoRI, BamHI, HindIII, NotI, PstI & XbaI, visualize 1kb ladder agarose gels, export branded PDFs, and test pUC19 cloning examples at University-Tutors.com.",
    "summary": "Map EcoRI, BamHI, HindIII, NotI, PstI & XbaI restriction cut sites on linear or circular plasmid DNA and visualize bands on a virtual agarose gel."
  },
  {
    "path": "/tools/biology/crispr-grna-finder",
    "category": "Biology",
    "title": "CRISPR Guide RNA (gRNA) & PAM Motif Finder",
    "seoTitle": "CRISPR Guide RNA (gRNA) & NGG PAM Finder with Gene Therapy Examples | University-Tutors.com",
    "seoDescription": "Scan forward and reverse DNA strands for SpCas9 5′-NGG-3′ PAM motifs, inspect BCL11A & PCSK9 CRISPR editing graphics, and export formatted gRNA PDFs at University-Tutors.com.",
    "summary": "Scan target DNA on forward (5′-NGG-3′) and reverse (5′-CCN-3′) strands to identify 20-nt SpCas9 protospacer guides, cut coordinates, and GC% efficiency scores."
  },
  {
    "path": "/tools/biology/serial-dilution-molarity-calculator",
    "category": "Biology",
    "title": "Serial Dilution & Lab Molarity Calculator (C₁V₁ = C₂V₂)",
    "seoTitle": "Serial Dilution & C₁V₁ = C₂V₂ Lab Calculator with Wet-Lab Examples | University-Tutors.com",
    "seoDescription": "Solve C₁V₁ = C₂V₂ dilutions and multi-tube logarithmic dilution racks with Ampicillin LB plate & ELISA curve graphics and branded PDF bench sheets by University-Tutors.com.",
    "summary": "Solve stock-to-working buffer dilutions across M, mM, µM, nM and L, mL, µL, or generate multi-tube logarithmic serial dilution bench protocols."
  },
  {
    "path": "/tools/biology/cell-growth-cfu-calculator",
    "category": "Biology",
    "title": "Bacterial Doubling Time & CFU/mL Calculator",
    "seoTitle": "Bacterial Doubling Time & CFU/mL Calculator with Lab Examples | University-Tutors.com",
    "seoDescription": "Calculate bacterial generation time (g), growth rate (μ), and viable CFU/mL plate counts with E. coli log-phase curves, milk QC examples, and PDF lab reports by University-Tutors.com.",
    "summary": "Calculate bacterial generation count (n), doubling time (g), and specific growth rate (μ) from exponential phase counts, plus viable plate CFU/mL."
  },
  {
    "path": "/tools/biology/microscope-fov-calculator",
    "category": "Biology",
    "title": "Microscope Magnification & Field-of-View (FOV) Calculator",
    "seoTitle": "Microscope Field-of-View (FOV) & Cell Size Calculator with Examples | University-Tutors.com",
    "seoDescription": "Compute microscope total magnification, FOV diameter (µm), and actual cell size with RBC, cheek cell, and onion epidermis visual scale guides and PDF reports by University-Tutors.com.",
    "summary": "Compute total compound magnification, high-power Field-of-View diameter (µm), and actual cell size from ocular/objective lenses."
  },
  {
    "path": "/tools/biology/interactive-cell-explorer",
    "category": "Biology",
    "title": "Interactive Eukaryotic & Prokaryotic Cell Explorer",
    "seoTitle": "Interactive Animal, Plant & Bacterial Cell Explorer with Diagrams | University-Tutors.com",
    "seoDescription": "Explore interactive Animal, Plant, and Bacterial SVG cell diagrams, Endosymbiotic & Endomembrane secretory pathways, and export branded study sheets at University-Tutors.com.",
    "summary": "Click organelles across Animal, Plant, and Bacterial SVG cell diagrams to inspect ultrastructure, biochemical pathways, and high-yield exam comparisons."
  },
  {
    "path": "/tools/biology/biodiversity-index-calculator",
    "category": "Biology",
    "title": "Shannon-Wiener (H') & Simpson's (D) Biodiversity Calculator",
    "seoTitle": "Shannon-Wiener (H') & Simpson's Biodiversity Calculator with Examples | University-Tutors.com",
    "seoDescription": "Calculate Species Richness (S), Shannon-Wiener (H'), Evenness (E), and Simpson's Diversity (1 − D) with Old-Growth Forest & Stream Bioindicator examples at University-Tutors.com.",
    "summary": "Enter field quadrat or transect species counts to calculate Richness (S), Shannon-Wiener Diversity (H′), Pielou Evenness (E), and Simpson’s Diversity (1 − D)."
  },
  {
    "path": "/tools/biology/water-potential-osmolarity-calculator",
    "category": "Biology",
    "title": "Plant Water Potential (Ψ = Ψs + Ψp) & Osmolarity Solver",
    "seoTitle": "Plant Water Potential (Ψ = −iCRT + Ψp) Calculator & Potato Osmosis Guide | University-Tutors.com",
    "seoDescription": "Solve solute potential (Ψs = −iCRT), turgor pressure (Ψp), and osmotic direction with Potato Core sucrose lab curve graphics and branded PDF reports at University-Tutors.com.",
    "summary": "Compute solute potential (Ψs = −iCRT) and total water potential (Ψ = Ψs + Ψp) in bars/MPa, and predict tonicity & osmotic water movement."
  },
  {
    "path": "/tools/biology/human-physiology-calculators",
    "category": "Biology",
    "title": "Cardiac Output, MAP, BMR & Spirometry Volume Calculator",
    "seoTitle": "Human Physiology Calculators (CO, MAP, BMR & Spirometry) with Cases | University-Tutors.com",
    "seoDescription": "Solve Cardiac Output, MAP, Mifflin-St Jeor BMR, and FEV1/FVC spirometry with Athlete Heart & Asthma lung curve graphics and formatted PDF lab reports at University-Tutors.com.",
    "summary": "Tabbed clinical physiology suite solving Cardiac Output (HR × SV), Mean Arterial Pressure (MAP), Mifflin-St Jeor BMR/TDEE, and Spirometry Lung Capacities."
  },
  {
    "path": "/tools/biology/taxonomic-dichotomous-key-builder",
    "category": "Biology",
    "title": "Taxonomic Hierarchy & Dichotomous Key Builder",
    "seoTitle": "Taxonomic Hierarchy & Dichotomous Key Builder with Examples | University-Tutors.com",
    "seoDescription": "Explore 8-rank Linnaean taxonomy (Domain to Species), build interactive dichotomous identification keys with Plant Phyla decision trees, and export PDFs at University-Tutors.com.",
    "summary": "Build 8-rank Linnaean taxonomic trees (Domain → Species) with formatted binomial nomenclature and walk through or author interactive dichotomous keys."
  },
  {
    "path": "/tools/chemistry/interactive-periodic-table",
    "category": "Chemistry",
    "title": "Interactive Periodic Table of Elements",
    "seoTitle": "Free Interactive Periodic Table of Elements for Students | University Tutors",
    "seoDescription": "Explore atomic numbers, IUPAC atomic masses, electron configurations, Pauling electronegativities, and oxidation states in an interactive periodic table.",
    "summary": "Filter elements by block, group, state, electronegativity, ionization energy, electron configuration, and atomic mass."
  },
  {
    "path": "/tools/chemistry/molar-mass-calculator",
    "category": "Chemistry",
    "title": "Molar Mass & Elemental Percent Composition Calculator",
    "seoTitle": "Free Molar Mass & Elemental Percent Composition Calculator | University Tutors",
    "seoDescription": "Calculate exact molar mass (g/mol), moles-to-grams conversions, and elemental mass percent composition for any chemical formula or hydrate.",
    "summary": "Parse chemical formulas with parentheses and hydrates (e.g., CuSO4·5H2O, Ca3(PO4)2) to compute exact g/mol and mass percent by element."
  },
  {
    "path": "/tools/chemistry/chemical-equation-balancer",
    "category": "Chemistry",
    "title": "Chemical Equation Balancer",
    "seoTitle": "Free Chemical Equation Balancer with Atom Verification | University Tutors",
    "seoDescription": "Balance chemical equations instantly with smallest whole-number stoichiometric coefficients and reactant-vs-product atom conservation tables.",
    "summary": "Balance combustion, redox, precipitation, and synthesis equations automatically using exact nullspace linear algebra with atom-conservation tables."
  },
  {
    "path": "/tools/chemistry/limiting-reagent-yield-calculator",
    "category": "Chemistry",
    "title": "Limiting Reagent & Theoretical Yield Calculator",
    "seoTitle": "Free Limiting Reagent, Excess & Percent Yield Calculator | University Tutors",
    "seoDescription": "Determine the limiting reactant, leftover excess mass, theoretical yield in grams, and experimental percent yield for two-reactant stoichiometry.",
    "summary": "Identify the limiting reactant, leftover excess reagent mass, theoretical product yield (g & mol), and experimental percent yield."
  },
  {
    "path": "/tools/chemistry/empirical-molecular-formula-finder",
    "category": "Chemistry",
    "title": "Empirical & Molecular Formula Finder",
    "seoTitle": "Free Empirical & Molecular Formula Calculator | University Tutors",
    "seoDescription": "Convert elemental mass percentages into whole-number empirical formulas and scale to exact molecular formulas using experimental molar mass.",
    "summary": "Convert elemental mass percentages or combustion grams into simplest whole-number empirical ratios and true molecular formulas from molar mass."
  },
  {
    "path": "/tools/chemistry/solution-concentration-converter",
    "category": "Chemistry",
    "title": "Solution Concentration Converter (Molarity, Molality, Normality, ppm)",
    "h1": "Solution Concentration, Molarity to ppm & Normality Converter",
    "valueProp": "Convert molarity, molality, equivalent concentration (normality), % w/w, and ppm instantly—including Tris buffer and lab stock solutions.",
    "seoTitle": "Free Molarity to ppm & Equivalent Concentration Calculator",
    "seoDescription": "Free molarity to ppm calculator, equivalent concentration & Tris buffer calculator. Convert M, m, normality (N), % w/w, and mole fraction in seconds.",
    "summary": "Convert molarity, molality, equivalent concentration (normality), % w/w, and ppm instantly—including Tris buffer and lab stock solutions.",
    "keywords": [
      "molarity to ppm calculator",
      "equivalent concentration",
      "tris buffer calculator",
      "solution concentration converter",
      "normality to molarity calculator",
      "molarity to molality converter",
      "mass percent to molarity"
    ],
    "faqs": [
      {
        "question": "How do I convert molarity (M) to ppm using this molarity to ppm calculator?",
        "answer": "Multiply molarity (mol/L) by the solute’s molar mass (g/mol) to get g/L, then multiply by 1,000 to get mg/L. For dilute aqueous solutions (density ≈ 1.00 g/mL), 1 mg/L equals 1 ppm; for denser solutions, divide mg/L by density (g/mL)."
      },
      {
        "question": "What is equivalent concentration (normality) and how does it relate to molarity?",
        "answer": "Equivalent concentration (Normality, N) measures reactive equivalents per liter: N = M × z, where z is the equivalence factor (e.g., z = 1 for HCl, z = 2 for H₂SO₄, z = 3 for H₃PO₄, or electrons transferred in redox reactions)."
      },
      {
        "question": "Can I use this converter as a Tris buffer calculator for lab stocks?",
        "answer": "Yes. Enter Tris base molar mass (121.14 g/mol) and your target molarity (such as 1 M or 50 mM) to get exact g/L, % w/v, and ppm equivalents before adjusting pH with HCl for your working Tris buffer."
      },
      {
        "question": "Why does molality (mol/kg solvent) differ from molarity (mol/L solution)?",
        "answer": "Molarity depends on total solution volume, which changes with temperature and solute volume, whereas molality uses solvent mass in kilograms and stays constant across temperatures for colligative property calculations."
      }
    ],
    "serviceCta": {
      "heading": "Stuck on a chemistry lab, buffer prep, or homework problem?",
      "subtext": "Work through stoichiometry and solution calculations 1-on-1 with a verified university chemistry tutor.",
      "buttonLabel": "Book a 1-on-1 Chemistry Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/chemistry/equivalent-concentration-calculator",
    "category": "Chemistry",
    "title": "Equivalent Concentration (Normality) Calculator",
    "h1": "Equivalent Concentration (Normality) Calculator",
    "valueProp": "Calculate equivalent weight (EW), equivalents, normality (N), and molarity instantly from solute mass, solution volume, molar mass, and valency (n-factor).",
    "seoTitle": "Equivalent Concentration (Normality) Calculator — Free Tool",
    "seoDescription": "Calculate equivalent concentration (normality, N), equivalent weight (EW), and molarity from mass, volume, molar mass & valency with worked examples.",
    "summary": "Solve equivalent concentration (normality, eq/L), equivalent weight, and molarity from mass, volume, molar mass, and acid-base or redox n-factor.",
    "keywords": [
      "equivalent concentration",
      "equivalent concentration calculator",
      "normality calculator",
      "equivalent weight formula",
      "n factor chemistry calculator"
    ],
    "faqs": [
      {
        "question": "What is equivalent concentration in chemistry?",
        "answer": "Equivalent concentration—also known as Normality (N)—is the number of gram equivalents of reactive solute per liter of solution (eq/L). It is calculated as N = equivalents / Volume (L) = Molarity × n-factor."
      },
      {
        "question": "How do I find the valency or n-factor for acids, bases, and redox reactions?",
        "answer": "For acids, n equals replaceable H+ ions (HCl: 1, H2SO4: 2, H3PO4: 3). For bases, n equals replaceable OH- ions (Ca(OH)2: 2). For redox reagents, n equals electrons gained or lost per formula unit (acidic KMnO4: 5)."
      },
      {
        "question": "How do I convert equivalent concentration (N) to molarity (M)?",
        "answer": "Divide normality by the equivalence factor (n): M = N / n. For example, a 2.0 N H2SO4 solution (n = 2) has a molarity of 1.0 M."
      },
      {
        "question": "When should I use normality instead of molarity in titrations?",
        "answer": "Normality simplifies acid-base and redox titration stoichiometry because 1 equivalent of acid always reacts completely with 1 equivalent of base (N1V1 = N2V2), eliminating separate mole-ratio steps."
      }
    ],
    "serviceCta": {
      "heading": "Stuck on a chemistry lab, titration, or normality problem?",
      "subtext": "Work through equivalent weight, redox stoichiometry, and lab reports 1-on-1 with a verified university chemistry tutor.",
      "buttonLabel": "Book a 1-on-1 Chemistry Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/chemistry/molarity-to-ppm-calculator",
    "category": "Chemistry",
    "title": "Molarity to ppm & mg/L Calculator",
    "h1": "Molarity to ppm & mg/L Bidirectional Calculator",
    "valueProp": "Convert Molarity (M, mM, µM) to parts per million (ppm) and mg/L in either direction with instant solute molar mass presets and density correction.",
    "seoTitle": "Molarity to ppm Calculator (Instant M ↔ ppm ↔ mg/L)",
    "seoDescription": "Free bidirectional molarity to ppm and mg/L calculator with common molar mass presets (NaCl, Glucose, Tris, HCl), density correction & formula steps.",
    "summary": "Instant M <-> ppm <-> mg/L converter with common chemical molar mass presets, solution density adjustment, and step-by-step formula breakdown.",
    "keywords": [
      "molarity to ppm calculator",
      "ppm to molarity calculator",
      "molarity to mg/L converter",
      "convert M to ppm",
      "mM to ppm calculator"
    ],
    "faqs": [
      {
        "question": "What is the formula to convert molarity (M) to ppm?",
        "answer": "For dilute aqueous solutions (density ≈ 1.00 g/mL), multiply molarity (mol/L) by molar mass (g/mol) and by 1,000: ppm = M × Molar Mass × 1,000. For denser solutions, divide by solution density ρ (g/mL)."
      },
      {
        "question": "Is 1 mg/L always equal to 1 ppm?",
        "answer": "1 mg/L equals 1 ppm (1 mg/kg) in dilute water solutions where density is 1.000 g/mL. In concentrated brines, acids, or non-aqueous solvents where density differs from 1 g/mL, ppm = (mg/L) / ρ."
      },
      {
        "question": "How do I convert ppm back to molarity (M)?",
        "answer": "Multiply ppm by density ρ (g/mL) to get mg/L, then divide by (Molar Mass × 1,000): M = (ppm × ρ) / (MM × 1,000)."
      },
      {
        "question": "How do I convert millimolar (mM) to ppm?",
        "answer": "Since 1 mM = 10^-3 M, the factors of 1,000 cancel out in water: ppm ≈ mM × Molar Mass (g/mol). For example, 1 mM NaCl (58.44 g/mol) is 58.44 ppm."
      }
    ],
    "serviceCta": {
      "heading": "Need help with analytical chemistry or environmental lab calculations?",
      "subtext": "Review dilutions, calibration curves, and concentration conversions 1-on-1 with a verified chemistry tutor.",
      "buttonLabel": "Book a 1-on-1 Chemistry Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/chemistry/tris-buffer-calculator",
    "category": "Chemistry",
    "title": "Tris Buffer Calculator (pH, Molarity & Lab Recipe)",
    "h1": "Tris Buffer Calculator & Wet-Lab Recipe Generator",
    "valueProp": "Enter target pH, buffer concentration, final volume, and temperature to compute exact Tris base / Tris-HCl masses, HCl titration volume, and Henderson-Hasselbalch steps.",
    "seoTitle": "Tris Buffer Calculator — pH, Molarity & Lab Prep Recipe",
    "seoDescription": "Free Tris buffer calculator for biochemistry & molecular biology labs. Enter pH, concentration & volume for temperature-corrected Tris base/HCl recipes.",
    "summary": "Calculate temperature-corrected Tris-HCl buffer recipes from target pH, molarity, and volume with step-by-step Henderson-Hasselbalch math.",
    "keywords": [
      "tris buffer calculator",
      "tris hcl buffer calculator",
      "tris base recipe calculator",
      "henderson hasselbalch tris buffer",
      "50 mM tris pH 8.0 recipe"
    ],
    "faqs": [
      {
        "question": "What is the effective pH buffering range of Tris buffer?",
        "answer": "Tris has a pKa of 8.06 at 25 °C, making its optimal buffering window pH 7.0 to 9.0—ideal for DNA/RNA work (TE, TAE, TBE), SDS-PAGE gels, and protein purification."
      },
      {
        "question": "Why does temperature matter when preparing Tris-HCl buffer?",
        "answer": "Tris has a strong temperature coefficient (ΔpKa ≈ −0.028 per °C). A Tris buffer calibrated to pH 8.0 at 25 °C rises to roughly pH 8.59 at 4 °C and drops to ~pH 7.66 at 37 °C—always calibrate at your working temperature."
      },
      {
        "question": "Should I use Tris Base + HCl or a Tris Base + Tris-HCl solid mix?",
        "answer": "Both produce chemically identical buffers at the same ionic strength. Weighing Tris base and titrating with HCl is standard when you have a calibrated pH meter, while mixing Tris base + Tris-HCl solids gives a quick close starting point before final verification."
      },
      {
        "question": "Why should you avoid DEPC treatment or silver-chloride single-junction electrodes with Tris?",
        "answer": "Tris contains a primary amine that reacts with DEPC (inactivating it) and can precipitate silver salts inside single-junction Ag/AgCl pH electrodes—use a double-junction or calomel pH probe."
      }
    ],
    "serviceCta": {
      "heading": "Stuck on biochemistry buffer design or pH equilibrium homework?",
      "subtext": "Work through Henderson-Hasselbalch derivations, ionic strength, and lab prep 1-on-1 with a PhD chemistry tutor.",
      "buttonLabel": "Book a 1-on-1 Chemistry Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/chemistry/ph-buffer-calculator",
    "category": "Chemistry",
    "title": "pH, pOH, Ka/Kb & Henderson-Hasselbalch Buffer Calculator",
    "seoTitle": "Free pH, pOH, Ka & Henderson-Hasselbalch Buffer Calculator | University Tutors",
    "seoDescription": "Calculate strong acid/base pH, exact quadratic weak-acid ICE equilibria, and Henderson-Hasselbalch buffer ratios ([A⁻]/[HA]) instantly.",
    "summary": "Solve strong/weak acid pH, ICE equilibrium [H₃O⁺], and Henderson-Hasselbalch conjugate acid-base buffer recipes at 25 °C."
  },
  {
    "path": "/tools/chemistry/acid-base-titration-plotter",
    "category": "Chemistry",
    "title": "Acid-Base Titration Curve Plotter",
    "seoTitle": "Free Acid-Base Titration Curve Plotter & Equivalence Solver | University Tutors",
    "seoDescription": "Generate interactive pH vs. titrant mL curves for strong and weak acids, calculate equivalence point pH, and choose optimal indicators.",
    "summary": "Plot strong-acid and weak-acid vs. strong-base pH titration curves, pinpoint half-equivalence (pH = pKa) and equivalence points, and match indicators."
  },
  {
    "path": "/tools/chemistry/ideal-gas-law-solver",
    "category": "Chemistry",
    "title": "Ideal Gas Law (PV = nRT) & Combined Gas Law Solver",
    "seoTitle": "Free Ideal Gas Law (PV = nRT) & Combined Gas Law Solver | University Tutors",
    "seoDescription": "Solve PV = nRT for P, V, n, or T with automatic unit conversions (atm, kPa, mmHg, bar, L, °C, K) and Combined Gas Law P₁V₁/T₁ = P₂V₂/T₂.",
    "summary": "Solve for Pressure, Volume, Moles, or Temperature across atm, kPa, bar, mmHg, L, mL, °C, and K, plus two-state Combined Gas Law transitions."
  },
  {
    "path": "/tools/chemistry/thermochemistry-gibbs-calculator",
    "category": "Chemistry",
    "title": "Gibbs Free Energy (ΔG = ΔH − TΔS) & Calorimetry Calculator",
    "seoTitle": "Free Gibbs Free Energy (ΔG = ΔH − TΔS) & Calorimetry Solver | University Tutors",
    "seoDescription": "Calculate ΔG in kJ/mol, thermodynamic equilibrium constant K, spontaneity temperature regimes, and specific heat calorimetry (q = mcΔT).",
    "summary": "Determine reaction spontaneity (ΔG), equilibrium constant K, crossover temperature (T = ΔH/ΔS), and coffee-cup calorimetry heat transfer (q = mcΔT)."
  },
  {
    "path": "/tools/chemistry/nernst-electrochemistry-solver",
    "category": "Chemistry",
    "title": "Nernst Equation & Galvanic Cell Potential (E°cell) Solver",
    "seoTitle": "Free Nernst Equation & Galvanic Cell Potential Solver | University Tutors",
    "seoDescription": "Calculate E°cell, non-standard Nernst cell voltage, free energy (ΔG° = −nFE°), and equilibrium constant K for Daniell and electrochemical cells.",
    "summary": "Compute standard galvanic cell EMF (E°cell = E°cathode − E°anode), non-standard Nernst potential E_cell, ΔG° = −nFE°, and redox K."
  },
  {
    "path": "/tools/chemistry/vsepr-molecular-geometry-visualizer",
    "category": "Chemistry",
    "title": "3D VSEPR Molecular Geometry & Hybridization Visualizer",
    "h1": "3D VSEPR Model Generator & Molecular Geometry Visualizer",
    "valueProp": "Generate interactive 3D VSEPR models from AX₂ to AX₆E₂ to inspect electron geometry, molecular shape, hybridization, and exact bond angles.",
    "seoTitle": "Free 3D VSEPR Model Generator & Molecular Geometry Viewer",
    "seoDescription": "Interactive VSEPR model generator for chemistry students. Predict 3D molecular geometry, AXE notation, bond angles, and sp–sp³d² hybridization fast.",
    "summary": "Generate interactive 3D VSEPR models from AX₂ to AX₆E₂ to inspect electron geometry, molecular shape, hybridization, and exact bond angles.",
    "keywords": [
      "vsepr model generator",
      "vsepr molecular geometry visualizer",
      "molecular shape calculator",
      "bond angle axe notation",
      "steric number hybridization calculator",
      "electron vs molecular geometry"
    ],
    "faqs": [
      {
        "question": "How do I use this VSEPR model generator to predict molecular geometry?",
        "answer": "Count the central atom’s bonded atoms (X) and non-bonding lone pairs (E) from its Lewis structure, select the AXE domain counts above, and the visualizer renders the 3D VSEPR shape, steric number, hybridization, and bond angles."
      },
      {
        "question": "Do double and triple bonds count as more than one electron domain in VSEPR?",
        "answer": "No. A single, double, or triple bond between two atoms occupies one shared region of electron density, so each counts as exactly 1 bonding domain toward the steric number."
      },
      {
        "question": "Why do lone pairs reduce bond angles below ideal VSEPR values?",
        "answer": "Lone pairs are localized on a single nucleus and occupy more angular space than bonding pairs, creating stronger repulsion (LP–LP > LP–BP > BP–BP) that compresses angles—for example, from 109.5° in CH₄ to 107° in NH₃ and 104.5° in H₂O."
      },
      {
        "question": "Where do lone pairs go in trigonal bipyramidal (AX₅) VSEPR models?",
        "answer": "In steric number 5 structures, lone pairs always occupy equatorial sites first to avoid severe 90° axial interactions, producing Seesaw (AX₄E), T-shaped (AX₃E₂), and Linear (AX₂E₃) molecular geometries."
      }
    ],
    "serviceCta": {
      "heading": "Stuck on a chemistry lab, Lewis structures, or VSEPR homework?",
      "subtext": "Master molecular geometry, polarity, and orbital hybridization 1-on-1 with a verified chemistry tutor.",
      "buttonLabel": "Book a 1-on-1 Chemistry Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/chemistry/degree-of-unsaturation-ihd-calculator",
    "category": "Chemistry",
    "title": "Degree of Unsaturation (IHD) & Organic Formula Analyzer",
    "seoTitle": "Free Degree of Unsaturation (IHD) Calculator for Organic Chemistry | University Tutors",
    "seoDescription": "Calculate the Index of Hydrogen Deficiency (IHD / DoU) from C, H, N, O, and Halogens and view candidate ring/π-bond structural interpretations.",
    "summary": "Compute Index of Hydrogen Deficiency (IHD / DoU) from C, H, N, O, and Halogens to count rings + π bonds for organic structure elucidation."
  },
  {
    "path": "/tools/chemistry/ir-nmr-spectroscopy-lookup",
    "category": "Chemistry",
    "title": "IR & NMR Spectroscopy Peak Lookup Table",
    "seoTitle": "Free IR, ¹H NMR & ¹³C NMR Spectroscopy Peak Lookup Tool | University Tutors",
    "seoDescription": "Filterable IR wavenumber (cm⁻¹), ¹H NMR, and ¹³C NMR chemical shift reference table for rapid organic spectroscopy structure elucidation.",
    "summary": "Searchable organic spectroscopy reference & peak matcher for IR wavenumbers (cm⁻¹), ¹H NMR chemical shifts (δ ppm), and ¹³C NMR functional groups."
  },
  {
    "path": "/tools/chemistry/beer-lambert-calibration-plotter",
    "category": "Chemistry",
    "title": "Beer-Lambert Law (A = εlc) & Calibration Curve Plotter",
    "seoTitle": "Free Beer-Lambert Law (A = εlc) & Calibration Curve Plotter | University Tutors",
    "seoDescription": "Calculate UV-Vis absorbance, % transmittance, molar absorptivity (ε), and plot linear calibration curves (y = mx + b, R²) to solve unknown samples.",
    "summary": "Solve UV-Vis spectrophotometry Absorbance / Transmittance (A = εlc = −log₁₀T) and fit linear least-squares calibration standards (R²) to find unknown concentrations."
  },
  {
    "path": "/tools/chemistry/radioactive-decay-halflife-calculator",
    "category": "Chemistry",
    "title": "Radioactive Decay & Half-Life Calculator",
    "seoTitle": "Free Radioactive Decay & Half-Life Calculator (¹⁴C, ¹³¹I, ³²P) | University Tutors",
    "seoDescription": "Calculate remaining mass/activity N(t), elapsed time t, half-life t₁/₂, and decay constant λ with presets for Carbon-14, Phosphorus-32, and Iodine-131.",
    "summary": "Solve first-order nuclear decay kinetics N(t) = N₀(½)^(t/t₁/₂), decay constant λ, remaining isotope fraction, and Radiocarbon (¹⁴C) / medical isotope presets."
  },
  {
    "path": "/tools/math/scientific-expression-evaluator",
    "category": "Mathematics",
    "title": "Scientific & Complex Expression Evaluator",
    "seoTitle": "Free Scientific & Complex Expression Calculator (PEMDAS & a+bi) | University Tutors",
    "seoDescription": "Evaluate nested algebraic, trigonometric, logarithmic, factorial, and complex (a + bi) expressions locally in your browser with step-by-step operator precedence.",
    "summary": "Evaluate nested PEMDAS expressions with trigonometric, logarithmic, hyperbolic, factorial, combinatoric, and full a + bi complex arithmetic."
  },
  {
    "path": "/tools/math/quadratic-polynomial-solver",
    "category": "Mathematics",
    "title": "Quadratic, Cubic & Polynomial Equation Solver",
    "seoTitle": "Quadratic, Cubic & Polynomial Root Solver (Real & Complex) | University Tutors",
    "seoDescription": "Solve quadratic, cubic, and higher-degree polynomial equations step-by-step. Computes discriminant Δ = b² − 4ac, complex roots, vertex, and factored form.",
    "summary": "Find exact real and complex conjugate roots for quadratic, cubic, and higher-degree polynomials with discriminant Δ, vertex, axis of symmetry, and factored form."
  },
  {
    "path": "/tools/math/linear-equations-system-solver",
    "category": "Mathematics",
    "title": "System of Linear Equations Solver (2×2, 3×3, N×N)",
    "seoTitle": "System of Linear Equations Solver (2x2, 3x3, 4x4) — Gaussian & Cramer | University Tutors",
    "seoDescription": "Solve 2x2, 3x3, and 4x4 linear equation systems step-by-step using Gaussian elimination (RREF) and Cramer’s Rule. Classifies unique, infinite, or inconsistent systems.",
    "summary": "Solve 2×2, 3×3, and 4×4 linear systems via Gaussian Elimination (RREF) and Cramer’s Rule with full consistency classification."
  },
  {
    "path": "/tools/math/fraction-ratio-percentage-solver",
    "category": "Mathematics",
    "title": "Fraction, Ratio, GCD/LCM & Percentage Step-by-Step Solver",
    "seoTitle": "Exact Fraction, Ratio, GCD/LCM & Percentage Step-by-Step Calculator | University Tutors",
    "seoDescription": "Add, subtract, multiply, and divide fractions in exact lowest terms, compute Euclidean GCD/LCM and prime factorizations, and solve percentage change.",
    "summary": "Perform exact fraction arithmetic, mixed-number simplification, Euclidean GCD/LCM, prime factorization, and percentage change derivations."
  },
  {
    "path": "/tools/math/logarithm-exponent-simplifier",
    "category": "Mathematics",
    "title": "Logarithm, Exponent & Radical Simplifier",
    "seoTitle": "Logarithm Change-of-Base, Exponential Equation & Radical Simplifier | University Tutors",
    "seoDescription": "Simplify logarithms with change-of-base steps, solve exponential equations a^(bx+c)=d, and reduce square/nth-root radicals into exact surd form.",
    "summary": "Apply logarithm laws, change-of-base conversions, solve exponential growth equations a^(bx+c) = d, and simplify exact surds √n = k√m."
  },
  {
    "path": "/tools/math/interactive-unit-circle",
    "category": "Mathematics",
    "title": "Interactive Unit Circle & Trigonometry Explorer",
    "seoTitle": "Interactive Unit Circle Explorer — Sin, Cos, Tan, Radians & Reference Angles | University Tutors",
    "seoDescription": "Explore the interactive Unit Circle in degrees and radians. View live sin, cos, tan, csc, sec, cot values, ASTC quadrant signs, reference angles, and sine waves.",
    "summary": "Drag around the unit circle x² + y² = 1 to inspect exact and decimal sin, cos, tan, csc, sec, cot, quadrant signs, reference angles, and wave projections."
  },
  {
    "path": "/tools/math/triangle-law-sines-cosines-solver",
    "category": "Mathematics",
    "title": "Triangle Solver (Law of Sines & Cosines)",
    "seoTitle": "Triangle Solver — Law of Sines, Law of Cosines & Heron’s Area | University Tutors",
    "seoDescription": "Solve SSS, SAS, ASA, and AAS triangles step-by-step using the Law of Cosines and Law of Sines. Computes angles, sides, Heron’s area, inradius, and circumradius.",
    "summary": "Solve SSS, SAS, ASA, and AAS oblique triangles with live scaled SVG geometry, Heron’s area, perimeter, inradius r, and circumradius R."
  },
  {
    "path": "/tools/math/conic-sections-visualizer",
    "category": "Mathematics",
    "title": "2D Coordinate Geometry & Conic Sections Visualizer",
    "seoTitle": "Conic Sections Visualizer — Ellipse, Hyperbola, Parabola & Circle Plotter | University Tutors",
    "seoDescription": "Plot ellipses, hyperbolas, parabolas, and circles interactively. Calculates foci, vertices, eccentricity e, directrix, latus rectum, and asymptote equations.",
    "summary": "Plot circles, ellipses, parabolas, and hyperbolas on an interactive Cartesian plane with foci, vertices, directrix, eccentricity e, and asymptotes."
  },
  {
    "path": "/tools/math/complex-number-polar-converter",
    "category": "Mathematics",
    "title": "Complex Number & Polar/Euler Form Converter",
    "seoTitle": "Complex Number Polar, Euler & De Moivre’s Theorem Calculator | University Tutors",
    "seoDescription": "Convert complex numbers between rectangular (a+bi), polar (r∠θ), and Euler (re^iθ) forms, and plot De Moivre powers and n-th roots on an interactive Argand diagram.",
    "summary": "Convert between rectangular a + bi, polar r∠θ, and Euler re^(iθ) forms, and compute De Moivre powers zⁿ and all n-th roots on the Argand plane."
  },
  {
    "path": "/tools/math/symbolic-derivative-calculator",
    "category": "Mathematics",
    "title": "Symbolic Derivative & Tangent Line Calculator",
    "seoTitle": "Symbolic Derivative & Tangent Line Calculator (f′, f″ & Graph) | University Tutors",
    "seoDescription": "Differentiate algebraic, trigonometric, exponential, and logarithmic functions symbolically. Finds f′(x), f″(x), tangent & normal line equations at x = a, and plots curves.",
    "summary": "Compute symbolic first, second, and third derivatives f′(x), f″(x), f‴(x), tangent and normal lines at x = a, and plot f(x) alongside its derivative."
  },
  {
    "path": "/tools/math/definite-integral-riemann-plotter",
    "category": "Mathematics",
    "title": "Definite Integral & Riemann Sum Area Plotter",
    "seoTitle": "Definite Integral & Riemann Sum Plotter (Left, Midpoint, Trapezoid, Simpson) | University Tutors",
    "seoDescription": "Plot Riemann rectangles and trapezoids for any function f(x) on [a, b]. Compares Left, Right, Midpoint, Trapezoidal, and Simpson’s Rule against exact integration.",
    "summary": "Visualize ∫_a^b f(x) dx with shaded subintervals and compare Left, Right, Midpoint, Trapezoidal, and Simpson’s 1/3 Rule approximations."
  },
  {
    "path": "/tools/math/limits-lhopital-explorer",
    "category": "Mathematics",
    "title": "Limits & L’Hôpital’s Rule Explorer",
    "seoTitle": "Limits & L’Hôpital’s Rule Calculator — Left/Right Limits & Asymptotes | University Tutors",
    "seoDescription": "Evaluate one-sided and two-sided limits lim_{x->a} f(x), inspect numerical approach tables, apply L’Hôpital’s Rule on 0/0 forms, and classify discontinuities.",
    "summary": "Evaluate left-hand, right-hand, and two-sided limits lim_{x→a} f(x), classify removable/jump/infinite discontinuities, and resolve 0/0 indeterminate forms."
  },
  {
    "path": "/tools/math/taylor-maclaurin-series-visualizer",
    "category": "Mathematics",
    "title": "Taylor & Maclaurin Series Expansion Visualizer",
    "seoTitle": "Taylor & Maclaurin Series Calculator & Polynomial Graph Visualizer | University Tutors",
    "seoDescription": "Generate Taylor and Maclaurin polynomial expansions around x = a up to degree n, compute Lagrange remainder error, and visualize convergence against f(x).",
    "summary": "Expand smooth functions around x = a up to degree n, inspect polynomial terms Pₙ(x), compute truncation error, and overlay Pₙ(x) onto f(x)."
  },
  {
    "path": "/tools/math/sequence-series-convergence-tester",
    "category": "Mathematics",
    "title": "Sequence & Infinite Series Convergence Tester",
    "seoTitle": "Infinite Series Convergence Calculator — Ratio, Root, p-Series & Geometric | University Tutors",
    "seoDescription": "Test infinite series Σ a_n for convergence or divergence using the Divergence, Ratio, Root, p-Series, and Alternating Series tests with partial sum plots.",
    "summary": "Analyze sequences aₙ, plot partial sums S_N = Σ aₙ, compute exact geometric/arithmetic sums, and run Divergence, Ratio, Root, and Alternating Series tests."
  },
  {
    "path": "/tools/math/matrix-algebra-rref-lab",
    "category": "Mathematics",
    "title": "Full Matrix Algebra & RREF Decomposition Lab",
    "seoTitle": "Matrix Calculator — RREF Step-by-Step, Inverse, Determinant & Rank | University Tutors",
    "seoDescription": "Perform matrix multiplication, determinant, inverse A⁻¹, rank, trace, transpose, and step-by-step Reduced Row Echelon Form (RREF) locally in your browser.",
    "summary": "Compute A + B, A − B, AB, det(A), trace(A), rank(A), transpose Aᵀ, inverse A⁻¹, and step-by-step Gauss–Jordan Reduced Row Echelon Form."
  },
  {
    "path": "/tools/math/eigenvalues-eigenvectors-calculator",
    "category": "Mathematics",
    "title": "Eigenvalues, Eigenvectors & Diagonalization Calculator",
    "h1": "Eigenvalue & Eigenvector Calculator (2×2 & 3×3)",
    "valueProp": "Compute characteristic polynomials, real or complex eigenvalues λ, eigenvectors, and diagonalization (A = PDP⁻¹) step by step in your browser.",
    "seoTitle": "Free Eigenvalue & Eigenvector Calculator (2x2 & 3x3 Steps)",
    "seoDescription": "Free eigenvalue calculator and eigenvector calculator for 2x2 and 3x3 matrices. Get characteristic polynomials, real or complex λ, and diagonalization.",
    "summary": "Compute characteristic polynomials, real or complex eigenvalues λ, eigenvectors, and diagonalization (A = PDP⁻¹) step by step in your browser.",
    "keywords": [
      "eigenvalue calculator",
      "eigenvector calculator",
      "eigenvalues and eigenvectors 3x3",
      "characteristic polynomial calculator",
      "matrix diagonalization calculator"
    ],
    "faqs": [
      {
        "question": "How do you find eigenvalues and eigenvectors of a 2×2 or 3×3 matrix?",
        "answer": "Solve the characteristic equation det(A − λI) = 0 to find each eigenvalue λ, then substitute each λ into (A − λI)v = 0 and solve the homogeneous system via row reduction to get the corresponding non-zero eigenvectors v."
      },
      {
        "question": "How can I quickly verify my eigenvalue calculator results on an exam?",
        "answer": "Use two built-in matrix invariants: the sum of all eigenvalues (counted with multiplicity) must equal the matrix trace tr(A), and the product of all eigenvalues must equal the determinant det(A)."
      },
      {
        "question": "Why are eigenvectors only unique up to a non-zero scalar multiple?",
        "answer": "If Av = λv, then multiplying by any non-zero constant c still satisfies A(cv) = λ(cv). That means any non-zero scalar multiple of an eigenvector spans the same 1D eigenspace line."
      },
      {
        "question": "When is a matrix not diagonalizable even if it has eigenvalues?",
        "answer": "An n×n matrix fails to be diagonalizable (is defective) when an eigenvalue’s geometric multiplicity (dimension of Null(A − λI)) is strictly smaller than its algebraic multiplicity, leaving fewer than n linearly independent eigenvectors."
      }
    ],
    "serviceCta": {
      "heading": "Stuck on linear algebra proofs, diagonalization, or exam prep?",
      "subtext": "Walk through matrix theory and eigenvalue problem sets 1-on-1 with a verified mathematics tutor.",
      "buttonLabel": "Book a 1-on-1 Math Tutor",
      "href": "/services/1-on-1-live-tutoring",
      "view": "service-1on1"
    }
  },
  {
    "path": "/tools/math/3d-vector-dot-cross-visualizer",
    "category": "Mathematics",
    "title": "3D Vector Operations & Dot/Cross Product Visualizer",
    "seoTitle": "3D Vector Dot Product, Cross Product, Angle & Projection Visualizer | University Tutors",
    "seoDescription": "Calculate 3D vector magnitudes, unit vectors, dot product, cross product u × v, angle θ, orthogonal projection, and parallelogram area with an interactive 3D plot.",
    "summary": "Plot 3D vectors u, v, and u × v interactively while computing magnitudes, unit vectors, dot product, angle θ, vector projection, and parallelogram area."
  },
  {
    "path": "/tools/math/vector-calculus-grad-div-curl",
    "category": "Mathematics",
    "title": "Vector Calculus Operator Suite (Gradient, Divergence & Curl)",
    "seoTitle": "Gradient, Divergence, Curl & Laplacian Calculator (Vector Calculus) | University Tutors",
    "seoDescription": "Evaluate Gradient ∇f, Divergence ∇·F, Curl ∇×F, and Laplacian ∇²f symbolically and numerically at (x₀, y₀, z₀) with conservative and incompressible field tests.",
    "summary": "Compute symbolic and point-evaluated Gradient ∇f, Laplacian ∇²f, Divergence ∇·F, Curl ∇×F, conservative/solenoidal checks, and Jacobian determinants."
  },
  {
    "path": "/tools/math/descriptive-statistics-boxplot",
    "category": "Mathematics",
    "title": "Descriptive Statistics & Box-Plot Generator",
    "seoTitle": "Descriptive Statistics, Quartile IQR, Outlier & Box-Plot Generator | University Tutors",
    "seoDescription": "Paste raw numbers or CSV data to calculate mean, median, mode, sample/population standard deviation, quartiles, IQR, Tukey outliers, and render a clean Box-Plot.",
    "summary": "Compute mean, median, mode, sample/population SD, quartiles Q₁–Q₃, IQR, skewness, and 1.5×IQR outliers from raw CSV/number lists with a live SVG Box-Plot."
  },
  {
    "path": "/tools/math/probability-distribution-explorer",
    "category": "Mathematics",
    "title": "Probability Distribution Explorer (Normal, Binomial, Poisson, t, χ²)",
    "seoTitle": "Probability Distribution Calculator — Normal, Binomial, Poisson, t & Chi-Square | University Tutors",
    "seoDescription": "Interactive probability calculator and PDF/PMF curve plotter for Normal Z-scores, Binomial, Poisson, Student’s t, and Chi-Square distributions.",
    "summary": "Calculate exact tail and interval probabilities P(X ≤ x), P(X ≥ x), P(a ≤ X ≤ b), Z-scores, and shaded PDF/PMF curves for Normal, Binomial, Poisson, Student’s t, and χ²."
  },
  {
    "path": "/tools/math/hypothesis-testing-suite",
    "category": "Mathematics",
    "title": "Hypothesis Testing Suite (Z-Test, T-Test, ANOVA, Chi-Square)",
    "h1": "Hypothesis Testing Calculator (Z-Test, T-Test, ANOVA & χ²)",
    "valueProp": "Run Z-tests, 1- and 2-sample Welch t-tests, One-Way ANOVA, and Chi-Square tests to get exact p-values, confidence intervals, and H₀ decisions instantly.",
    "seoTitle": "Free Hypothesis Testing Calculator: T-Test, Z-Test & ANOVA",
    "seoDescription": "Run 1 & 2-sample t-tests, Z-tests, One-Way ANOVA, and Chi-Square tests free. Get exact p-values, confidence intervals, and clear H₀ reject decisions.",
    "summary": "Run Z-tests, 1- and 2-sample Welch t-tests, One-Way ANOVA, and Chi-Square tests to get exact p-values, confidence intervals, and H₀ decisions instantly.",
    "keywords": [
      "hypothesis testing calculator",
      "t test p value calculator",
      "z test calculator",
      "one way anova calculator",
      "chi square goodness of fit calculator"
    ],
    "faqs": [
      {
        "question": "When should I use a Z-test instead of a t-test?",
        "answer": "Use a Z-test when the population standard deviation σ is known (or for large-sample proportions). Whenever σ is unknown and estimated from sample standard deviation s, use a t-test."
      },
      {
        "question": "How do I interpret a p-value against my significance level α?",
        "answer": "The p-value is the probability of observing a test statistic at least as extreme as yours assuming H₀ is true. If p ≤ α (typically 0.05), reject H₀; if p > α, fail to reject H₀."
      },
      {
        "question": "Why should I run One-Way ANOVA instead of multiple t-tests across 3+ groups?",
        "answer": "Running separate pairwise t-tests across three or more groups inflates your family-wise Type I (false positive) error rate well above 5%, whereas One-Way ANOVA tests all group means simultaneously at a controlled α."
      },
      {
        "question": "What assumptions must be met for a Chi-Square Goodness-of-Fit test?",
        "answer": "Data must be independent raw frequency counts (never percentages or proportions), categories must be mutually exclusive, and expected counts Eᵢ should generally be at least 5 per cell."
      }
    ],
    "serviceCta": {
      "heading": "Stuck interpreting p-values for a statistics lab or thesis chapter?",
      "subtext": "Review your statistical tests, APA write-ups, and data analysis 1-on-1 with a verified statistics tutor.",
      "buttonLabel": "Get 1-on-1 Statistics Guidance",
      "href": "/services/assignment-guidance",
      "view": "service-assignment"
    }
  },
  {
    "path": "/tools/math/regression-curve-fitting-analyzer",
    "category": "Mathematics",
    "title": "Linear, Polynomial & Regression Analyzer",
    "seoTitle": "Linear & Polynomial Regression Calculator — R², RMSE, Scatter & Residuals | University Tutors",
    "seoDescription": "Fit linear, polynomial, exponential, and logarithmic regression equations to (x, y) data. Computes slope, intercept, R², Pearson r, RMSE, and plots residuals.",
    "summary": "Fit Ordinary Least Squares (OLS) linear, quadratic, cubic, exponential, and logarithmic models with equation coefficients, R², Pearson r, RMSE, and scatter + residual plots."
  },
  {
    "path": "/tools/math/combinatorics-permutations-calculator",
    "category": "Mathematics",
    "title": "Combinatorics, Permutations (nPr, nCr) & Pascal’s Triangle",
    "seoTitle": "Combinatorics, Permutations (nPr), Combinations (nCr) & Pascal’s Triangle | University Tutors",
    "seoDescription": "Calculate factorials, nPr permutations, nCr combinations (with and without repetition), stars-and-bars multisets, and explore an interactive Pascal’s Triangle.",
    "summary": "Compute factorials n!, permutations nPr, combinations nCr (with and without repetition), Binomial Theorem terms, and highlight interactive Pascal’s Triangle rows."
  },
  {
    "path": "/tools/math/ode-slope-field-rk4-plotter",
    "category": "Mathematics",
    "title": "Ordinary Differential Equation (ODE) & Slope Field Plotter",
    "seoTitle": "ODE Slope Field Plotter & Runge-Kutta (RK4) / Euler Solver | University Tutors",
    "seoDescription": "Plot direction fields for first-order differential equations dy/dx = f(x, y) and trace Euler and 4th-Order Runge-Kutta (RK4) solution curves with step tables.",
    "summary": "Render 2D direction/slope fields for dy/dx = f(x, y) and trace initial-value solution trajectories comparing Euler’s Method against 4th-Order Runge–Kutta (RK4)."
  },
  {
    "path": "/tools/math/laplace-fourier-transform-studio",
    "category": "Mathematics",
    "title": "Laplace & Fourier Transform Solver & Harmonic Visualizer",
    "seoTitle": "Laplace Transform Table Solver & Fourier Series Wave Visualizer | University Tutors",
    "seoDescription": "Look up and evaluate forward/inverse Laplace transforms with ROC & poles, and visualize Fourier series harmonic synthesis for square, sawtooth, and triangle waves.",
    "summary": "Compute forward & inverse Laplace transforms L{f(t)} ↔ F(s) with s-plane poles, and synthesize square, sawtooth, and triangle waves via N-harmonic Fourier series."
  },
  {
    "path": "/tools/math/numerical-root-finding-lab",
    "category": "Mathematics",
    "title": "Numerical Root-Finding & Optimization Lab",
    "seoTitle": "Newton-Raphson, Bisection & Secant Method Root Calculator | University Tutors",
    "seoDescription": "Solve f(x) = 0 step-by-step using Newton-Raphson, Bisection, and Secant methods with complete iteration tables, error bounds, and function curve plots.",
    "summary": "Solve nonlinear transcendental equations f(x) = 0 with full iteration tables and error convergence plots for Newton–Raphson, Bisection, and Secant methods."
  },
  {
    "path": "/tools/math/number-theory-modular-rsa-calculator",
    "category": "Mathematics",
    "title": "Number Theory, Modular Arithmetic & RSA Cryptography Lab",
    "h1": "Modular Arithmetic, Extended Euclidean & RSA Calculator",
    "valueProp": "Compute Extended Euclidean Bézout steps, modular inverses (a⁻¹ mod m), Euler’s totient φ(n), Chinese Remainder Theorem systems, and RSA keys step by step.",
    "seoTitle": "Modular Inverse, Extended Euclidean & RSA Key Calculator",
    "seoDescription": "Free modular arithmetic & RSA calculator. Solve Extended Euclidean GCD, modular inverses a⁻¹ mod m, Euler’s totient φ(n), CRT, and RSA encryption.",
    "summary": "Compute Extended Euclidean Bézout steps, modular inverses (a⁻¹ mod m), Euler’s totient φ(n), Chinese Remainder Theorem systems, and RSA keys step by step.",
    "keywords": [
      "modular inverse calculator",
      "extended euclidean algorithm calculator",
      "rsa key calculator",
      "chinese remainder theorem calculator",
      "euler totient calculator"
    ],
    "faqs": [
      {
        "question": "When does a modular multiplicative inverse a⁻¹ mod m exist?",
        "answer": "A modular inverse exists if and only if a and m are coprime, meaning gcd(a, m) = 1. Use the Extended Euclidean Algorithm to find integers x and y with ax + my = 1, where x mod m is the inverse."
      },
      {
        "question": "How do I calculate the RSA private key d from primes p, q, and public exponent e?",
        "answer": "First compute n = p × q and Euler’s totient φ(n) = (p − 1)(q − 1), then find d as the modular inverse of e modulo φ(n) so that e·d ≡ 1 (mod φ(n))—never modulo n."
      },
      {
        "question": "How does fast modular exponentiation compute large powers like mᵉ mod n?",
        "answer": "Binary square-and-multiply writes the exponent in binary and reduces modulo n after every squaring and multiplication step, computing exact remainders in O(log e) steps without integer overflow."
      },
      {
        "question": "What condition is required to solve a system with the Chinese Remainder Theorem (CRT)?",
        "answer": "Standard CRT guarantees a unique solution modulo M = m₁m₂…mₖ whenever all moduli are pairwise coprime (gcd(mᵢ, mⱼ) = 1 for every pair i ≠ j)."
      }
    ],
    "serviceCta": {
      "heading": "Working through discrete math proofs or a cryptography problem set?",
      "subtext": "Get step-by-step assignment guidance from a verified university mathematics or computer science tutor.",
      "buttonLabel": "Get 1-on-1 Assignment Guidance",
      "href": "/services/assignment-guidance",
      "view": "service-assignment"
    }
  },
  {
    "path": "/tools/sql-playground",
    "category": "Computer Science",
    "title": "Client-Side SQL Query Playground",
    "seoTitle": "Free Online SQL Query Playground & Practice Sandbox | University Tutors",
    "seoDescription": "Practice SQL JOIN, GROUP BY, HAVING, aggregate functions, and subqueries 100% locally in your browser with pre-loaded university tables and instant CSV export.",
    "summary": "Write and execute SQL queries locally against pre-loaded university tables (Students, Courses, Enrollments) with JOIN, GROUP BY, HAVING, subqueries, and CSV export.",
    "keywords": [
      "online sql playground",
      "sql compiler online",
      "sqlite online",
      "sql practice online",
      "sql query runner",
      "sql join practice",
      "sql group by having examples",
      "free sql sandbox"
    ]
  },
  {
    "path": "/tools/truth-table-generator",
    "category": "Computer Science",
    "title": "Boolean Logic Gate & Truth Table Generator",
    "seoTitle": "Boolean Truth Table Generator & Logic Gate Diagram Builder | University Tutors",
    "seoDescription": "Generate step-by-step Boolean truth tables (up to 5 variables), canonical Sum of Products (SOP), Product of Sums (POS), and SVG logic gate circuits locally.",
    "summary": "Parse Boolean expressions up to 5 variables with step-by-step sub-expression columns, canonical SOP/POS forms, and an auto-drawn SVG logic gate diagram.",
    "keywords": [
      "truth table generator",
      "boolean algebra calculator",
      "logic gate simulator",
      "sop and pos calculator",
      "boolean expression simplifier",
      "xor nand nor truth table",
      "digital logic circuit drawer"
    ]
  },
  {
    "path": "/tools/binary-hex-converter",
    "category": "Computer Science",
    "title": "Number Base, Two's Complement & IEEE 754 Converter",
    "seoTitle": "Binary Hex Converter, Two's Complement & IEEE 754 Calculator | University Tutors",
    "seoDescription": "Convert Binary, Octal, Decimal, and Hexadecimal in real time, inspect interactive 8/16/32-bit Two's Complement and IEEE 754 float bits, and compute bitwise operations.",
    "summary": "Bidirectional Binary, Octal, Decimal, and Hex converter with interactive 8/16/32-bit Two's Complement, IEEE 754 single-precision bit breakdown, and bitwise calculator.",
    "keywords": [
      "binary to decimal converter",
      "hex to binary converter",
      "two's complement calculator",
      "ieee 754 floating point converter",
      "float to hex converter",
      "bitwise calculator online",
      "octal to hexadecimal"
    ]
  },
  {
    "path": "/tools/algorithm-visualizer",
    "category": "Computer Science",
    "title": "Interactive Sorting & Pathfinding Algorithm Visualizer",
    "seoTitle": "Interactive Sorting & Binary Search Algorithm Visualizer | University Tutors",
    "seoDescription": "Watch Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, and Binary Search step by step with live comparison and swap counters.",
    "summary": "Step-by-step animated visualizer for Bubble, Selection, Insertion, Merge, Quick Sort, and Binary Search with live comparisons, swaps, speed, and array controls.",
    "keywords": [
      "sorting algorithm visualizer",
      "algorithm visualizer online",
      "quick sort visualizer",
      "merge sort step by step",
      "bubble sort animation",
      "binary search visualizer",
      "time complexity comparison"
    ]
  },
  {
    "path": "/tools/data-structure-visualizer",
    "category": "Computer Science",
    "title": "Data Structure & Binary Search Tree (BST) Explorer",
    "seoTitle": "Interactive Binary Search Tree (BST), Stack & Queue Visualizer | University Tutors",
    "seoDescription": "Build Binary Search Trees, Stacks, and Queues interactively. Insert, delete, search, and animate In-Order, Pre-Order, Post-Order, and Level-Order (BFS) traversals.",
    "summary": "Insert, delete, and search nodes in an interactive SVG Binary Search Tree, Stack, or Queue with animated In-Order, Pre-Order, Post-Order, and BFS traversals.",
    "keywords": [
      "binary search tree visualizer",
      "bst visualizer online",
      "data structure visualizer",
      "inorder preorder postorder traversal",
      "bfs level order tree traversal",
      "stack and queue visualizer",
      "tree traversal generator"
    ]
  },
  {
    "path": "/tools/subnet-calculator",
    "category": "Computer Science",
    "title": "IPv4 / CIDR Subnet Mask Calculator",
    "seoTitle": "Free IPv4 & CIDR Subnet Calculator with 32-Bit Binary Map | University Tutors",
    "seoDescription": "Calculate IPv4 network address, broadcast address, usable host range, wildcard mask, CIDR prefix (/0–/32), and 32-bit binary bitmaps instantly in your browser.",
    "summary": "Compute Network, Broadcast, First/Last Usable Host, Wildcard Mask, IP Class, Private/Public scope, and a color-coded 32-bit binary network vs. host bit map.",
    "keywords": [
      "subnet calculator",
      "ipv4 cidr calculator",
      "subnet mask calculator",
      "cidr to ip range",
      "network and broadcast address calculator",
      "wildcard mask calculator",
      "usable host calculator"
    ]
  },
  {
    "path": "/tools/regex-tester",
    "category": "Computer Science",
    "title": "Regex Tester, Debugger & Plain-English Explainer",
    "seoTitle": "Free Online Regex Tester, Debugger & Plain-English Explainer | University Tutors",
    "seoDescription": "Test JavaScript regular expressions with live match highlights, capture group tables, common CS validation presets, and plain-English token explanations locally.",
    "summary": "Test regular expressions live with flags (g, i, m, s), highlighted match ranges, capture group breakdown tables, CS presets, and token-by-token English explanations.",
    "keywords": [
      "regex tester",
      "regex debugger online",
      "regular expression tester",
      "regex explainer",
      "regex capture group tester",
      "email ipv4 regex validator",
      "javascript regex playground"
    ]
  },
  {
    "path": "/tools/big-o-calculator",
    "category": "Computer Science",
    "title": "Big-O Time & Space Complexity Analyzer & Reference",
    "seoTitle": "Big-O Time & Space Complexity Analyzer & Growth Chart | University Tutors",
    "seoDescription": "Analyze loop and recursion complexity in JS, Python, Java, or C++ and compare O(1), O(log n), O(n), O(n log n), O(n^2), and O(2^n) operation counts interactively.",
    "summary": "Paste JS/Python/Java/C++ loops or choose algorithm patterns to estimate Time & Space Big-O complexity alongside an interactive n = 10 to 10,000 growth-rate chart.",
    "keywords": [
      "big o notation calculator",
      "time complexity calculator",
      "space complexity analyzer",
      "big o cheat sheet chart",
      "algorithm complexity estimator",
      "o(n log n) vs o(n^2)",
      "code time complexity checker"
    ]
  },
  {
    "path": "/tools/code-formatter-diff",
    "category": "Computer Science",
    "title": "JSON / XML / YAML Formatter, Validator & Side-by-Side Diff Checker",
    "seoTitle": "Free JSON, XML & YAML Formatter, Validator & Code Diff Checker | University Tutors",
    "seoDescription": "Format, minify, validate with line numbers, convert JSON to YAML or CSV, and compare code side-by-side with LCS diff highlighting 100% locally in your browser.",
    "summary": "Pretty-print, minify, validate JSON/XML/YAML with exact line diagnostics, convert between JSON, YAML, and CSV, and run a side-by-side line diff highlighter.",
    "keywords": [
      "json formatter online",
      "json validator",
      "yaml to json converter",
      "json to csv converter",
      "xml formatter and validator",
      "diff checker online",
      "side by side code compare"
    ]
  },
  {
    "path": "/tools/crypto-jwt-tool",
    "category": "Computer Science",
    "title": "Hash Generator, Base64 & JWT Inspector",
    "seoTitle": "Free SHA-256 Hash Generator, Base64 & Local JWT Decoder | University Tutors",
    "seoDescription": "Compute SHA-1/256/384/512 hashes with browser Web Crypto API, encode/decode Base64 & Base64URL, and inspect JWT headers, claims, and expiration dates locally.",
    "summary": "Generate SHA-1, SHA-256, SHA-384, and SHA-512 hashes via Web Crypto API, encode/decode Base64 & URL strings, and decode JWT headers, payloads, and expirations locally.",
    "keywords": [
      "sha256 hash generator",
      "jwt decoder online",
      "base64 encode decode",
      "jwt token inspector",
      "sha512 hash calculator",
      "url encoder decoder",
      "base64url converter"
    ]
  }
];

export const TOOLS_SEO_META_BY_PATH: Record<string, ToolSeoMeta> = Object.fromEntries(
  TOOLS_SEO_META_LIST.map((item) => [item.path.toLowerCase(), item])
);
