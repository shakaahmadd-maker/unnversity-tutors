import React, { useEffect, useMemo } from 'react';
import { User } from '../types';
import ServiceEditorialTemplate from '../components/ServiceEditorialTemplate';
import { EditorialServicePageConfig } from '../data/editorialServiceContent';
import { getServiceSectionImageSources } from '../data/serviceSectionMedia';

const HERO_MEDIA = getServiceSectionImageSources('hero');
const CHALLENGES_MEDIA = getServiceSectionImageSources('challenges');
const PROCESS_MEDIA = getServiceSectionImageSources('process');
const INTEGRITY_MEDIA = getServiceSectionImageSources('integrity');
const PACKAGES_MEDIA = getServiceSectionImageSources('packages');
const FINAL_CTA_MEDIA = getServiceSectionImageSources('final_cta');

interface LocalizedAllServicesPageProps {
  langKey: 'en' | 'de' | 'fr' | 'ar' | 'es' | 'it';
  tutors: User[];
  onNavigate: (view: string) => void;
}

export function buildAllServicesEditorialConfig(langKey: 'en' | 'de' | 'fr' | 'ar' | 'es' | 'it'): EditorialServicePageConfig {
  const isAr = langKey === 'ar';
  const isDe = langKey === 'de';
  const isFr = langKey === 'fr';
  const isEs = langKey === 'es';
  const isIt = langKey === 'it';

  const badge = isAr ? 'جميع الخدمات الأكاديمية' : isDe ? 'Alle Akademischen Dienste' : isFr ? 'Tous les Services Académiques' : isEs ? 'Todos los Servicios Académicos' : isIt ? 'Tutti i Servizi Accademici' : 'All Academic Services';
  const h1 = isAr ? 'خدمات الإرشاد والدروس الخصوصية الجامعية' : isDe ? 'Akademische Nachhilfe & Mentoring-Dienste' : isFr ? 'Services de Tutorat & Accompagnement Universitaire' : isEs ? 'Servicios de Tutoría y Apoyo Universitario' : isIt ? 'Servizi di Tutoraggio & Supporto Universitario' : 'Comprehensive University Tutoring & Academic Services';
  const seoTitle = isAr ? 'جميع خدمات الإرشاد الجامعي والدروس الخصوصية | University Tutors' : isDe ? 'Alle akademischen Nachhilfe- & Mentoring-Dienste | University Tutors' : isFr ? 'Tous les Services de Tutorat & Soutien | University Tutors' : isEs ? 'Todos los Servicios de Tutoría Universitaria | University Tutors' : isIt ? 'Tutti i Servizi di Tutoraggio Universitario | University Tutors' : 'All Academic Tutoring & University Services | University Tutors';
  const metaDescription = isAr ? 'استكشف الخدمات الأكاديمية الأربع الشاملة: الدروس المباشرة، إرشاد الواجبات، المتابعة الفصلية، وتدقيق المقالات.' : isDe ? 'Entdecken Sie unsere 4 Kern-Dienste: 1-on-1 Live Nachhilfe, Assignment Guidance, Coursework Track & Essay-Prüfung.' : isFr ? 'Découvrez nos 4 services clés : tutorat 1-on-1, aide aux travaux, suivi semestriel et relecture.' : isEs ? 'Explora nuestros 4 servicios principales: clases 1-on-1, orientación para TFG, seguimiento semestral y revisión.' : isIt ? 'Esplora i nostri 4 servizi principali: ripetizioni 1-on-1, guida tesine, coursework track e revisione saggi.' : 'Explore our 4 core university services: 1-on-1 live tutoring, assignment guidance, coursework tracks, and essay reference checks.';

  const primaryCta = isAr ? 'احجز استشارتك الأكاديمية الآن' : isDe ? 'Jetzt Beratung anfragen' : isFr ? 'Demander une consultation' : isEs ? 'Solicitar consulta' : isIt ? 'Richiedi consulenza' : 'Request Academic Consultation';
  const secondaryCta = isAr ? 'تصفح الأساتذة' : isDe ? 'Fachmentore durchsuchen' : isFr ? 'Parcourir les tuteurs' : isEs ? 'Ver tutores' : isIt ? 'Sfoglia i tutor' : 'Browse Tutors Directory';

  const paragraphs = [
    isAr ? 'تقدم University Tutors 4 خدمات أساسية متكاملة لطلاب الجامعات: دروس خصوصية فردية مباشرة، إرشاد أكاديمي للواجبات، متابعة فصلية مستمرة، وتدقيق دقيق للمراجع.' :
    isDe ? 'University Tutors bietet 4 integrierte Kerndienste für Universitätsstudenten: 1-on-1 Live Nachhilfe, Assignment Guidance, Coursework Track & Essay-Prüfung.' :
    isFr ? 'University Tutors propose 4 services clés intégrés pour les étudiants : tutorat 1-on-1 en direct, aide aux travaux, suivi semestriel et relecture.' :
    isEs ? 'University Tutors ofrece 4 servicios principales integrados: clases 1-on-1 en directo, orientación para TFG y trabajos, seguimiento semestral y revisión.' :
    isIt ? 'University Tutors offre 4 servizi principali integrati: ripetizioni 1-on-1 in diretta, guida tesine, coursework track e revisione saggi.' :
    'University Tutors delivers 4 core integrated services for university students: 1-on-1 live tutoring, assignment guidance, semester coursework tracks, and essay reference checks.'
  ];

  return {
    id: `all-services-${langKey}`,
    hero: {
      badge,
      titleStart: h1.split('&')[0]?.trim() || h1,
      titleAccent: h1.includes('&') ? `& ${h1.split('&')[1]?.trim()}` : '',
      paragraphs,
      primaryCta,
      secondaryCta,
      illustrationSrc: HERO_MEDIA.src,
      illustrationAlt: seoTitle,
      illustrationFallback: HERO_MEDIA.fallbackSrc,
      isCutout: true,
    },
    challenges: {
      badge: isAr ? 'الخدمات الأساسية الأربع' : isDe ? 'Die 4 Kern-Dienste' : isFr ? 'Les 4 Services Clés' : isEs ? 'Los 4 Servicios Principales' : isIt ? 'I 4 Servizi Principali' : 'The 4 Core Services Overview',
      title: isAr ? 'حلول أكاديمية شاملة لكل مرحلة دراسية' : isDe ? 'Umfassende akademische Lösungen für jede Studienphase' : isFr ? 'Des solutions académiques complètes pour chaque étape' : isEs ? 'Soluciones académicas completas para cada etapa' : isIt ? 'Soluzioni accademiche complete per ogni fase di studio' : 'Comprehensive Academic Solutions for Every Study Stage',
      intro: paragraphs[0],
      bullets: [
        {
          title: isAr ? '1-on-1 Live-Nachhilfe' : isDe ? '1-on-1 Live Nachhilfe' : isFr ? 'Tutorat 1-on-1 en Direct' : isEs ? 'Clases 1-on-1 en Directo' : isIt ? 'Ripetizioni 1-on-1 in Diretta' : '1-on-1 Live Tutoring',
          body: isAr ? 'جلسات تفاعلية مباشرة عبر السبورة البيضاء مع خبراء تخصصيين.' :
                isDe ? 'Interaktive Live-Sitzungen via Whiteboard mit Fachexperten.' :
                isFr ? 'Séances interactives en direct via tableau blanc avec des experts.' :
                isEs ? 'Sesiones interactivas en directo con expertos en la materia.' :
                isIt ? 'Sessioni interattive in diretta con esperti della materia.' :
                'Interactive live whiteboard sessions with subject matter experts.'
        },
        {
          title: isAr ? 'إرشاد الواجبات والأبحاث' : isDe ? 'Assignment Guidance' : isFr ? 'Aide aux Travaux & Devoirs' : isEs ? 'Guía para Trabajos y TFG' : isIt ? 'Guida per Tesine ed Elaborati' : 'Assignment Guidance',
          body: isAr ? 'إرشاد منهجي وهيكلي لإعداد الواجبات ومشاريع التخرج.' :
                isDe ? 'Methodische Betreuung bei Hausarbeiten und Projektberichten.' :
                isFr ? 'Accompagnement méthodologique pour devoirs et mémoires.' :
                isEs ? 'Orientación metodológica para trabajos y TFG.' :
                isIt ? 'Guida metodologica per elaborati e tesine.' :
                'Methodological guidance for assignments and coursework projects.'
        },
        {
          title: isAr ? 'المتابعة الفصلية (Coursework Track)' : isDe ? 'Coursework Track' : isFr ? 'Coursework Track Semestriel' : isEs ? 'Coursework Track Semestral' : isIt ? 'Coursework Track Semestrale' : 'Coursework Track',
          body: isAr ? 'متابعة أسبوعية منتظمة طوال الفصل الدراسي لضمان التفوق.' :
                isDe ? 'Kontinuierliche wöchentliche Begleitung durch das gesamte Semester.' :
                isFr ? 'Suivi hebdomadaire continu tout au long de votre semestre.' :
                isEs ? 'Seguimiento semanal continuo durante todo el semestre.' :
                isIt ? 'Mentorato settimanale continuo per tutto il semestre.' :
                'Continuous weekly mentoring throughout your academic semester.'
        },
        {
          title: isAr ? 'تدقيق المقالات والمراجع' : isDe ? 'Essay- & Referenzprüfung' : isFr ? 'Relecture & Vérification' : isEs ? 'Revisión y Referencias' : isIt ? 'Revisione & Riferimenti' : 'Essay & Reference Checks',
          body: isAr ? 'مراجعة لغوية وتوثيقية دقيقة وفق قواعد APA 7th.' :
                isDe ? 'Gründlicher sprachlicher und zitationstechnischer Check.' :
                isFr ? 'Vérification rigoureuse de la langue et des normes APA.' :
                isEs ? 'Revisión rigurosa de estilo y normas APA.' :
                isIt ? 'Revisione rigorosa dello stile e citazioni APA.' :
                'Rigorous linguistic, style, and APA citation checks.'
        },
      ],
      summaryHighlight: isAr ? 'ضمان أكاديمي 100%' : isDe ? '100% Akademische Integrität' : isFr ? '100% Intégrité Académique' : isEs ? '100% Integridad Académica' : isIt ? '100% Integrità Accademica' : '100% Academic Integrity',
      illustrationSrc: CHALLENGES_MEDIA.src,
      illustrationAlt: badge,
      illustrationFallback: CHALLENGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    process: {
      badge: isAr ? 'كيف تستكشف الخدمات' : isDe ? 'So nutzen Sie unsere Dienste' : isFr ? 'Comment utiliser nos services' : isEs ? 'Cómo utilizar nuestros servicios' : isIt ? 'Come utilizzare i nostri servizi' : 'How to Access Our Services',
      title: isAr ? 'خطوات بسيطة للبدء مع أستاذك المختص' : isDe ? 'Einfache Schritte zum passenden Mentoring' : 'Étapes simples pour démarrer avec votre mentor',
      intro: isAr ? 'اختر الخدمة الأنسب لاحتياجك الأكاديمي' : 'Wählen Sie den passenden Dienst für Ihre Studienanforderungen',
      steps: [
        { title: isAr ? 'تصفح الخدمات الأربع' : isDe ? 'Dienste vergleichen' : 'Comparer les services', body: isAr ? 'اختر نوع الدعم: دروس مباشرة، إرشاد، متابعة، أو تدقيق.' : isDe ? 'Wählen Sie zwischen Live-Nachhilfe, Assignment Guidance, Coursework oder Lektorat.' : 'Choisissez entre tutorat en direct, aide aux travaux et relecture.' },
        { title: isAr ? 'إرسال تفاصيل المقررات' : isDe ? 'Anforderungen übermitteln' : 'Transmettre les besoins', body: isAr ? 'شاركنا متطلباتك الدراسية عبر نموذج الحجز الآمن.' : isDe ? 'Teilen Sie Ihre Moduldetails und Abgabefristen mit.' : 'Partagez vos détails de module et vos délais.' },
        { title: isAr ? 'المطابقة مع الخبير' : isDe ? 'Experten-Matching' : 'Jumelage d’experts', body: isAr ? 'نوصلك بأستاذ يحمل درجة عليا في تخصصك.' : isDe ? 'Wir verbinden Sie mit einem promovierten Fachexperten.' : 'Nous vous connectons avec un expert qualifié.' },
        { title: isAr ? 'بدء الجلسات والتميز' : isDe ? 'Erfolgreich lernen' : 'Réussir ses études', body: isAr ? 'ارتقِ بمستواك وحقق أهدافك الأكاديمية بثقة.' : isDe ? 'Erreichen Sie Ihre akademischen Ziele mit nachhaltigem Verständnis.' : 'Atteignez vos objectifs académiques.' },
      ],
      illustrationSrc: PROCESS_MEDIA.src,
      illustrationAlt: h1,
      illustrationFallback: PROCESS_MEDIA.fallbackSrc,
      isCutout: true,
    },
    formats: {
      badge: isAr ? 'روابط الخدمات الأساسية' : isDe ? 'Kern-Dienste Verzeichnis' : 'Répertoire des Services',
      title: isAr ? 'اختر خدمتك الأكاديمية للاستكشاف العميق' : isDe ? 'Wählen Sie einen Dienst für Details' : 'Sélectionnez un service pour plus de détails',
      intro: isAr ? 'انتقل مباشرة إلى الصفحة المخصصة لكل خدمة' : isDe ? 'Direkter Zugriff auf die dedizierten Serviceseiten' : 'Accès direct aux pages de services dédiées',
      items: [
        { title: isAr ? '1-on-1 Live-Nachhilfe' : isDe ? '1-on-1 Live Nachhilfe' : '1-on-1 Live Tutoring', body: isAr ? 'جلسات تفاعلية مباشرة مع خبراء تخصصيين.' : isDe ? 'Interaktive Live-Sitzungen mit Fachexperten.' : 'Interactive live sessions with subject matter experts.' },
        { title: isAr ? 'إرشاد الواجبات والأبحاث' : isDe ? 'Assignment Guidance' : 'Assignment Guidance', body: isAr ? 'إرشاد منهجي لهندسة الواجبات ومشاريع التخرج.' : isDe ? 'Methodische Betreuung für Hausarbeiten.' : 'Methodological guidance for assignments.' },
        { title: isAr ? 'المتابعة الفصلية المستمرة' : isDe ? 'Coursework Track' : 'Coursework Track', body: isAr ? 'إشراف أسبوعي طوال الفصل الدراسي.' : isDe ? 'Kontinuierliches wöchentliches Mentoring.' : 'Continuous weekly mentoring.' },
        { title: isAr ? 'تدقيق المقالات والمراجع' : isDe ? 'Essay- & Referenzprüfung' : 'Essay Checks', body: isAr ? 'مراجعة لغوية وتوثيقية وفق قواعد APA 7th.' : isDe ? 'Gründlicher sprachlicher und zitationstechnischer Check.' : 'Rigorous linguistic and APA checks.' },
      ],
      disciplinesTitle: isAr ? 'التخصصات الجامعية المدعومة' : isDe ? 'Unterstützte Fachbereiche' : 'Disciplines Soutenues',
      disciplinesIntro: isAr ? 'نغطي كافة الكليات والكورسات الأكاديمية' : isDe ? 'Wir decken alle Fakultäten ab' : 'Nous couvrons toutes les facultés',
      disciplines: [
        { title: 'STEM & Computer Science', body: isAr ? 'الرياضيات، الخوارزميات، والذكاء الاصطناعي' : isDe ? 'Mathematik, Informatik & KI' : 'Mathématiques, Informatique & IA' },
        { title: 'Business & Economics', body: isAr ? 'الاقتصاد، المالية، وإدارة الأعمال' : isDe ? 'Wirtschaft, Finanzwesen & Betriebswirtschaft' : 'Économie, Finance & Gestion' },
        { title: 'Humanities & Social Sciences', body: isAr ? 'العلوم الإنسانية، القانون، والعلوم السياسية' : isDe ? 'Geisteswissenschaften, Jura & Sozialwissenschaften' : 'Sciences Humaines, Droit & Sciences Sociales' },
      ],
    },
    comparison: {
      badge: isAr ? 'مقارنة الخدمات' : isDe ? 'Dienst-Vergleich' : isFr ? 'Comparaison des Services' : isEs ? 'Comparativa de Servicios' : isIt ? 'Confronto Servizi' : 'Service Comparison',
      title: isAr ? 'كيف تقارن خدماتنا التعليمية' : isDe ? 'Wie sich unsere Dienste vergleichen' : isFr ? 'Comment nos services se comparent' : isEs ? 'Cómo se comparan nuestros servicios' : isIt ? 'Come si confrontano i nostri servizi' : 'How Our Services Compare',
      intro: isAr ? 'اختر الحل الأمثل لتحديك الأكاديمي' : isDe ? 'Finden Sie die passende Unterstützung' : isFr ? 'Trouvez le soutien idéal' : isEs ? 'Encuentra el apoyo ideal' : isIt ? 'Trova il supporto ideale' : 'Find the ideal academic support',
      leftColumnTitle: isAr ? 'الخدمات التقليدية' : isDe ? 'Traditionelle Agenturen' : isFr ? 'Agences Traditionnelles' : isEs ? 'Agencias Tradicionales' : isIt ? 'Agenzie Tradizionali' : 'Traditional Agencies',
      rightColumnTitle: isAr ? 'University Tutors' : isDe ? 'University Tutors' : isFr ? 'University Tutors' : isEs ? 'University Tutors' : isIt ? 'University Tutors' : 'University Tutors',
      rows: [
        {
          dimension: isAr ? 'تنوع الخدمات' : isDe ? 'Dienstvielfalt' : isFr ? 'Diversité des services' : isEs ? 'Variedad de servicios' : isIt ? 'Varietà dei servizi' : 'Service Diversity',
          generic: isAr ? 'دروس عشوائية فقط' : isDe ? 'Zufällige Nachhilfe' : isFr ? 'Cours particuliers aléatoires' : isEs ? 'Profesores aleatorios' : isIt ? 'Lezioni casuali' : 'Random tutors only',
          ours: isAr ? '4 مسارات تخصصية متكاملة' : isDe ? '4 integrierte Fachbereiche' : isFr ? '4 parcours spécialisés' : isEs ? '4 áreas especializadas' : isIt ? '4 percorsi specializzati' : '4 specialized tracks'
        },
        {
          dimension: isAr ? 'جودة الخبراء' : isDe ? 'Expertenqualität' : isFr ? 'Qualité des experts' : isEs ? 'Calidad de expertos' : isIt ? 'Qualità degli esperti' : 'Expert Quality',
          generic: isAr ? 'أساتذة غير معتمدين' : isDe ? 'Nicht verifizierte Dozenten' : isFr ? 'Tuteurs non vérifiés' : isEs ? 'Tutores sin verificar' : isIt ? 'Tutor non verificati' : 'Unverified instructors',
          ours: isAr ? 'حملة ماجستير ودكتوراه مدققون' : isDe ? 'Promovierte Akademiker & Master' : isFr ? 'Experts diplômés & docteurs' : isEs ? 'Doctores y másteres verificados' : isIt ? 'Dottori e magistrali verificati' : 'Verified PhD & Master mentors'
        },
        {
          dimension: isAr ? 'النزاهة الأكاديمية' : isDe ? 'Akademische Integrität' : isFr ? 'Intégrité académique' : isEs ? 'Integridad académica' : isIt ? 'Integrità accademica' : 'Academic Integrity',
          generic: isAr ? 'مخاطر عالية' : isDe ? 'Hohe Risiken' : isFr ? 'Risques élevés' : isEs ? 'Riesgos elevados' : isIt ? 'Rischi elevati' : 'High risk of mismatch',
          ours: isAr ? 'إشراف توجيهي متوافق 100% مع المعايير' : isDe ? '100% Ehrenkodex-konform' : isFr ? '100% Conforme au code d’éthique' : isEs ? '100% Ética y cumplimiento' : isIt ? '100% Conforme al codice etico' : '100% Ethical guidance standard'
        },
      ],
    },
    integrity: {
      badge: isAr ? 'الالتزام الأخلاقي' : isDe ? 'Ethischer Standard' : 'Standard Éthique',
      title: isAr ? 'التزام تام بمعايير الأمانة العلمية والجامعية' : isDe ? 'Vollständige Einhaltung akademischer Standards' : 'Respect total des standards académiques',
      intro: isAr ? 'نقدم إرشاداً تعليمياً يعزز فهم الطالب وقدرته الذاتية.' : isDe ? 'Wir fördern echtes Verständnis statt unethischer Abkürzungen.' : 'Nous privilégions la compréhension et l’autonomie.',
      listLead: isAr ? 'ركائز عملنا:' : isDe ? 'Unsere Grundsätze:' : 'Nos principes :',
      bullets: [
        { title: isAr ? 'تعزيز الفهم الذاتي' : isDe ? 'Wissensvermittlung' : 'Transmission du savoir', body: isAr ? 'بناء قدرة الطالب على البحث والتحليل.' : isDe ? 'Wir erklären Konzepte für nachhaltigen Studienerfolg.' : 'Nous expliquons les concepts pour la réussite.' },
        { title: isAr ? 'الشفافية الكاملة' : isDe ? 'Transparenz' : 'Transparence', body: isAr ? 'أسعار واضحة وعمل مؤسسي موثوق.' : isDe ? 'Transparente Konditionen und geschützte Meilensteine.' : 'Conditions transparentes et jalons sécurisés.' },
      ],
      closingBox: isAr ? 'جميع الخدمات مقدمة كإرشاد أكاديمي بحت.' : isDe ? 'Alle Dienste dienen dem akademischen Lernerfolg.' : 'Tous les services servent la réussite académique.',
      illustrationSrc: INTEGRITY_MEDIA.src,
      illustrationAlt: badge,
      illustrationFallback: INTEGRITY_MEDIA.fallbackSrc,
      isCutout: true,
    },
    audience: {
      badge: isAr ? 'الطلاب المستهدفون' : isDe ? 'Zielgruppe' : 'Public Cible',
      title: isAr ? 'لمن تووجه هذه الخدمات؟' : isDe ? 'Für wen sind diese Dienste geeignet?' : 'À qui s’adressent ces services ?',
      intro: isAr ? 'نخدم كافة المراحل الأكاديمية' : isDe ? 'Wir unterstützen Studierende in allen Phasen' : 'Nous soutenons les étudiants à toutes les étapes',
      profiles: [
        { title: isAr ? 'طلاب البكالوريوس' : isDe ? 'Bachelorstudierende' : 'Étudiants en Licence', body: isAr ? 'دعم مستمر للمقررات والامتحانات.' : isDe ? 'Begleitung durch das gesamte Grund- und Hauptstudium.' : 'Accompagnement tout au long du cursus de licence.' },
        { title: isAr ? 'طلاب الدراسات العليا والماجستير' : isDe ? 'Masterstudierende' : 'Étudiants en Master', body: isAr ? 'إشراف منهجي للأبحاث والرسائل.' : isDe ? 'Methodische Beratung für Projekt- und Masterarbeiten.' : 'Conseil méthodologique pour mémoires et masters.' },
      ],
    },
    packages: {
      badge: isAr ? 'خيارات الأسعار' : isDe ? 'Preise' : 'Tarifs',
      title: isAr ? 'باقات مرنة تناسب ميزانيتك' : isDe ? 'Flexible Optionen für Ihr Budget' : 'Options flexibles pour votre budget',
      intro: isAr ? 'أسعار شفافة لكل خدمة' : isDe ? 'Transparente Konditionen' : 'Conditions transparentes',
      items: [
        { name: isAr ? 'جلسة فردية (60 دقيقة)' : isDe ? '1-on-1 Live-Sitzung (60 Min.)' : 'Séance 1-on-1 (60 min)', description: isAr ? 'تبدأ من €30' : isDe ? 'Ab 30 € / Std.' : 'À partir de 30 € / h', cta: primaryCta },
        { name: isAr ? 'إشراف ومتابعة فصلية' : isDe ? 'Semesterbegleitung' : 'Suivi semestriel', description: isAr ? 'باقات مخصصة للفصل الدراسي' : isDe ? 'Wöchentliches Mentoring' : 'Mentoring hebdomadaire', cta: secondaryCta },
      ],
      illustrationSrc: PACKAGES_MEDIA.src,
      illustrationAlt: PACKAGES_MEDIA.alt,
      illustrationFallback: PACKAGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    faqs: [
      { question: isAr ? 'ما هي الخدمة الأنسب لي؟' : isDe ? 'Welcher Dienst passt zu mir?' : 'Quel service me convient ?', answer: isAr ? 'يعتمد على احتياجك: اختر الدروس المباشرة للفهم، أو إرشاد الواجبات للمشاريع، أو Coursework Track للفصل بأكمله.' : isDe ? 'Das hängt von Ihrem Ziel ab: Live-Nachhilfe zum Verstehen, Assignment Guidance für Projekte oder Coursework Track für das ganze Semester.' : 'Cela dépend de votre objectif : tutorat en direct, aide aux devoirs ou parcours semestriel.' },
      { question: isAr ? 'كيف أبدأ مع أستاذ مختص؟' : isDe ? 'Wie starte ich mit einem Fachexperten?' : 'Comment démarrer avec un expert ?', answer: isAr ? 'عبر النقر على زر طلب الخدمة أو التواصل الفوري عبر واتساب مع فريق التنسيق.' : isDe ? 'Klicken Sie auf Dienst anfragen oder kontaktieren Sie uns direkt per WhatsApp.' : 'Cliquez sur demander un service ou contactez-nous par WhatsApp.' }
    ],
    quickEnquiry: {
      eyebrow: badge,
      replyBadge: isAr ? 'رد خلال ساعتين' : isDe ? 'Antwort in 2-4 Std.' : 'Réponse en 2-4h',
      title: isAr ? 'طلب استشارة أكاديمية سريعة' : isDe ? 'Schnelle akademische Anfrage' : 'Demande de consultation rapide',
      subtitle: metaDescription,
      formatLabel: isAr ? 'نوع الخدمة المطلوبة' : isDe ? 'Gewünschter Dienst' : 'Service souhaité',
      formatOptions: [
        isAr ? '1-on-1 Live-Nachhilfe' : isDe ? '1-on-1 Live Nachhilfe' : 'Tutorat 1-on-1 en direct',
        isAr ? 'إرشاد الواجبات والأبحاث' : isDe ? 'Assignment Guidance' : 'Aide aux devoirs',
        isAr ? 'المتابعة الفصلية Coursework Track' : isDe ? 'Coursework Track' : 'Coursework Track',
        isAr ? 'تدقيق المقالات والمراجع' : isDe ? 'Essay- & Referenzprüfung' : 'Relecture & Références'
      ],
      deadlineLabel: isAr ? 'الجامعة أو الموعد النهائي *' : isDe ? 'Universität & Abgabefrist *' : 'Université & Date limite *',
      deadlinePlaceholder: isAr ? 'مثال: جامعة الملك سعود — تسليم خلال أسبوعين' : isDe ? 'z.B. TU München — Abgabe in 2 Wochen' : 'ex: Sorbonne Université — rendu dans 2 semaines',
      noteLabel: isAr ? 'تفاصيل المقررات والأهداف *' : isDe ? 'Moduldetails & Ziele *' : 'Détails du module & objectifs *',
      notePlaceholder: isAr ? 'اكتب تفاصيل احتياجك الأكاديمي...' : isDe ? 'Beschreiben Sie Ihre Anforderungen...' : 'Décrivez vos besoins académiques...',
      submitLabel: isAr ? 'إرسال الطلب الأكاديمي ←' : isDe ? 'Dienst anfragen →' : 'Envoyer la demande →',
      inquirySubjectPrefix: `[${langKey.toUpperCase()}] All Services Hub`,
    },
    tutorShowcase: {
      badge: isAr ? 'نخبة الأساتذة' : isDe ? 'Geprüfte Fachexperten' : 'Experts Vérifiés',
      title: isAr ? 'تعرف على أساتذتنا المعتمدين' : isDe ? 'Unsere qualifizierten Fachexperten' : 'Nos experts qualifiés',
    },
    finalCta: {
      badge,
      title: isAr ? 'ابدأ رحلة تفوقك الأكاديمي اليوم' : isDe ? 'Starten Sie jetzt in Ihren Studienerfolg' : 'Commencez votre réussite académique',
      paragraph1: paragraphs[0],
      paragraph2: isAr ? 'تواصل معنا الآن للبدء مع أستاذك المختص.' : isDe ? 'Kontaktieren Sie uns für ein unverbindliches Erstgespräch.' : 'Contactez-nous pour une première consultation sans engagement.',
      steps: [
        { step: '01', title: isAr ? 'اختر الخدمة' : isDe ? 'Dienst wählen' : 'Choisir', subtitle: isAr ? '4 مسارات رئيسية' : isDe ? '4 Kern-Dienste' : '4 services' },
        { step: '02', title: isAr ? 'طابق الخبير' : isDe ? 'Experten finden' : 'Expert', subtitle: isAr ? 'اختيار الأستاذ' : isDe ? 'Passgenaues Matching' : 'Jumelage' },
        { step: '03', title: isAr ? 'احقق التميز' : isDe ? 'Erfolg sichern' : 'Réussir', subtitle: isAr ? 'جلسات تفاعلية' : isDe ? 'Live-Mentoring' : 'Mentoring' },
      ],
      primaryCta,
      secondaryCta,
      tertiaryCta: isAr ? 'الاستفسار عبر واتساب' : isDe ? 'WhatsApp Support' : 'Support WhatsApp',
      illustrationSrc: FINAL_CTA_MEDIA.src,
      illustrationAlt: seoTitle,
      illustrationFallback: FINAL_CTA_MEDIA.fallbackSrc,
      isCutout: true,
    },
    sampleModal: {
      badge,
      title: isAr ? 'مثال على الإرشاد الأكاديمي' : isDe ? 'Beispiel für akademisches Feedback' : 'Exemple de feedback académique',
      subtitle: isAr ? 'كيف يوجهك أستاذك نحو الفهم العميق' : isDe ? 'So unterstützen unsere Mentoren Sie methodisch' : 'Comment nos mentors vous guident méthodiquement',
      excerptLabel: isAr ? 'اقتباس بحثي' : isDe ? 'Forschungsauszug' : 'Extrait de recherche',
      excerptQuote: isAr ? '"تحليل النمو الاقتصادي يتطلب دراسة المتغيرات..."' : isDe ? '"Die Analyse makroökonomischer Zusammenhänge..."' : '"L’analyse des relations macroéconomiques..."',
      feedbackLabel: isAr ? 'توجيه الأستاذ المختص' : isDe ? 'Mentoren-Feedback' : 'Feedback du mentor',
      diagnosisLabel: isAr ? 'التحليل:' : isDe ? 'Diagnose:' : 'Diagnostic :',
      diagnosis: isAr ? 'التركيز على ربط النظريات الأكاديمية بالتحليل العملي.' : isDe ? 'Fokus auf empirische Evidenz und klare Struktur.' : 'Accent sur les preuves empiriques.',
      strategyLabel: isAr ? 'خطة المراجعة:' : isDe ? 'Optimierungsstrategie:' : 'Stratégie d’optimisation :',
      strategy: isAr ? 'مراجعة المراجع وصياغة الفرضيات بدقة علمية.' : isDe ? 'Fundierte Literatursynthese und präzise Zitation.' : 'Synthèse documentaire rigoureuse.',
      footerNote: isAr ? 'متوافق 100% مع معايير الجامعات' : isDe ? 'Vollständig konform mit akademischen Standards' : 'Conforme aux standards académiques',
      ctaLabel: primaryCta,
    },
  };
}

export default function LocalizedAllServicesPage({
  langKey,
  tutors,
  onNavigate,
}: LocalizedAllServicesPageProps) {
  const editorialConfig = useMemo(() => buildAllServicesEditorialConfig(langKey), [langKey]);
  const isAr = langKey === 'ar';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [langKey]);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className={isAr ? 'font-sans' : ''}>
      <ServiceEditorialTemplate
        config={editorialConfig}
        tutors={tutors}
        onNavigate={onNavigate}
        topBarSlot={
          <div className="bg-orange-50 border-b border-orange-200 py-3 px-4 text-center text-xs font-semibold text-orange-800 leading-relaxed break-words">
            {isAr ? 'استكشف الخدمات الأكاديمية الأربع الشاملة في University Tutors' :
             langKey === 'de' ? 'Entdecken Sie alle 4 akademischen Kerndienste von University Tutors' :
             langKey === 'fr' ? 'Découvrez nos 4 services académiques clés chez University Tutors' :
             langKey === 'es' ? 'Explora nuestros 4 servicios académicos principales en University Tutors' :
             langKey === 'it' ? 'Esplora i 4 servizi accademici principali di University Tutors' :
             'Explore all 4 comprehensive academic tutoring services at University Tutors'}
            {' • '}
            <a
              href={langKey === 'en' ? '/services/1-on-1-live-tutoring' : `/${langKey}/services/1-on-1-live-tutoring`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(langKey === 'en' ? 'service-1on1' : `/${langKey}/services/1-on-1-live-tutoring`);
              }}
              className="underline hover:text-orange-900"
            >
              {isAr ? 'دروس 1-on-1 مباشرة' : langKey === 'de' ? '1-on-1 Live Nachhilfe' : langKey === 'fr' ? 'Tutorat 1-on-1' : langKey === 'es' ? 'Clases 1-on-1' : langKey === 'it' ? 'Ripetizioni 1-on-1' : '1-on-1 Live Tutoring'}
            </a>
            {' | '}
            <a
              href={langKey === 'en' ? '/services/assignment-guidance' : `/${langKey}/services/assignment-guidance`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(langKey === 'en' ? 'service-assignment' : `/${langKey}/services/assignment-guidance`);
              }}
              className="underline hover:text-orange-900"
            >
              {isAr ? 'إرشاد الواجبات' : langKey === 'de' ? 'Assignment Guidance' : langKey === 'fr' ? 'Aide aux Travaux' : langKey === 'es' ? 'Guía de Trabajos' : langKey === 'it' ? 'Guida Tesine' : 'Assignment Guidance'}
            </a>
            {' | '}
            <a
              href={langKey === 'en' ? '/services/coursework-track' : `/${langKey}/services/coursework-track`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(langKey === 'en' ? 'service-coursework' : `/${langKey}/services/coursework-track`);
              }}
              className="underline hover:text-orange-900"
            >
              {isAr ? 'المتابعة الفصلية' : langKey === 'de' ? 'Coursework Track' : langKey === 'fr' ? 'Suivi Semestriel' : langKey === 'es' ? 'Seguimiento Semestral' : langKey === 'it' ? 'Coursework Track' : 'Coursework Track'}
            </a>
            {' | '}
            <a
              href={langKey === 'en' ? '/services/essay-reference-checks' : `/${langKey}/services/essay-reference-checks`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(langKey === 'en' ? 'service-essay' : `/${langKey}/services/essay-reference-checks`);
              }}
              className="underline hover:text-orange-900"
            >
              {isAr ? 'تدقيق المقالات' : langKey === 'de' ? 'Essay- & Referenzprüfung' : langKey === 'fr' ? 'Relecture & Citations' : langKey === 'es' ? 'Revisión y Citas' : langKey === 'it' ? 'Revisione Saggi' : 'Essay & Reference Checks'}
            </a>
          </div>
        }
      />
    </div>
  );
}
