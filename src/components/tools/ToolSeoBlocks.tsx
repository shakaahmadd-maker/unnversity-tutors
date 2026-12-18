import React, { useState } from 'react';
import { ArrowRight, ChevronDown, GraduationCap } from 'lucide-react';
import { isModifiedAnchorClick } from '../../data/dedicatedServiceRoutes';

export interface ToolCompactFaqItem {
  question: string;
  answer: string;
}

export interface ToolServiceCtaConfig {
  heading: string;
  subtext: string;
  buttonLabel: string;
  href: string;
  view: string;
}

interface ToolCompactFaqAndCtaProps {
  toolLabel: string;
  faqs: ToolCompactFaqItem[];
  serviceCta: ToolServiceCtaConfig;
  onNavigate: (view: string) => void;
}

/**
 * Renders a compact 3-4 item student FAQ section directly below an interactive tool,
 * paired with one clean, non-intrusive CTA banner linking to the relevant tutoring service page.
 */
export default function ToolCompactFaqAndCta({
  toolLabel,
  faqs,
  serviceCta,
  onNavigate,
}: ToolCompactFaqAndCtaProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isModifiedAnchorClick(e)) {
      e.preventDefault();
      onNavigate(serviceCta.view);
    }
  };

  return (
    <div className="mt-8 space-y-6 print:hidden">
      {/* Compact Student FAQ Section directly below the tool */}
      <section aria-label={`${toolLabel} Frequently Asked Questions`} className="bg-[#FFFFFF] border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
          <h2 className="text-lg sm:text-xl font-display font-bold text-[#111827] tracking-tight">
            Frequently Asked Questions
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Quick student answers for {toolLabel}
          </span>
        </div>

        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-3.5 text-left flex items-center justify-between gap-4 hover:text-[#EA580C] transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#111827] leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#F97316]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 pr-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Clean, non-intrusive tutoring service CTA banner */}
      <aside
        aria-label="1-on-1 Tutoring Service"
        className="bg-[#FFF7ED] border border-orange-200/90 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white border border-orange-200 text-[#EA580C] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#111827] leading-snug">
              {serviceCta.heading}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
              {serviceCta.subtext}
            </p>
          </div>
        </div>

        <a
          href={serviceCta.href}
          onClick={handleCtaClick}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{serviceCta.buttonLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </a>
      </aside>
    </div>
  );
}
