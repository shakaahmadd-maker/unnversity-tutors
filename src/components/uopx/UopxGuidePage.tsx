import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { UopxPageData } from '../../data/uopxPagesData';
import { UopxEditorialLayout } from './UopxEditorialLayout';

interface UopxGuidePageProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxGuidePage: React.FC<UopxGuidePageProps> = ({ page, onNavigate }) => {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setCompletedSteps({});
  }, [page.slug]);

  const steps = page.guideSteps || [];
  const doneCount = steps.reduce(
    (sum, step) => sum + (completedSteps[step.stepNumber] ? 1 : 0),
    0
  );
  const progressPct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  return (
    <UopxEditorialLayout
      page={page}
      onNavigate={onNavigate}
      signatureSectionEyebrow="Interactive Student Action Playbook"
      signatureSectionTitle="Step-by-Step Execution Plan & Reference Matrix"
      signatureTocLabel="Interactive Step-by-Step Playbook"
      renderSignatureSection={({ onSelectTopic }) => (
        <div className="space-y-8">
          {/* Interactive Playbook Progress Header */}
          {steps.length > 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-orange-200/80 bg-orange-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-700">
                      Track Your Progress Live
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700">
                      Check off each step below as you apply it to your current UOPX Brightspace
                      course.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-extrabold text-slate-900 tabular-nums">
                      {doneCount} / {steps.length} Steps ({progressPct}%)
                    </span>
                    {doneCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setCompletedSteps({})}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-orange-650"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-orange-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Numbered Interactive Step Cards */}
              <ol className="space-y-4">
                {steps.map((step) => {
                  const isDone = Boolean(completedSteps[step.stepNumber]);
                  return (
                    <li
                      key={step.stepNumber}
                      className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200/90 bg-white shadow-xs'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleStep(step.stepNumber)}
                            aria-pressed={isDone}
                            aria-label={`Mark step ${step.stepNumber} complete`}
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold transition-colors ${
                              isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            }`}
                          >
                            {isDone ? (
                              <Check className="h-5 w-5" />
                            ) : (
                              `0${step.stepNumber}`
                            )}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500">
                              <span className="inline-flex items-center gap-1 text-orange-700">
                                <Clock className="h-3.5 w-3.5" />
                                <span>{step.timeframe}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{isDone ? 'Completed' : 'Action Required'}</span>
                            </div>
                            <h3
                              className={`mt-1 font-display text-lg font-bold tracking-tight ${
                                isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                              }`}
                            >
                              {step.title}
                            </h3>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStep(step.stepNumber)}
                          className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700'
                          }`}
                        >
                          {isDone ? 'Completed ✓' : 'Mark Done'}
                        </button>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-slate-700">{step.summary}</p>

                      {step.actionItems && step.actionItems.length > 0 && (
                        <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                          {step.actionItems.map((action, aIdx) => (
                            <li
                              key={aIdx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectTopic(
                              `${page.breadcrumbLabel} — Step ${step.stepNumber}: ${step.title}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-650 transition-colors hover:text-orange-700"
                        >
                          <span>Need a tutor to walk through Step {step.stepNumber}?</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Reference / Comparison Matrix */}
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
              {page.breakdownTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {page.breakdownIntro}
            </p>

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default UopxGuidePage;
