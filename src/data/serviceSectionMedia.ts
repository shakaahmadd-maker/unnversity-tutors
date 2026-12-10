import { resolveMediaUrl } from '../lib/apiClient';

export type ServiceSectionAssetKey =
  | 'hero'
  | 'challenges'
  | 'process'
  | 'integrity'
  | 'packages'
  | 'final_cta';

export interface ServiceSectionMediaItem {
  id: string;
  sectionKey: ServiceSectionAssetKey;
  title: string;
  altText: string;
  filePath: string;
  apiImagePath: string;
  mimeType: 'image/png';
  width: number;
  height: number;
}

export const SERVICE_SECTION_MEDIA_CATALOG: readonly ServiceSectionMediaItem[] = [
  {
    id: 'svc_asset_hero',
    sectionKey: 'hero',
    title: 'One-on-One Academic Mentorship (Brief to Polish)',
    altText: 'Mentor and student collaborating at a desk across Brief, Match, Draft, and Polish milestones',
    filePath: '/assets/aistudio/12_removalai_preview_59dd0222.png',
    apiImagePath: '/api/service-assets/hero/image',
    mimeType: 'image/png',
    width: 600,
    height: 327,
  },
  {
    id: 'svc_asset_challenges',
    sectionKey: 'challenges',
    title: 'Why Academic Assignments Feel So Challenging',
    altText: 'Student transforming tangled coursework questions and tight deadlines into a structured research plan',
    filePath: '/assets/aistudio/Why_Academic_Assignments_Feel_So_Challenging_e2e713c7.png',
    apiImagePath: '/api/service-assets/challenges/image',
    mimeType: 'image/png',
    width: 1200,
    height: 655,
  },
  {
    id: 'svc_asset_process',
    sectionKey: 'process',
    title: 'How Our Assignment Guidance Works',
    altText: 'Step-by-step mentorship journey from uploading a brief and matching a mentor to rubric verification',
    filePath: '/assets/aistudio/How_Our_Assignment_Guidance_Works_20cda22f.png',
    apiImagePath: '/api/service-assets/process/image',
    mimeType: 'image/png',
    width: 1200,
    height: 805,
  },
  {
    id: 'svc_asset_integrity',
    sectionKey: 'integrity',
    title: 'Built on Uncompromising Academic Integrity',
    altText: 'Academic mentor coaching a student with magnifying glass, classical laurel arch, and verified honor-code seal',
    filePath: '/assets/aistudio/Built_on_Uncompromising_Academic_Integrity_0de229a1.png',
    apiImagePath: '/api/service-assets/integrity/image',
    mimeType: 'image/png',
    width: 480,
    height: 262,
  },
  {
    id: 'svc_asset_packages',
    sectionKey: 'packages',
    title: 'Flexible Support Packages & Semester Milestones',
    altText: 'Mentor guiding a university student upward across structured milestone steps toward a verified goal flag',
    filePath: '/assets/aistudio/14_removalai_preview_86f53bf9.png',
    apiImagePath: '/api/service-assets/packages/image',
    mimeType: 'image/png',
    width: 600,
    height: 327,
  },
  {
    id: 'svc_asset_final_cta',
    sectionKey: 'final_cta',
    title: 'Turn Your Next Assignment Brief Into Action',
    altText: 'Crumpled assignment brief transforming into an organized binder, graduation cap, checklist, and methodology folders',
    filePath: '/assets/aistudio/Next_Assignment_Brief_f20d5ca8.png',
    apiImagePath: '/api/service-assets/final_cta/image',
    mimeType: 'image/png',
    width: 1200,
    height: 655,
  },
] as const;

export const SERVICE_SECTION_MEDIA_BY_KEY: Record<ServiceSectionAssetKey, ServiceSectionMediaItem> = {
  hero: SERVICE_SECTION_MEDIA_CATALOG[0],
  challenges: SERVICE_SECTION_MEDIA_CATALOG[1],
  process: SERVICE_SECTION_MEDIA_CATALOG[2],
  integrity: SERVICE_SECTION_MEDIA_CATALOG[3],
  packages: SERVICE_SECTION_MEDIA_CATALOG[4],
  final_cta: SERVICE_SECTION_MEDIA_CATALOG[5],
};

/**
 * Returns the database-backed transparent PNG URL (served from PostgreSQL via
 * `/api/service-assets/:sectionKey/image`) paired with the local static transparent PNG fallback.
 */
export function getServiceSectionImageSources(sectionKey: ServiceSectionAssetKey): {
  src: string;
  fallbackSrc: string;
  alt: string;
  width: number;
  height: number;
} {
  const item = SERVICE_SECTION_MEDIA_BY_KEY[sectionKey];
  return {
    src: resolveMediaUrl(item.apiImagePath),
    fallbackSrc: item.filePath,
    alt: item.altText,
    width: item.width,
    height: item.height,
  };
}
