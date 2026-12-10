import React, { useEffect, useMemo } from 'react';
import {
  LocalizedHubConfig,
  LOCALIZED_HUBS_MAP,
} from '../data/localizedHubsData';
import { User } from '../types';
import ServiceEditorialTemplate from './ServiceEditorialTemplate';
import { EditorialServicePageConfig } from '../data/editorialServiceContent';
import { getServiceSectionImageSources } from '../data/serviceSectionMedia';

const HERO_MEDIA = getServiceSectionImageSources('hero');
const CHALLENGES_MEDIA = getServiceSectionImageSources('challenges');
const PROCESS_MEDIA = getServiceSectionImageSources('process');
const INTEGRITY_MEDIA = getServiceSectionImageSources('integrity');
const PACKAGES_MEDIA = getServiceSectionImageSources('packages');
const FINAL_CTA_MEDIA = getServiceSectionImageSources('final_cta');

interface LocalizedHubPageProps {
  langKey: 'de' | 'fr' | 'ar';
  tutors: User[];
  onNavigate: (view: string) => void;
  onSelectCountry?: (slug: string) => void;
  onSearchCity?: (city: string) => void;
  onSearchSubject?: (subject: string) => void;
}

export function buildLocalizedEditorialConfig(hub: LocalizedHubConfig): EditorialServicePageConfig {
  const isArabic = hub.lang === 'ar';
  const primaryCtaText = isArabic ? 'احجز جلستك الأكاديمية الآن' : hub.lang === 'de' ? 'Jetzt Termin vereinbaren' : 'Réserver une session';
  const secondaryCtaText = isArabic ? 'تصفح الأساتذة المتخصصين' : hub.lang === 'de' ? 'Fachmentore durchsuchen' : 'Parcourir les tuteurs';

  return {
    id: `localized-${hub.lang}`,
    hero: {
      badge: hub.badge,
      titleStart: hub.h1.split('&')[0]?.trim() || hub.h1,
      titleAccent: hub.h1.includes('&') ? `& ${hub.h1.split('&')[1]?.trim()}` : '',
      paragraphs: hub.paragraphs,
      primaryCta: primaryCtaText,
      secondaryCta: secondaryCtaText,
      illustrationSrc: HERO_MEDIA.src,
      illustrationAlt: hub.seoTitle,
      illustrationFallback: HERO_MEDIA.fallbackSrc,
      isCutout: true,
    },
    challenges: {
      badge: isArabic ? 'التحديات الأكاديمية' : hub.lang === 'de' ? 'Akademische Herausforderungen' : 'Défis Académiques',
      title: isArabic ? 'لماذا تحتاج إلى إشراف أكاديمي متخصص؟' : hub.lang === 'de' ? 'Warum akademisches Mentoring den Unterschied macht' : 'Pourquoi un mentorat académique dédié est essentiel',
      intro: hub.paragraphs[0],
      bullets: hub.features.map((f) => ({ title: f.title, body: f.description })),
      summaryHighlight: hub.hourlyRateDisplay,
      illustrationSrc: CHALLENGES_MEDIA.src,
      illustrationAlt: hub.badge,
      illustrationFallback: CHALLENGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    process: {
      badge: isArabic ? 'خطوات العمل' : hub.lang === 'de' ? 'Ablauf' : 'Déroulement',
      title: isArabic ? 'كيف تبدأ جلساتك معنا' : hub.lang === 'de' ? 'So funktioniert Ihr Mentoring' : 'Comment fonctionne notre mentorat',
      intro: isArabic ? 'خطوات بسيطة للوصول إلى تفوقك الأكاديمي' : 'Einfach, transparent und zielgerichtet',
      steps: [
        { title: isArabic ? 'إرسال المتطلبات والمقرر' : hub.lang === 'de' ? 'Modul & Anforderungen übermitteln' : 'Soumettre votre module', body: isArabic ? 'شاركنا تفاصيل مقررك أو موضوع بحثك عبر منصتنا الآمنة.' : 'Teilen Sie uns Ihre Studienanforderungen und Fristen mit.' },
        { title: isArabic ? 'المطابقة مع الخبير المناسب' : hub.lang === 'de' ? 'Matching mit Fachexperten' : 'Jumelage avec un expert', body: isArabic ? 'نوصلك بأستاذ يحمل درجة عليا في تخصصك.' : 'Wir verbinden Sie mit einem promovierten Fachexperten.' },
        { title: isArabic ? 'جلسة تفاعلية مباشرة' : hub.lang === 'de' ? 'Live-Sitzung & Whiteboard' : 'Session interactive en direct', body: isArabic ? 'مناقشة المفاهيم وحل المسائل عبر السبورة التفاعلية.' : 'Diskutieren Sie Konzepte über unser interaktives Whiteboard.' },
        { title: isArabic ? 'تحقيق التميز الأكاديمي' : hub.lang === 'de' ? 'Akademische Exzellenz' : 'Excellence académique', body: isArabic ? 'ارتقِ بمستواك وأنجز مهامك بثقة تامة.' : 'Erreichen Sie Ihre Ziele mit vollständigem Verständnis.' },
      ],
      illustrationSrc: PROCESS_MEDIA.src,
      illustrationAlt: hub.h1,
      illustrationFallback: PROCESS_MEDIA.fallbackSrc,
      isCutout: true,
    },
    formats: {
      badge: isArabic ? 'المجالات والتخصصات' : hub.lang === 'de' ? 'Fachbereiche' : 'Disciplines',
      title: hub.featuresTitle,
      intro: hub.hourlyRateDisplay,
      items: hub.features.map((f) => ({ title: f.title, body: f.description })),
      disciplinesTitle: isArabic ? 'التخصصات المدعومة' : 'Unterstützte Fachbereiche',
      disciplinesIntro: isArabic ? 'نغطي كافة التخصصات الجامعية' : 'Wir decken alle Fakultäten ab',
      disciplines: [
        { title: 'STEM & Computer Science', body: isArabic ? 'الرياضيات، البرمجة، والذكاء الاصطناعي' : 'Mathematik, Informatik, KI & Ingenieurwissenschaften' },
        { title: 'Business & Economics', body: isArabic ? 'الاقتصاد، المالية، وإدارة الأعمال' : 'Wirtschaft, Finanzwesen & Betriebswirtschaft' },
        { title: 'Humanities & Social Sciences', body: isArabic ? 'العلوم الإنسانية والاجتماعية والقانون' : 'Geisteswissenschaften, Jura & Sozialwissenschaften' },
      ],
    },
    comparison: {
      badge: isArabic ? 'المميزات' : 'Vorteile',
      title: isArabic ? 'لماذا يختارنا الطلاب' : 'Warum Studierende uns vertrauen',
      intro: hub.currencyCode,
      leftColumnTitle: isArabic ? 'الطرق التقليدية' : 'Traditionelle Agenturen',
      rightColumnTitle: isArabic ? 'منصة University Tutors' : 'University Tutors',
      rows: [
        { dimension: isArabic ? 'التخصص الدقيق' : 'Fachexpertise', generic: 'أساتذة عموميون', ours: 'أساتذة بخبرة جامعية عليا' },
        { dimension: isArabic ? 'التوافق مع المعايير' : 'Curriculumpassung', generic: 'مواد عامة', ours: 'مواءمة مع معايير الجامعات الأوروبية والخليجية' },
        { dimension: isArabic ? 'النزاهة الأكاديمية' : 'Akademische Integrität', generic: 'مخاطر عالية', ours: 'إشراف توجيهي متوافق 100% مع Ehrenkodex' },
      ],
    },
    integrity: {
      badge: isArabic ? 'الأمانة العلمية' : 'Akademische Integrität',
      title: isArabic ? 'التزام تام بالمعايير الأخلاقية والجامعية' : 'Vollständige Einhaltung akademischer Standards',
      intro: isArabic ? 'نلتزم بتقديم إرشاد تعليمي يهدف لتعزيز فهم الطالب وقدرته الذاتية.' : 'Wir fördern echtes Verständnis statt unethischer Abkürzungen.',
      listLead: isArabic ? 'ركائز عملنا:' : 'Unsere Grundsätze:',
      bullets: [
        { title: isArabic ? 'تعزيز الفهم الذاتي' : 'Wissensvermittlung', body: isArabic ? 'بناء قدرة الطالب على البحث والتحليل.' : 'Wir erklären Konzepte für nachhaltigen Studienerfolg.' },
        { title: isArabic ? 'الشفافية والوضوح' : 'Transparenz', body: isArabic ? 'أسعار واضحة وعمل مؤسسي موثوق.' : 'Transparente Konditionen und geschützte Meilensteine.' },
      ],
      closingBox: isArabic ? 'جميع الأعمال مقدمة كإرشاد أكاديمي بحت.' : 'Alle Sitzungen dienen dem akademischen Lernerfolg.',
      illustrationSrc: INTEGRITY_MEDIA.src,
      illustrationAlt: hub.badge,
      illustrationFallback: INTEGRITY_MEDIA.fallbackSrc,
      isCutout: true,
    },
    audience: {
      badge: isArabic ? 'الطلاب المستهدفون' : 'Zielgruppe',
      title: isArabic ? 'لمن توجه هذه الخدمات؟' : 'Für wen ist unser Angebot geeignet?',
      intro: isArabic ? 'نخدم مختلف المراحل الأكاديمية' : 'Wir unterstützen Studierende in allen Phasen',
      profiles: [
        { title: isArabic ? 'طلاب البكالوريوس والليسانس' : 'Bachelorstudierende', body: isArabic ? 'دعم مستمر للمقررات والامتحانات.' : 'Begleitung durch das gesamte Grund- und Hauptstudium.' },
        { title: isArabic ? 'طلاب الدراسات العليا والماجستير' : 'Masterstudierende', body: isArabic ? 'إشراف منهجي للأبحاث والرسائل.' : 'Methodische Beratung für Projekt- und Masterarbeiten.' },
      ],
    },
    packages: {
      badge: isArabic ? 'باقات الدراسة' : 'Studienpakete',
      title: isArabic ? 'خيارات مرنة تناسب جدولك' : 'Flexible Optionen für Ihren Semestererfolg',
      intro: hub.hourlyRateDisplay,
      items: [
        { name: isArabic ? 'جلسة فردية (60 دقيقة)' : '1-on-1 Live-Sitzung (60 Min.)', description: hub.hourlyRateDisplay, cta: primaryCtaText },
        { name: isArabic ? 'إشراف فصلي متواصل' : 'Semesterbegleitung', description: isArabic ? 'دعم أسبوعي منتظم' : 'Wöchentliches Mentoring für alle Module', cta: secondaryCtaText },
      ],
      illustrationSrc: PACKAGES_MEDIA.src,
      illustrationAlt: PACKAGES_MEDIA.alt,
      illustrationFallback: PACKAGES_MEDIA.fallbackSrc,
      isCutout: true,
    },
    faqs: hub.faqs.map((f) => ({ question: f.q, answer: f.a })),
    quickEnquiry: {
      eyebrow: hub.badge,
      replyBadge: isArabic ? 'رد خلال ساعتين' : 'Antwort in 2-4 Std.',
      title: isArabic ? 'طلب استشارة أكاديمية سريعة' : hub.lang === 'de' ? 'Schnelle akademische Anfrage' : 'Demande de consultation rapide',
      subtitle: hub.metaDescription,
      formatLabel: isArabic ? 'نوع الدعم المطلوب' : 'Gewünschte Unterstützung',
      formatOptions: [isArabic ? 'دروس خصوصية فردية' : hub.lang === 'de' ? '1-on-1 Online Nachhilfe' : 'Tutorat 1-on-1', isArabic ? 'إشراف على الأبحاث والرسائل' : hub.lang === 'de' ? 'Wissenschaftliche Beratung' : 'Aide méthodologique'],
      deadlineLabel: isArabic ? 'المدينة أو الجامعة والتوقيت *' : 'Universität & Zeitraum *',
      deadlinePlaceholder: isArabic ? 'مثال: جامعة الملك سعود — اختبار خلال أسبوعين' : 'z.B. TU München — Klausur in 2 Wochen',
      noteLabel: isArabic ? 'التخصص والمقرر والأهداف *' : 'Fachbereich, Modul & Ziele *',
      notePlaceholder: isArabic ? 'اكتب تفاصيل مقررك واحتياجك الأكاديمي...' : 'Beschreiben Sie Ihr Studienmodul und Ihre Zielsetzung...',
      submitLabel: isArabic ? 'إرسال الطلب الأكاديمي ←' : hub.lang === 'de' ? 'Mentor anfragen →' : 'Demander un tuteur →',
      inquirySubjectPrefix: `[${hub.lang.toUpperCase()}] Hub Inquiry`,
    },
    tutorShowcase: {
      badge: isArabic ? 'نخبة الأساتذة' : 'Geprüfte Fachexperten',
      title: isArabic ? 'تعرف على أساتذتنا المعتمدين' : 'Unsere qualifizierten Fachexperten',
    },
    finalCta: {
      badge: hub.badge,
      title: isArabic ? 'ابدأ رحلة تفوقك الأكاديمي اليوم' : hub.lang === 'de' ? 'Starten Sie jetzt in Ihren Studienerfolg' : 'Commencez dès aujourd’hui vers la réussite',
      paragraph1: hub.paragraphs[1] || hub.paragraphs[0],
      paragraph2: isArabic ? 'تواصل معنا الآن للبدء مع أستاذك المختص.' : 'Kontaktieren Sie uns für ein unverbindliches Erstgespräch.',
      steps: [
        { step: '01', title: isArabic ? 'أرسل الطلب' : 'Anfrage senden', subtitle: isArabic ? 'تفاصيل المقررات' : 'Modul & Ziel' },
        { step: '02', title: isArabic ? 'طابق الخبير' : 'Experte finden', subtitle: isArabic ? 'اختيار الأستاذ' : 'Passgenaues Matching' },
        { step: '03', title: isArabic ? 'احقق التميز' : 'Erfolg sichern', subtitle: isArabic ? 'جلسات تفاعلية' : 'Live-Mentoring' },
      ],
      primaryCta: primaryCtaText,
      secondaryCta: secondaryCtaText,
      tertiaryCta: isArabic ? 'الاستفسار عبر واتساب' : 'WhatsApp Support',
      illustrationSrc: FINAL_CTA_MEDIA.src,
      illustrationAlt: hub.seoTitle,
      illustrationFallback: FINAL_CTA_MEDIA.fallbackSrc,
      isCutout: true,
    },
    sampleModal: {
      badge: hub.badge,
      title: isArabic ? 'مثال على الإرشاد الأكاديمي' : 'Beispiel für akademisches Feedback',
      subtitle: isArabic ? 'كيف يوجهك أستاذك نحو الفهم العميق' : 'So unterstützen unsere Mentoren Sie methodisch',
      excerptLabel: isArabic ? 'اقتباس بحثي' : 'Forschungsauszug',
      excerptQuote: isArabic ? '"تحليل النمو الاقتصادي يتطلب دراسة المتغيرات النقدية والمالية..."' : '"Die Analyse makroökonomischer Zusammenhänge erfordert präzise Daten..."',
      feedbackLabel: isArabic ? 'توجيه الأستاذ المختص' : 'Mentoren-Feedback',
      diagnosisLabel: isArabic ? 'التحليل:' : 'Diagnose:',
      diagnosis: isArabic ? 'التركيز على ربط النظريات الاقتصادية بالبيانات القياسية.' : 'Fokus auf empirische Evidenz und klare Argumentationsstruktur.',
      strategyLabel: isArabic ? 'خطة المراجعة:' : 'Optimierungsstrategie:',
      strategy: isArabic ? 'مراجعة المراجع وصياغة الفرضيات بدقة علمية عالية.' : 'Fundierte Literatursynthese und präzise Zitation.',
      footerNote: isArabic ? 'متوافق 100% مع معايير الجامعات' : 'Vollständig konform mit akademischen Standards',
      ctaLabel: primaryCtaText,
    },
  };
}

export default function LocalizedHubPage({
  langKey,
  tutors,
  onNavigate,
}: LocalizedHubPageProps) {
  const hub = LOCALIZED_HUBS_MAP[langKey] || LOCALIZED_HUBS_MAP['de'];
  const editorialConfig = useMemo(() => buildLocalizedEditorialConfig(hub), [hub]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [hub]);

  return (
    <div dir={hub.dir} className={hub.dir === 'rtl' ? 'font-sans' : ''}>
      <ServiceEditorialTemplate
        config={editorialConfig}
        tutors={tutors}
        onNavigate={onNavigate}
      />
    </div>
  );
}
