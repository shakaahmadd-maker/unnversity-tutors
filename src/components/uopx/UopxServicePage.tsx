import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, LayoutGrid, Table2 } from 'lucide-react';
import { UopxPageData } from '../../data/uopxPagesData';
import { UopxEditorialLayout } from './UopxEditorialLayout';

interface UopxServicePageProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxServicePage: React.FC<UopxServicePageProps> = ({ page, onNavigate }) => {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [activeRowIdx, setActiveRowIdx] = useState<number>(0);

  useEffect(() => {
    setActiveRowIdx(0);
    setViewMode('cards');
  }, [page.slug]);

  const activeRow = page.breakdownRows[activeRowIdx] || page.breakdownRows[0];

  return (
    <UopxEditorialLayout
      page={page}
      onNavigate={onNavigate}
      signatureSectionEyebrow="Interactive Deliverable & Rubric Breakdown"
      signatureSectionTitle={page.breakdownTitle}
      signatureTocLabel={page.breakdownTitle}
      renderSignatureSection={({ onSelectTopic }) => (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              {page.breakdownIntro}
            </p>

            <div
              className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1"
              role="tablist"
              aria-label="Deliverable display mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Interactive Cards</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Comparison Table</span>
              </button>
            </div>
          </div>

          {viewMode === 'cards' ? (
            <div className="space-y-4">
              {/* Selectable Deliverable Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {page.breakdownRows.map((row, idx) => {
                  const isSelected = idx === activeRowIdx;
                  return (
                    <button
                      key={`${row.col1}-${idx}`}
                      type="button"
                      onClick={() => setActiveRowIdx(idx)}
                      className={`group rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-orange-400 bg-orange-50/70 shadow-sm ring-1 ring-orange-300/60'
                          : 'border-slate-200 bg-white hover:border-orange-200 hover:bg-orange-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-600">
                            {page.breakdownColumns[0]} 0{idx + 1}
                          </p>
                          <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                            {row.col1}
                          </h3>
                        </div>
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isSelected
                              ? 'bg-orange-600 text-white'
                              : 'bg-slate-100 text-slate-500 group-hover:bg-orange-100 group-hover:text-orange-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {row.col2}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Focused Deliverable Detail Panel */}
              {activeRow && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-orange-650">
                        Selected Focus · {page.breadcrumbLabel}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900">
                        {activeRow.col1}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTopic(`${page.breadcrumbLabel} — ${activeRow.col1}`)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-orange-700"
                    >
                      <span>Quote This Deliverable</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {page.breakdownColumns[1]}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {activeRow.col2}
                      </p>
                    </div>
                    <div className="rounded-xl bg-orange-50/55 p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{page.breakdownColumns[2]}</span>
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {activeRow.col3}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {page.breakdownColumns.map((col) => (
                        <th
                          key={col}
                          scope="col"
                          className="px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-600"
                        >
                          {col}
                        </th>
                      ))}
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-600"
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {page.breakdownRows.map((row, idx) => (
                      <tr key={idx} className="align-top transition-colors hover:bg-orange-50/35">
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {row.col1}
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-slate-600">
                          {row.col2}
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-slate-700">
                          {row.col3}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectTopic(`${page.breadcrumbLabel} — ${row.col1}`)
                            }
                            className="font-semibold text-orange-650 hover:text-orange-700 hover:underline"
                          >
                            Get Quote →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    />
  );
};

export default UopxServicePage;
