export interface NativeServiceConfig {
  lang: 'de' | 'fr' | 'ar' | 'es' | 'it';
  dir: 'ltr' | 'rtl';
  serviceSlug: '1-on-1-live-tutoring' | 'assignment-guidance' | 'coursework-track' | 'essay-reference-checks';
  serviceHubPath: string; // e.g. '/de/services'
  servicePath: string; // e.g. '/de/services/1-on-1-live-tutoring'
  seoTitle: string;
  metaDescription: string;
  h1: string;
  badge: string;
  currencyCode: string;
  hourlyRateDisplay: string;
  paragraphs: string[];
  featuresTitle: string;
  features: { title: string; description: string }[];
  faqsTitle: string;
  faqs: { question: string; answer: string }[];
  seoKeywords: {
    shortTail: string[];
    longTail: string[];
    lsi: string[];
  };
}

export const NATIVE_SERVICES_MAP: Record<string, NativeServiceConfig> = {
  // --- GERMAN (de) ---
  'de:1-on-1-live-tutoring': {
    lang: 'de',
    dir: 'ltr',
    serviceSlug: '1-on-1-live-tutoring',
    serviceHubPath: '/de/services',
    servicePath: '/de/services/1-on-1-live-tutoring',
    seoTitle: '1-on-1 Live Online Nachhilfe & Akademisches Mentoring | University Tutors',
    metaDescription: 'Erleben Sie maßgeschneiderte 1-on-1 Live Online Nachhilfe mit promovierten Experten für Universitätsmodule, Klausurenvorbereitung und wissenschaftliche Methodik.',
    h1: '1-on-1 Live Online Nachhilfe & Akademische Betreuung',
    badge: 'University Tutors • Geprüfte Fachexperten',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Ab €30 EUR/Std.',
    paragraphs: [
      'Unsere 1-on-1 Live Online Nachhilfe verbindet Universitätsstudierende direkt mit promovierten Fachmentoren und akademischen Experten. Der Unterricht findet interaktiv per HD-Video, Live-Whiteboard und gemeinsamem Code- oder Formel-Sharing statt.',
      'Ob komplexe Analysis, Mikroökonomie, Programmierung oder Jura: Wir unterstützen Sie gezielt bei Ihren Modulprüfungen, Klausuren und dem wissenschaftlichen Verständnis nach ECTS-Standards.'
    ],
    featuresTitle: 'Vorteile unserer 1-on-1 Live Online Nachhilfe',
    features: [
      { title: 'Individuelles Fach-Matching', description: 'Genaue Passung mit einem Experten für Ihr spezifisches Studienmodul und Semester.' },
      { title: 'Interaktives Online Whiteboard', description: 'Gemeinsames Erarbeiten von Formeln, Graphen und Programmcode in Echtzeit.' },
      { title: 'Klausur- & Prüfungsvorbereitung', description: 'Gezieltes Lösen von Altklausuren und Prüfungssimulationen.' },
      { title: '100% Ehrenkodex-Konform', description: 'Fokus auf nachhaltiges Verständnis und methodische Eigenkompetenz.' }
    ],
    faqsTitle: 'Häufig gestellte Fragen zur Live Nachhilfe',
    faqs: [
      { question: 'Wie finden die Live-Sitzungen statt?', answer: 'Online über unser sicheres virtuelles Klassenzimmer mit Video, Audio und interaktivem Whiteboard.' },
      { question: 'Kann ich meinen Mentor selbst auswählen?', answer: 'Ja, wir matchen Sie passgenau oder Sie wählen aus unserem verifizierten Dozentenverzeichnis aus.' }
    ],
    seoKeywords: {
      shortTail: ['Live Online Nachhilfe', 'Nachhilfe Universität', 'Private Nachhilfe Studenten', 'Statistik Nachhilfe'],
      longTail: [
        '1-on-1 Live Online Nachhilfe für Universitätsstudenten in Deutschland und Österreich',
        'professionelle Nachhilfe für Mathematik, Informatik und Wirtschaft',
        'akademische Klausurvorbereitung mit promovierten Dozenten'
      ],
      lsi: ['ECTS Standards', 'Virtuelles Klassenzimmer', 'Wissenschaftliche Methodik', 'Fachexperten Mentoring']
    }
  },
  'de:assignment-guidance': {
    lang: 'de',
    dir: 'ltr',
    serviceSlug: 'assignment-guidance',
    serviceHubPath: '/de/services',
    servicePath: '/de/services/assignment-guidance',
    seoTitle: 'Akademische Hausarbeit & Assignment Guidance | University Tutors',
    metaDescription: 'Professionelle Begleitung und methodische Betreuung für Hausarbeiten, Essays und universitäre Assignments von verifizierten akademischen Mentoren.',
    h1: 'Akademische Hausarbeit & Assignment Guidance',
    badge: 'University Tutors • Methodische Beratung',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Ab €32 EUR/Std.',
    paragraphs: [
      'Unsere Assignment Guidance bietet strukturierte, methodische Betreuung für Ihre universitären Hausarbeiten, Projektberichte und Essays. Von der ersten Fragestellung über die Gliederung bis zur Literatursynthese.',
      'Wir helfen Ihnen, Ihren roten Faden zu schärfen, wissenschaftliche Zitationsregeln (APA 7th, Harvard) einzuhalten und Ihre Argumentation präzise aufzubauen.'
    ],
    featuresTitle: 'Leistungsmerkmale der Assignment Guidance',
    features: [
      { title: 'Gliederungs- & Strukturplanung', description: 'Entwicklung eines fundierten Forschungsdesigns und Inhaltsverzeichnisses.' },
      { title: 'Literaturrecherche & Synthese', description: 'Anleitung zur Einbindung relevanter wissenschaftlicher Fachliteratur.' },
      { title: 'Argumentations- & Stil-Check', description: 'Verbesserung des akademischen Schreibstils und der Stringenz.' },
      { title: 'Zitationsprüfung', description: 'Sicherer Umgang mit APA, Harvard, MLA und Chicago Standards.' }
    ],
    faqsTitle: 'Häufig gestellte Fragen zur Assignment Guidance',
    faqs: [
      { question: 'Schreiben Sie die Hausarbeit für mich?', answer: 'Nein, wir bieten ausschließlich ethisches akademisches Coaching und methodische Beratung im Rahmen der Prüfungsordnung.' },
      { question: 'Wie lange dauert ein Mentoring-Zyklus?', answer: 'Flexibel nach Ihren Abgabefristen – von der Kurzsitzung bis zur semesterbegleitenden Betreuung.' }
    ],
    seoKeywords: {
      shortTail: ['Hausarbeit Hilfe', 'Assignment Guidance', 'Wissenschaftliches Schreiben', 'Essays Korrektur'],
      longTail: [
        'methodische Betreuung für universitäre Hausarbeiten und Essays',
        'akademische Beratung für Literaturrecherche und Gliederung in Deutschland',
        'professioneller Support für wissenschaftliche Arbeiten'
      ],
      lsi: ['APA 7th Zitation', 'Forschungsfrage formulieren', 'Roter Faden', 'Wissenschaftlicher Schreibstil']
    }
  },
  'de:coursework-track': {
    lang: 'de',
    dir: 'ltr',
    serviceSlug: 'coursework-track',
    serviceHubPath: '/de/services',
    servicePath: '/de/services/coursework-track',
    seoTitle: 'Semesterbegleitender Coursework Track | University Tutors',
    metaDescription: 'Strukturierte semesterbegleitende Betreuung für Ihre Universitätsmodule, wöchentliche Übungsblätter und Projektarbeiten.',
    h1: 'Semesterbegleitender Coursework Track',
    badge: 'University Tutors • Kontinuierlicher Erfolg',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Ab €30 EUR/Std.',
    paragraphs: [
      'Der Coursework Track bietet Ihnen eine kontinuierliche, wöchentliche Begleitung durch Ihr gesamtes Semester. Ideal für anspruchsvolle MINT-, Wirtschafts- oder Geisteswissenschaftsmodule.',
      'Gemeinsam mit Ihrem Fachexperten arbeiten Sie wöchentliche Übungsblätter durch, bereiten Laborprotokolle vor und sichern sich Bestnoten in Ihren studienbegleitenden Leistungen.'
    ],
    featuresTitle: 'Vorteile des Coursework Tracks',
    features: [
      { title: 'Wöchentliche feste Sitzungen', description: 'Kontinuierlicher Rhythmus zur optimalen Bewältigung des Semesterstoffs.' },
      { title: 'Übungsblatt-Begleitung', description: 'Gemeinsames Lösen und Verstehen aller wöchentlichen Aufgaben.' },
      { title: 'Punkte- & Notenoptimierung', description: 'Maximierung Ihrer studienbegleitenden ECTS-Punkte.' },
      { title: 'Direkter Chat-Support', description: 'Fragen zwischen den Sitzungen direkt mit Ihrem Mentor klären.' }
    ],
    faqsTitle: 'Häufig gestellte Fragen zum Coursework Track',
    faqs: [
      { question: 'Für welche Semesterdauer gilt der Track?', answer: 'Der Coursework Track ist flexibel auf die Vorlesungszeit Ihres Semesters oder Trimesters abgestimmt.' },
      { question: 'Kann man Module kombinieren?', answer: 'Ja, Sie können Fächer wie Statistik und Höhere Mathematik in einem Track verbinden.' }
    ],
    seoKeywords: {
      shortTail: ['Coursework Track', 'Semesterbegleitung', 'Übungsblätter Hilfe', 'Modul Betreuung'],
      longTail: [
        'semesterbegleitende Nachhilfe für Universitätsmodule in Deutschland',
        'wöchentliches akademisches Mentoring für MINT und Wirtschaft',
        'kontinuierliche Betreuung für Studienleistungen und ECTS'
      ],
      lsi: ['Vorlesungszeit', 'Übungsaufgaben lösen', 'Studienbegleitende Leistungsnachweise', 'ECTS Credits']
    }
  },
  'de:essay-reference-checks': {
    lang: 'de',
    dir: 'ltr',
    serviceSlug: 'essay-reference-checks',
    serviceHubPath: '/de/services',
    servicePath: '/de/services/essay-reference-checks',
    seoTitle: 'Essay- & Referenzprüfung für Studierende | University Tutors',
    metaDescription: 'Gründlicher sprachlicher, stilistischer und zitationstechnischer Check für akademische Essays, Bachelorarbeiten und Seminararbeiten.',
    h1: 'Essay- & Referenzprüfung für Studierende',
    badge: 'University Tutors • Qualitätsprüfung',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Ab €28 EUR/Std.',
    paragraphs: [
      'Vor der finalen Abgabe Ihrer Hausarbeit oder Ihres Essays prüfen unsere akademischen Experten Ihren Text auf wissenschaftliche Präzision, korrekte Zitation und logischen Aufbau.',
      'Wir analysieren Ihr Literaturverzeichnis, überprüfen Formatierungsrichtlinien (APA, Harvard, Chicago) und geben konstruktives Feedback zur Stärkung Ihrer Argumentation.'
    ],
    featuresTitle: 'Leistungen der Essay- & Referenzprüfung',
    features: [
      { title: 'Zitations- & Quellenprüfung', description: 'Abgleich von In-Text-Zitaten und Literaturverzeichnis auf Konsistenz.' },
      { title: 'Stil- & Ausdrucksanalyse', description: 'Optimierung des wissenschaftlichen Vokabulars und der Lesbarkeit.' },
      { title: 'Logischer Struktur-Check', description: 'Überprüfung von Einleitung, Hauptteil und prägnantem Fazit.' },
      { title: 'Plagiatpräventions-Beratung', description: 'Hinweise zur korrekten Paraphrasierung und Quellenkennzeichnung.' }
    ],
    faqsTitle: 'Häufig gestellte Fragen zur Essay-Prüfung',
    faqs: [
      { question: 'Wie schnell erfolgt die Prüfung?', answer: 'In der Regel innerhalb von 24 bis 48 Stunden je nach Dokumentlänge.' },
      { question: 'Welche Zitierweisen werden geprüft?', answer: 'APA 7th, Harvard, MLA, Chicago, IEEE und deutsche juristische Zitierweisen.' }
    ],
    seoKeywords: {
      shortTail: ['Essay Prüfung', 'Referenz Check', 'Zitationsprüfung', 'Korrektorat akademisch'],
      longTail: [
        'professionelle Essay- und Quellenprüfung für Universitätsstudenten',
        'wissenschaftliches Lektorat und Zitationscheck für Bachelorarbeiten',
        'APA und Harvard Referenzprüfung online'
      ],
      lsi: ['Literaturverzeichnis', 'Wissenschaftliches Lektorat', 'Quellenangaben prüfen', 'Paraphrasieren']
    }
  },

  // --- FRENCH (fr) ---
  'fr:1-on-1-live-tutoring': {
    lang: 'fr',
    dir: 'ltr',
    serviceSlug: '1-on-1-live-tutoring',
    serviceHubPath: '/fr/services',
    servicePath: '/fr/services/1-on-1-live-tutoring',
    seoTitle: 'Tutorat 1-on-1 en Ligne & Soutien Universitaire | University Tutors',
    metaDescription: 'Bénéficiez d’un tutorat particulier en ligne avec des experts diplômés pour réussir vos examens universitaires, vos modules scientifiques et vos partiels.',
    h1: 'Tutorat Particulier 1-on-1 en Ligne & Soutien Universitaire',
    badge: 'University Tutors • Experts Universitaires',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'À partir de €30 EUR/h',
    paragraphs: [
      'Notre service de tutorat 1-on-1 en ligne met en relation les étudiants universitaires avec des chercheurs et diplômés experts dans leur discipline. Les sessions se déroulent en direct via tableau blanc interactif et visioconférence HD.',
      'Que vous étudiez les mathématiques, l’économie, le droit ou l’informatique, nous vous offrons un accompagnement personnalisé adapté aux exigences des programmes universitaires européens (ECTS).'
    ],
    featuresTitle: 'Avantages de notre Tutorat 1-on-1',
    features: [
      { title: 'Jumelage Pédagogique Sur Mesure', description: 'Assignation d’un tuteur expert spécialisé dans votre module et votre cursus.' },
      { title: 'Tableau Blanc Interactif', description: 'Résolution d’exercices et schématisation de concepts en temps réel.' },
      { title: 'Préparation aux Examens & Partiels', description: 'Entrainement ciblé sur les annales et résolutions de problèmes.' },
      { title: 'Pédagogie Active & Éthique', description: 'Accent mis sur la compréhension profonde et l’autonomie de l’étudiant.' }
    ],
    faqsTitle: 'Questions Fréquentes sur le Tutorat en Ligne',
    faqs: [
      { question: 'Comment se déroulent les séances ?', answer: 'En ligne, via notre plateforme sécurisée dotée d’un tableau blanc et de la vidéo HD.' },
      { question: 'Puis-je choisir mon tuteur ?', answer: 'Oui, notre équipe sélectionne le meilleur profil ou vous pouvez parcourir l’annuaire.' }
    ],
    seoKeywords: {
      shortTail: ['tutorat en ligne', 'soutien universitaire', 'cours particuliers fac', 'révision partiels'],
      longTail: [
        'tutorat 1-on-1 en ligne pour étudiants universitaires en France et en Belgique',
        'soutien universitaire en mathématiques, économie et sciences',
        'préparation aux examens universitaires avec des tuteurs experts'
      ],
      lsi: ['Crédits ECTS', 'Annales d’examens', 'Pédagogie interactive', 'Enseignants chercheurs']
    }
  },
  'fr:assignment-guidance': {
    lang: 'fr',
    dir: 'ltr',
    serviceSlug: 'assignment-guidance',
    serviceHubPath: '/fr/services',
    servicePath: '/fr/services/assignment-guidance',
    seoTitle: 'Aide aux Devoirs & Travaux Universitaires | University Tutors',
    metaDescription: 'Accompagnement méthodologique pour devoirs, mémoires et travaux universitaires par des mentors académiques qualifiés.',
    h1: 'Aide aux Travaux & Devoirs Universitaires',
    badge: 'University Tutors • Conseil Méthodologique',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'À partir de €32 EUR/h',
    paragraphs: [
      'Notre service d’aide aux travaux universitaires (Assignment Guidance) vous guide dans la structuration et la rédaction de vos devoirs, rapports de stage et dissertations académiques.',
      'Nos tuteurs vous aident à problématiser votre sujet, structurer votre plan, mener votre revue de littérature et respecter scrupuleusement les normes de citation (APA, Harvard).'
    ],
    featuresTitle: 'Points Clés de l’Accompagnement',
    features: [
      { title: 'Planification & Problématisation', description: 'Élaboration d’un plan rigoureux et d’une problématique universitaire.' },
      { title: 'Revue de Littérature', description: 'Sélection et intégration des sources académiques pertinentes.' },
      { title: 'Structure Argumentative', description: 'Renforcement de la logique et de la rigueur de vos démonstrations.' },
      { title: 'Normes de Citation', description: 'Maîtrise des styles APA, Harvard et normes françaises.' }
    ],
    faqsTitle: 'Questions Fréquentes sur l’Aide aux Travaux',
    faqs: [
      { question: 'Rédigez-vous le travail à ma place ?', answer: 'Non, nous fournissons un encadrement pédagogique et un coaching méthodologique dans le respect strict des règles universitaires.' },
      { question: 'Quel est le format des séances ?', answer: 'Des sessions en visioconférence avec partage de documents et relectures commentées.' }
    ],
    seoKeywords: {
      shortTail: ['aide devoirs universitaires', 'méthodologie mémoire', 'dissertation fac', 'conseil académique'],
      longTail: [
        'accompagnement méthodologique pour travaux et devoirs universitaires en France',
        'aide à la structuration de rapports et dissertations en ligne',
        'coaching académique pour étudiants en master et licence'
      ],
      lsi: ['Problématique', 'Revue de littérature', 'Normes APA', 'Rigueur scientifique']
    }
  },
  'fr:coursework-track': {
    lang: 'fr',
    dir: 'ltr',
    serviceSlug: 'coursework-track',
    serviceHubPath: '/fr/services',
    servicePath: '/fr/services/coursework-track',
    seoTitle: 'Parcours Semestriel Coursework Track | University Tutors',
    metaDescription: 'Suivi semestriel personnalisé pour vos modules universitaires, travaux pratiques et devoirs continus.',
    h1: 'Suivi Semestriel Personnalisé (Coursework Track)',
    badge: 'University Tutors • Suivi Continu',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'À partir de €30 EUR/h',
    paragraphs: [
      'Le Coursework Track assure un encadrement hebdomadaire tout au long de votre semestre universitaire. Idéal pour maîtriser en continu vos modules scientifiques, économiques ou littéraires.',
      'En collaboration étroite avec votre tuteur, vous résolvez les séries d’exercices hebdomadaires, préparez vos comptes-rendus de travaux pratiques et validez vos crédits ECTS avec brio.'
    ],
    featuresTitle: 'Avantages du Coursework Track',
    features: [
      { title: 'Séances Hebdomadaires Régulières', description: 'Un rythme constant pour assimiler le programme au fur et à mesure.' },
      { title: 'Résolution d’Exercices', description: 'Explication détaillée de chaque série de travaux dirigés (TD).' },
      { title: 'Suivi Continu des Notes', description: 'Optimisation de vos contrôles continus et partiels.' },
      { title: 'Support Chat Dédié', description: 'Possibilité de poser vos questions urgentes entre deux séances.' }
    ],
    faqsTitle: 'Questions Fréquentes sur le Coursework Track',
    faqs: [
      { question: 'Quelle est la durée d’engagement ?', answer: 'Le parcours s’adapte aux dates de votre semestre ou trimestre universitaire.' },
      { question: 'Peut-on combiner plusieurs matières ?', answer: 'Oui, vous pouvez regrouper plusieurs modules scientifiques ou de gestion.' }
    ],
    seoKeywords: {
      shortTail: ['suivi semestriel', 'coursework track', 'aide travaux dirigés', 'soutien modules fac'],
      longTail: [
        'accompagnement semestriel en ligne pour étudiants universitaires en France',
        'suivi hebdomadaire des modules et TD universitaires',
        'mentorat continu pour réussite universitaire'
      ],
      lsi: ['Travaux dirigés', 'Contrôle continu', 'Crédits ECTS', 'Progression semestrielle']
    }
  },
  'fr:essay-reference-checks': {
    lang: 'fr',
    dir: 'ltr',
    serviceSlug: 'essay-reference-checks',
    serviceHubPath: '/fr/services',
    servicePath: '/fr/services/essay-reference-checks',
    seoTitle: 'Relecture d’Essays & Vérification de Références | University Tutors',
    metaDescription: 'Vérification approfondie de la langue, du style et des citations pour vos essais, mémoires et thèses.',
    h1: 'Relecture d’Essays & Vérification de Références',
    badge: 'University Tutors • Contrôle Qualité',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'À partir de €28 EUR/h',
    paragraphs: [
      'Avant la soumission finale de votre travail, nos experts relisent et corrigent votre texte pour garantir une irréprochable rigueur académique, syntaxique et bibliographique.',
      'Nous vérifions l’exactitude de vos sources, la conformité des normes de citation (APA, Harvard, Chicago) et la fluidité de votre argumentation en français ou en anglais.'
    ],
    featuresTitle: 'Prestations de Relecture & Vérification',
    features: [
      { title: 'Vérification Bibliographique', description: 'Contrôle croisé des notes de bas de page et de la bibliographie.' },
      { title: 'Correction Syntaxique & Style', description: 'Amélioration du vocabulaire académique et de la syntaxe.' },
      { title: 'Cohérence Structurelle', description: 'Vérification du fil conducteur et de l’enchaînement des parties.' },
      { title: 'Conseil Anti-Plagiat', description: 'Recommandations pour une paraphrase irréprochable.' }
    ],
    faqsTitle: 'Questions Fréquentes sur la Relecture',
    faqs: [
      { question: 'Quel est le délai de traitement ?', answer: 'Entre 24 et 48 heures selon le volume de votre document.' },
      { question: 'Quels formats de citation gérez-vous ?', answer: 'APA, Harvard, Chicago, MLA et normes universitaires françaises.' }
    ],
    seoKeywords: {
      shortTail: ['relecture mémoire', 'correction essai', 'vérification bibliographie', 'contrôle anti-plagiat'],
      longTail: [
        'relecture et correction professionnelle de mémoires et thèses',
        'vérification des sources et citations pour étudiants universitaires',
        'correction académique en ligne en français'
      ],
      lsi: ['Bibliographie', 'Notes de bas de page', 'Lektorat académique', 'Paraphrase']
    }
  },

  // --- ARABIC (ar) ---
  'ar:1-on-1-live-tutoring': {
    lang: 'ar',
    dir: 'rtl',
    serviceSlug: '1-on-1-live-tutoring',
    serviceHubPath: '/ar/services',
    servicePath: '/ar/services/1-on-1-live-tutoring',
    seoTitle: 'دروس خصوصية جامعية فردية مباشرة | University Tutors',
    metaDescription: 'احصل على دروس خصوصية جامعية فردية مباشرة عبر الإنترنت مع نخبة من حملة الماجستير والدكتوراه لمختلف المققررات والاختبارات.',
    h1: 'دروس خصوصية جامعية فردية مباشرة عبر الإنترنت',
    badge: 'University Tutors • نخبة الأساتذة الأكاديميين',
    currencyCode: 'SAR',
    hourlyRateDisplay: 'يبدأ من 120 ريال/ساعة',
    paragraphs: [
      'تقدم منصة University Tutors دروساً خصوصية جامعية فردية مباشرة مع نخبة من الأساتذة والباحثين المتخصصين. تتم الجلسات عبر الفصول الافتراضية التفاعلية المزودة بالسبورة البيضاء ومشاركة الملفات والشرح الحي.',
      'سواء كنت تدرس الهندسة، علوم الحاسب، إدارة الأعمال، أو الطب، نربطك بخبير يفهم متطلبات جامعتك في المملكة العربية السعودية، الإمارات، قطر، وباقي دول الخليج والعالم.'
    ],
    featuresTitle: 'مميزات الدروس الخصوصية الفردية لدينا',
    features: [
      { title: 'مواءمة تامة للمقرر الدراسي', description: 'مطابقة دقيقة مع أستاذ خبير في نفس تخصصك الجامعي ومقررك الدراسي.' },
      { title: 'سبورة تفاعلية مباشرة', description: 'شرح المعادلات وحل المسائل البرمجية والرياضية خطوة بخطوة.' },
      { title: 'التحضير الفعّال للاختبارات', description: 'مراجعة شاملة لنماذج الاختبارات السابقة والمسائل المعقدة.' },
      { title: 'أمانة علمية تامة', description: 'تركيز كامل على بناء الفهم الحقيقي والقدرة الذاتية للطالب.' }
    ],
    faqsTitle: 'الأسئلة الشائعة حول الدروس الخصوصية',
    faqs: [
      { question: 'كيف تُعقد جلسات التدريس المباشر؟', answer: 'عبر الإنترنت بالصوت والصورة والسبورة التفاعلية من خلال منصتنا الآمنة.' },
      { question: 'هل يمكنني اختيار الأستاذ المناسب؟', answer: 'نعم، نرشح لك الأنسب أو يمكنك استعراض قائمة الأساتذة المعتمدين.' }
    ],
    seoKeywords: {
      shortTail: ['دروس خصوصية جامعية', 'مدرس خصوصي جامعي', 'شرح مقررات جامعية', 'دروس هندسة وبرمجة'],
      longTail: [
        'دروس خصوصية فردية لطلاب الجامعات في السعودية والخليج العربي',
        'مدرس خصوصي لمقررات الهندسة وإدارة الأعمال وعلوم الحاسب',
        'تحضير للاختبارات الجامعية مع نخبة من الأساتذة'
      ],
      lsi: ['فصول افتراضية', 'شرح مسائل', 'أساتذة أكاديميون', 'دعم طلاب الجامعات']
    }
  },
  'ar:assignment-guidance': {
    lang: 'ar',
    dir: 'rtl',
    serviceSlug: 'assignment-guidance',
    serviceHubPath: '/ar/services',
    servicePath: '/ar/services/assignment-guidance',
    seoTitle: 'الإرشاد الأكاديمي للواجبات والأبحاث | University Tutors',
    metaDescription: 'دعم وإرشاد أكاديمي منهجي للواجبات الجامعية، خطط الأبحاث، والتقارير بمساعدة خبراء أكاديميين معتمدين.',
    h1: 'الإرشاد الأكاديمي للواجبات والأبحاث الجامعية',
    badge: 'University Tutors • إرشاد منهجي',
    currencyCode: 'SAR',
    hourlyRateDisplay: 'يبدأ من 130 ريال/ساعة',
    paragraphs: [
      'نقدم خدمة الإرشاد الأكاديمي المتخصص للواجبات والتقارير والأبحاث الجامعية. نساعدك في فهم متطلبات الواجب، وضع الهيكل المنهجي السليم، واختيار المراجع العلمية الموثوقة.',
      'يهدف إرشادنا إلى تعزيز قدرتك على التحليل والنقد العلمي وفقاً للأنظمة واللوائح الجامعية المعتمدة وبما يضمن التزاماً كاملاً بمعايير الأمانة العلمية.'
    ],
    featuresTitle: 'ركائز خدمة الإرشاد الأكاديمي',
    features: [
      { title: 'تحليل متطلبات الواجب', description: 'تفكيك عناصر التكليف وتوضيح الأهداف والمعايير المطلوبة.' },
      { title: 'التخطيط الهيكلي والمنهجي', description: 'وضع خطة عمل متكاملة وتوزيع الأقسام بشكل منطقي.' },
      { title: 'توجيه المراجع والمصادر', description: 'مساعدتك في البحث عن المراجع المحکمة المناسبة لبحثك.' },
      { title: 'مراجعة المنهجية والتوثيق', description: 'التأكد من سلامة التوثيق العلمي وفق أنظمة APA وغيرها.' }
    ],
    faqsTitle: 'الأسئلة الشائعة حول الإرشاد الأكاديمي',
    faqs: [
      { question: 'هل تقومون بكتابة الواجب نيابة عني؟', answer: 'لا، نقدم إرشاداً تعليمياً ومراجعة توجيهية لبناء قدرة الطالب الذاتية.' },
      { question: 'ما هي التخصصات المدعومة؟', answer: 'كافة التخصصات الهندسية، العلمية، الإنسانية، والإدارية.' }
    ],
    seoKeywords: {
      shortTail: ['مساعدة في الواجبات الجامعية', 'إرشاد أبحاث', 'بحث تخرج جامعي', 'استشارات أكاديمية'],
      longTail: [
        'إرشاد أكاديمي للواجبات والبحوث لطلاب الجامعات العربية',
        'مساعدة في خطط الأبحاث والتقارير الجامعية عبر الإنترنت',
        'استشارات منهجية وأكاديمية متقدمة'
      ],
      lsi: ['منهجية البحث', 'مراجع علمية', 'توثيق APA', 'نزاهة أكاديمية']
    }
  },
  'ar:coursework-track': {
    lang: 'ar',
    dir: 'rtl',
    serviceSlug: 'coursework-track',
    serviceHubPath: '/ar/services',
    servicePath: '/ar/services/coursework-track',
    seoTitle: 'المتابعة الفصلية للمقررات (Coursework Track) | University Tutors',
    metaDescription: 'متابعة فصلية مستمرة وممنهجة للمقررات الجامعية، حل الواجبات الأسبوعية، والتحضير المستمر للامتحانات.',
    h1: 'المتابعة الفصلية للمقررات (Coursework Track)',
    badge: 'University Tutors • متابعة مستمرة',
    currencyCode: 'SAR',
    hourlyRateDisplay: 'يبدأ من 120 ريال/ساعة',
    paragraphs: [
      'يمنحك برنامج Coursework Track متابعة فصلية منتظمة طوال الفصل الدراسي. نضمن لك الإشراف الأسبوعي على مقرراتك الدراسية، حل التمارين الدورية، والتحضير المبكر لاختبارات منتصف ونهاية الفصل.',
      'اعمل جنباً إلى جنب مع أستاذك المختص لتجاوز كافة الصعوبات الأكاديمية وضمان أعلى الدرجات في معدلك التراكمي.'
    ],
    featuresTitle: 'مميزات المتابعة الفصلية',
    features: [
      { title: 'جلسات أسبوعية منتظمة', description: 'جدول زمني ثابت يضمن تغطية المنهج الدراسي بانتظام.' },
      { title: 'حل التمارين والواجبات الدورية', description: 'مراجعة وتصحيح الواجبات الأسبوعية أولاً بأول.' },
      { title: 'رفع المعدل التراكمي (GPA)', description: 'استراتيجيات مجربة لتحسين الأداء الأكاديمي والتحصيلي.' },
      { title: 'دعم استشاري دائم', description: 'تواصل مستمر مع الموجه الأكاديمي طوال الفصل.' }
    ],
    faqsTitle: 'الأسئلة الشائعة حول المتابعة الفصلية',
    faqs: [
      { question: 'متى يبدأ برنامج المتابعة الفصلية؟', answer: 'يمكنك الانضمام للبرنامج مع بداية الفصل الدراسي أو في أي وقت خلاله.' },
      { question: 'هل تشمل المتابعة مواد متعددة؟', answer: 'نعم، يمكن تخصيص الخطة لتشمل عدة مقررات صعبة في نفس الفصل.' }
    ],
    seoKeywords: {
      shortTail: ['متابعة فصلية جامعية', 'coursework track عربي', 'حل واجبات أسبوعية', 'رفع المعدل الجامعي'],
      longTail: [
        'برنامج متابعة فصلية مستمرة للمقررات الجامعية عبر الإنترنت',
        'إشراف أكاديمي أسبوعي لطلاب الجامعات',
        'مساعدة شاملة في الواجبات والاختبارات الفصلية'
      ],
      lsi: ['المعدل التراكمي GPA', 'مقررات جامعية', 'اختبارات فصيلية', 'دعم طلابي']
    }
  },
  'ar:essay-reference-checks': {
    lang: 'ar',
    dir: 'rtl',
    serviceSlug: 'essay-reference-checks',
    serviceHubPath: '/ar/services',
    servicePath: '/ar/services/essay-reference-checks',
    seoTitle: 'تدقيق المقالات وفحص المراجع العلمية | University Tutors',
    metaDescription: 'تدقيق لغوياً، أسلوبياً، وتوثيقياً للمقالات الجامعية، الرسائل العلمية، والأبحاث مع فحص دقيق للمراجع.',
    h1: 'تدقيق المقالات وفحص المراجع العلمية',
    badge: 'University Tutors • تدقيق ومراجعة',
    currencyCode: 'SAR',
    hourlyRateDisplay: 'يبدأ من 110 ريال/ساعة',
    paragraphs: [
      'قبل تسليم مقالك أو بحثك الجامعي، يضمن لك فريقنا المتخصص تدقيقاً شاملاً للسلامة اللغوية، قوة الصياغة الأكاديمية، ودقة التوثيق والمراجع.',
      'نراجع قوائم المراجع وفق أحدث المعايير الدولية (APA, Harvard, Chicago) ونقدم ملاحظات بناءة لرفع جودة التعبير والوضوح العلمي.'
    ],
    featuresTitle: 'خدمات التدقيق والمراجعة',
    features: [
      { title: 'فحص وتوثيق المراجع', description: 'مطابقة الاقتباسات بجدول المراجع وقواعد APA وHarvard.' },
      { title: 'التدقيق اللغوي والإملائي', description: 'تصحيح الأخطاء النحوية واللغوية بأسلوب أكاديمي رفيع.' },
      { title: 'تحسين الأسلوب والترابط', description: 'جعل النص أكثر ترابطاً وانسيابية ووضوحاً للقارئ.' },
      { title: 'استشارات الاقتباس والنزاهة', description: 'إرشادات لتفادي الاستلال غير المقصد وضمان الأصالة.' }
    ],
    faqsTitle: 'الأسئلة الشائعة حول التدقيق اللغوي',
    faqs: [
      { question: 'كم تستغرق عملية التدقيق والمراجعة؟', answer: 'تستغرق عادةً من 24 إلى 48 ساعة بحسب حجم البحث أو المقال.' },
      { question: 'هل تشمل المراجعة اللغة الإنجليزية أيضاً؟', answer: 'نعم، نوفر تدقيقاً احترافياً للأبحاث المكتوبة باللغتين العربية والإنجليزية.' }
    ],
    seoKeywords: {
      shortTail: ['تدقيق لغوي أكاديمي', 'فحص مراجع', 'تنسيق APA', 'تدقيق أبحاث جامعية'],
      longTail: [
        'تدقيق لغوي وتوثيق مراجع للأبحاث والرسائل الجامعية',
        'فحص المراجع العلمية وتنسيق الرسائل باللغتين العربية والإنجليزية',
        'تصحيح مقالات وأبحاث جامعية اونلاين'
      ],
      lsi: ['قائمة المراجع', 'تدقيق نحوي', 'استلال علمي', 'صياغة أكاديمية']
    }
  },

  // --- SPANISH (es) ---
  'es:1-on-1-live-tutoring': {
    lang: 'es',
    dir: 'ltr',
    serviceSlug: '1-on-1-live-tutoring',
    serviceHubPath: '/es/services',
    servicePath: '/es/services/1-on-1-live-tutoring',
    seoTitle: 'Clases Particulares Online 1-on-1 y Tutoría Universitaria | University Tutors',
    metaDescription: 'Recibe clases particulares online 1-on-1 con expertos doctorados para superar exámenes universitarios, asignaturas de grado y máster.',
    h1: 'Tutoría Universitaria Online 1-on-1 y Clases Particulares',
    badge: 'University Tutors • Expertos Universitarios',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Desde 30 €/hora',
    paragraphs: [
      'Nuestras clases particulares online 1-on-1 conectan a estudiantes universitarios con mentores doctorados y expertos en cada materia. Las sesiones se realizan en directo mediante pizarra interactiva y videoconferencia HD.',
      'Ya sea en matemáticas, economía, derecho o ingeniería, te ofrecemos un apoyo personalizado alineado con los estándares del Espacio Europeo de Educación Superior (créditos ECTS).'
    ],
    featuresTitle: 'Ventajas de nuestra Tutoría 1-on-1',
    features: [
      { title: 'Asignación de Experto a Medida', description: 'Conexión precisa con un tutor especializado en tu grado y universidad.' },
      { title: 'Pizarra Interactiva en Directo', description: 'Resolución de problemas, algoritmos y esquemas conceptuales en tiempo real.' },
      { title: 'Preparación de Exámenes y Convocatorias', description: 'Práctica intensiva con exámenes de años anteriores y simulacros.' },
      { title: '100% Ética y Rigurosa', description: 'Enfoque pedagógico centrado en la comprensión profunda del alumno.' }
    ],
    faqsTitle: 'Preguntas Frecuentes sobre las Clases Online',
    faqs: [
      { question: '¿Cómo se imparten las sesiones?', answer: 'Online a través de nuestra plataforma virtual con vídeo HD y pizarra colaborativa.' },
      { question: '¿Puedo elegir los horarios?', answer: 'Sí, total flexibilidad adaptada al calendario de tu universidad.' }
    ],
    seoKeywords: {
      shortTail: ['clases particulares online', 'tutoría universitaria', 'profesor particular grado', 'preparación exámenes'],
      longTail: [
        'clases particulares online 1-on-1 para estudiantes universitarios en España',
        'tutoría especializada en matemáticas, economía e ingeniería',
        'apoyo académico universitario con profesores doctorados'
      ],
      lsi: ['Créditos ECTS', 'Pizarra virtual', 'Exámenes parciales', 'Metodología docente']
    }
  },
  'es:assignment-guidance': {
    lang: 'es',
    dir: 'ltr',
    serviceSlug: 'assignment-guidance',
    serviceHubPath: '/es/services',
    servicePath: '/es/services/assignment-guidance',
    seoTitle: 'Guía y Tutoría para Trabajos Universitarios y TFG | University Tutors',
    metaDescription: 'Orientación metodológica y apoyo académico para trabajos de grado (TFG), ensayos y entregas universitarias.',
    h1: 'Orientación Académica para Trabajos y TFG',
    badge: 'University Tutors • Apoyo Metodológico',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Desde 32 €/hora',
    paragraphs: [
      'Nuestro servicio de Assignment Guidance ofrece asesoramiento metodológico experto para tus trabajos de fin de grado (TFG), ensayos y proyectos universitarios.',
      'Te guiamos en la formulación de hipótesis, estructuración de índices, búsqueda bibliográfica rigurosa y aplicación de normas de citación (APA, Harvard, Vancouver).'
    ],
    featuresTitle: 'Puntos Clave del Servicio',
    features: [
      { title: 'Diseño de Estructura e Índice', description: 'Planificación rigurosa del esqueleto de tu trabajo o TFG.' },
      { title: 'Búsqueda Bibliográfica', description: 'Selección de fuentes académicas de alto impacto y rigor científico.' },
      { title: 'Claridad Argumentativa', description: 'Optimización del discurso académico y rigor expositivo.' },
      { title: 'Normas de Citación', description: 'Dominio de formatos APA, Harvard, MLA y Vancouver.' }
    ],
    faqsTitle: 'Preguntas Frecuentes sobre Orientación de Trabajos',
    faqs: [
      { question: '¿Realizan el TFG por mí?', answer: 'No, proporcionamos orientación pedagógica, tutoría metodológica y revisión crítica conforme a la normativa ética.' },
      { question: '¿Qué titulaciones cubren?', answer: 'Todas las ramas de ciencias sociales, ingenierías, humanidades y salud.' }
    ],
    seoKeywords: {
      shortTail: ['ayuda TFG', 'orientación trabajos universitarios', 'metodología ensayos', 'tutor académico'],
      longTail: [
        'orientación metodológica para trabajos de fin de grado y máster en España',
        'asesoramiento académico para redacción y estructura de TFG',
        'apoyo en investigación bibliográfica universitaria'
      ],
      lsi: ['Trabajo de Fin de Grado', 'Normas APA', 'Marco teórico', 'Rigor científico']
    }
  },
  'es:coursework-track': {
    lang: 'es',
    dir: 'ltr',
    serviceSlug: 'coursework-track',
    serviceHubPath: '/es/services',
    servicePath: '/es/services/coursework-track',
    seoTitle: 'Seguimiento Semestral Coursework Track | University Tutors',
    metaDescription: 'Acompañamiento semanal continuo para tus asignaturas universitarias, prácticas y evaluación continua.',
    h1: 'Seguimiento Semestral Continuo (Coursework Track)',
    badge: 'University Tutors • Acompañamiento Continuo',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Desde 30 €/hora',
    paragraphs: [
      'El Coursework Track garantiza un acompañamiento semanal y estructurado a lo largo de todo tu cuatrimestre o semestre universitario.',
      'Trabaja codo a codo con tu mentor para resolver boletines de ejercicios semanales, preparar prácticas de laboratorio y asegurar el éxito en tu evaluación continua.'
    ],
    featuresTitle: 'Ventajas del Coursework Track',
    features: [
      { title: 'Sesiones Semanales Fijas', description: 'Ritmo constante para asimilar el temario sin agobios de último minuto.' },
      { title: 'Resolución de Boletines y Prácticas', description: 'Explicación detallada de cada problema o caso práctico.' },
      { title: 'Optimización de Evaluación Continua', description: 'Maximiza tus calificaciones en las entregas parciales.' },
      { title: 'Soporte Directo', description: 'Canal de comunicación directo con tu tutor ante cualquier duda.' }
    ],
    faqsTitle: 'Preguntas Frecuentes sobre Coursework Track',
    faqs: [
      { question: '¿Cuándo puedo empezar?', answer: 'Puedes iniciar el seguimiento en cualquier momento del cuatrimestre.' },
      { question: '¿Se pueden combinar varias asignaturas?', answer: 'Sí, puedes agrupar materias complejas en un único plan de seguimiento.' }
    ],
    seoKeywords: {
      shortTail: ['seguimiento semestral', 'coursework track', 'ayuda evaluación continua', 'apoyo asignaturas grado'],
      longTail: [
        'acompañamiento semanal online para estudiantes universitarios en España',
        'seguimiento continuo de asignaturas y boletines de ejercicios',
        'mentoría académica para éxito en exámenes parciales'
      ],
      lsi: ['Evaluación continua', 'Prácticas de laboratorio', 'Resolución de problemas', 'Créditos ECTS']
    }
  },
  'es:essay-reference-checks': {
    lang: 'es',
    dir: 'ltr',
    serviceSlug: 'essay-reference-checks',
    serviceHubPath: '/es/services',
    servicePath: '/es/services/essay-reference-checks',
    seoTitle: 'Revisión de Ensayos y Verificación de Referencias | University Tutors',
    metaDescription: 'Revisión exhaustiva de estilo, gramática y citación bibliográfica para ensayos, TFG y tesis doctorales.',
    h1: 'Revisión de Ensayos y Verificación de Referencias',
    badge: 'University Tutors • Control de Calidad',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Desde 28 €/hora',
    paragraphs: [
      'Antes de entregar tu trabajo académico, nuestros expertos revisan la precisión léxica, el rigor gramatical y la correcta inserción de citas y bibliografía.',
      'Verificamos el cumplimiento de los manuales de estilo (APA 7.ª edición, Harvard, Vancouver) y ofrecemos retroalimentación constructiva para potenciar tu redacción.'
    ],
    featuresTitle: 'Servicios de Revisión y Verificación',
    features: [
      { title: 'Cotejo Bibliográfico', description: 'Revisión cruzada entre citas en el texto y bibliografía final.' },
      { title: 'Corrección Estilística y Gramatical', description: 'Pulido de la prosa científica y vocabulario técnico.' },
      { title: 'Coherencia Expositiva', description: 'Análisis de la transición entre introducción, desarrollo y conclusiones.' },
      { title: 'Prevención de Plagio', description: 'Recomendaciones clave sobre paráfrasis y atribución de autoría.' }
    ],
    faqsTitle: 'Preguntas Frecuentes sobre la Revisión',
    faqs: [
      { question: '¿Cuál es el plazo de entrega habitual?', answer: 'Entre 24 y 48 horas según la extensión del documento.' },
      { question: '¿Qué estilos de citación revisan?', answer: 'APA, Harvard, Vancouver, Chicago y MLA.' }
    ],
    seoKeywords: {
      shortTail: ['revisión TFG', 'corrección ensayos', 'verificación bibliografía', 'corrector estilo académico'],
      longTail: [
        'revisión y corrección profesional de trabajos de fin de grado y máster',
        'verificación de fuentes y normas APA para universitarios',
        'corrección de textos científicos en español'
      ],
      lsi: ['Bibliografía', 'Normas APA 7', 'Corrector ortotipográfico', 'Paráfrasis']
    }
  },

  // --- ITALIAN (it) ---
  'it:1-on-1-live-tutoring': {
    lang: 'it',
    dir: 'ltr',
    serviceSlug: '1-on-1-live-tutoring',
    serviceHubPath: '/it/services',
    servicePath: '/it/services/1-on-1-live-tutoring',
    seoTitle: 'Ripetizioni Universitarie Online 1-on-1 e Tutorato | University Tutors',
    metaDescription: 'Prenota ripetizioni universitarie online 1-on-1 con dottorandi ed esperti per superare esami, esami di profitto e tesi.',
    h1: 'Ripetizioni Universitarie Online 1-on-1 & Tutorato',
    badge: 'University Tutors • Esperti Accademici',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Da 30 €/ora',
    paragraphs: [
      'Il nostro servizio di ripetizioni universitarie online 1-on-1 mette in contatto gli studenti con mentori dottorandi ed esperti della materia. Le lezioni si svolgono in diretta con lavagna interattiva e video HD.',
      'Che tu stia preparando esami di analisi matematica, economia, giurisprudenza o ingegneria, ti offriamo un supporto mirato e conforme agli standard dei crediti formativi universitari (CFU).'
    ],
    featuresTitle: 'Vantaggi del Tutorato 1-on-1',
    features: [
      { title: 'Matching con il Docente Ideale', description: 'Abbinamento preciso con un esperto del tuo specifico corso di laurea.' },
      { title: 'Lavagna Interattiva in Tempo Reale', description: 'Risoluzione guidata di esercizi, formule e codici di programmazione.' },
      { title: 'Preparazione Esami & Sessione', description: 'Simulazioni d’esame e analisi approfondita delle domande d’appello.' },
      { title: '100% Etico e Formativo', description: 'Metodo incentrato sulla comprensione profonda e l’autonomia dello studente.' }
    ],
    faqsTitle: 'Domande Frequenti sulle Ripetizioni',
    faqs: [
      { question: 'Come si svolgono le lezioni online?', answer: 'Tramite la nostra piattaforma sicura con video HD e lavagna digitale condivisa.' },
      { question: 'Posso scegliere gli orari delle lezioni?', answer: 'Sì, la programmazione è flessibile e concordata direttamente con il tutor.' }
    ],
    seoKeywords: {
      shortTail: ['ripetizioni universitarie', 'tutorato online', 'lezioni private università', 'preparazione esami'],
      longTail: [
        'ripetizioni universitarie online 1-on-1 per studenti in Italia',
        'tutor specializzato in matematica, economia e materie scientifiche',
        'preparazione esami universitari con docenti qualificati'
      ],
      lsi: ['Crediti CFU', 'Lavagna interattiva', 'Sessione d’esame', 'Metodo di studio']
    }
  },
  'it:assignment-guidance': {
    lang: 'it',
    dir: 'ltr',
    serviceSlug: 'assignment-guidance',
    serviceHubPath: '/it/services',
    servicePath: '/it/services/assignment-guidance',
    seoTitle: 'Guida e Tutoraggio per Tesine e Elaborati | University Tutors',
    metaDescription: 'Assistenza metodologica e supporto accademico per tesine, relazioni di laboratorio e project work universitari.',
    h1: 'Guida e Tutoraggio per Tesine ed Elaborati',
    badge: 'University Tutors • Supporto Metodologico',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Da 32 €/ora',
    paragraphs: [
      'Il servizio di Assignment Guidance offre supporto metodologico qualificato per la stesura di tesine, relazioni di laboratorio, saggi e project work universitari.',
      'Ti affianchiamo nella definizione della scaletta, nella ricerca bibliografica accademica e nella strutturazione logica dell’argomentazione nel rispetto delle linee guida dell’ateneo.'
    ],
    featuresTitle: 'Punti di Forza del Servizio',
    features: [
      { title: 'Impostazione dell’Indice e Scaletta', description: 'Pianificazione rigorosa della struttura del documento.' },
      { title: 'Ricerca Bibliografica Mirata', description: 'Individuazione di fonti e articoli scientifici autorevoli.' },
      { title: 'Rigor di Esposizione', description: 'Miglioramento dello stile di scrittura accademica e della coerenza.' },
      { title: 'Norme di Citazione', description: 'Corretto utilizzo degli stili APA, Harvard, Chicago e normativi.' }
    ],
    faqsTitle: 'Domande Frequenti sulla Guida Tesine',
    faqs: [
      { question: 'Scrivete l’elaborato al posto mio?', answer: 'No, forniamo tutoraggio metodologico, orientamento e revisione critica nel rispetto dell’integrità accademica.' },
      { question: 'Quali facoltà sono supportate?', answer: 'Tutte le facoltà umanistiche, scientifiche, economiche e giuridiche.' }
    ],
    seoKeywords: {
      shortTail: ['aiuto tesine universitarie', 'guida elaborati', 'metodologia tesi', 'consulenza accademica'],
      longTail: [
        'assistenza metodologica per tesine ed elaborati universitari in Italia',
        'supporto accademico per ricerca bibliografica e scaletta',
        'consulenza per studenti di triennale e magistrale'
      ],
      lsi: ['Scaletta tesi', 'Fonti bibliografiche', 'Stile accademico', 'Integrità accademica']
    }
  },
  'it:coursework-track': {
    lang: 'it',
    dir: 'ltr',
    serviceSlug: 'coursework-track',
    serviceHubPath: '/it/services',
    servicePath: '/it/services/coursework-track',
    seoTitle: 'Percorso Semestrale Coursework Track | University Tutors',
    metaDescription: 'Accompagnamento settimanale continuativo per esami universitari, esercitazioni e prove in itinere.',
    h1: 'Percorso Semestrale Continuo (Coursework Track)',
    badge: 'University Tutors • Affiancamento Continuo',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Da 30 €/ora',
    paragraphs: [
      'Il Coursework Track garantisce un tutoraggio settimanale strutturato per l’intera durata del tuo semestre accademico.',
      'Lavora con il tuo tutor per affrontare passo dopo passo le esercitazioni settimanali, preparare le relazioni e superare con successo le prove in itinere.'
    ],
    featuresTitle: 'Vantaggi del Coursework Track',
    features: [
      { title: 'Incontri Settimanali Programmati', description: 'Un percorso costante per assimilare il programma senza accumulare ritardi.' },
      { title: 'Risoluzione Esercitazioni', description: 'Spiegazione dettagliata di ogni singolo problema o caso di studio.' },
      { title: 'Gestione Prove in Itinere', description: 'Preparazione mirata per i test parziali ed esoneri.' },
      { title: 'Supporto Dedicato', description: 'Assistenza continua e chiarimento dubbi tra una lezione e l’altra.' }
    ],
    faqsTitle: 'Domande Frequenti sul Coursework Track',
    faqs: [
      { question: 'Quando è possibile iniziare?', answer: 'Il percorso può iniziare all’inizio del semestre o in qualsiasi momento successivo.' },
      { question: 'Posso seguire più esami contemporaneamente?', answer: 'Sì, il piano di studio può essere integrato per coprire più insegnamenti.' }
    ],
    seoKeywords: {
      shortTail: ['corso semestrale', 'coursework track', 'preparazione esoneri', 'aiuto esercitazioni università'],
      longTail: [
        'affiancamento settimanale online per studenti universitari in Italia',
        'percorso di tutoraggio continuo per esami e prove in itinere',
        'supporto accademico costante per CFU'
      ],
      lsi: ['Prove in itinere', 'Esercitazioni', 'Crediti formativi', 'Studio programmato']
    }
  },
  'it:essay-reference-checks': {
    lang: 'it',
    dir: 'ltr',
    serviceSlug: 'essay-reference-checks',
    serviceHubPath: '/it/services',
    servicePath: '/it/services/essay-reference-checks',
    seoTitle: 'Revisione Saggi e Controllo Bibliografico | University Tutors',
    metaDescription: 'Revisione approfondita di stile, grammatica e bibliografia per saggi, tesine e tesi di laurea.',
    h1: 'Revisione Saggi e Controllo Bibliografico',
    badge: 'University Tutors • Controllo Qualità',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Da 28 €/ora',
    paragraphs: [
      'Prima di consegnare il tuo elaborato accademico, i nostri esperti verificano la precisione linguistica, il rigore sintattico e la correttezza di citazioni e bibliografia.',
      'Controlliamo la conformità ai manuali di stile (APA, Harvard, Chicago) e forniamo feedback costruttivi per valorizzare la tua esposizione.'
    ],
    featuresTitle: 'Servizi di Revisione Accademica',
    features: [
      { title: 'Controllo Incrociato Bibliografia', description: 'Verifica della corrispondenza tra citazioni nel testo e bibliografia.' },
      { title: 'Correzione Stile e Sintassi', description: 'Miglioramento del lessico specialistico e della fluidità.' },
      { title: 'Coerenza Strutturale', description: 'Analisi della progressione logica tra introduzione e conclusioni.' },
      { title: 'Consulenza Anti-Plagio', description: 'Linee guida per una corretta parafrasi e attribuzione delle fonti.' }
    ],
    faqsTitle: 'Domande Frequenti sulla Revisione',
    faqs: [
      { question: 'Quali sono i tempi di consegna?', answer: 'Solitamente tra le 24 e le 48 ore in base alla lunghezza del testo.' },
      { question: 'Quali stili di citazione controllate?', answer: 'APA, Harvard, Chicago, MLA e stili accademici italiani.' }
    ],
    seoKeywords: {
      shortTail: ['revisione tesi', 'correzione bozze università', 'controllo bibliografia', 'correttore stile accademico'],
      longTail: [
        'revisione e correzione professionale di tesi di laurea e tesine',
        'controllo fonti e stili APA per studenti universitari',
        'revisione testi accademici in italiano'
      ],
      lsi: ['Bibliografia', 'Norme APA', 'Correzione bozze', 'Parafrasi']
    }
  }
};
