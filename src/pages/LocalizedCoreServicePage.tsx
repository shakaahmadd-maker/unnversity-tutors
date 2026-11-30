import React, { useEffect, useMemo } from 'react';
import { User } from '../types';
import ServiceEditorialTemplate from '../components/ServiceEditorialTemplate';
import { NATIVE_SERVICES_MAP, NativeServiceConfig } from '../data/nativeLanguageServicesData';
import { EditorialServicePageConfig } from '../data/editorialServiceContent';
import editorial1on1Img from '../assets/images/editorial_1on1_tutoring_1795258884119.jpg';
import editorialCourseworkImg from '../assets/images/editorial_coursework_track_1795258883218.jpg';
import editorialEssayImg from '../assets/images/editorial_essay_rhetoric_1795258884842.jpg';
import editorialGlobalImg from '../assets/images/editorial_global_tutoring_1795258885459.jpg';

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
      illustrationSrc: config.serviceSlug === 'assignment-guidance' ? editorialCourseworkImg : config.serviceSlug === 'essay-reference-checks' ? editorialEssayImg : editorialGlobalImg,
      illustrationAlt: config.seoTitle,
      illustrationFallback: editorial1on1Img,
      isCutout: false,
    },
    challenges: {
      badge: isAr ? 'التحديات الأكاديمية' : config.lang === 'de' ? 'Akademische Herausforderungen' : config.lang === 'fr' ? 'Défis Académiques' : config.lang === 'es' ? 'Desafíos Académicos' : 'Sfide Accademiche',
      title: isAr ? 'لماذا تحتاج إلى إشراف متخصص في هذه الخدمة؟' : config.lang === 'de' ? 'Warum dieser Dienst den Unterschied macht' : config.lang === 'fr' ? 'Pourquoi ce service est essentiel' : config.lang === 'es' ? 'Por qué este servicio es esencial' : 'Perché questo servizio è essenziale',
      intro: config.paragraphs[0],
      bullets: config.features.map((f) => ({ title: f.title, body: f.description })),
      summaryHighlight: config.hourlyRateDisplay,
      illustrationSrc: editorial1on1Img,
      illustrationAlt: config.badge,
      illustrationFallback: editorialCourseworkImg,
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
      illustrationSrc: editorialCourseworkImg,
      illustrationAlt: config.h1,
      illustrationFallback: editorialGlobalImg,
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
      badge: isAr ? 'المميزات' : 'Vorteile',
      title: isAr ? 'لماذا يختارنا الطلاب' : 'Warum Studierende uns vertrauen',
      intro: config.currencyCode,
      leftColumnTitle: isAr ? 'الطرق التقليدية' : 'Traditionelle Agenturen',
      rightColumnTitle: isAr ? 'منصة University Tutors' : 'University Tutors',
      rows: [
        { dimension: isAr ? 'التخصص الدقيق' : 'Fachexpertise', generic: 'أساتذة عموميون', ours: 'أساتذة بخبرة جامعية عليا' },
        { dimension: isAr ? 'التوافق مع المعايير' : 'Curriculumpassung', generic: 'مواد عامة', ours: 'مواءمة مع معايير الجامعات الدولية' },
        { dimension: isAr ? 'النزاهة الأكاديمية' : 'Akademische Integrität', generic: 'مخاطر عالية', ours: 'إشراف توجيهي متوافق 100%' },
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
      illustrationSrc: editorialEssayImg,
      illustrationAlt: config.badge,
      illustrationFallback: editorial1on1Img,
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
      illustrationSrc: editorialGlobalImg,
      illustrationAlt: config.seoTitle,
      illustrationFallback: editorial1on1Img,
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
          <div className="bg-orange-50 border-b border-orange-200 py-3 px-4 text-center text-xs font-semibold text-orange-800">
            <a href={`/${langKey}/services`} onClick={(e) => { e.preventDefault(); onNavigate(`/${langKey}/services`); }} className="underline hover:text-orange-900 font-bold">
              ← {isAr ? 'العودة إلى جميع الخدمات الأكاديمية' : 'Zurück zur All-Services Übersicht'}
            </a>
            {' • '}
            <span>{nativeConfig.h1}</span>
          </div>
        }
      />
    </div>
  );
}
