import React, { useEffect, useMemo } from 'react';
import { User } from '../types';
import ServiceEditorialTemplate from '../components/ServiceEditorialTemplate';
import { NATIVE_SERVICES_MAP, NativeServiceConfig } from '../data/nativeLanguageServicesData';
import { EditorialServicePageConfig } from '../data/editorialServiceContent';
import { getServiceSectionImageSources } from '../data/serviceSectionMedia';

const HERO_MEDIA = getServiceSectionImageSources('hero');
const CHALLENGES_MEDIA = getServiceSectionImageSources('challenges');
const PROCESS_MEDIA = getServiceSectionImageSources('process');
const INTEGRITY_MEDIA = getServiceSectionImageSources('integrity');
const PACKAGES_MEDIA = getServiceSectionImageSources('packages');
const FINAL_CTA_MEDIA = getServiceSectionImageSources('final_cta');

interface LocalizedCoreServicePageProps {
  langKey: 'de' | 'fr' | 'ar' | 'es' | 'it';
  serviceSlug: string;
  tutors: User[];
  onNavigate: (view: string) => void;
}

export function buildNativeServiceEditorialConfig(config: NativeServiceConfig): EditorialServicePageConfig {
  const isAr = config.lang === 'ar';
  const primaryCta = isAr ? 'احجز جلستك الأكاديمية الآن' : config.lang === 'de' ? 'Jetzt Termin vereinbaren' : config.lang === 'fr' ? 'Réserver une session' : config.lang === 'es' ? 'Reservar sesión' : 'Prenota sessione';
  const secondaryCta = isAr ? 'تصفح الأساتذة المتخصصين' : config.lang === 'de' ? 'Fachmentore durchsuchen' : config.lang === 'fr' ? 'Parcourir les tuteurs' : config.lang === 'es' ? 'Ver tuteurs' : 'Sfoglia i tutor';

  return {
    id: `native-${config.lang}-${config.serviceSlug}`,
    hero: {
      badge: config.badge,
      titleStart: config.h1.split('&')[0]?.trim() || config.h1,
      titleAccent: config.h1.includes('&') ? `& ${config.h1.split('&')[1]?.trim()}` : '',
      paragraphs: config.paragraphs,
      primaryCta,
      secondaryCta,
      illustrationSrc: HERO_MEDIA.src,
      illustrationAlt: config.seoTitle,
      illustrationFallback: HERO_MEDIA.fallbackSrc,
      isCutout: true,
    },
    challenges: {
      badge: isAr ? 'التحديات الأكاديمية' : config.lang === 'de' ? 'Akademische Herausforderungen' : config.lang === 'fr' ? 'Défis Académiques' : config.lang === 'es' ? 'Desafíos Académicos' : 'Sfide Accademiche',
      title: isAr ? 'لماذا تحتاج إلى إشراف متخصص في هذه الخدمة؟' : config.lang === 'de' ? 'Warum dieser Dienst den Unterschied macht' : config.lang === 'fr' ? 'Pourquoi ce service est essentiel' : config.lang === 'es' ? 'Por qué este servicio es esencial' : 'Perché questo servizio è essenziale',
      intro: config.paragraphs[0],
      bullets: config.features.map((f) => ({ title: f.title, body: f.description })),
      summaryHighlight: config.hourlyRateDisplay,
      illustrationSrc: CHALLENGES_MEDIA.src,
      illustrationAlt: config.badge,
      illustrationFallback: CHALLENGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    process: {
      badge: isAr ? 'خطوات العمل' : config.lang === 'de' ? 'Ablauf' : config.lang === 'fr' ? 'Déroulement' : config.lang === 'es' ? 'Proceso' : 'Procedimento',
      title: isAr ? 'كيف تبدأ جلساتك معنا' : config.lang === 'de' ? 'So funktioniert Ihr Mentoring' : config.lang === 'fr' ? 'Comment fonctionne notre mentorat' : config.lang === 'es' ? 'Cómo funciona nuestro mentorizaje' : 'Come funziona il nostro tutoraggio',
      intro: isAr ? 'خطوات بسيطة للوصول إلى تفوقك الأكاديمي' : 'Einfach, transparent und zielgerichtet',
      steps: [
        { title: isAr ? 'إرسال المتطلبات والمقرر' : config.lang === 'de' ? 'Modul & Anforderungen übermitteln' : config.lang === 'fr' ? 'Soumettre votre module' : config.lang === 'es' ? 'Enviar requisitos' : 'Invia requisiti', body: isAr ? 'شاركنا تفاصيل مقررك أو موضوع بحثك عبر منصتنا الآمنة.' : 'Teilen Sie uns Ihre Anforderungen mit.' },
        { title: isAr ? 'المطابقة مع الخبير المناسب' : config.lang === 'de' ? 'Matching mit Fachexperten' : config.lang === 'fr' ? 'Jumelage avec un expert' : config.lang === 'es' ? 'Asignación de experto' : 'Abbinamento esperto', body: isAr ? 'نوصلك بأستاذ يحمل درجة عليا في تخصصك.' : 'Wir verbinden Sie mit einem promovierten Experten.' },
        { title: isAr ? 'جلسة تفاعلية مباشرة' : config.lang === 'de' ? 'Live-Sitzung & Whiteboard' : config.lang === 'fr' ? 'Session interactive en direct' : config.lang === 'es' ? 'Sesión interactiva' : 'Sessione interattiva', body: isAr ? 'مناقشة المفاهيم وحل المسائل عبر السبورة التفاعلية.' : 'Diskutieren Sie Konzepte live.' },
        { title: isAr ? 'تحقيق التميز الأكاديمي' : config.lang === 'de' ? 'Akademische Exzellenz' : config.lang === 'fr' ? 'Excellence académique' : config.lang === 'es' ? 'Éxito académico' : 'Successo accademico', body: isAr ? 'ارتقِ بمستواك وأنجز مهامك بثقة تامة.' : 'Erreichen Sie Ihre akademischen Ziele.' },
      ],
      illustrationSrc: PROCESS_MEDIA.src,
      illustrationAlt: config.h1,
      illustrationFallback: PROCESS_MEDIA.fallbackSrc,
      isCutout: true,
    },
    formats: {
      badge: isAr ? 'المميزات والتخصصات' : config.lang === 'de' ? 'Fachbereiche' : config.lang === 'fr' ? 'Disciplines' : config.lang === 'es' ? 'Disciplinas' : 'Discipline',
      title: config.featuresTitle,
      intro: config.hourlyRateDisplay,
      items: config.features.map((f) => ({ title: f.title, body: f.description })),
      disciplinesTitle: isAr ? 'التخصصات المدعومة' : 'Unterstützte Fachbereiche',
      disciplinesIntro: isAr ? 'نغطي كافة التخصصات الجامعية' : 'Wir decken alle Fakultäten ab',
      disciplines: [
        { title: 'STEM & Computer Science', body: isAr ? 'الرياضيات، البرمجة، والذكاء الاصطناعي' : 'Mathematik, Informatik & KI' },
        { title: 'Business & Economics', body: isAr ? 'الاقتصاد، المالية، وإدارة الأعمال' : 'Wirtschaft, Finanzwesen & Betriebswirtschaft' },
        { title: 'Humanities & Social Sciences', body: isAr ? 'العلوم الإنسانية والاجتماعية والقانون' : 'Geisteswissenschaften, Jura & Sozialwissenschaften' },
      ],
    },
    comparison: {
      badge: isAr ? 'المميزات' : config.lang === 'de' ? 'Vorteile' : config.lang === 'fr' ? 'Avantages' : config.lang === 'es' ? 'Ventajas' : config.lang === 'it' ? 'Vantaggi' : 'Advantages',
      title: isAr ? 'لماذا يختارنا الطلاب' : config.lang === 'de' ? 'Warum Studierende uns vertrauen' : config.lang === 'fr' ? 'Pourquoi les étudiants nous font confiance' : config.lang === 'es' ? 'Por qué los estudiantes confían en nosotros' : config.lang === 'it' ? 'Perché gli studenti si fidano di noi' : 'Why Students Trust Us',
      intro: config.currencyCode,
      leftColumnTitle: isAr ? 'الطرق التقليدية' : config.lang === 'de' ? 'Traditionelle Agenturen' : config.lang === 'fr' ? 'Agences traditionnelles' : config.lang === 'es' ? 'Agencias tradicionales' : config.lang === 'it' ? 'Agenzie tradizionali' : 'Traditional Agencies',
      rightColumnTitle: isAr ? 'منصة University Tutors' : 'University Tutors',
      rows: [
        {
          dimension: isAr ? 'التخصص الدقيق' : config.lang === 'de' ? 'Fachexpertise' : config.lang === 'fr' ? 'Expertise spécialisée' : config.lang === 'es' ? 'Experiencia especializada' : config.lang === 'it' ? 'Competenza specializzata' : 'Subject Expertise',
          generic: isAr ? 'أساتذة عموميون' : config.lang === 'de' ? 'Zufällige Tutoren' : config.lang === 'fr' ? 'Tuteurs aléatoires' : config.lang === 'es' ? 'Tutores genéricos' : config.lang === 'it' ? 'Tutor generici' : 'Generic tutors',
          ours: isAr ? 'أساتذة بخبرة جامعية عليا' : config.lang === 'de' ? 'Promovierte Universitätsdozenten' : config.lang === 'fr' ? 'Experts universitaires diplômés' : config.lang === 'es' ? 'Expertos universitarios verificados' : config.lang === 'it' ? 'Esperti universitari verificati' : 'Verified university experts'
        },
        {
          dimension: isAr ? 'التوافق مع المعايير' : config.lang === 'de' ? 'Curriculumpassung' : config.lang === 'fr' ? 'Adéquation au cursus' : config.lang === 'es' ? 'Alineación curricular' : config.lang === 'it' ? 'Allineamento curriculare' : 'Curriculum Alignment',
          generic: isAr ? 'مواد عامة' : config.lang === 'de' ? 'Allgemeine Skripte' : config.lang === 'fr' ? 'Supports génériques' : config.lang === 'es' ? 'Materiales genéricos' : config.lang === 'it' ? 'Materiali generici' : 'Generic materials',
          ours: isAr ? 'مواءمة مع معايير الجامعات الدولية' : config.lang === 'de' ? 'Abgestimmt auf internationale Standards' : config.lang === 'fr' ? 'Conforme aux standards universitaires' : config.lang === 'es' ? 'Alineado con estándares universitarios' : config.lang === 'it' ? 'Allineato agli standard universitari' : 'Aligned with university standards'
        },
        {
          dimension: isAr ? 'النزاهة الأكاديمية' : config.lang === 'de' ? 'Akademische Integrität' : config.lang === 'fr' ? 'Intégrité académique' : config.lang === 'es' ? 'Integridad académica' : config.lang === 'it' ? 'Integrità accademica' : 'Academic Integrity',
          generic: isAr ? 'مخاطر عالية' : config.lang === 'de' ? 'Hohe Risiken' : config.lang === 'fr' ? 'Risques élevés' : config.lang === 'es' ? 'Riesgos elevados' : config.lang === 'it' ? 'Rischi elevati' : 'High risk',
          ours: isAr ? 'إشراف توجيهي متوافق 100%' : config.lang === 'de' ? '100% Ehrenkodex-konform' : config.lang === 'fr' ? '100% Conforme au code d’éthique' : config.lang === 'es' ? '100% Ética y cumplimiento' : config.lang === 'it' ? '100% Conforme al codice etico' : '100% Ethical guidance standard'
        },
      ],
    },
    integrity: {
      badge: isAr ? 'الأمانة العلمية' : 'Akademische Integrität',
      title: isAr ? 'التزام تام بالمعايير الأخلاقية والجامعية' : 'Vollständige Einhaltung akademischer Standards',
      intro: isAr ? 'نلتزم بتقديم إرشاد تعليمي يهدف لتعزيز فهم الطالب وقدرته الذاتية.' : 'Wir fördern echtes Verständnis statt unethischer Abkürzungen.',
      listLead: isAr ? 'ركائز عملنا:' : 'Unsere Grundsätze:',
      bullets: [
        { title: isAr ? 'تعزيز الفهم الذاتي' : 'Wissensvermittlung', body: isAr ? 'بناء قدرة الطالب على البحث والتحليل.' : 'Wir erklären Konzepte für nachhaltigen Studienerfolg.' },
        { title: isAr ? 'الشفافية والوضوح' : 'Transparenz', body: isAr ? 'أسعار واضحة وعمل مؤسسي موثوق.' : 'Transparente Konditionen und geschützte Meilensteine.' },
      ],
      closingBox: isAr ? 'جميع الخدمات مقدمة كإرشاد أكاديمي بحت.' : 'Alle Sitzungen dienen dem akademischen Lernerfolg.',
      illustrationSrc: INTEGRITY_MEDIA.src,
      illustrationAlt: config.badge,
      illustrationFallback: INTEGRITY_MEDIA.fallbackSrc,
      isCutout: true,
    },
    audience: {
      badge: isAr ? 'الطلاب المستهدفون' : 'Zielgruppe',
      title: isAr ? 'لمن توجه هذه الخدمات؟' : 'Für wen ist unser Angebot geeignet?',
      intro: isAr ? 'نخدم مختلف المراحل الأكاديمية' : 'Wir unterstützen Studierende in allen Phasen',
      profiles: [
        { title: isAr ? 'طلاب البكالوريوس والليسانس' : 'Bachelorstudierende', body: isAr ? 'دعم مستمر للمقررات والامتحانات.' : 'Begleitung durch das gesamte Grund- und Hauptstudium.' },
        { title: isAr ? 'طلاب الدراسات العليا والماجستير' : 'Masterstudierende', body: isAr ? 'إشراف منهجي للأبحاث والرسائل.' : 'Methodische Beratung für Projekt- und Masterarbeiten.' },
      ],
    },
    packages: {
      badge: isAr ? 'باقات الدراسة' : 'Studienpakete',
      title: isAr ? 'خيارات مرنة تناسب جدولك' : 'Flexible Optionen für Ihren Semestererfolg',
      intro: config.hourlyRateDisplay,
      items: [
        { name: isAr ? 'جلسة فردية (60 دقيقة)' : '1-on-1 Live-Sitzung (60 Min.)', description: config.hourlyRateDisplay, cta: primaryCta },
        { name: isAr ? 'إشراف فصلي متواصل' : 'Semesterbegleitung', description: isAr ? 'دعم أسبوعي منتظم' : 'Wöchentliches Mentoring', cta: secondaryCta },
      ],
      illustrationSrc: PACKAGES_MEDIA.src,
      illustrationAlt: PACKAGES_MEDIA.alt,
      illustrationFallback: PACKAGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    faqs: config.faqs.map((f) => ({ question: f.question, answer: f.answer })),
    quickEnquiry: {
      eyebrow: config.badge,
      replyBadge: isAr ? 'رد خلال ساعتين' : 'Antwort in 2-4 Std.',
      title: isAr ? 'طلب استشارة أكاديمية سريعة' : 'Schnelle akademische Anfrage',
      subtitle: config.metaDescription,
      formatLabel: isAr ? 'نوع الدعم المطلوب' : 'Gewünschte Unterstützung',
      formatOptions: [config.h1, isAr ? 'استشارة عامة' : 'Allgemeine Beratung'],
      deadlineLabel: isAr ? 'المدينة أو الجامعة والتوقيت *' : 'Universität & Zeitraum *',
      deadlinePlaceholder: isAr ? 'مثال: جامعة الملك سعود — اختبار خلال أسبوعين' : 'z.B. TU München — Klausur in 2 Wochen',
      noteLabel: isAr ? 'التخصص والمقرر والأهداف *' : 'Fachbereich, Modul & Ziele *',
      notePlaceholder: isAr ? 'اكتب تفاصيل مقررك واحتياجك الأكاديمي...' : 'Beschreiben Sie Ihr Studienmodul und Ihre Zielsetzung...',
      submitLabel: isAr ? 'إرسال الطلب الأكاديمي ←' : 'Mentor anfragen →',
      inquirySubjectPrefix: `[${config.lang.toUpperCase()}:${config.serviceSlug}]`,
    },
    tutorShowcase: {
      badge: isAr ? 'نخبة الأساتذة' : 'Geprüfte Fachexperten',
      title: isAr ? 'تعرف على أساتذتنا المعتمدين' : 'Unsere qualifizierten Fachexperten',
    },
    finalCta: {
      badge: config.badge,
      title: isAr ? 'ابدأ رحلة تفوقك الأكاديمي اليوم' : 'Starten Sie jetzt in Ihren Studienerfolg',
      paragraph1: config.paragraphs[1] || config.paragraphs[0],
      paragraph2: isAr ? 'تواصل معنا الآن للبدء مع أستاذك المختص.' : 'Kontaktieren Sie uns für ein unverbindliches Erstgespräch.',
      steps: [
        { step: '01', title: isAr ? 'أرسل الطلب' : 'Anfrage senden', subtitle: isAr ? 'تفاصيل المقررات' : 'Modul & Ziel' },
        { step: '02', title: isAr ? 'طابق الخبير' : 'Experte finden', subtitle: isAr ? 'اختيار الأستاذ' : 'Passgenaues Matching' },
        { step: '03', title: isAr ? 'احقق التميز' : 'Erfolg sichern', subtitle: isAr ? 'جلسات تفاعلية' : 'Live-Mentoring' },
      ],
      primaryCta,
      secondaryCta,
      tertiaryCta: isAr ? 'الاستفسار عبر واتساب' : 'WhatsApp Support',
      illustrationSrc: FINAL_CTA_MEDIA.src,
      illustrationAlt: config.seoTitle,
      illustrationFallback: FINAL_CTA_MEDIA.fallbackSrc,
      isCutout: true,
    },
    sampleModal: {
      badge: config.badge,
      title: isAr ? 'مثال على الإرشاد الأكاديمي' : 'Beispiel für akademisches Feedback',
      subtitle: isAr ? 'كيف يوجهك أستاذك نحو الفهم العميق' : 'So unterstützen unsere Mentoren Sie methodisch',
      excerptLabel: isAr ? 'اقتباس بحثي' : 'Forschungsauszug',
      excerptQuote: isAr ? '"تحليل النمو الاقتصادي يتطلب دراسة المتغيرات..."' : '"Die Analyse makroökonomischer Zusammenhänge..."',
      feedbackLabel: isAr ? 'توجيه الأستاذ المختص' : 'Mentoren-Feedback',
      diagnosisLabel: isAr ? 'التحليل:' : 'Diagnose:',
      diagnosis: isAr ? 'التركيز على ربط النظريات الأكاديمية بالتحليل العملي.' : 'Fokus auf empirische Evidenz und klare Struktur.',
      strategyLabel: isAr ? 'خطة المراجعة:' : 'Optimierungsstrategie:',
      strategy: isAr ? 'مراجعة المراجع وصياغة الفرضيات بدقة علمية.' : 'Fundierte Literatursynthese und präzise Zitation.',
      footerNote: isAr ? 'متوافق 100% مع معايير الجامعات' : 'Vollständig konform mit akademischen Standards',
      ctaLabel: primaryCta,
    },
  };
}

export default function LocalizedCoreServicePage({
  langKey,
  serviceSlug,
  tutors,
  onNavigate,
}: LocalizedCoreServicePageProps) {
  const mapKey = `${langKey}:${serviceSlug}`;
  const nativeConfig = NATIVE_SERVICES_MAP[mapKey] || NATIVE_SERVICES_MAP[`de:1-on-1-live-tutoring`];
  const editorialConfig = useMemo(() => buildNativeServiceEditorialConfig(nativeConfig), [nativeConfig]);
  const isAr = langKey === 'ar';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mapKey]);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className={isAr ? 'font-sans' : ''}>
      <ServiceEditorialTemplate
        config={editorialConfig}
        tutors={tutors}
        onNavigate={onNavigate}
        topBarSlot={
          <div className="bg-orange-50 border-b border-orange-200 py-3 px-4 text-center text-xs font-semibold text-orange-800 leading-relaxed break-words">
            <a href={`/${langKey}/services`} onClick={(e) => { e.preventDefault(); onNavigate(`/${langKey}/services`); }} className="underline hover:text-orange-900 font-bold">
              ← {isAr ? 'العودة إلى جميع الخدمات الأكاديمية' : langKey === 'de' ? 'Zurück zur All-Services Übersicht' : langKey === 'fr' ? 'Retour à tous les services académiques' : langKey === 'es' ? 'Volver a todos los servicios académicos' : 'Torna a tutti i servizi accademici'}
            </a>
            {' • '}
            <span>{nativeConfig.h1}</span>
          </div>
        }
      />
    </div>
  );
}
