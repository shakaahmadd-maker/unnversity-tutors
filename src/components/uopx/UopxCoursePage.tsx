import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Calendar, CheckCircle2, Layers } from 'lucide-react';
import { UopxPageData } from '../../data/uopxPagesData';
import { UopxEditorialLayout } from './UopxEditorialLayout';

interface UopxCoursePageProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxCoursePage: React.FC<UopxCoursePageProps> = ({ page, onNavigate }) => {
  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(0);

  useEffect(() => {
    setSelectedWeekIdx(0);
  }, [page.slug]);

  const meta = page.courseMeta;
  const activeWeek = page.breakdownRows[selectedWeekIdx] || page.breakdownRows[0];

  return (
    <UopxEditorialLayout
      page={page}
      onNavigate={onNavigate}
      signatureSectionEyebrow={
        meta ? `${meta.code} Syllabus & Weekly Deliverables` : 'Weekly UOPX Course Breakdown'
      }
      signatureSectionTitle={page.breakdownTitle}
      signatureTocLabel={meta ? `${meta.code} Weekly Syllabus` : 'Weekly Syllabus'}
      renderSignatureSection={({ onSelectTopic }) => (
        <div className="space-y-6">
          {/* Course Specifications Bar */}
          {meta && (
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-orange-600" />
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {meta.code}: {meta.officialName}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {meta.programTrack}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Course Code
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-extrabold text-slate-900">
                    {meta.code}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Degree Level
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900">{meta.degreeLevel}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Term Length
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                    {meta.termLength}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Credits
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                    {meta.credits}
                  </dd>
                </div>
              </dl>

              {meta.lmsTools && meta.lmsTools.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-200/80 pt-3.5 text-xs text-slate-600">
                  <Layers className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                  <span className="font-bold text-slate-700">Course Platforms &amp; Tools:</span>
                  <span>{meta.lmsTools.join(' · ')}</span>
                </div>
              )}
            </div>
          )}

          <p className="text-sm leading-relaxed text-slate-600">{page.breakdownIntro}</p>

          {/* Interactive Week Selector Tabs */}
          <div
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5"
            role="tablist"
            aria-label="Course syllabus weeks"
          >
            {page.breakdownRows.map((row, idx) => {
              const isSelected = idx === selectedWeekIdx;
              return (
                <button
                  key={`${row.col1}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedWeekIdx(idx)}
                  className={`rounded-xl border px-3.5 py-3 text-left transition-all ${
                    isSelected
                      ? 'border-orange-500 bg-orange-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300 hover:bg-orange-50/40'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Calendar
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-orange-100' : 'text-orange-600'
                      }`}
                    />
                    <span className="font-mono text-xs font-extrabold">{row.col1}</span>
                  </div>
                  <p
                    className={`mt-1 line-clamp-1 text-[11px] ${
                      isSelected ? 'text-orange-50' : 'text-slate-500'
                    }`}
                  >
                    {row.col2}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Focused Week Spotlight Card */}
          {activeWeek && (
            <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50/60 via-white to-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-orange-100 pb-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-orange-650">
                    {meta ? `${meta.code} · ` : ''}
                    {activeWeek.col1} Deep Dive
                  </p>
                  <h3 className="mt-1 font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                    {activeWeek.col2}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectTopic(
                      `${meta ? meta.code : page.breadcrumbLabel} ${activeWeek.col1}: ${activeWeek.col2}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-orange-700"
                >
                  <span>Get {activeWeek.col1} Help</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {page.breakdownColumns[2]}
                  </p>
                  <p className="mt-1 text-sm leading-7 text-slate-700 sm:text-[15px]">
                    {activeWeek.col3}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Full Printable/Scannable Syllabus Table */}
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
                      Tutoring
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {page.breakdownRows.map((row, idx) => (
                    <tr
                      key={idx}
                      onClick={() => setSelectedWeekIdx(idx)}
                      className={`cursor-pointer align-top transition-colors ${
                        idx === selectedWeekIdx ? 'bg-orange-50/55' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {row.col1}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800">{row.col2}</td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-600">{row.col3}</td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTopic(
                              `${meta ? meta.code : page.breadcrumbLabel} ${row.col1}: ${row.col2}`
                            );
                          }}
                          className="font-semibold text-orange-650 hover:text-orange-700 hover:underline"
                        >
                          Quote →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    />
  );
};

export default UopxCoursePage;
