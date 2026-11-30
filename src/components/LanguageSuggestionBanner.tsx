import React, { useState, useEffect } from 'react';
import { Globe, X } from 'lucide-react';

interface LanguageSuggestionBannerProps {
  onNavigate: (view: string) => void;
}

export default function LanguageSuggestionBanner({ onNavigate }: LanguageSuggestionBannerProps) {
  const [suggestedLang, setSuggestedLang] = useState<{
    code: 'de' | 'fr' | 'ar';
    label: string;
    path: string;
  } | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dismissed = sessionStorage.getItem('ut_lang_banner_dismissed');
    if (dismissed) return;

    // Check current path
    const path = window.location.pathname;
    if (path.startsWith('/de/') || path.startsWith('/fr/') || path.startsWith('/ar/')) {
      return; // Already on a localized hub or blog
    }

    const navLang = (navigator.language || (navigator as any).userLanguage || '').toLowerCase();
    if (navLang.startsWith('de')) {
      setSuggestedLang({
        code: 'de',
        label: 'Möchten Sie University Tutors auf Deutsch besuchen?',
        path: '/de/online-nachhilfe',
      });
      setIsVisible(true);
    } else if (navLang.startsWith('fr')) {
      setSuggestedLang({
        code: 'fr',
        label: 'Préféreriez-vous consulter University Tutors en français ?',
        path: '/fr/soutien-universitaire',
      });
      setIsVisible(true);
    } else if (navLang.startsWith('ar')) {
      setSuggestedLang({
        code: 'ar',
        label: 'هل تفضل تصفح موقع University Tutors باللغة العربية؟',
        path: '/ar/online-tutoring',
      });
      setIsVisible(true);
    }
  }, []);

  if (!isVisible || !suggestedLang) return null;

  return (
    <div
      aria-label="Language Suggestion"
      className="bg-amber-950 text-amber-100 px-4 py-2.5 text-xs font-sans shadow-md border-b border-amber-900 sticky top-0 z-50 flex items-center justify-between gap-3 animate-fade-in"
      dir={suggestedLang.code === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center gap-2.5 max-w-5xl mx-auto">
        <Globe className="w-4 h-4 text-amber-400 shrink-0" />
        <span>{suggestedLang.label}</span>
        <button
          type="button"
          onClick={() => {
            setIsVisible(false);
            onNavigate(suggestedLang.path);
          }}
          className="bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold px-3 py-1 rounded text-xs transition-colors cursor-pointer shrink-0"
        >
          {suggestedLang.code === 'ar' ? 'انتقل الآن ←' : suggestedLang.code === 'de' ? 'Zur deutschen Version →' : 'Version française →'}
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          setIsVisible(false);
          sessionStorage.setItem('ut_lang_banner_dismissed', '1');
        }}
        className="text-amber-300 hover:text-white p-1 cursor-pointer shrink-0"
        aria-label="Dismiss language suggestion"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
