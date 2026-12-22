import React from 'react';
import { getUopxPageBySlug } from '../../data/uopxPagesData';
import { UopxEditorialLayout } from './UopxEditorialLayout';
import { UopxInteractiveHubDirectory } from './UopxInteractiveHubDirectory';

interface UopxHubPageProps {
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxHubPage: React.FC<UopxHubPageProps> = ({ onNavigate }) => {
  const page = getUopxPageBySlug('');
  if (!page) return null;

  return (
    <UopxEditorialLayout
      page={page}
      onNavigate={onNavigate}
      signatureSectionEyebrow="Complete 22-Page University of Phoenix Directory"
      signatureSectionTitle="Explore Every UOPX Service, Subject, Course & Playbook"
      signatureTocLabel="Interactive 22-Page UOPX Directory"
      renderSignatureSection={({ onOpenPath }) => (
        <div className="space-y-6">
          <UopxInteractiveHubDirectory onNavigate={onOpenPath} />

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                {page.breakdownTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {page.breakdownIntro}
              </p>
            </div>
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
                      <td className="px-4 py-3.5 font-semibold text-slate-900">{row.col1}</td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-600">{row.col2}</td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-700">{row.col3}</td>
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

export default UopxHubPage;
