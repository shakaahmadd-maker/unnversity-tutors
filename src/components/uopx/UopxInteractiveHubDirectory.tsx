import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  UOPX_HUB_DIRECTORY_GROUPS,
  UOPX_PAGES_LIST,
  UopxPageData,
  UopxPageGroup,
} from '../../data/uopxPagesData';

interface UopxInteractiveHubDirectoryProps {
  onOpenPage: (path: string) => void;
  onSelectQuoteTopic?: (topic: string) => void;
}

const ALL_SUBPAGES: UopxPageData[] = UOPX_PAGES_LIST.filter((p) => p.slug !== '');

const CATEGORY_TABS: {
  id: 'all' | UopxPageGroup;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: 'All UOPX Pages', count: ALL_SUBPAGES.length },
  ...UOPX_HUB_DIRECTORY_GROUPS.map((g) => ({
    id: g.group,
    label:
      g.group === 'core-services'
        ? 'Core Services'
        : g.group === 'platform-formats'
        ? 'Brightspace & Formats'
        : g.group === 'subjects'
        ? 'Subjects & Programs'
        : g.group === 'courses'
        ? 'Course Codes'
        : 'Student Guides',
    count: g.pages.length,
  })),
];

function getCategoryLabel(group: UopxPageGroup): string {
  switch (group) {
    case 'core-services':
      return 'Core Service';
    case 'platform-formats':
      return 'Platform & Format';
    case 'subjects':
      return 'Subject & Program';
    case 'courses':
      return 'Course Guide';
    case 'guides':
      return 'Student Playbook';
    default:
      return 'UOPX Resource';
  }
}

function getCategoryIcon(group: UopxPageGroup) {
  switch (group) {
    case 'core-services':
      return <GraduationCap className="w-4 h-4 text-orange-600 shrink-0" />;
    case 'platform-formats':
      return <Layers className="w-4 h-4 text-orange-600 shrink-0" />;
    case 'subjects':
      return <BookOpen className="w-4 h-4 text-orange-600 shrink-0" />;
    case 'courses':
      return <Wrench className="w-4 h-4 text-orange-600 shrink-0" />;
    default:
      return <Compass className="w-4 h-4 text-orange-600 shrink-0" />;
  }
}

export const UopxInteractiveHubDirectory: React.FC<UopxInteractiveHubDirectoryProps> = ({
  onOpenPage,
  onSelectQuoteTopic,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | UopxPageGroup>('all');
  const [query, setQuery] = useState('');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SUBPAGES.filter((page) => {
      const matchesTab = activeTab === 'all' || page.group === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        page.breadcrumbLabel.toLowerCase().includes(q) ||
        page.h1.toLowerCase().includes(q) ||
        page.heroSubtitle.toLowerCase().includes(q) ||
        page.slug.toLowerCase().includes(q) ||
        page.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeTab, query]);

  return (
    <section
      id="uopx-interactive-hub"
      className="bg-white rounded-3xl p-5 sm:p-7 border border-orange-200/80 shadow-xs space-y-6 scroll-mt-24"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-700 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span>Interactive UOPX Resource Hub · 22 Dedicated Pages</span>
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            Explore All University of Phoenix Services, Programs &amp; Guides
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Filter by service, Brightspace deliverable format, degree track, course code, or APA playbook. Expand any card for a quick rubric preview, pre-fill a quote, or open the full page.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
          Showing <span className="text-slate-900 font-bold">{filteredPages.length}</span> of{' '}
          {ALL_SUBPAGES.length} UOPX pages
        </div>
      </div>

      {/* Interactive Search & Category Filter Controls */}
      <div className="bg-orange-50/45 border border-orange-200/70 rounded-2xl p-4 space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UOPX pages (e.g., Brightspace, Capstone, Nursing, APA 7th, FIN/571, ACC/290, 5-week catch up)..."
            aria-label="Search University of Phoenix support pages"
            className="w-full text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-xl pl-10 pr-10 py-2.5 focus:outline-none transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter University of Phoenix pages by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  isSelected
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-orange-300 hover:text-orange-700'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Page Cards Grid */}
      {filteredPages.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-600">
            No University of Phoenix guides matched “{query}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveTab('all');
            }}
            className="text-xs font-bold bg-orange-600 text-white px-4 py-2.5 rounded-xl hover:bg-orange-700 transition-colors cursor-pointer"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPages.map((page) => {
            const isExpanded = expandedSlug === page.slug;
            const highlightStat = page.stats[0];

            return (
              <article
                key={page.path}
                className={`min-w-0 flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                  isExpanded
                    ? 'border-orange-400 bg-orange-50/25 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-orange-300 hover:shadow-xs'
                }`}
              >
                <div className="min-w-0">
                  {/* Unboxed inline metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
                      {getCategoryIcon(page.group)}
                      <span>{getCategoryLabel(page.group)}</span>
                      {highlightStat && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-slate-600 font-medium tabular-nums">
                            {highlightStat.value}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Clickable Title */}
                  <h3 className="mt-2 font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    <a
                      href={page.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPage(page.path);
                      }}
                      className="hover:text-orange-650 transition-colors"
                    >
                      {page.breadcrumbLabel}
                    </a>
                  </h3>

                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {page.heroSubtitle}
                  </p>

                  {/* Interactive Expandable Preview Panel */}
                  {isExpanded && (
                    <div className="mt-4 pt-3.5 border-t border-orange-200/70 space-y-2.5 text-xs text-slate-700">
                      <p className="font-bold text-slate-900">{page.breakdownTitle}</p>
                      <ul className="space-y-1.5">
                        {page.breakdownRows.slice(0, 3).map((row, idx) => (
                          <li key={idx} className="flex items-start gap-2 leading-relaxed">
                            <span className="font-semibold text-orange-700 shrink-0 tabular-nums">
                              {row.col1}:
                            </span>
                            <span className="text-slate-600">{row.col2}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Interactive Action Footer */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isExpanded ? null : page.slug)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-orange-700 transition-colors cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide preview' : 'Quick preview'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isExpanded ? 'rotate-180 text-orange-600' : ''
                        }`}
                      />
                    </button>

                    {onSelectQuoteTopic && (
                      <button
                        type="button"
                        onClick={() => onSelectQuoteTopic(page.defaultFormSubject)}
                        className="text-xs font-semibold text-slate-600 hover:text-orange-700 transition-colors cursor-pointer"
                      >
                        Quote this
                      </button>
                    )}
                  </div>

                  <a
                    href={page.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPage(page.path);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-650 hover:text-orange-700 bg-orange-50 hover:bg-orange-100/80 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>Open Page</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default UopxInteractiveHubDirectory;
