import React from 'react';
import type { UopxVectorTheme } from '../../data/uopxPagesData';

interface UopxVectorIllustrationProps {
  theme: UopxVectorTheme;
  label?: string;
  className?: string;
}

/**
 * Custom 2D/3D flat glossy vector illustrations tailored to University of Phoenix (UOPX)
 * academic workflows. Strictly vector graphics in brand orange (#FF6B00 / #F97316),
 * warm cream (#FAF6F0), crisp white (#FFFFFF), and charcoal (#1F2937).
 */
export const UopxVectorIllustration: React.FC<UopxVectorIllustrationProps> = ({
  theme,
  label,
  className = '',
}) => {
  const uid = `uopx-vec-${theme}`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-orange-200/80 bg-[#FAF6F0] p-4 sm:p-5 ${className}`}
      aria-label={label || 'University of Phoenix academic workflow illustration'}
      role="img"
    >
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full max-w-full"
      >
        <defs>
          <linearGradient id={`${uid}-orange`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF8A2B" />
            <stop offset="55%" stopColor="#FF6B00" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`${uid}-gloss`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-charcoal`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#374151" />
            <stop offset="100%" stopColor="#1F2937" />
          </linearGradient>
          <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5ECE0" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1F2937" floodOpacity="0.10" />
          </filter>
          <filter id={`${uid}-orange-glow`} x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#FF6B00" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft ambient geometric backdrop */}
        <circle cx="348" cy="48" r="68" fill="#FF6B00" fillOpacity="0.09" />
        <circle cx="62" cy="218" r="54" fill="#F97316" fillOpacity="0.08" />
        <rect x="24" y="22" width="372" height="216" rx="22" fill="#FFFFFF" fillOpacity="0.55" />

        {/* Subtle isometric grid dots */}
        <g fill="#F97316" fillOpacity="0.18">
          <circle cx="46" cy="46" r="2.2" />
          <circle cx="66" cy="46" r="2.2" />
          <circle cx="86" cy="46" r="2.2" />
          <circle cx="46" cy="66" r="2.2" />
          <circle cx="66" cy="66" r="2.2" />
          <circle cx="354" cy="198" r="2.2" />
          <circle cx="374" cy="198" r="2.2" />
          <circle cx="374" cy="218" r="2.2" />
        </g>

        {/* Main Centerpiece Visual per Theme */}
        {(theme === 'hub' || theme === 'online-class' || theme === 'brightspace') && (
          <g>
            {/* 3D Layered LMS Workspace Window */}
            <rect
              x="54"
              y="40"
              width="258"
              height="168"
              rx="18"
              fill="#FFFFFF"
              stroke="#FED7AA"
              strokeWidth="1.5"
              filter={`url(#${uid}-shadow)`}
            />
            {/* Top Glossy Header Bar */}
            <path
              d="M54 58C54 48.0589 62.0589 40 72 40H294C303.941 40 312 48.0589 312 58V72H54V58Z"
              fill={`url(#${uid}-charcoal)`}
            />
            <circle cx="72" cy="56" r="4" fill="#FF6B00" />
            <circle cx="86" cy="56" r="4" fill="#FDBA74" />
            <circle cx="100" cy="56" r="4" fill="#FAF6F0" fillOpacity="0.55" />
            <rect x="122" y="51" width="96" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.18" />

            {/* Weekly Schedule Bars */}
            <rect x="74" y="88" width="136" height="14" rx="7" fill="#FAF6F0" />
            <rect x="74" y="88" width="92" height="14" rx="7" fill={`url(#${uid}-orange)`} />
            <rect x="74" y="88" width="92" height="6" rx="3" fill={`url(#${uid}-gloss)`} />

            <rect x="74" y="114" width="160" height="10" rx="5" fill="#E5E7EB" />
            <rect x="74" y="132" width="128" height="10" rx="5" fill="#F3F4F6" />

            {/* 5-Week Milestone Nodes */}
            {[0, 1, 2, 3, 4].map((idx) => (
              <g key={idx} transform={`translate(${74 + idx * 44}, 158)`}>
                <rect
                  width="34"
                  height="32"
                  rx="10"
                  fill={idx < 3 ? `url(#${uid}-orange)` : '#FAF6F0'}
                  stroke={idx < 3 ? 'none' : '#FED7AA'}
                  strokeWidth="1.5"
                />
                {idx < 3 && <rect width="34" height="14" rx="7" fill={`url(#${uid}-gloss)`} />}
                <text
                  x="17"
                  y="20"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={idx < 3 ? '#FFFFFF' : '#1F2937'}
                  fontFamily="system-ui, sans-serif"
                >
                  W{idx + 1}
                </text>
              </g>
            ))}

            {/* Floating Glossy A+ Rubric Badge Card */}
            <g filter={`url(#${uid}-orange-glow)`}>
              <rect x="264" y="84" width="112" height="106" rx="18" fill={`url(#${uid}-orange)`} />
              <rect x="268" y="88" width="104" height="44" rx="14" fill={`url(#${uid}-gloss)`} />
              <circle cx="320" cy="124" r="22" fill="#FFFFFF" fillOpacity="0.22" />
              <path
                d="M310 124L317 131L332 116"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="320"
                y="165"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#FFFFFF"
                fontFamily="system-ui, sans-serif"
              >
                {theme === 'brightspace' ? 'Thu & Mon' : '5-Wk Ready'}
              </text>
              <text
                x="320"
                y="180"
                textAnchor="middle"
                fontSize="9.5"
                fill="#FFF7ED"
                fontFamily="system-ui, sans-serif"
              >
                UOPX Rubric Sync
              </text>
            </g>
          </g>
        )}

        {(theme === 'homework' || theme === 'assignment' || theme === 'essay' || theme === 'guide') && (
          <g>
            {/* Back Layered Paper Sheet */}
            <rect
              x="98"
              y="34"
              width="196"
              height="186"
              rx="18"
              fill="#FFF7ED"
              stroke="#FDBA74"
              strokeWidth="1.5"
              transform="rotate(-4 196 127)"
            />
            {/* Front Glossy APA Document */}
            <rect
              x="92"
              y="42"
              width="202"
              height="182"
              rx="18"
              fill="#FFFFFF"
              stroke="#FED7AA"
              strokeWidth="1.5"
              filter={`url(#${uid}-shadow)`}
            />
            {/* Top Document Header Ribbon */}
            <rect x="114" y="64" width="74" height="18" rx="6" fill={`url(#${uid}-orange)`} />
            <rect x="114" y="64" width="74" height="8" rx="4" fill={`url(#${uid}-gloss)`} />
            <text
              x="151"
              y="76"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#FFFFFF"
              fontFamily="system-ui, sans-serif"
            >
              APA 7TH
            </text>
            <rect x="242" y="68" width="30" height="10" rx="5" fill="#E5E7EB" />

            {/* Clean Typography Lines */}
            <rect x="114" y="96" width="158" height="10" rx="5" fill="#1F2937" fillOpacity="0.85" />
            <rect x="114" y="114" width="146" height="8" rx="4" fill="#D1D5DB" />
            <rect x="114" y="128" width="156" height="8" rx="4" fill="#E5E7EB" />
            <rect x="114" y="142" width="122" height="8" rx="4" fill="#E5E7EB" />

            {/* Rubric Progress Box inside Document */}
            <rect x="114" y="164" width="158" height="42" rx="12" fill="#FAF6F0" />
            <circle cx="132" cy="185" r="9" fill={`url(#${uid}-orange)`} />
            <path d="M128 185L131 188L136 182" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="148" y="178" width="106" height="7" rx="3.5" fill="#1F2937" fillOpacity="0.7" />
            <rect x="148" y="190" width="74" height="6" rx="3" fill="#9CA3AF" />

            {/* Floating Glossy 3D Stylus / Check Orb */}
            <g filter={`url(#${uid}-orange-glow)`}>
              <circle cx="314" cy="96" r="36" fill={`url(#${uid}-orange)`} />
              <ellipse cx="304" cy="80" rx="18" ry="9" fill="#FFFFFF" fillOpacity="0.32" transform="rotate(-20 304 80)" />
              <path
                d="M300 97L310 107L330 85"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Bottom Floating Pill Metric */}
            <g filter={`url(#${uid}-shadow)`}>
              <rect x="42" y="142" width="96" height="58" rx="14" fill={`url(#${uid}-charcoal)`} />
              <text x="90" y="168" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FF8A2B" fontFamily="system-ui, sans-serif">
                100%
              </text>
              <text x="90" y="185" textAnchor="middle" fontSize="9.5" fill="#FAF6F0" fontFamily="system-ui, sans-serif">
                Rubric Audit
              </text>
            </g>
          </g>
        )}

        {(theme === 'capstone' || theme === 'applied-project' || theme === 'business' || theme === 'course') && (
          <g>
            {/* Isometric Executive Analytics & Course Dashboard */}
            <rect
              x="58"
              y="38"
              width="268"
              height="182"
              rx="20"
              fill="#FFFFFF"
              stroke="#FED7AA"
              strokeWidth="1.5"
              filter={`url(#${uid}-shadow)`}
            />
            {/* Top Strip */}
            <rect x="78" y="58" width="124" height="12" rx="6" fill="#1F2937" />
            <rect x="78" y="76" width="84" height="8" rx="4" fill="#D1D5DB" />

            {/* 3D Glossy Ascending Bar Chart */}
            {[
              { x: 84, h: 44, fill: '#FDBA74' },
              { x: 122, h: 62, fill: '#FB923C' },
              { x: 160, h: 78, fill: '#F97316' },
              { x: 198, h: 98, fill: `url(#${uid}-orange)` },
            ].map((bar, i) => (
              <g key={i}>
                <rect x={bar.x} y={196 - bar.h} width="26" height={bar.h} rx="8" fill={bar.fill} />
                <rect x={bar.x + 3} y={196 - bar.h + 3} width="8" height={bar.h - 14} rx="4" fill="#FFFFFF" fillOpacity="0.28" />
              </g>
            ))}

            {/* Rising Trend Arrow */}
            <path
              d="M84 152L134 128L174 114L214 86"
              stroke="#1F2937"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="214" cy="86" r="6" fill="#FF6B00" stroke="#FFFFFF" strokeWidth="2.5" />

            {/* Right Floating Course/Capstone Card */}
            <g filter={`url(#${uid}-orange-glow)`}>
              <rect x="256" y="76" width="116" height="124" rx="18" fill={`url(#${uid}-charcoal)`} />
              <rect x="260" y="80" width="108" height="36" rx="14" fill="#FFFFFF" fillOpacity="0.08" />
              <rect x="274" y="94" width="80" height="18" rx="6" fill={`url(#${uid}-orange)`} />
              <text
                x="314"
                y="106"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#FFFFFF"
                fontFamily="system-ui, sans-serif"
              >
                {theme === 'capstone' ? 'CAPSTONE' : theme === 'business' ? 'MBA / BSBA' : 'UOPX CORE'}
              </text>
              <rect x="274" y="126" width="80" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.85" />
              <rect x="274" y="142" width="64" height="7" rx="3.5" fill="#9CA3AF" />
              <rect x="274" y="158" width="76" height="24" rx="8" fill="#FAF6F0" fillOpacity="0.14" />
              <text x="312" y="174" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FF8A2B" fontFamily="system-ui, sans-serif">
                Excel + APA 7th
              </text>
            </g>
          </g>
        )}

        {(theme === 'nursing' || theme === 'cybersecurity' || theme === 'social-sciences' || theme === 'gen-ed' || theme === 'exams') && (
          <g>
            {/* Central Glossy Card */}
            <rect
              x="72"
              y="38"
              width="276"
              height="184"
              rx="22"
              fill="#FFFFFF"
              stroke="#FED7AA"
              strokeWidth="1.5"
              filter={`url(#${uid}-shadow)`}
            />
            {/* Glossy Left Icon Emblem */}
            <g filter={`url(#${uid}-orange-glow)`}>
              <rect x="96" y="66" width="94" height="128" rx="20" fill={`url(#${uid}-orange)`} />
              <rect x="100" y="70" width="86" height="54" rx="16" fill={`url(#${uid}-gloss)`} />
              {theme === 'nursing' && (
                <g>
                  <rect x="135" y="96" width="16" height="48" rx="5" fill="#FFFFFF" />
                  <rect x="119" y="112" width="48" height="16" rx="5" fill="#FFFFFF" />
                </g>
              )}
              {theme === 'cybersecurity' && (
                <path
                  d="M143 92L169 102V124C169 140 157 152 143 158C129 152 117 140 117 124V102L143 92Z"
                  fill="#FFFFFF"
                />
              )}
              {theme === 'exams' && (
                <g>
                  <circle cx="143" cy="122" r="24" stroke="#FFFFFF" strokeWidth="5" />
                  <path d="M143 108V122L153 128" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                </g>
              )}
              {(theme === 'social-sciences' || theme === 'gen-ed') && (
                <g>
                  <rect x="118" y="98" width="50" height="44" rx="8" fill="#FFFFFF" />
                  <path d="M143 98V142" stroke="#FF6B00" strokeWidth="3.5" />
                  <rect x="124" y="109" width="13" height="4" rx="2" fill="#FDBA74" />
                  <rect x="124" y="118" width="13" height="4" rx="2" fill="#FDBA74" />
                  <rect x="149" y="109" width="13" height="4" rx="2" fill="#FDBA74" />
                  <rect x="149" y="118" width="13" height="4" rx="2" fill="#FDBA74" />
                </g>
              )}
              <text
                x="143"
                y="174"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FFFFFF"
                fontFamily="system-ui, sans-serif"
              >
                {theme === 'nursing'
                  ? 'BSN · MSN'
                  : theme === 'cybersecurity'
                  ? 'IT · CYBER'
                  : theme === 'exams'
                  ? 'EXAM PREP'
                  : theme === 'social-sciences'
                  ? 'APA · PSYCH'
                  : 'GEN-ED'}
              </text>
            </g>

            {/* Right Structured Content Rows */}
            <rect x="210" y="72" width="114" height="12" rx="6" fill="#1F2937" />
            <rect x="210" y="92" width="96" height="8" rx="4" fill="#D1D5DB" />

            {[0, 1, 2].map((row) => (
              <g key={row} transform={`translate(210, ${114 + row * 28})`}>
                <rect width="116" height="20" rx="8" fill="#FAF6F0" />
                <circle cx="12" cy="10" r="5" fill="#FF6B00" />
                <rect x="24" y="7" width={72 - row * 10} height="6" rx="3" fill="#4B5563" />
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};

export default UopxVectorIllustration;
