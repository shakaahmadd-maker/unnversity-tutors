import React from 'react';
import { getUopxPageBySlug } from '../../data/uopxPagesData';
import { UopxHubPage } from './UopxHubPage';
import { UopxServicePage } from './UopxServicePage';
import { UopxSubjectPage } from './UopxSubjectPage';
import { UopxCoursePage } from './UopxCoursePage';
import { UopxGuidePage } from './UopxGuidePage';

interface UopxPageRouterProps {
  slug: string; // '' for hub, otherwise one of the 22 subpage slugs
  onNavigate?: (viewOrPath: string) => void;
}

export const UopxPageRouter: React.FC<UopxPageRouterProps> = ({ slug, onNavigate }) => {
  const page = getUopxPageBySlug(slug);

  if (!page || page.type === 'hub') {
    return <UopxHubPage onNavigate={onNavigate} />;
  }

  switch (page.type) {
    case 'service':
      return <UopxServicePage page={page} onNavigate={onNavigate} />;
    case 'subject':
      return <UopxSubjectPage page={page} onNavigate={onNavigate} />;
    case 'course':
      return <UopxCoursePage page={page} onNavigate={onNavigate} />;
    case 'guide':
      return <UopxGuidePage page={page} onNavigate={onNavigate} />;
    default:
      return <UopxHubPage onNavigate={onNavigate} />;
  }
};

export default UopxPageRouter;
