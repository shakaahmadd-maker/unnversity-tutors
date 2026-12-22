import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, GraduationCap, Search } from 'lucide-react';
import { UOPX_HUB_PATH, UopxPageData } from '../../data/uopxPagesData';
import { UopxEditorialLayout } from './UopxEditorialLayout';

interface UopxSubjectPageProps {
  page: UopxPageData;
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxSubjectPage: React.FC<UopxSubjectPageProps> = ({ page, onNavigate }) => {
  const [courseQuery, setCourseQuery] = useState('');

  useEffect(() => {
    setCourseQuery('');
  }, [page.slug]);

  const filteredCourses = useMemo(() => {
    const courses = page.subjectCourses || [];
    const q = courseQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.focus.toLowerCase().includes(q)
    );
  }, [page.subjectCourses, courseQuery]);

  return (
    <UopxEditorialLayout
      page={page}
      onNavigate={onNavigate}
      signatureSectionEyebrow="Interactive UOPX Course & Competency Directory"
      signatureSectionTitle={`Supported ${page.breadcrumbLabel} Courses & Rubric Standards`}
      signatureTocLabel="Supported Courses & Standards"
      renderSignatureSection={({ onSelectTopic, onOpenPath }) => (
        <div className="space-y-8">
          {/* Interactive Course Catalog Filter */}
          {page.subjectCourses && page.subjectCourses.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <GraduationCap className="h-4 w-4 text-orange-600" />
                  <span>
                    Showing{' '}
                    <span className="font-bold text-slate-900 tabular-nums">
                      {filteredCourses.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-bold text-slate-900 tabular-nums">
                      {page.subjectCourses.length}
                    </span>{' '}
                    high-demand UOPX courses
                  </span>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={courseQuery}
                    onChange={(e) => setCourseQuery(e.target.value)}
                    placeholder="Filter by code (e.g. FIN/571) or topic..."
                    aria-label="Filter supported UOPX courses"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/15 sm:text-sm"
                  />
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Don&apos;t see &ldquo;{courseQuery}&rdquo; listed? We support every University of
                    Phoenix course in this college.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectTopic(`UOPX ${page.breadcrumbLabel} — ${courseQuery.trim()}`)
                    }
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-orange-700"
                  >
                    <span>Request Tutor for {courseQuery.trim()}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredCourses.map((course) => {
                    const targetPath = course.slug ? `${UOPX_HUB_PATH}/${course.slug}` : null;
                    return (
                      <div
                        key={course.code}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-orange-300 hover:shadow-sm"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-extrabold tracking-wide text-orange-650">
                              {course.code}
                            </span>
                            {targetPath && (
                              <span className="text-[11px] font-semibold text-emerald-700">
                                Dedicated Guide Available
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                            {course.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            {course.focus}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3.5 text-xs font-bold">
                          {targetPath && (
                            <a
                              href={targetPath}
                              onClick={(e) => {
                                if (
                                  e.metaKey ||
                                  e.ctrlKey ||
                                  e.shiftKey ||
                                  e.altKey ||
                                  e.button !== 0
                                ) {
                                  return;
                                }
                                e.preventDefault();
                                onOpenPath(targetPath);
                              }}
                              className="inline-flex items-center gap-1 text-orange-650 transition-colors hover:text-orange-700"
                            >
                              <span>Open Course Guide</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onSelectTopic(`UOPX ${course.code} — ${course.title}`)
                            }
                            className="inline-flex items-center gap-1 text-slate-700 transition-colors hover:text-orange-650"
                          >
                            <span>Get {course.code} Quote</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Subject Competency & Rubric Breakdown Table */}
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
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-600"
                      >
                        Support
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
        </div>
      )}
    />
  );
};

export default UopxSubjectPage;
