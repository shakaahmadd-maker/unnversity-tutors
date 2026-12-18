import React from 'react';
import { MessageCircle, CalendarCheck, Calculator, ArrowUpRight } from 'lucide-react';
import {
  buildSaraWhatsAppUrl,
  getRelevantToolsForUniversityContext,
} from '../utils/universitySeo';

export interface UniversityHelpCtaBoxProps {
  /** Short school or school+course label, e.g. "Hibernia College" or "Grand Canyon University MGT-655" */
  contextLabel: string;
  universityName: string;
  /** Clean canonical path without query string, e.g. "/myuniversity/hibernia-college" */
  sourcePath: string;
  courseCode?: string;
  courseTitle?: string;
  department?: string;
  onNavigate?: (view: string) => void;
}

export const UniversityHelpCtaBox: React.FC<UniversityHelpCtaBoxProps> = ({
  contextLabel,
  universityName,
  sourcePath,
  courseCode,
  courseTitle,
  department,
  onNavigate,
}) => {
  const saraWhatsAppHref = buildSaraWhatsAppUrl(contextLabel, sourcePath);
  const relevantTools = getRelevantToolsForUniversityContext({
    universityName,
    courseCode,
    courseTitle,
    department,
  });

  const handleInternalLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: string,
    href: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (onNavigate) {
      onNavigate(view);
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-label={`Need help with ${contextLabel}?`}
      className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50/80 via-white to-amber-50/40 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Need help with {contextLabel}?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Message <span className="font-semibold text-slate-800">Sara</span> on WhatsApp for fast
            rubric guidance, book a 1-on-1 subject tutor, or jump straight into our free academic
            calculators.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={saraWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>WhatsApp Sara</span>
          </a>
          <a
            href="/services/1-on-1-live-tutoring"
            onClick={(e) =>
              handleInternalLink(e, 'service-1on1', '/services/1-on-1-live-tutoring')
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-650 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>Book 1-on-1 Tutor</span>
          </a>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-orange-200/60 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 shrink-0">
          <Calculator className="w-3.5 h-3.5 text-orange-650" />
          <span>Recommended Calculators:</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {relevantTools.map((tool) => (
            <a
              key={tool.href}
              href={tool.href}
              onClick={(e) => handleInternalLink(e, tool.view, tool.href)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-xs font-semibold text-slate-700 hover:text-orange-700 transition-colors"
            >
              <span>{tool.label}</span>
              <ArrowUpRight className="w-3 h-3 text-slate-400" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
