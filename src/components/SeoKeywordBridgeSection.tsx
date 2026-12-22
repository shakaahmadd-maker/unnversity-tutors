import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Globe2, Plus } from 'lucide-react';
import {
  KeywordBridgeCard,
  PageKeywordBridgeConfig,
} from '../data/seoKeywordBridgeRegistry';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';
import { resolveKeywordToUrl } from '../data/keywordUrlLinker';

export interface SeoKeywordBridgeSectionProps {
  config: PageKeywordBridgeConfig;
  onNavigate?: (viewOrPath: string) => void;
  /** Optional handler when user clicks a Phase 1 embedded bridge card (isSpokeLive: false) */
  onRequestTopic?: (prefillSubject: string, card: KeywordBridgeCard) => void;
  /** Set true if the parent page already renders these FAQs in its own unified FAQ block */
  hideFaqs?: boolean;
  /** Set true on SPA views that need client-side FAQPage JSON-LD injection */
  injectFaqSchema?: boolean;
  /** Visual density variant so the block sits seamlessly inside either full-width or article column containers */
  variant?: 'full' | 'embedded';
}

export interface EditorialKeywordRenderOptions {
  /** Set true when rendering inside a parent <a> card to prevent invalid nested anchors */
  disableLinks?: boolean;
  /** Optional explicit pathname override to prevent self-referential linking */
  currentPath?: string;
}

/**
 * Safely emphasizes matching keyword/topic phrases inside prose using crisp editorial bold
 * (`<strong>`) with a subtle warm underline—automatically linking to the matching live keyword
 * page URL whenever one exists (skipping self-links to the current page).
 */
export function renderEditorialKeywordBold(
  text: string,
  rawTerms: string[],
  options?: EditorialKeywordRenderOptions
): React.ReactNode {
  if (!text || !rawTerms.length) return text;

  const cleanedTerms = Array.from(
    new Set(
      rawTerms
        .map((t) => t.trim())
        .filter((t) => t.length >= 4)
    )
  ).sort((a, b) => b.length - a.length);

  if (!cleanedTerms.length) return text;

  const escaped = cleanedTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const seen = new Set<string>();
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let matchCount = 0;

  while ((match = regex.exec(text)) !== null) {
    const matchedText = match[0];
    const normalized = matchedText.toLowerCase();
    // Cap at 5 subtle emphases per paragraph and never repeat the same phrase twice in one block
    if (seen.has(normalized) || matchCount >= 5) {
      continue;
    }
    seen.add(normalized);
    matchCount += 1;

    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const targetUrl = options?.disableLinks
      ? null
      : resolveKeywordToUrl(matchedText, options?.currentPath);

    if (targetUrl) {
      nodes.push(
        <a
          key={`${match.index}-${normalized}`}
          href={targetUrl}
          className="font-semibold text-slate-900 underline decoration-orange-400/90 decoration-2 underline-offset-2 transition-colors hover:text-orange-650 hover:decoration-orange-600"
        >
          <strong className="font-semibold">{matchedText}</strong>
        </a>
      );
    } else {
      nodes.push(
        <strong
          key={`${match.index}-${normalized}`}
          className="font-semibold text-slate-900 underline decoration-orange-300/80 decoration-2 underline-offset-2"
        >
          {matchedText}
        </strong>
      );
    }
    lastIndex = match.index + matchedText.length;
  }

  if (nodes.length === 0) return text;
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export const SeoKeywordBridgeSection: React.FC<SeoKeywordBridgeSectionProps> = ({
  config,
  onNavigate,
  onRequestTopic,
  hideFaqs = false,
  injectFaqSchema = false,
  variant = 'full',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedConfirmation, setSelectedConfirmation] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory('All');
    setSelectedConfirmation(null);
  }, [config.path]);

  // Collect page-level phrases (primary keywords + covered topics) for clean editorial bolding
  const pageHighlightTerms = useMemo(() => {
    const topicTerms = config.bridgeCards.flatMap((c) => c.coveredTopics);
    return Array.from(new Set([...config.metaKeywords, ...topicTerms]));
  }, [config.metaKeywords, config.bridgeCards]);

  // Optional client-side FAQPage JSON-LD sync for SPA transitions
  useEffect(() => {
    if (!injectFaqSchema || !config.faqs.length || typeof document === 'undefined') {
      return;
    }
    const scriptId = 'ut-keyword-bridge-faq-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [injectFaqSchema, hideFaqs, config.faqs, config.path]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(config.bridgeCards.map((c) => c.categoryLabel)));
    return uniq.length >= 4 ? ['All', ...uniq] : [];
  }, [config.bridgeCards]);

  const visibleCards = useMemo(() => {
    if (selectedCategory === 'All' || categories.length === 0) {
      return config.bridgeCards;
    }
    return config.bridgeCards.filter((c) => c.categoryLabel === selectedCategory);
  }, [config.bridgeCards, selectedCategory, categories.length]);

  const handleInternalHref = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (isModifiedAnchorClick(e)) return;
    e.preventDefault();
    if (onNavigate) {
      onNavigate(href);
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', href);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBridgeClick = (card: KeywordBridgeCard) => {
    if (onRequestTopic) {
      onRequestTopic(card.prefillSubject, card);
      setSelectedConfirmation(`Selected "${card.title}" — your enquiry form is ready below.`);
      return;
    }
    // Fallback when used on blog/tool pages without an inline quote sidebar: open /get-a-quote cleanly
    if (onNavigate) {
      onNavigate('/get-a-quote');
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/get-a-quote');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleKeywordTopicClick = (keyword: string) => {
    const fallbackCard = config.bridgeCards[0];
    if (onRequestTopic && fallbackCard) {
      onRequestTopic(keyword, fallbackCard);
      setSelectedConfirmation(`Selected "${keyword}" — your enquiry form is ready below.`);
      return;
    }
    if (onNavigate) {
      onNavigate('/get-a-quote');
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/get-a-quote');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const wrapperClass =
    variant === 'full'
      ? 'w-full border-t border-slate-200/80 bg-slate-50/70 py-12 sm:py-16'
      : 'w-full rounded-3xl border border-slate-200/90 bg-slate-50/70 p-6 sm:p-8';

  const innerClass =
    variant === 'full' ? 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8' : 'space-y-7';

  return (
    <section
      aria-label={config.sectionHeading}
      className={wrapperClass}
    >
      <div className={innerClass}>
        {/* Editorial Heading + Optional Functional Category Filter */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold tracking-wide text-orange-650">
              {config.sectionEyebrow}
            </p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-3xl">
              {config.sectionHeading}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {renderEditorialKeywordBold(config.sectionIntro, pageHighlightTerms)}
            </p>
          </div>

          {categories.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter academic topics"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start"
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedConfirmation && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 sm:text-sm"
          >
            {selectedConfirmation}
          </div>
        )}

        {/* Topic Bridge Cards Grid (Zero Pill Clutter, Editorial Bold Keywords) */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            variant === 'full' ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {visibleCards.map((card) => {
            const cardHighlightTerms = [...card.coveredTopics, ...config.metaKeywords];
            return (
              <article
                key={card.id}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 transition-colors hover:border-orange-300"
              >
                <div className="space-y-3">
                  {/* Quiet unboxed metadata line */}
                  <p className="text-xs font-semibold text-slate-500">
                    <span className="text-orange-650">{card.categoryLabel}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                    <span>{card.isSpokeLive ? 'Full Resource Live' : '1-on-1 Coaching Available'}</span>
                  </p>

                  <h3 className="font-display text-lg font-bold leading-snug text-slate-900">
                    {card.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {renderEditorialKeywordBold(card.summary, cardHighlightTerms)}
                  </p>

                  {card.coveredTopics.length > 0 && (
                    <p className="pt-1 text-xs leading-relaxed text-slate-500">
                      {card.coveredTopics.map((topic, i) => {
                        const topicUrl = resolveKeywordToUrl(topic, config.path);
                        return (
                          <React.Fragment key={topic}>
                            {i > 0 && (
                              <span aria-hidden="true" className="mx-1.5 text-slate-300">
                                ·
                              </span>
                            )}
                            {topicUrl ? (
                              <a
                                href={topicUrl}
                                onClick={(e) => handleInternalHref(e, topicUrl)}
                                className="font-semibold text-slate-800 underline decoration-orange-300/70 underline-offset-2 transition-colors hover:text-orange-650 hover:decoration-orange-500"
                              >
                                {topic}
                              </a>
                            ) : (
                              <strong className="font-semibold text-slate-800">{topic}</strong>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {card.isSpokeLive ? (
                    <a
                      href={card.futureSpokeUrl}
                      onClick={(e) => handleInternalHref(e, card.futureSpokeUrl)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-650 transition-colors hover:text-orange-700"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBridgeClick(card)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-650 transition-colors hover:text-orange-700 cursor-pointer"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Scannable Editorial Index of Primary Embedded Topics (Bold Typography, Zero Pill Clutter) */}
        {config.metaKeywords.length > 0 && (
          <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="shrink-0 text-xs font-bold tracking-wide text-orange-650">
                Key Topics Covered:
              </span>
              <p className="text-xs leading-relaxed text-slate-500 sm:text-sm">
                {config.metaKeywords.map((kw, idx) => {
                  const kwUrl = resolveKeywordToUrl(kw, config.path);
                  return (
                    <React.Fragment key={kw}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="mx-2 text-slate-300">
                          ·
                        </span>
                      )}
                      {kwUrl ? (
                        <a
                          href={kwUrl}
                          onClick={(e) => handleInternalHref(e, kwUrl)}
                          className="inline font-semibold text-slate-800 underline decoration-orange-300/70 decoration-2 underline-offset-4 transition-colors hover:text-orange-650 hover:decoration-orange-500"
                        >
                          {kw}
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleKeywordTopicClick(kw)}
                          className="inline font-semibold text-slate-800 underline decoration-orange-300/70 decoration-2 underline-offset-4 transition-colors hover:text-orange-650 hover:decoration-orange-500 cursor-pointer"
                        >
                          {kw}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </p>
            </div>
          </div>
        )}

        {/* Regional Country Cross-Links (Reuses Live Localized URLs) */}
        {config.regionalCrossLinks && config.regionalCrossLinks.length > 0 && (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Globe2 className="h-4 w-4 text-orange-600 shrink-0" />
                <span>Popular Regional Curriculum Hubs</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold sm:text-sm">
                {config.regionalCrossLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleInternalHref(e, link.href)}
                    className="text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-orange-650 hover:decoration-orange-500"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Expandable Long-Tail FAQ Accordion */}
        {!hideFaqs && config.faqs.length > 0 && (
          <div className="space-y-4 border-t border-slate-200/80 pt-8">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-wide text-orange-650">
                Common Student Questions
              </p>
              <h3 className="font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="space-y-3">
              {config.faqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  open={idx === 0}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors open:border-orange-200 open:bg-orange-50/35"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-slate-900 sm:text-base">
                    <span>{faq.question}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-orange-600 transition-transform duration-200 group-open:rotate-45 group-open:border-orange-200 group-open:bg-white">
                      <Plus className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {renderEditorialKeywordBold(faq.answer, pageHighlightTerms)}
                  </p>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SeoKeywordBridgeSection;
