export interface MegaToolItem {
  label: string;
  tag: string;
  url: string;
  view: string;
}

export interface MegaToolHub {
  id: 'cs' | 'math' | 'biology' | 'chemistry' | 'utilities';
  label: string;
  shortLabel: string;
  badge: string;
  hubUrl: string;
  hubView: string;
  tagline: string;
  tabs: string[];
  tools: MegaToolItem[];
}

export const MEGA_TOOL_HUBS: MegaToolHub[] = [
  {
    id: 'cs',
    label: 'Computer Science & Coding Hub',
    shortLabel: 'Computer Science Hub',
    badge: '10 FREE TOOLS',
    hubUrl: '/tools/computer-science',
    hubView: 'tools/computer-science',
    tagline: 'SQL, Truth Tables, IEEE 754, BST, Subnetting, Big-O & JWT',
    tabs: ['ALL', 'Algorithms & DS', 'Databases & Web', 'Systems & Logic', 'Networking & Security'],
    tools: [
      { label: 'SQL Query Playground', tag: 'Databases & Web', url: '/tools/sql-playground', view: 'tools/sql-playground' },
      { label: 'Boolean Truth Table & Gates', tag: 'Systems & Logic', url: '/tools/truth-table-generator', view: 'tools/truth-table-generator' },
      { label: 'Binary, Hex & IEEE 754', tag: 'Systems & Logic', url: '/tools/binary-hex-converter', view: 'tools/binary-hex-converter' },
      { label: 'Algorithm Visualizer', tag: 'Algorithms & DS', url: '/tools/algorithm-visualizer', view: 'tools/algorithm-visualizer' },
      { label: 'BST, Stack & Queue Lab', tag: 'Algorithms & DS', url: '/tools/data-structure-visualizer', view: 'tools/data-structure-visualizer' },
      { label: 'IPv4 / CIDR Subnet Calc', tag: 'Networking & Security', url: '/tools/subnet-calculator', view: 'tools/subnet-calculator' },
      { label: 'Regex Tester & Explainer', tag: 'Databases & Web', url: '/tools/regex-tester', view: 'tools/regex-tester' },
      { label: 'Big-O Complexity Lab', tag: 'Algorithms & DS', url: '/tools/big-o-calculator', view: 'tools/big-o-calculator' },
      { label: 'JSON / XML / YAML & Diff', tag: 'Databases & Web', url: '/tools/code-formatter-diff', view: 'tools/code-formatter-diff' },
      { label: 'Hash, Base64 & JWT Lab', tag: 'Networking & Security', url: '/tools/crypto-jwt-tool', view: 'tools/crypto-jwt-tool' },
    ],
  },
  {
    id: 'math',
    label: 'Mathematics & Statistics Hub',
    shortLabel: 'Mathematics & Stats Hub',
    badge: '27 FREE TOOLS',
    hubUrl: '/tools/math',
    hubView: 'tools/math',
    tagline: 'Algebra, Calculus, RREF, Eigenvalues, ANOVA, RK4 & RSA',
    tabs: ['ALL', 'Algebra & Pre-Calc', 'Calculus & Series', 'Linear Algebra', 'Stats & Probability', 'ODE & Advanced'],
    tools: [
      { label: 'Scientific & Complex Evaluator', tag: 'Algebra & Pre-Calc', url: '/tools/math/scientific-expression-evaluator', view: 'tools/math/scientific-expression-evaluator' },
      { label: 'Quadratic & Polynomial Solver', tag: 'Algebra & Pre-Calc', url: '/tools/math/quadratic-polynomial-solver', view: 'tools/math/quadratic-polynomial-solver' },
      { label: 'Linear System Solver (N×N)', tag: 'Algebra & Pre-Calc', url: '/tools/math/linear-equations-system-solver', view: 'tools/math/linear-equations-system-solver' },
      { label: 'Fractions, GCD/LCM & Ratios', tag: 'Algebra & Pre-Calc', url: '/tools/math/fraction-ratio-percentage-solver', view: 'tools/math/fraction-ratio-percentage-solver' },
      { label: 'Log, Exponent & Surd Solver', tag: 'Algebra & Pre-Calc', url: '/tools/math/logarithm-exponent-simplifier', view: 'tools/math/logarithm-exponent-simplifier' },
      { label: 'Interactive Unit Circle', tag: 'Algebra & Pre-Calc', url: '/tools/math/interactive-unit-circle', view: 'tools/math/interactive-unit-circle' },
      { label: 'Triangle Law of Sines/Cosines', tag: 'Algebra & Pre-Calc', url: '/tools/math/triangle-law-sines-cosines-solver', view: 'tools/math/triangle-law-sines-cosines-solver' },
      { label: 'Conic Sections Visualizer', tag: 'Algebra & Pre-Calc', url: '/tools/math/conic-sections-visualizer', view: 'tools/math/conic-sections-visualizer' },
      { label: 'Complex Polar & De Moivre', tag: 'Algebra & Pre-Calc', url: '/tools/math/complex-number-polar-converter', view: 'tools/math/complex-number-polar-converter' },
      { label: 'Symbolic Derivative & Tangent', tag: 'Calculus & Series', url: '/tools/math/symbolic-derivative-calculator', view: 'tools/math/symbolic-derivative-calculator' },
      { label: 'Definite Integral & Riemann Sums', tag: 'Calculus & Series', url: '/tools/math/definite-integral-riemann-plotter', view: 'tools/math/definite-integral-riemann-plotter' },
      { label: 'Limits & L’Hôpital Explorer', tag: 'Calculus & Series', url: '/tools/math/limits-lhopital-explorer', view: 'tools/math/limits-lhopital-explorer' },
      { label: 'Taylor & Maclaurin Visualizer', tag: 'Calculus & Series', url: '/tools/math/taylor-maclaurin-series-visualizer', view: 'tools/math/taylor-maclaurin-series-visualizer' },
      { label: 'Series Convergence Tester', tag: 'Calculus & Series', url: '/tools/math/sequence-series-convergence-tester', view: 'tools/math/sequence-series-convergence-tester' },
      { label: 'Matrix Algebra & RREF Lab', tag: 'Linear Algebra', url: '/tools/math/matrix-algebra-rref-lab', view: 'tools/math/matrix-algebra-rref-lab' },
      { label: 'Eigenvalues & Eigenvectors', tag: 'Linear Algebra', url: '/tools/math/eigenvalues-eigenvectors-calculator', view: 'tools/math/eigenvalues-eigenvectors-calculator' },
      { label: '3D Vector Dot & Cross Product', tag: 'Linear Algebra', url: '/tools/math/3d-vector-dot-cross-visualizer', view: 'tools/math/3d-vector-dot-cross-visualizer' },
      { label: 'Grad, Div, Curl & Jacobian', tag: 'Linear Algebra', url: '/tools/math/vector-calculus-grad-div-curl', view: 'tools/math/vector-calculus-grad-div-curl' },
      { label: 'Descriptive Stats & Box-Plot', tag: 'Stats & Probability', url: '/tools/math/descriptive-statistics-boxplot', view: 'tools/math/descriptive-statistics-boxplot' },
      { label: 'Probability Distributions', tag: 'Stats & Probability', url: '/tools/math/probability-distribution-explorer', view: 'tools/math/probability-distribution-explorer' },
      { label: 'Hypothesis Testing Suite', tag: 'Stats & Probability', url: '/tools/math/hypothesis-testing-suite', view: 'tools/math/hypothesis-testing-suite' },
      { label: 'Regression & Curve Fitting', tag: 'Stats & Probability', url: '/tools/math/regression-curve-fitting-analyzer', view: 'tools/math/regression-curve-fitting-analyzer' },
      { label: 'Combinatorics & Pascal’s Triangle', tag: 'Stats & Probability', url: '/tools/math/combinatorics-permutations-calculator', view: 'tools/math/combinatorics-permutations-calculator' },
      { label: 'ODE Slope Field & RK4', tag: 'ODE & Advanced', url: '/tools/math/ode-slope-field-rk4-plotter', view: 'tools/math/ode-slope-field-rk4-plotter' },
      { label: 'Laplace & Fourier Studio', tag: 'ODE & Advanced', url: '/tools/math/laplace-fourier-transform-studio', view: 'tools/math/laplace-fourier-transform-studio' },
      { label: 'Newton-Raphson & Root Finding', tag: 'ODE & Advanced', url: '/tools/math/numerical-root-finding-lab', view: 'tools/math/numerical-root-finding-lab' },
      { label: 'Modular Arithmetic, CRT & RSA', tag: 'ODE & Advanced', url: '/tools/math/number-theory-modular-rsa-calculator', view: 'tools/math/number-theory-modular-rsa-calculator' },
    ],
  },
  {
    id: 'biology',
    label: 'Biology Knowledge Hub',
    shortLabel: 'Biology Knowledge Hub',
    badge: '14 FREE TOOLS',
    hubUrl: '/tools/biology',
    hubView: 'tools/biology',
    tagline: 'Punnett, DNA→Protein, PCR, CRISPR, Gel, CFU & Water Potential',
    tabs: ['ALL', 'Genetics & Molecular', 'Cell Bio & Lab Prep', 'Ecology & Physiology'],
    tools: [
      { label: 'Punnett Square Calculator', tag: 'Genetics & Molecular', url: '/tools/biology/punnett-square-calculator', view: 'tools/biology/punnett-square-calculator' },
      { label: 'DNA → RNA → Protein Translator', tag: 'Genetics & Molecular', url: '/tools/biology/dna-rna-protein-translator', view: 'tools/biology/dna-rna-protein-translator' },
      { label: 'PCR Master Mix & Primer Tm', tag: 'Genetics & Molecular', url: '/tools/biology/pcr-master-mix-calculator', view: 'tools/biology/pcr-master-mix-calculator' },
      { label: 'Hardy-Weinberg Calculator', tag: 'Genetics & Molecular', url: '/tools/biology/hardy-weinberg-calculator', view: 'tools/biology/hardy-weinberg-calculator' },
      { label: 'Restriction Digest & Gel Sim', tag: 'Genetics & Molecular', url: '/tools/biology/restriction-digest-gel-simulator', view: 'tools/biology/restriction-digest-gel-simulator' },
      { label: 'CRISPR gRNA & PAM Finder', tag: 'Genetics & Molecular', url: '/tools/biology/crispr-grna-finder', view: 'tools/biology/crispr-grna-finder' },
      { label: 'Serial Dilution & C₁V₁=C₂V₂', tag: 'Cell Bio & Lab Prep', url: '/tools/biology/serial-dilution-molarity-calculator', view: 'tools/biology/serial-dilution-molarity-calculator' },
      { label: 'Bacterial Growth & CFU/mL', tag: 'Cell Bio & Lab Prep', url: '/tools/biology/cell-growth-cfu-calculator', view: 'tools/biology/cell-growth-cfu-calculator' },
      { label: 'Microscope FOV & Specimen Size', tag: 'Cell Bio & Lab Prep', url: '/tools/biology/microscope-fov-calculator', view: 'tools/biology/microscope-fov-calculator' },
      { label: 'Interactive Cell Explorer', tag: 'Cell Bio & Lab Prep', url: '/tools/biology/interactive-cell-explorer', view: 'tools/biology/interactive-cell-explorer' },
      { label: 'Biodiversity Index (H′ & D)', tag: 'Ecology & Physiology', url: '/tools/biology/biodiversity-index-calculator', view: 'tools/biology/biodiversity-index-calculator' },
      { label: 'Plant Water Potential (Ψ)', tag: 'Ecology & Physiology', url: '/tools/biology/water-potential-osmolarity-calculator', view: 'tools/biology/water-potential-osmolarity-calculator' },
      { label: 'Human Physiology Calculators', tag: 'Ecology & Physiology', url: '/tools/biology/human-physiology-calculators', view: 'tools/biology/human-physiology-calculators' },
      { label: 'Taxonomy & Dichotomous Key', tag: 'Ecology & Physiology', url: '/tools/biology/taxonomic-dichotomous-key-builder', view: 'tools/biology/taxonomic-dichotomous-key-builder' },
    ],
  },
  {
    id: 'chemistry',
    label: 'Chemistry Knowledge Hub',
    shortLabel: 'Chemistry Knowledge Hub',
    badge: '16 FREE TOOLS',
    hubUrl: '/tools/chemistry',
    hubView: 'tools/chemistry',
    tagline: 'Periodic Table, Stoichiometry, pH, Titration, Nernst & IR/NMR',
    tabs: ['ALL', 'General & Stoichiometry', 'Solutions & Thermo', 'Organic & Analytical'],
    tools: [
      { label: 'Interactive Periodic Table', tag: 'General & Stoichiometry', url: '/tools/chemistry/interactive-periodic-table', view: 'tools/chemistry/interactive-periodic-table' },
      { label: 'Molar Mass & % Composition', tag: 'General & Stoichiometry', url: '/tools/chemistry/molar-mass-calculator', view: 'tools/chemistry/molar-mass-calculator' },
      { label: 'Chemical Equation Balancer', tag: 'General & Stoichiometry', url: '/tools/chemistry/chemical-equation-balancer', view: 'tools/chemistry/chemical-equation-balancer' },
      { label: 'Limiting Reagent & % Yield', tag: 'General & Stoichiometry', url: '/tools/chemistry/limiting-reagent-yield-calculator', view: 'tools/chemistry/limiting-reagent-yield-calculator' },
      { label: 'Empirical & Molecular Formula', tag: 'General & Stoichiometry', url: '/tools/chemistry/empirical-molecular-formula-finder', view: 'tools/chemistry/empirical-molecular-formula-finder' },
      { label: 'Radioactive Decay & Half-Life', tag: 'General & Stoichiometry', url: '/tools/chemistry/radioactive-decay-halflife-calculator', view: 'tools/chemistry/radioactive-decay-halflife-calculator' },
      { label: 'Concentration Unit Converter', tag: 'Solutions & Thermo', url: '/tools/chemistry/solution-concentration-converter', view: 'tools/chemistry/solution-concentration-converter' },
      { label: 'pH & Henderson-Hasselbalch', tag: 'Solutions & Thermo', url: '/tools/chemistry/ph-buffer-calculator', view: 'tools/chemistry/ph-buffer-calculator' },
      { label: 'Acid-Base Titration Plotter', tag: 'Solutions & Thermo', url: '/tools/chemistry/acid-base-titration-plotter', view: 'tools/chemistry/acid-base-titration-plotter' },
      { label: 'Ideal Gas Law (PV = nRT)', tag: 'Solutions & Thermo', url: '/tools/chemistry/ideal-gas-law-solver', view: 'tools/chemistry/ideal-gas-law-solver' },
      { label: 'Gibbs ΔG & Calorimetry', tag: 'Solutions & Thermo', url: '/tools/chemistry/thermochemistry-gibbs-calculator', view: 'tools/chemistry/thermochemistry-gibbs-calculator' },
      { label: 'Nernst & Cell Potential (E°)', tag: 'Solutions & Thermo', url: '/tools/chemistry/nernst-electrochemistry-solver', view: 'tools/chemistry/nernst-electrochemistry-solver' },
      { label: 'VSEPR Geometry & Hybridization', tag: 'Organic & Analytical', url: '/tools/chemistry/vsepr-molecular-geometry-visualizer', view: 'tools/chemistry/vsepr-molecular-geometry-visualizer' },
      { label: 'Degree of Unsaturation (IHD)', tag: 'Organic & Analytical', url: '/tools/chemistry/degree-of-unsaturation-ihd-calculator', view: 'tools/chemistry/degree-of-unsaturation-ihd-calculator' },
      { label: 'IR & NMR Peak Lookup', tag: 'Organic & Analytical', url: '/tools/chemistry/ir-nmr-spectroscopy-lookup', view: 'tools/chemistry/ir-nmr-spectroscopy-lookup' },
      { label: 'Beer-Lambert & UV-Vis Curve', tag: 'Organic & Analytical', url: '/tools/chemistry/beer-lambert-calibration-plotter', view: 'tools/chemistry/beer-lambert-calibration-plotter' },
    ],
  },
  {
    id: 'utilities',
    label: 'Student Utilities, Writing & PDF Hub',
    shortLabel: 'All Student Utilities',
    badge: '15 FREE TOOLS',
    hubUrl: '/tools',
    hubView: 'tools',
    tagline: 'Paraphraser & AI Checker, Citations, Grade Converter, PDF, CV & Graphs',
    tabs: ['ALL', 'Writing & Citations', 'PDF & Docs', 'Math & Charts', 'Image Tools', 'Study & GPA'],
    tools: [
      { label: 'Academic Paraphraser & AI Checker', tag: 'Writing & Citations', url: '/tools/academic-paraphraser', view: 'tools/academic-paraphraser' },
      { label: 'APA, MLA, Harvard & IEEE Citations', tag: 'Writing & Citations', url: '/tools/citation-generator', view: 'tools/citation-generator' },
      { label: 'ATS Student CV & Resume Maker', tag: 'Writing & Citations', url: '/tools/cv-maker', view: 'tools/cv-maker' },
      { label: 'Academic Study Translator', tag: 'Writing & Citations', url: '/tools/study-translator', view: 'tools/study-translator' },
      { label: 'Free PDF Merger', tag: 'PDF & Docs', url: '/tools/merge-pdf', view: 'tools/merge-pdf' },
      { label: 'Free PDF Splitter & Extractor', tag: 'PDF & Docs', url: '/tools/split-pdf', view: 'tools/split-pdf' },
      { label: 'Images & Notes to PDF Converter', tag: 'PDF & Docs', url: '/tools/images-to-pdf', view: 'tools/images-to-pdf' },
      { label: 'Graph Theory & Network Builder', tag: 'Math & Charts', url: '/tools/graph-theory-network-builder', view: 'tools/graph-theory-network-builder' },
      { label: 'Academic Graph & Chart Builder', tag: 'Math & Charts', url: '/tools/graph-builder', view: 'tools/graph-builder' },
      { label: 'Online Student Whiteboard', tag: 'Math & Charts', url: '/tools/whiteboard', view: 'tools/whiteboard' },
      { label: 'Lecture Notes OCR (Image to Text)', tag: 'Image Tools', url: '/tools/ocr-image-to-text', view: 'tools/ocr-image-to-text' },
      { label: 'Admission Portal Image Compressor', tag: 'Image Tools', url: '/tools/image-compressor', view: 'tools/image-compressor' },
      { label: 'University ID & Passport Resizer', tag: 'Image Tools', url: '/tools/passport-photo-resizer', view: 'tools/passport-photo-resizer' },
      { label: 'University Grade & Credit Converter', tag: 'Study & GPA', url: '/tools/university-grade-converter', view: 'tools/university-grade-converter' },
      { label: 'CGPA, Word Counter & Pomodoro', tag: 'Study & GPA', url: '/tools/cgpa-word-pomodoro', view: 'tools/cgpa-word-pomodoro' },
    ],
  },
];

export const TOTAL_MEGA_TOOLS_COUNT = MEGA_TOOL_HUBS.reduce(
  (sum, hub) => sum + hub.tools.length,
  0
);
