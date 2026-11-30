import React from 'react';
import { ArrowRight, BookOpen, Compass, Hash, Search, Sparkles } from 'lucide-react';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';

export interface RegionalSeoKeywordClusters {
  shortTail: string[];
  longTail: string[];
  lsi: string[];
}

export interface RegionalContextualLink {
  label: string;
  href: string;
  targetView: string;
  description?: string;
}

interface RegionalSeoKeywordsSectionProps {
  heading: string;
  subheading: string;
  countryName: string;
  bilingualNote?: string;
  currencyNote?: string;
  clusters: RegionalSeoKeywordClusters;
  contextualLinks: RegionalContextualLink[];
  onNavigate: (view: string) => void;
  onSearchSubject?: (subject: string) => void;
}

export default function RegionalSeoKeywordsSection({
  heading,
  subheading,
  countryName,
  bilingualNote,
  currencyNote,
  clusters,
  contextualLinks,
  onNavigate,
  onSearchSubject,
}: RegionalSeoKeywordsSectionProps) {
  return (
    <section
      aria-labelledby="regional-seo-keywords-heading"
      className="py-12 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1.5 max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600 inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>{countryName} Academic Topic Index &amp; Related Guides</span>
            </span>
            <h2
              id="regional-seo-keywords-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 font-editorial-serif"
            >
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{subheading}</p>
          </div>
          {(currencyNote || bilingualNote) && (
            <div className="bg-orange-50/70 border border-orange-100 rounded-2xl px-4 py-3 text-xs text-slate-700 max-w-md space-y-1">
              {currencyNote && (
                <p className="font-bold text-orange-800">{currencyNote}</p>
              )}
              {bilingualNote && (
                <p className="text-slate-600 leading-relaxed">{bilingualNote}</p>
              )}
            </div>
          )}
        </div>

        {/* 3 Structured Semantic Keyword Clusters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Primary / Short-Tail Keywords */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Hash className="w-3.5 h-3.5 text-orange-600" />
              <span>Primary / Short-Tail Keywords</span>
            </h3>
            <ul className="flex flex-wrap gap-2" aria-label={`Primary keywords for ${countryName}`}>
              {clusters.shortTail.map((kw) => (
                <li key={kw}>
                  {onSearchSubject ? (
                    <button
                      type="button"
                      onClick={() => onSearchSubject(kw)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-700 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      {kw}
                    </button>
                  ) : (
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {kw}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Long-Tail Student Queries */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-orange-600" />
              <span>Long-Tail Student Queries</span>
            </h3>
            <ul className="space-y-1.5" aria-label={`Long-tail student queries for ${countryName}`}>
              {clusters.longTail.map((query) => (
                <li
                  key={query}
                  className="text-xs text-slate-700 leading-relaxed flex items-start gap-2"
                >
                  <span className="text-orange-500 mt-0.5 shrink-0" aria-hidden="true">•</span>
                  <span>{query}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* LSI & Semantic Academic Topics */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>LSI &amp; Semantic Academic Topics</span>
            </h3>
            <ul className="flex flex-wrap gap-2" aria-label={`Semantic academic topics for ${countryName}`}>
              {clusters.lsi.map((topic) => (
                <li key={topic}>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-600">
                    {topic}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Natural Contextual Internal Anchor Links */}
        {contextualLinks.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-orange-600" />
              <span>Explore Related Academic Services, Verified Tutors &amp; Free Study Tools</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {contextualLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (isModifiedAnchorClick(e)) return;
                    e.preventDefault();
                    onNavigate(link.targetView);
                  }}
                  className="group p-3.5 rounded-xl bg-slate-50 hover:bg-orange-50/70 border border-slate-200 hover:border-orange-300 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-slate-800 group-hover:text-orange-700 truncate">
                      {link.label}
                    </span>
                    {link.description && (
                      <span className="block text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {link.description}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
