export interface LocalizedHubConfig {
  lang: 'de' | 'fr' | 'ar';
  dir: 'ltr' | 'rtl';
  slug: string; // '/de/online-nachhilfe' | '/fr/soutien-universitaire' | '/ar/online-tutoring'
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
  faqs: { q: string; a: string }[];
  seoKeywords: {
    shortTail: string[];
    longTail: string[];
    lsi: string[];
  };
}

export const LOCALIZED_HUBS_MAP: Record<string, LocalizedHubConfig> = {
  de: {
    lang: 'de',
    dir: 'ltr',
    slug: '/de/online-nachhilfe',
    seoTitle: 'Online Nachhilfe & Akademisches Mentoring | University Tutors',
    metaDescription: 'Erleben Sie professionelle 1-on-1 Online Nachhilfe, Unterstützung bei Hausarbeiten, Bachelorarbeiten und Masterarbeiten von geprüften akademischen Experten.',
    h1: '1-on-1 Akademisches Mentoring & Online Nachhilfe',
    badge: 'University Tutors • Geprüfte Experten',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'Ab €30 EUR/Std.',
    paragraphs: [
      'University Tutors bietet maßgeschneiderte, ethische 1-on-1 Online Nachhilfe und akademische Betreuung für Studierende in Deutschland, Österreich und der Schweiz. Unsere qualifizierten Dozenten mit Master- oder Doktorgrad unterstützen Sie bei herausfordernden Universitätsmodulen, Klausurenvorbereitungen und wissenschaftlichen Arbeiten.',
      'Ob Sie komplexe mathematische Ableitungen verstehen möchten, Unterstützung bei der Strukturierung Ihrer Hausarbeit oder Bachelorarbeit benötigen oder Ihre wissenschaftliche Schreibweise verbessern wollen: Wir bieten flexible Online-Sitzungen nach ECTS-Standards und in mitteleuropäischer Zeitzone (CET/CEST).'
    ],
    featuresTitle: 'Unsere akademischen Leistungen im Überblick',
    features: [
      {
        title: 'Fachspezifisches 1-on-1 Mentoring',
        description: 'Verbindung mit promovierten Experten genau passend zu Ihrem Studienfach, Modul und Lehrstuhl.'
      },
      {
        title: 'Betreuung von Haus- & Abschlussarbeiten',
        description: 'Strukturierte Begleitung bei Gliederung, Methodik, Literaturrecherche und akademischer Zitierweise.'
      },
      {
        title: 'Klausur- & Prüfungsvorbereitung',
        description: 'Gezieltes Durcharbeiten von Altklausuren, Übungsblättern und theoretischen Konzepten.'
      },
      {
        title: '100% Ehrenkodex-Konform',
        description: 'Kein Ghostwriting – wir vermitteln echtes Verständnis und methodische Eigenkompetenz.'
      }
    ],
    faqsTitle: 'Häufig gestellte Fragen zur Online Nachhilfe',
    faqs: [
      {
        q: 'Wie läuft die Online Nachhilfe bei University Tutors ab?',
        a: 'Nach Ihrer Anfrage matchen wir Sie mit einem passenden Fachmentor. Der Unterricht findet live über unser interaktives Whiteboard und HD-Video statt.'
      },
      {
        q: 'Unterstützen Sie auch bei Hausarbeiten und Abschlussarbeiten?',
        a: 'Ja! Wir bieten methodische Beratung, Gliederungsplanung, Literatursynthese und Feedback im Rahmen der akademischen Integrität.'
      },
      {
        q: 'In welchen Sprachen findet der Unterricht statt?',
        a: 'Der Unterricht erfolgt primär auf Deutsch oder Englisch – ideal für englischsprachige Studiengänge in Deutschland.'
      }
    ],
    seoKeywords: {
      shortTail: ['Online Nachhilfe', 'Nachhilfe Universität', 'Bachelorarbeit Hilfe', 'Hausarbeit Betreuung', 'Nachhilfe Mathematik Physik'],
      longTail: [
        '1-on-1 Online Nachhilfe für Universitätsstudenten in Deutschland und Österreich',
        'akademische Betreuung für Bachelorarbeiten und Masterarbeiten in CET',
        'professionelle Nachhilfe für Statistik, Wirtschaft und MINT-Fächer'
      ],
      lsi: ['ECTS Standards', 'Hausarbeit schreiben', 'Wissenschaftliches Arbeiten', 'Dozenten mit Master und PhD', 'MINT Fächer Nachhilfe']
    }
  },
  fr: {
    lang: 'fr',
    dir: 'ltr',
    slug: '/fr/soutien-universitaire',
    seoTitle: 'Soutien Universitaire & Tutorat 1-on-1 | University Tutors',
    metaDescription: 'Bénéficiez d’un soutien universitaire personnalisé, d’une aide méthodologique pour mémoires, thèses et modules scientifiques avec des experts diplômés.',
    h1: 'Soutien Universitaire & Tutorat 1-on-1 en Ligne',
    badge: 'University Tutors • Excellence Académique',
    currencyCode: 'EUR',
    hourlyRateDisplay: 'À partir de €30 EUR/h',
    paragraphs: [
      'University Tutors propose un encadrement académique et un tutorat personnalisé de haut niveau pour les étudiants universitaires en France, en Belgique et en Suisse. Nos tuteurs experts vous accompagnent dans la maîtrise de vos modules scientifiques, littéraires, économiques et juridiques.',
      'Que vous prépariez un mémoire de master, une thèse, des examens semestriels ou des travaux pratiques, nos sessions interactives en ligne s’adaptent à votre emploi du temps et aux exigences des normes universitaires européennes (ECTS).'
    ],
    featuresTitle: 'Nos Domaines d’Accompagnement',
    features: [
      {
        title: 'Tutorat Particulier sur Mesure',
        description: 'Sessions en tête-à-tête avec des chercheurs et diplômés spécialisés dans votre domaine.'
      },
      {
        title: 'Aide aux Mémoires et Thèses',
        description: 'Accompagnement méthodologique pour la problématique, la revue de littérature et la rédaction.'
      },
      {
        title: 'Révision d’Examens & Partiels',
        description: 'Entraînement ciblé sur les annales, les exercices quantitatifs et la résolution de problèmes.'
      },
      {
        title: 'Intégrité Académique Garantie',
        description: 'Pédagogie active favorisant la compréhension profonde et l’autonomie de l’étudiant.'
      }
    ],
    faqsTitle: 'Questions Fréquentes sur le Soutien Universitaire',
    faqs: [
      {
        q: 'Comment choisir son tuteur universitaire ?',
        a: 'Nous analysons votre module et vos objectifs pour vous assigner le meilleur spécialiste.'
      },
      {
        q: 'Proposez-vous une aide pour la rédaction de mémoires ?',
        a: 'Nous offrons un coaching méthodologique et des conseils de structuration dans le respect strict des règles universitaires.'
      }
    ],
    seoKeywords: {
      shortTail: ['soutien universitaire', 'tutorat en ligne', 'aide mémoire master', 'cours particuliers fac', 'soutien maths physique'],
      longTail: [
        'tutorat 1-on-1 en ligne pour étudiants universitaires en France et en Belgique',
        'accompagnement méthodologique pour mémoire et thèse en français',
        'soutien en sciences économiques, droit et informatique'
      ],
      lsi: ['Crédits ECTS', 'revue de littérature', 'méthodologie universitaire', 'tuteurs doctorants', 'révision partiels']
    }
  },
  ar: {
    lang: 'ar',
    dir: 'rtl',
    slug: '/ar/online-tutoring',
    seoTitle: 'دروس خصوصية جامعية وإشراف أكاديمي | University Tutors',
    metaDescription: 'احصل على دعم أكاديمي متميز ودروس خصوصية جامعية فردية في مختلف التخصصات العلمية والهندسية وإعداد الأبحاث ورسائل الماجستير.',
    h1: 'دروس خصوصية جامعية وإشراف أكاديمي مباشر',
    badge: 'University Tutors • نخبة الأساتذة الأكاديميين',
    currencyCode: 'SAR',
    hourlyRateDisplay: 'يبدأ من 120 ريال/ساعة',
    paragraphs: [
      'تقدم منصة University Tutors خدمات الدعم الأكاديمي والدروس الخصوصية الجامعية الفردية للطلاب في المملكة العربية السعودية، الإمارات، قطر، الكويت، البحرين، وعمان. نربطك بنخبة من حملة الماجستير والدكتوراه المتخصصين في العلوم، الهندسة، إدارة الأعمال، والطب.',
      'سواء كنت بحاجة إلى شرح تفصيلي للمقررات الجامعية، مساعدة في إعداد خطط الأبحاث ورسائل التخرج، أو التحضير للاختبارات النهائية، فإن جلساتنا التفاعلية المباشرة عبر الإنترنت مصممة خصيصاً لضمان تفوقك الأكاديمي مع مرونة تامة في التوقيت وتوافق كامل مع المعايير الجامعية العالمية.'
    ],
    featuresTitle: 'مميزات الخدمات الأكاديمية لدينا',
    features: [
      {
        title: 'إشراف أكاديمي متخصص',
        description: 'متابعة فردية مع خبير أكاديمي يحمل درجات عليا في تخصصك الدقيق.'
      },
      {
        title: 'دعم الأبحاث والمشاريع',
        description: 'إرشاد منهجي في إعداد الأبحاث، وتقارير المختبرات، ومشاريع التخرج.'
      },
      {
        title: 'التحضير للاختبارات',
        description: 'مراجعة شاملة للمناهج وحل المسائل المعقدة ونماذج الاختبارات السابقة.'
      },
      {
        title: 'التزام كامل بالأمانة العلمية',
        description: 'جلسات تعليمية تفاعلية تهدف إلى بناء الفهم الحقيقي والقدرة الذاتية للبحث.'
      }
    ],
    faqsTitle: 'الأسئلة الشائعة حول الدروس الجامعية',
    faqs: [
      {
        q: 'كيف يتم ربطي بالأستاذ المختص؟',
        a: 'من خلال تقديم تفاصيل مقررك الدراسي، نقوم بترشيح الأنسب خبرة واختصاصاً لضمان أفضل استفادة.'
      },
      {
        q: 'هل توفرون مساعدة في مشاريع التخرج والأبحاث؟',
        a: 'نعم، نقدم الإرشاد المنهجي والمراجعة الأكاديمية الهيكلية بما يتماشى مع الأنظمة الجامعية والنزاهة العلمية.'
      }
    ],
    seoKeywords: {
      shortTail: ['دروس خصوصية جامعية', 'مدرس خصوصي جامعي', 'بحث تخرج جامعي', 'إشراف أكاديمي', 'دروس هندسة وبرمجة'],
      longTail: [
        'دروس خصوصية فردية لطلاب الجامعات في السعودية والإمارات والخليج العربي',
        'مساعدة في إعداد الأبحاث ورسائل الماجستير والدكتوراه بخبرة أكاديمية',
        'شرح مقررات الهندسة والرياضيات وإدارة الأعمال عبر الإنترنت'
      ],
      lsi: ['مشروع تخرج', 'مراجع أكاديمية', 'أبحاث علمية', 'دعم طلاب الجامعات', 'استشارات بحثية']
    }
  }
};
