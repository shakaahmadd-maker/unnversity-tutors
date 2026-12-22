import React from 'react';

export type DedicatedServiceId = '1on1' | 'assignment' | 'coursework' | 'essay';
export type DedicatedServiceView =
  | 'service-1on1'
  | 'service-assignment'
  | 'service-coursework'
  | 'service-essay';

export interface DedicatedServiceRoute {
  id: DedicatedServiceId;
  view: DedicatedServiceView;
  path: string;
  aliases: string[];
  label: string;
  shortDesc: string;
  breadcrumbTitle: string;
  seoTitle: string;
  seoDescription: string;
}

export const DEDICATED_SERVICE_ROUTES: DedicatedServiceRoute[] = [
  {
    id: '1on1',
    view: 'service-1on1',
    path: '/services/1-on-1-live-tutoring',
    aliases: [
      '1on1',
      'service-1on1',
      'services/1-on-1-live-tutoring',
      'services/1on1',
      '1-on-1-live-tutoring',
      '1-on-1-online-tutoring',
      '1-on-1-online-mentorship',
    ],
    label: '1-on-1 Live Tutoring',
    shortDesc: 'Interactive webcam & digital whiteboard coaching',
    breadcrumbTitle: '1-on-1 Online Tutoring',
    seoTitle: 'Homework Help & 1-on-1 Live Online Tutoring | University Tutors',
    seoDescription:
      'Need help with homework? Book ethical 1-on-1 live online tutoring in Python, accounting, economics, math software, statistics, and engineering with vetted university tutors.',
  },
  {
    id: 'assignment',
    view: 'service-assignment',
    path: '/services/assignment-guidance',
    aliases: [
      'assignment',
      'service-assignment',
      'services/assignment-guidance',
      'services/assignment',
    ],
    label: 'Assignment Guidance',
    shortDesc: 'Rubric analysis, logic maps & reference outlines',
    breadcrumbTitle: 'Assignment Guidance',
    seoTitle: 'University Assignment Helper & 1-on-1 Assignment Guidance',
    seoDescription:
      'Get ethical university assignment help, rubric analysis, and structured outlines across coding, accounting, MBA, law, nursing, statistics, and lab reports with vetted mentors.',
  },
  {
    id: 'coursework',
    view: 'service-coursework',
    path: '/services/coursework-track',
    aliases: [
      'coursework',
      'service-coursework',
      'services/coursework-track',
      'services/coursework',
      'coursework-track',
      'semester-coursework-tracks',
    ],
    label: 'Coursework Track',
    shortDesc: '14-week syllabus-mapped semester mentoring',
    breadcrumbTitle: 'Semester Coursework Tracks',
    seoTitle: 'Online Class Helper & Weekly Coursework Support | University Tutors',
    seoDescription:
      'Stay ahead in fast-paced online classes with weekly coursework coaching, LMS milestone planning, discussion prep, and structured exam readiness from vetted university tutors.',
  },
  {
    id: 'essay',
    view: 'service-essay',
    path: '/services/essay-reference-checks',
    aliases: [
      'essay',
      'service-essay',
      'services/essay-reference-checks',
      'services/essay',
      'services/academic-writing',
      'essay-reference-checks',
      'essay-rhetoric-citations',
    ],
    label: 'Essay & Reference Checks',
    shortDesc: 'Thesis rhetoric, APA/MLA/Harvard citation checks',
    breadcrumbTitle: 'Essay Rhetoric & Citations',
    seoTitle: 'Academic Essay Editing, Rhetoric & Citation Review | University Tutors',
    seoDescription:
      'Polish 500 to 3,000-word university essays with 1-on-1 thesis coaching, literary & argumentative structure reviews, and strict APA 7th, MLA 9th, Harvard, and Chicago citation checks.',
  },
];

export function getDedicatedServiceById(id: string | null | undefined): DedicatedServiceRoute | null {
  if (!id) return null;
  return DEDICATED_SERVICE_ROUTES.find((r) => r.id === id) || null;
}

export function resolveDedicatedServiceRoute(rawInput: string | null | undefined): DedicatedServiceRoute | null {
  if (!rawInput) return null;
  const cleaned = rawInput
    .toLowerCase()
    .trim()
    .replace(/^[#/]+/, '')
    .replace(/\/+$/, '')
    .split('?')[0]
    .split('#')[0];

  if (!cleaned) return null;

  return (
    DEDICATED_SERVICE_ROUTES.find(
      (route) =>
        route.view === cleaned ||
        route.path.replace(/^\//, '') === cleaned ||
        route.aliases.includes(cleaned)
    ) || null
  );
}

export function isModifiedAnchorClick(e: React.MouseEvent<HTMLAnchorElement>): boolean {
  return Boolean(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);
}
