import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Home,
} from 'lucide-react';
import {
  UOPX_HUB_PATH,
  UopxPageData,
  getUopxRelatedPages,
} from '../../data/uopxPagesData';

interface BreadcrumbProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxBreadcrumbs: React.FC<BreadcrumbProps> = ({ page, onNavigate }) => {
  const isHub = page.slug === '';

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <nav aria-label="Breadcrumb" className="mb-5 overflow-x-auto">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-gray-600 sm:text-sm">
        <li className="flex items-center gap-1">
          <a
            href="/"
            onClick={(e) => handleLink(e, 'home')}
            className="inline-flex items-center gap-1 text-gray-600 transition hover:text-[#FF6B00]"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>Home</span>
          </a>
        </li>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
        <li>
          <a
            href="/myuniversity"
            onClick={(e) => handleLink(e, 'myuniversity')}
            className="text-gray-600 transition hover:text-[#FF6B00]"
          >
            Universities
          </a>
        </li>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
        {isHub ? (
          <li aria-current="page" className="font-semibold text-[#1F2937]">
            University of Phoenix
          </li>
        ) : (
          <>
            <li>
              <a
                href={UOPX_HUB_PATH}
                onClick={(e) => handleLink(e, UOPX_HUB_PATH)}
                className="text-gray-600 transition hover:text-[#FF6B00]"
              >
                University of Phoenix
              </a>
            </li>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <li aria-current="page" className="font-semibold text-[#1F2937]">
              {page.breadcrumbLabel}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
};

export const UopxStatsBar: React.FC<{ stats: UopxPageData['stats'] }> = ({ stats }) => (
  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
    {stats.map((item) => (
      <div
        key={item.label}
        className="rounded-xl border border-orange-200/70 bg-white px-4 py-3.5 shadow-xs"
      >
        <p className="text-xs font-medium text-gray-500">{item.label}</p>
        <p className="mt-0.5 text-lg font-bold tracking-tight text-[#1F2937] tabular-nums">
          {item.value}
        </p>
        <p className="mt-0.5 text-xs text-gray-600">{item.detail}</p>
      </div>
    ))}
  </div>
);

export const UopxContentSections: React.FC<{ sections: UopxPageData['sections'] }> = ({
  sections,
}) => (
  <div className="space-y-8">
    {sections.map((section) => (
      <section
        key={section.id}
        id={section.id}
        className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-7"
      >
        <h2 className="text-xl font-bold tracking-tight text-[#1F2937] sm:text-2xl">
          {section.heading}
        </h2>
        <div className="mt-3.5 space-y-3.5 text-sm leading-7 text-gray-700 sm:text-base">
          {section.paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
        {section.bullets && section.bullets.length > 0 && (
          <ul className="mt-5 space-y-2.5 border-t border-gray-100 pt-4">
            {section.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#FF6B00]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    ))}
  </div>
);

export const UopxBreakdownTable: React.FC<{ page: UopxPageData }> = ({ page }) => (
  <section className="rounded-2xl border border-orange-200/80 bg-white p-6 shadow-xs sm:p-7">
    <h2 className="text-xl font-bold tracking-tight text-[#1F2937] sm:text-2xl">
      {page.breakdownTitle}
    </h2>
    <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
      {page.breakdownIntro}
    </p>
    <div className="mt-5 w-full overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-[#FAF6F0] text-xs font-bold text-[#1F2937]">
            <th className="border-b border-gray-200 px-4 py-3">{page.breakdownColumns[0]}</th>
            <th className="border-b border-gray-200 px-4 py-3">{page.breakdownColumns[1]}</th>
            <th className="border-b border-gray-200 px-4 py-3">{page.breakdownColumns[2]}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {page.breakdownRows.map((row, idx) => (
            <tr key={idx} className="transition hover:bg-[#FAF6F0]/50">
              <td className="px-4 py-3.5 font-semibold text-[#1F2937] align-top tabular-nums">
                {row.col1}
              </td>
              <td className="px-4 py-3.5 text-gray-700 align-top">{row.col2}</td>
              <td className="px-4 py-3.5 text-gray-600 align-top">{row.col3}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

export const UopxChecklistBlock: React.FC<{
  title: string;
  items: string[];
}> = ({ title, items }) => (
  <section className="rounded-2xl border border-orange-200/80 bg-[#FAF6F0] p-6 sm:p-7">
    <h2 className="text-lg font-bold tracking-tight text-[#1F2937] sm:text-xl">{title}</h2>
    <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item, idx) => (
        <li
          key={idx}
          className="flex items-start gap-2.5 rounded-xl bg-white p-3.5 text-sm leading-relaxed text-gray-700 shadow-xs"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </section>
);

export const UopxFaqSection: React.FC<{
  heading?: string;
  faqs: UopxPageData['faqs'];
}> = ({ heading = 'Frequently Asked Questions', faqs }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-7">
      <h2 className="text-xl font-bold tracking-tight text-[#1F2937] sm:text-2xl">{heading}</h2>
      <div className="mt-4 divide-y divide-gray-100">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={faq.question} className="py-3.5 first:pt-1 last:pb-1">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 text-left text-sm font-semibold text-[#1F2937] transition hover:text-[#FF6B00] sm:text-base"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 pr-6 text-sm leading-7 text-gray-600">{faq.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const UopxRelatedLinksBlock: React.FC<{
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}> = ({ page, onNavigate }) => {
  const related = getUopxRelatedPages(page.relatedSlugs);
  if (related.length === 0) return null;

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, targetPath: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(targetPath);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-[#1F2937] sm:text-xl">
          Related University of Phoenix (UOPX) Resources
        </h2>
        {page.slug !== '' && (
          <a
            href={UOPX_HUB_PATH}
            onClick={(e) => handleLink(e, UOPX_HUB_PATH)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B00] hover:underline sm:text-sm"
          >
            <span>All 23 UOPX Pages</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {related.map((item) => (
          <a
            key={item.path}
            href={item.path}
            onClick={(e) => handleLink(e, item.path)}
            className="group flex flex-col justify-between rounded-xl border border-gray-200/90 bg-[#FAF6F0]/60 p-4 transition hover:border-[#FF6B00] hover:bg-white hover:shadow-sm"
          >
            <div>
              <p className="text-xs font-medium text-[#FF6B00]">{item.breadcrumbLabel}</p>
              <h3 className="mt-1 text-sm font-bold leading-snug text-[#1F2937] group-hover:text-[#FF6B00]">
                {item.h1}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
                {item.metaDescription}
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1F2937] group-hover:text-[#FF6B00]">
              <span>Explore guide</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
};
