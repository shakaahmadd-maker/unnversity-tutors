import React, { useState } from 'react';
import {
  GraduationCap,
  LogOut,
  BookOpen,
  FileCheck,
  FileText,
  Video,
  Calendar,
  Dna,
  FlaskConical,
  Sigma,
  Terminal,
  Wrench,
  BookCheck,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { User } from '../types';
import {
  DEDICATED_SERVICE_ROUTES,
  isModifiedAnchorClick,
} from '../data/dedicatedServiceRoutes';
import {
  MEGA_TOOL_HUBS,
  MegaToolHub,
  TOTAL_MEGA_TOOLS_COUNT,
} from '../data/headerToolsMegaData';
import { UNIVERSITIES_DATA } from '../data/universities54';
import { getResponsiveAvatarProps } from '../utils/imageOptimization';
import PWAInstallButton from './PWAInstallButton';

export type MegaServiceTab = 'ALL' | 'Assignments' | 'IT & Labs' | 'Writing & Essays';

export interface MegaCourseItem {
  code: string;
  label: string;
  type: Exclude<MegaServiceTab, 'ALL'>;
  url: string;
  view: string;
}

export interface MegaUniversityItem {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  region: string;
  hubUrl: string;
  hubView: string;
  courses: MegaCourseItem[];
}

export const MEGA_SERVICE_TABS: MegaServiceTab[] = [
  'ALL',
  'Assignments',
  'IT & Labs',
  'Writing & Essays',
];

export const MEGA_UNIVERSITIES: MegaUniversityItem[] = [
  {
    id: 'uop',
    slug: 'university-of-phoenix',
    label: 'University of Phoenix Coursework',
    shortLabel: 'University of Phoenix',
    region: 'USA',
    hubUrl: '/myuniversity/university-of-phoenix',
    hubView: 'uop-hub',
    courses: [
      { code: 'QRB/501', label: 'QRB/501 Quantitative Reasoning', type: 'Assignments', url: '/myuniversity/university-of-phoenix/qrb-501', view: 'uop-course:qrb-501' },
      { code: 'LDR/531', label: 'LDR/531 Organizational Leadership', type: 'Writing & Essays', url: '/myuniversity/university-of-phoenix/ldr-531', view: 'uop-ldr-531' },
      { code: 'HRM/531', label: 'HRM/531 Human Capital Management', type: 'Writing & Essays', url: '/myuniversity/university-of-phoenix/hrm-531', view: 'uop-course:hrm-531' },
      { code: 'LAW/531', label: 'LAW/531 Business Law Case Briefs', type: 'Writing & Essays', url: '/myuniversity/university-of-phoenix/law-531', view: 'uop-course:law-531' },
      { code: 'ECO/561', label: 'ECO/561 Managerial Economics', type: 'Assignments', url: '/myuniversity/university-of-phoenix/eco-561', view: 'uop-course:eco-561' },
      { code: 'QNT/561', label: 'QNT/561 Applied Statistics & SPSS', type: 'IT & Labs', url: '/myuniversity/university-of-phoenix/qnt-561', view: 'uop-course:qnt-561' },
      { code: 'ACC/561', label: 'ACC/561 Financial Accounting', type: 'Assignments', url: '/myuniversity/university-of-phoenix/acc-561', view: 'uop-course:acc-561' },
      { code: 'OPS/571', label: 'OPS/571 Operations & Excel Solver', type: 'IT & Labs', url: '/myuniversity/university-of-phoenix/ops-571', view: 'uop-course:ops-571' },
      { code: 'FIN/571', label: 'FIN/571 Corporate Finance Models', type: 'Assignments', url: '/myuniversity/university-of-phoenix/fin-571', view: 'uop-course:fin-571' },
      { code: 'MKT/571', label: 'MKT/571 Capstone Marketing Plan', type: 'Writing & Essays', url: '/myuniversity/university-of-phoenix/mkt-571', view: 'uop-course:mkt-571' },
    ],
  },
  {
    id: 'umass',
    slug: 'umass-global',
    label: 'UMass Online Coursework',
    shortLabel: 'UMass Global',
    region: 'USA',
    hubUrl: '/myuniversity/umass-global',
    hubView: 'myuniversity-hub:umass-global',
    courses: [
      { code: 'OLCU 301', label: 'OLCU 301 Organizational Leadership', type: 'Writing & Essays', url: '/myuniversity/umass-global/olcu-301', view: 'uni-course:umass-global/olcu-301' },
      { code: 'BUSU 305', label: 'BUSU 305 Finance & Accounting', type: 'Assignments', url: '/myuniversity/umass-global/busu-305', view: 'uni-course:umass-global/busu-305' },
      { code: 'PSYU 101', label: 'PSYU 101 Research & Essays', type: 'Writing & Essays', url: '/myuniversity/umass-global/psyu-101', view: 'uni-course:umass-global/psyu-101' },
      { code: 'CSCU 200', label: 'CSCU 200 Cybersecurity & Networks', type: 'IT & Labs', url: '/myuniversity/umass-global/cscu-200', view: 'uni-course:umass-global/cscu-200' },
      { code: 'MKTU 310', label: 'MKTU 310 Digital Brand Analytics', type: 'IT & Labs', url: '/myuniversity/umass-global/mktu-310', view: 'uni-course:umass-global/mktu-310' },
      { code: 'MBAU 601', label: 'MBAU 601 Strategic Management', type: 'Assignments', url: '/myuniversity/umass-global/mbau-601', view: 'uni-course:umass-global/mbau-601' },
    ],
  },
  {
    id: 'devry',
    slug: 'devry-university',
    label: 'DeVry University Online Coursework',
    shortLabel: 'DeVry University',
    region: 'USA',
    hubUrl: '/myuniversity/devry-university',
    hubView: 'myuniversity-hub:devry-university',
    courses: [
      { code: 'TECH 101', label: 'TECH 101 Technology & IoT Labs', type: 'IT & Labs', url: '/myuniversity/devry-university/tech-101', view: 'uni-course:devry-university/tech-101' },
      { code: 'TECH 110', label: 'TECH 110 Python Coding & Scripting', type: 'IT & Labs', url: '/myuniversity/devry-university/tech-110', view: 'uni-course:devry-university/tech-110' },
      { code: 'NETW 212', label: 'NETW 212 Cloud Computing Labs', type: 'IT & Labs', url: '/myuniversity/devry-university/netw-212', view: 'uni-course:devry-university/netw-212' },
      { code: 'SEC 285', label: 'SEC 285 Info System Security', type: 'IT & Labs', url: '/myuniversity/devry-university/sec-285', view: 'uni-course:devry-university/sec-285' },
      { code: 'ACCT 212', label: 'ACCT 212 Financial Accounting', type: 'Assignments', url: '/myuniversity/devry-university/acct-212', view: 'uni-course:devry-university/acct-212' },
      { code: 'MGMT 303', label: 'MGMT 303 Management Case Papers', type: 'Writing & Essays', url: '/myuniversity/devry-university/mgmt-303', view: 'uni-course:devry-university/mgmt-303' },
    ],
  },
  {
    id: 'walden',
    slug: 'walden-university',
    label: 'Walden University Online Coursework',
    shortLabel: 'Walden University',
    region: 'USA',
    hubUrl: '/myuniversity/walden-university',
    hubView: 'myuniversity-hub:walden-university',
    courses: [
      { code: 'NURS 6003', label: 'NURS 6003 Graduate Nursing Study', type: 'Writing & Essays', url: '/myuniversity/walden-university/nurs-6003', view: 'uni-course:walden-university/nurs-6003' },
      { code: 'NURS 6050', label: 'NURS 6050 Population Health Policy', type: 'Writing & Essays', url: '/myuniversity/walden-university/nurs-6050', view: 'uni-course:walden-university/nurs-6050' },
      { code: 'NURS 6052', label: 'NURS 6052 Evidence-Based Practice', type: 'Writing & Essays', url: '/myuniversity/walden-university/nurs-6052', view: 'uni-course:walden-university/nurs-6052' },
      { code: 'NURS 6501', label: 'NURS 6501 Advanced Pathophysiology', type: 'Assignments', url: '/myuniversity/walden-university/nurs-6501', view: 'uni-course:walden-university/nurs-6501' },
      { code: 'NURS 6521', label: 'NURS 6521 Advanced Pharmacology', type: 'Assignments', url: '/myuniversity/walden-university/nurs-6521', view: 'uni-course:walden-university/nurs-6521' },
      { code: 'RSCH 8110', label: 'RSCH 8110 Quantitative SPSS Lab', type: 'IT & Labs', url: '/myuniversity/walden-university/rsch-8110', view: 'uni-course:walden-university/rsch-8110' },
    ],
  },
  {
    id: 'ashford',
    slug: 'uagc-ashford',
    label: 'Ashford / UAGC Online Coursework',
    shortLabel: 'Ashford / UAGC',
    region: 'USA',
    hubUrl: '/myuniversity/uagc-ashford',
    hubView: 'myuniversity-hub:uagc-ashford',
    courses: [
      { code: 'BUS 114', label: 'BUS 114 Principles of Supervision', type: 'Assignments', url: '/myuniversity/uagc-ashford/bus-114', view: 'uni-course:uagc-ashford/bus-114' },
      { code: 'BUS 117', label: 'BUS 117 Organizational Dynamics', type: 'Writing & Essays', url: '/myuniversity/uagc-ashford/bus-117', view: 'uni-course:uagc-ashford/bus-117' },
      { code: 'BUS 119', label: 'BUS 119 Organizational Leadership', type: 'Writing & Essays', url: '/myuniversity/uagc-ashford/bus-119', view: 'uni-course:uagc-ashford/bus-119' },
      { code: 'MGT 330', label: 'MGT 330 Management Case Study', type: 'Assignments', url: '/myuniversity/uagc-ashford/mgt-330', view: 'uni-course:uagc-ashford/mgt-330' },
      { code: 'ACC 205', label: 'ACC 205 Financial Accounting', type: 'Assignments', url: '/myuniversity/uagc-ashford/acc-205', view: 'uni-course:uagc-ashford/acc-205' },
      { code: 'GEN 103', label: 'GEN 103 Information Literacy & APA', type: 'Writing & Essays', url: '/myuniversity/uagc-ashford/gen-103', view: 'uni-course:uagc-ashford/gen-103' },
    ],
  },
  {
    id: 'capella',
    slug: 'capella-university',
    label: 'Capella University Online Coursework',
    shortLabel: 'Capella University',
    region: 'USA',
    hubUrl: '/myuniversity/capella-university',
    hubView: 'myuniversity-hub:capella-university',
    courses: [
      { code: 'MBA-FPX5002', label: 'MBA-FPX5002 Core MBA Leadership', type: 'Writing & Essays', url: '/myuniversity/capella-university/mba-fpx5002', view: 'uni-course:capella-university/mba-fpx5002' },
      { code: 'MBA-FPX5006', label: 'MBA-FPX5006 Business Strategy', type: 'Writing & Essays', url: '/myuniversity/capella-university/mba-fpx5006', view: 'uni-course:capella-university/mba-fpx5006' },
      { code: 'MBA-FPX5008', label: 'MBA-FPX5008 Business Analytics Lab', type: 'IT & Labs', url: '/myuniversity/capella-university/mba-fpx5008', view: 'uni-course:capella-university/mba-fpx5008' },
      { code: 'MBA-FPX5010', label: 'MBA-FPX5010 Accounting Methods', type: 'Assignments', url: '/myuniversity/capella-university/mba-fpx5010', view: 'uni-course:capella-university/mba-fpx5010' },
      { code: 'MBA-FPX5014', label: 'MBA-FPX5014 Managerial Finance', type: 'Assignments', url: '/myuniversity/capella-university/mba-fpx5014', view: 'uni-course:capella-university/mba-fpx5014' },
      { code: 'NURS-FPX4010', label: 'NURS-FPX4010 Interprofessional Care', type: 'Writing & Essays', url: '/myuniversity/capella-university/nurs-fpx4010', view: 'uni-course:capella-university/nurs-fpx4010' },
    ],
  },
  {
    id: 'rmit',
    slug: 'rmit-online',
    label: 'RMIT Online Coursework (Australia)',
    shortLabel: 'RMIT Online (AU)',
    region: 'Australia',
    hubUrl: '/myuniversity/rmit-online',
    hubView: 'myuniversity-hub:rmit-online',
    courses: [
      { code: 'ACCT2289', label: 'ACCT2289 Management Decisions', type: 'Assignments', url: '/myuniversity/rmit-online/acct2289', view: 'uni-course:rmit-online/acct2289' },
      { code: 'ACCT2290', label: 'ACCT2290 Accounting & Society', type: 'Writing & Essays', url: '/myuniversity/rmit-online/acct2290', view: 'uni-course:rmit-online/acct2290' },
      { code: 'BUSM1542', label: 'BUSM1542 Global Innovation Mgmt', type: 'Writing & Essays', url: '/myuniversity/rmit-online/busm1542', view: 'uni-course:rmit-online/busm1542' },
      { code: 'BUSM1546', label: 'BUSM1546 New Venture Pitch', type: 'Assignments', url: '/myuniversity/rmit-online/busm1546', view: 'uni-course:rmit-online/busm1546' },
      { code: 'COSC2673', label: 'COSC2673 Machine Learning Python', type: 'IT & Labs', url: '/myuniversity/rmit-online/cosc2673', view: 'uni-course:rmit-online/cosc2673' },
      { code: 'ISYS1118', label: 'ISYS1118 Software Engineering', type: 'IT & Labs', url: '/myuniversity/rmit-online/isys1118', view: 'uni-course:rmit-online/isys1118' },
    ],
  },
  {
    id: 'middlesex',
    slug: 'middlesex-university',
    label: 'Middlesex University (UK)',
    shortLabel: 'Middlesex University (UK)',
    region: 'UK',
    hubUrl: '/myuniversity/middlesex-university',
    hubView: 'myuniversity-hub:middlesex-university',
    courses: [
      { code: 'MGT4810', label: 'MGT4810 Strategic Management', type: 'Writing & Essays', url: '/myuniversity/middlesex-university/mgt4810', view: 'uni-course:middlesex-university/mgt4810' },
      { code: 'FIN4820', label: 'FIN4820 Corporate Finance', type: 'Assignments', url: '/myuniversity/middlesex-university/fin4820', view: 'uni-course:middlesex-university/fin4820' },
      { code: 'HRM4830', label: 'HRM4830 International HRM Essay', type: 'Writing & Essays', url: '/myuniversity/middlesex-university/hrm4830', view: 'uni-course:middlesex-university/hrm4830' },
      { code: 'CST4070', label: 'CST4070 Applied Data Analytics', type: 'IT & Labs', url: '/myuniversity/middlesex-university/cst4070', view: 'uni-course:middlesex-university/cst4070' },
      { code: 'LAW4110', label: 'LAW4110 Commercial Law Dissertation', type: 'Writing & Essays', url: '/myuniversity/middlesex-university/law4110', view: 'uni-course:middlesex-university/law4110' },
      { code: 'PSY4020', label: 'PSY4020 Research Methods SPSS', type: 'IT & Labs', url: '/myuniversity/middlesex-university/psy4020', view: 'uni-course:middlesex-university/psy4020' },
    ],
  },
];

interface ServicesDropdownPanelProps {
  activeView: string;
  onLinkClick: (view: string) => void;
  onSwitchToUniversities?: () => void;
  onMouseEnter?: () => void;
}

export function ServicesDropdownPanel({
  activeView,
  onLinkClick,
  onSwitchToUniversities,
  onMouseEnter,
}: ServicesDropdownPanelProps) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      className="absolute top-full left-0 pt-2 w-80 z-50"
    >
      <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.12)] border border-slate-100 p-3 space-y-1">
        {DEDICATED_SERVICE_ROUTES.map((route) => {
          const icon =
            route.id === '1on1' ? (
              <Video className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
            ) : route.id === 'assignment' ? (
              <FileCheck className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
            ) : route.id === 'coursework' ? (
              <Calendar className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
            ) : (
              <FileText className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
            );
          const isItemActive = activeView === route.view;
          return (
            <a
              key={route.id}
              href={route.path}
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick(route.view);
                }
              }}
              className={`flex items-start gap-3 p-2.5 rounded-xl hover:bg-orange-50/70 transition cursor-pointer ${
                isItemActive ? 'bg-orange-50/80 ring-1 ring-orange-200/70' : ''
              }`}
            >
              {icon}
              <div>
                <p className="text-xs font-extrabold text-[#D9531E]">{route.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{route.shortDesc}</p>
              </div>
            </a>
          );
        })}

        <a
          href="/services"
          onClick={(e) => {
            if (!isModifiedAnchorClick(e)) {
              e.preventDefault();
              onLinkClick('services');
            }
          }}
          className={`flex items-start gap-3 p-2.5 rounded-xl hover:bg-orange-50/70 transition cursor-pointer ${
            activeView === 'services' ? 'bg-orange-50/80' : ''
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-extrabold text-slate-900">All Tutoring Services Hub</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Overview of all core academic services</p>
          </div>
        </a>

        <div className="pt-2 border-t border-slate-100">
          <a
            href="/myuniversity"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                if (onSwitchToUniversities) {
                  onSwitchToUniversities();
                } else {
                  onLinkClick('myuniversity');
                }
              }
            }}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-orange-100 text-xs font-extrabold text-[#1B2432] transition cursor-pointer"
          >
            <span>Browse by University &amp; Course Code</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D9531E] shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}

interface MyUniversityMegaMenuProps {
  onLinkClick: (view: string) => void;
  onMouseEnter?: () => void;
}

export function MyUniversityMegaMenu({
  onLinkClick,
  onMouseEnter,
}: MyUniversityMegaMenuProps) {
  const [selectedUniId, setSelectedUniId] = useState<string>(MEGA_UNIVERSITIES[0].id);
  const [activeTab, setActiveTab] = useState<MegaServiceTab>('ALL');

  const selectedUni =
    MEGA_UNIVERSITIES.find((u) => u.id === selectedUniId) || MEGA_UNIVERSITIES[0];

  const visibleCourses =
    activeTab === 'ALL'
      ? selectedUni.courses
      : selectedUni.courses.filter((c) => c.type === activeTab);

  const howItWorksItems: {
    tab: MegaServiceTab;
    prefix: string;
    heading: string;
    desc: string;
  }[] = [
    {
      tab: 'Assignments',
      prefix: 'for',
      heading: 'ASSIGNMENT',
      desc: 'We deliver best rubric guidance in time',
    },
    {
      tab: 'Writing & Essays',
      prefix: 'for',
      heading: 'DISSERTATION & ESSAYS',
      desc: 'APA 7th, IEEE & Harvard referencing checks',
    },
    {
      tab: 'IT & Labs',
      prefix: 'for',
      heading: 'PROGRAMMING, DATABASE & IT',
      desc: 'Python, SQL, Cloud & Algorithms coaching',
    },
    {
      tab: 'ALL',
      prefix: 'for',
      heading: 'ONLINE COURSEWORK',
      desc: 'Out of time? View all weekly modules',
    },
  ];

  return (
    <div
      id="menu-universities"
      onMouseEnter={onMouseEnter}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 pt-1"
    >
      <div className="bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.14)] border border-slate-200/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* COLUMN 1 (3 Cols): HOW IT WORKS FOR YOU */}
        <div className="lg:col-span-3 bg-[#FAF6F0]/80 p-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 pb-2 border-b border-orange-200/60">
              HOW IT WORKS <span className="italic font-normal text-slate-400">for you</span>
            </p>

            {howItWorksItems.map((item, idx) => {
              const isSelected = activeTab === item.tab;
              return (
                <button
                  key={item.heading}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className={`w-full text-left block py-2.5 group cursor-pointer transition ${
                    idx < howItWorksItems.length - 1 ? 'border-b border-slate-200/70' : ''
                  }`}
                >
                  <p
                    className={`text-[11px] font-extrabold transition ${
                      isSelected
                        ? 'text-[#D9531E]'
                        : 'text-[#1B2432] group-hover:text-[#D9531E]'
                    }`}
                  >
                    <span className="font-normal text-slate-400">{item.prefix}</span>{' '}
                    {item.heading}
                  </p>
                  <p className="text-[11px] italic text-slate-500 mt-0.5">{item.desc}</p>
                </button>
              );
            })}
          </div>

          <a
            href="/myuniversity"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                onLinkClick('myuniversity');
              }
            }}
            className="mt-4 inline-flex items-center justify-between bg-[#1B2432] hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
          >
            <span>All {UNIVERSITIES_DATA.length} Universities</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
          </a>
        </div>

        {/* COLUMN 2 (3 Cols): INTERACTIVE UNIVERSITIES LIST */}
        <div className="lg:col-span-3 p-3 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/80">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 py-1.5">
            Select Online University
          </p>
          <ul className="divide-y divide-slate-100 text-xs sm:text-[13px]">
            {MEGA_UNIVERSITIES.map((uni) => {
              const isActive = uni.id === selectedUni.id;
              return (
                <li key={uni.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedUniId(uni.id)}
                    onClick={() => setSelectedUniId(uni.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition flex items-center justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-slate-100 text-[#D9531E] font-bold'
                        : 'text-slate-700 font-medium hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{uni.label}</span>
                    {isActive && (
                      <ChevronRight className="w-3.5 h-3.5 text-[#D9531E] shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* COLUMNS 3 & 4 (6 Cols): DYNAMIC SERVICE TABS + 2-COLUMN COURSEWORK LINKS */}
        <div className="lg:col-span-6 p-5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-orange-100 text-[#D9531E] px-2 py-0.5 rounded">
                  {selectedUni.region}
                </span>
                <h3 className="font-display text-base font-extrabold text-[#1B2432] mt-1">
                  {selectedUni.label}
                </h3>
              </div>
              <a
                href={selectedUni.hubUrl}
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    onLinkClick(selectedUni.hubView);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#D9531E] hover:underline cursor-pointer"
              >
                <span>View University Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Interactive Service Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-slate-100">
              {MEGA_SERVICE_TABS.map((tab) => {
                const count =
                  tab === 'ALL'
                    ? selectedUni.courses.length
                    : selectedUni.courses.filter((c) => c.type === tab).length;
                const isTabActive = activeTab === tab;
                const label = tab === 'ALL' ? `All Coursework (${count})` : `${tab} (${count})`;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      isTabActive
                        ? 'bg-[#1B2432] text-white'
                        : 'bg-[#FAF6F0] hover:bg-orange-100 text-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 2-Column Coursework Links Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0">
              {visibleCourses.length === 0 ? (
                <div className="col-span-2 py-6 text-center text-xs text-slate-500">
                  No preset courses tagged under <strong>{activeTab}</strong> for this university
                  yet — click below to request a custom course code.
                </div>
              ) : (
                visibleCourses.map((course) => (
                  <a
                    key={course.url}
                    href={course.url}
                    onClick={(e) => {
                      if (!isModifiedAnchorClick(e)) {
                        e.preventDefault();
                        onLinkClick(course.view);
                      }
                    }}
                    className="py-2.5 border-b border-slate-100 text-xs sm:text-[13px] text-slate-700 hover:text-[#D9531E] font-medium transition flex items-center justify-between gap-2 group cursor-pointer"
                  >
                    <span className="truncate">{course.label}</span>
                    <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 group-hover:bg-orange-100 group-hover:text-[#D9531E]">
                      {course.type}
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Don&rsquo;t see your exact course code?</span>
            <a
              href="/get-a-quote"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('get-a-quote');
                }
              }}
              className="inline-flex items-center gap-1 font-bold text-[#D9531E] hover:underline cursor-pointer"
            >
              <span>+ Pre-fill Custom Course in Quote Form</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderToolHubIcon(hubId: MegaToolHub['id'], isActive: boolean) {
  const cls = `w-4 h-4 shrink-0 ${isActive ? 'text-[#D9531E]' : 'text-slate-400'}`;
  if (hubId === 'cs') return <Terminal className={cls} />;
  if (hubId === 'math') return <Sigma className={cls} />;
  if (hubId === 'biology') return <Dna className={cls} />;
  if (hubId === 'chemistry') return <FlaskConical className={cls} />;
  return <Wrench className={cls} />;
}

interface FeaturesToolsMegaMenuProps {
  activeView: string;
  onLinkClick: (view: string) => void;
  onMouseEnter?: () => void;
}

export function FeaturesToolsMegaMenu({
  activeView,
  onLinkClick,
  onMouseEnter,
}: FeaturesToolsMegaMenuProps) {
  const [selectedHubId, setSelectedHubId] = useState<MegaToolHub['id']>('cs');
  const [activeTab, setActiveTab] = useState<string>('ALL');

  const selectedHub =
    MEGA_TOOL_HUBS.find((h) => h.id === selectedHubId) || MEGA_TOOL_HUBS[0];

  const handleSelectHub = (hubId: MegaToolHub['id']) => {
    setSelectedHubId(hubId);
    setActiveTab('ALL');
  };

  const visibleTools =
    activeTab === 'ALL'
      ? selectedHub.tools
      : selectedHub.tools.filter((t) => t.tag === activeTab);

  const workflowItems: {
    hubId: MegaToolHub['id'];
    prefix: string;
    heading: string;
    desc: string;
  }[] = [
    {
      hubId: 'cs',
      prefix: 'for',
      heading: 'CODING & ALGORITHMS',
      desc: 'SQL, Truth Tables, BST, CIDR, Big-O & JWT',
    },
    {
      hubId: 'math',
      prefix: 'for',
      heading: 'MATH, CALCULUS & STATS',
      desc: '27 interactive solvers from Algebra to RK4 & RSA',
    },
    {
      hubId: 'biology',
      prefix: 'for',
      heading: 'BIOLOGY & CHEMISTRY LABS',
      desc: 'Punnett, PCR, CRISPR, Stoichiometry & Titration',
    },
    {
      hubId: 'utilities',
      prefix: 'for',
      heading: 'WRITING, PDF & GPA',
      desc: 'Paraphraser, Citations, Grade Converter & CV Maker',
    },
  ];

  return (
    <div
      id="menu-tools"
      onMouseEnter={onMouseEnter}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 pt-1"
    >
      <div className="bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.14)] border border-slate-200/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* COLUMN 1 (3 Cols): WORKFLOW SHORTCUTS */}
        <div className="lg:col-span-3 bg-[#FAF6F0]/80 p-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 pb-2 border-b border-orange-200/60">
              FREE TOOLS <span className="italic font-normal text-slate-400">for you</span>
            </p>

            {workflowItems.map((item, idx) => {
              const isSelected =
                selectedHubId === item.hubId ||
                (item.hubId === 'biology' && selectedHubId === 'chemistry');
              return (
                <button
                  key={item.heading}
                  type="button"
                  onMouseEnter={() => handleSelectHub(item.hubId)}
                  onClick={() => handleSelectHub(item.hubId)}
                  className={`w-full text-left block py-2.5 group cursor-pointer transition ${
                    idx < workflowItems.length - 1 ? 'border-b border-slate-200/70' : ''
                  }`}
                >
                  <p
                    className={`text-[11px] font-extrabold transition ${
                      isSelected
                        ? 'text-[#D9531E]'
                        : 'text-[#1B2432] group-hover:text-[#D9531E]'
                    }`}
                  >
                    <span className="font-normal text-slate-400">{item.prefix}</span>{' '}
                    {item.heading}
                  </p>
                  <p className="text-[11px] italic text-slate-500 mt-0.5">{item.desc}</p>
                </button>
              );
            })}
          </div>

          <a
            href="/tools"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                onLinkClick('tools');
              }
            }}
            className="mt-4 inline-flex items-center justify-between bg-[#1B2432] hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
          >
            <span>All {TOTAL_MEGA_TOOLS_COUNT} Free Tools</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
          </a>
        </div>

        {/* COLUMN 2 (3 Cols): INTERACTIVE TOOL HUBS LIST */}
        <div className="lg:col-span-3 p-3 bg-white border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 py-1.5">
              Select Subject Tool Hub
            </p>
            <ul className="divide-y divide-slate-100 text-xs sm:text-[13px]">
              {MEGA_TOOL_HUBS.map((hub) => {
                const isActive = hub.id === selectedHub.id;
                return (
                  <li key={hub.id}>
                    <button
                      type="button"
                      onMouseEnter={() => handleSelectHub(hub.id)}
                      onClick={() => handleSelectHub(hub.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-slate-100 text-[#D9531E] font-bold'
                          : 'text-slate-700 font-medium hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {renderToolHubIcon(hub.id, isActive)}
                        <span className="truncate">{hub.shortLabel}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isActive
                              ? 'bg-orange-100 text-[#D9531E]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {hub.tools.length}
                        </span>
                        {isActive && (
                          <ChevronRight className="w-3.5 h-3.5 text-[#D9531E] shrink-0" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Direct Featured Quick-Launch: Academic Paraphraser & AI Checker */}
          <div className="mt-3 pt-3 border-t border-slate-100 px-1">
            <a
              href="/tools/academic-paraphraser"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('tools/academic-paraphraser');
                }
              }}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl bg-[#FAF6F0] hover:bg-orange-100/80 border border-orange-200/70 transition cursor-pointer ${
                activeView === 'tools/academic-paraphraser' ? 'ring-1 ring-[#D9531E]' : ''
              }`}
            >
              <BookCheck className="w-4 h-4 text-[#D9531E] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-[#1B2432] leading-tight">
                  Academic Paraphraser &amp; AI Checker
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  4 Rewrite Modes &amp; Originality Check →
                </p>
              </div>
            </a>
          </div>
        </div>

        {/* COLUMNS 3 & 4 (6 Cols): SUB-CATEGORY TABS + ALL TOOLS DIRECT LINKS */}
        <div className="lg:col-span-6 p-5 bg-white flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-orange-100 text-[#D9531E] px-2 py-0.5 rounded">
                  {selectedHub.badge}
                </span>
                <h3 className="font-display text-base font-extrabold text-[#1B2432] mt-1">
                  {selectedHub.label}
                </h3>
              </div>
              <a
                href={selectedHub.hubUrl}
                onClick={(e) => {
                  if (!isModifiedAnchorClick(e)) {
                    e.preventDefault();
                    onLinkClick(selectedHub.hubView);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#D9531E] hover:underline cursor-pointer"
              >
                <span>Open Full Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Interactive Sub-Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-slate-100">
              {selectedHub.tabs.map((tab) => {
                const count =
                  tab === 'ALL'
                    ? selectedHub.tools.length
                    : selectedHub.tools.filter((t) => t.tag === tab).length;
                const isTabActive = activeTab === tab;
                const label = tab === 'ALL' ? `All Tools (${count})` : `${tab} (${count})`;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      isTabActive
                        ? 'bg-[#1B2432] text-white'
                        : 'bg-[#FAF6F0] hover:bg-orange-100 text-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 2-Column Scrollable Direct Tool Links Grid (Every Single Tool Clickable) */}
            <div className="max-h-[320px] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y sm:divide-y-0">
              {visibleTools.map((tool) => {
                const isToolActive = activeView === tool.view;
                return (
                  <a
                    key={tool.url}
                    href={tool.url}
                    onClick={(e) => {
                      if (!isModifiedAnchorClick(e)) {
                        e.preventDefault();
                        onLinkClick(tool.view);
                      }
                    }}
                    className={`py-2 border-b border-slate-100 text-xs sm:text-[13px] transition flex items-center justify-between gap-2 group cursor-pointer ${
                      isToolActive
                        ? 'text-[#D9531E] font-bold'
                        : 'text-slate-700 hover:text-[#D9531E] font-medium'
                    }`}
                  >
                    <span className="truncate">{tool.label}</span>
                    <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 group-hover:bg-orange-100 group-hover:text-[#D9531E]">
                      {tool.tag}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Stuck on a calculation, lab report, or coding assignment?</span>
            <a
              href="/tutors"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('tutors');
                }
              }}
              className="inline-flex items-center gap-1 font-bold text-[#D9531E] hover:underline cursor-pointer"
            >
              <span>Get 1-on-1 Live Tutor Support</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MobileNavigationDrawerProps {
  activeView: string;
  currentUser: User | null;
  navLinks: { name: string; view: string }[];
  onLinkClick: (view: string) => void;
  onLogout: () => void;
  onCloseMenu: () => void;
  onOpenBecomeTutor?: () => void;
}

export function MobileNavigationDrawer({
  activeView,
  currentUser,
  navLinks,
  onLinkClick,
  onLogout,
  onCloseMenu,
  onOpenBecomeTutor,
}: MobileNavigationDrawerProps) {
  const [expandedMobileHubId, setExpandedMobileHubId] = useState<MegaToolHub['id'] | null>(null);

  return (
    <div
      className="lg:hidden border-t border-gray-150 bg-white shadow-xl animate-fade-in"
      id="mobile-navigation-drawer"
    >
      <div className="space-y-2 px-4 py-4 max-h-[80vh] overflow-y-auto">
        <div className="p-2 bg-orange-50/70 rounded-xl border border-orange-200/60 flex items-center justify-between mb-1">
          <span className="text-xs font-bold text-orange-900">Install University Tutors App</span>
          <PWAInstallButton />
        </div>

        <button
          id="mob-nav-home"
          onClick={() => onLinkClick('home')}
          className={`flex w-full items-center px-4 py-3 text-base font-semibold rounded-xl min-h-[44px] cursor-pointer ${
            activeView === 'home'
              ? 'text-[#D9531E] bg-orange-50'
              : 'text-gray-750 hover:text-[#D9531E] hover:bg-gray-50'
          }`}
        >
          Home
        </button>

        {/* My University & Coursework Mobile Section */}
        <div className="p-3 bg-[#FAF6F0] rounded-2xl border border-orange-200/70 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold text-[#1B2432] uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#D9531E]" />
              My University &amp; Coursework
            </span>
            <a
              href="/myuniversity"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('myuniversity');
                }
              }}
              className="text-[11px] font-bold text-[#D9531E] hover:underline"
            >
              All {UNIVERSITIES_DATA.length} →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {MEGA_UNIVERSITIES.map((uni) => {
              const isUniActive = activeView === uni.hubView;
              return (
                <a
                  key={uni.id}
                  href={uni.hubUrl}
                  onClick={(e) => {
                    if (!isModifiedAnchorClick(e)) {
                      e.preventDefault();
                      onLinkClick(uni.hubView);
                    }
                  }}
                  className={`flex items-center justify-between gap-2 text-left text-xs font-bold px-3 py-2.5 min-h-[42px] rounded-xl transition-colors ${
                    isUniActive
                      ? 'bg-orange-100 text-[#D9531E]'
                      : 'bg-white/80 text-slate-800 hover:bg-orange-50 hover:text-[#D9531E]'
                  }`}
                >
                  <span className="truncate">{uni.shortLabel}</span>
                  <span className="text-[10px] font-extrabold text-slate-400 shrink-0">
                    {uni.region}
                  </span>
                </a>
              );
            })}
          </div>
          <a
            href="/myuniversity"
            onClick={(e) => {
              if (!isModifiedAnchorClick(e)) {
                e.preventDefault();
                onLinkClick('myuniversity');
              }
            }}
            className="flex items-center justify-between bg-[#1B2432] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl"
          >
            <span>Browse All {UNIVERSITIES_DATA.length} Online Universities</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F97316]" />
          </a>
        </div>

        {/* Specialized Services Mobile Accordion */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
          <div className="text-xs font-bold text-slate-600 uppercase tracking-wider px-1">
            Academic Services
          </div>
          <div className="grid grid-cols-1 gap-1">
            <a
              href="/services"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('services');
                }
              }}
              className={`flex items-center gap-2 text-left text-xs font-bold px-3 py-2.5 min-h-[44px] rounded-xl transition-colors ${
                activeView === 'services'
                  ? 'bg-orange-50 text-[#D9531E]'
                  : 'text-slate-800 hover:bg-orange-50 hover:text-[#D9531E]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#D9531E] shrink-0" />
              <span>All Tutoring Services Hub</span>
            </a>
            {DEDICATED_SERVICE_ROUTES.map((route) => {
              const icon =
                route.id === '1on1' ? (
                  <Video className="w-4 h-4 text-[#D9531E] shrink-0" />
                ) : route.id === 'assignment' ? (
                  <FileCheck className="w-4 h-4 text-[#D9531E] shrink-0" />
                ) : route.id === 'coursework' ? (
                  <Calendar className="w-4 h-4 text-[#D9531E] shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-[#D9531E] shrink-0" />
                );
              const isItemActive = activeView === route.view;
              return (
                <a
                  key={route.id}
                  href={route.path}
                  onClick={(e) => {
                    if (!isModifiedAnchorClick(e)) {
                      e.preventDefault();
                      onLinkClick(route.view);
                    }
                  }}
                  className={`flex items-center gap-2 text-left text-xs font-bold px-3 py-2.5 min-h-[44px] rounded-xl transition-colors ${
                    isItemActive
                      ? 'bg-orange-50 text-[#D9531E]'
                      : 'text-slate-800 hover:bg-orange-50 hover:text-[#D9531E]'
                  }`}
                >
                  {icon}
                  <span>{route.label}</span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Mobile Free CS, Math, Science & Student Tools Accordion (All 82 Tools Directly Accessible) */}
        <div className="p-3 bg-orange-50/50 rounded-2xl border border-orange-200/70 space-y-1.5">
          <div className="flex items-center justify-between px-1 pb-0.5">
            <span className="text-xs font-extrabold text-orange-700 uppercase tracking-wider">
              Features &amp; Tools ({TOTAL_MEGA_TOOLS_COUNT})
            </span>
            <a
              href="/tools"
              onClick={(e) => {
                if (!isModifiedAnchorClick(e)) {
                  e.preventDefault();
                  onLinkClick('tools');
                }
              }}
              className="text-[11px] font-bold text-[#D9531E] hover:underline"
            >
              All Tools →
            </a>
          </div>

          {MEGA_TOOL_HUBS.map((hub) => {
            const isExpanded = expandedMobileHubId === hub.id;
            return (
              <div
                key={hub.id}
                className="rounded-xl bg-white/90 border border-orange-100 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMobileHubId((prev) => (prev === hub.id ? null : hub.id))
                    }
                    className="flex-1 flex items-center justify-between gap-2 text-left text-xs font-bold px-3 py-2.5 min-h-[42px] text-slate-800 hover:text-[#D9531E] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {renderToolHubIcon(hub.id, true)}
                      <span className="truncate">
                        {hub.shortLabel} ({hub.tools.length})
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                        isExpanded ? 'rotate-180 text-[#D9531E]' : ''
                      }`}
                    />
                  </button>
                </div>
                {isExpanded && (
                  <div className="px-2 pb-2 pt-1 border-t border-slate-100 space-y-0.5 max-h-56 overflow-y-auto bg-[#FAF6F0]/50">
                    <a
                      href={hub.hubUrl}
                      onClick={(e) => {
                        if (!isModifiedAnchorClick(e)) {
                          e.preventDefault();
                          onLinkClick(hub.hubView);
                        }
                      }}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[11px] font-extrabold text-[#D9531E] hover:bg-orange-100/70"
                    >
                      <span>Open Full {hub.shortLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                    {hub.tools.map((tool) => (
                      <a
                        key={tool.url}
                        href={tool.url}
                        onClick={(e) => {
                          if (!isModifiedAnchorClick(e)) {
                            e.preventDefault();
                            onLinkClick(tool.view);
                          }
                        }}
                        className={`block px-2.5 py-1.5 rounded-lg text-xs transition ${
                          activeView === tool.view
                            ? 'bg-orange-100 text-[#D9531E] font-bold'
                            : 'text-slate-700 hover:bg-white hover:text-[#D9531E] font-medium'
                        }`}
                      >
                        {tool.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {navLinks
          .filter((l) => l.view !== 'home')
          .map((link) => {
            const isActive =
              activeView === link.view ||
              (link.view === 'blog' && (activeView.startsWith('blog-') || activeView.startsWith('blog/')));
            return (
              <button
                key={link.view}
                id={`mob-nav-${link.view}`}
                onClick={() => onLinkClick(link.view)}
                className={`flex w-full items-center px-4 py-3 text-base font-semibold rounded-xl min-h-[44px] cursor-pointer ${
                  isActive
                    ? 'text-[#D9531E] bg-orange-50'
                    : 'text-gray-750 hover:text-[#D9531E] hover:bg-gray-50'
                }`}
              >
                {link.name}
              </button>
            );
          })}

        <div className="pt-4 border-t border-gray-100 space-y-2">
          {currentUser ? (
            <>
              <div className="px-4 py-2 flex items-center gap-3">
                {(() => {
                  const av = getResponsiveAvatarProps(
                    currentUser.avatarUrl,
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&auto=format&fit=crop&q=75',
                    32
                  );
                  return (
                    <img
                      src={av.src}
                      srcSet={av.srcSet}
                      sizes="32px"
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        if (av.fallbackSrc && e.currentTarget.src !== av.fallbackSrc) {
                          e.currentTarget.srcSet = '';
                          e.currentTarget.src = av.fallbackSrc;
                        }
                      }}
                      className="w-8 h-8 rounded-full border object-cover"
                      alt="Avatar"
                    />
                  );
                })()}
                <div className="text-left">
                  <p className="text-xs font-bold text-gray-900 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-gray-600 leading-none">{currentUser.role}</p>
                </div>
              </div>
              <button
                id="mob-nav-logout"
                onClick={() => {
                  onLogout();
                  onCloseMenu();
                }}
                className="flex w-full items-center gap-2 text-red-600 px-4 py-2.5 min-h-[44px] rounded-xl hover:bg-red-50 font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <div className="space-y-2">
              <button
                id="mob-nav-signin"
                onClick={() => onLinkClick('auth')}
                className="flex w-full items-center justify-center border font-semibold px-4 py-2.5 min-h-[44px] rounded-xl text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Sign In
              </button>
              <button
                id="mob-nav-find"
                onClick={() => onLinkClick('tutors')}
                className="flex w-full items-center justify-center bg-[#D9531E] text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl shadow-md hover:bg-[#b84315] cursor-pointer"
              >
                Find a Tutor
              </button>
              <button
                id="mob-nav-become-tutor"
                onClick={() => {
                  onCloseMenu();
                  if (onOpenBecomeTutor) onOpenBecomeTutor();
                }}
                className="flex w-full items-center justify-center bg-[#1B2432] text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl shadow-md hover:bg-slate-800 gap-2 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-orange-400" />
                <span>Become a Tutor</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
