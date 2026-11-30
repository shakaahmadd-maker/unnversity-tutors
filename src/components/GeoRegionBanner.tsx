import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe2, X } from 'lucide-react';
import {
  SupportedCountryConfig,
  getSupportedCountryByIso,
  inferSupportedCountryFromTimezone,
} from '../data/supportedCountries';
import { isModifiedAnchorClick } from '../data/dedicatedServiceRoutes';

const GEO_BANNER_DISMISSED_KEY = 'ut_geo_region_banner_dismissed_v1';

interface GeoRegionBannerProps {
  activeView: string;
  activeCountrySlug?: string | null;
  onNavigate: (view: string) => void;
}

/**
 * Dismissible, strictly non-redirecting GeoIP suggestion banner.
 * Suggests the visitor's matching regional English hub (/online-tutoring-{slug})
 * when they land on '/' or browse a different country hub, without ever
 * auto-redirecting crawlers or users.
 */
export default function GeoRegionBanner({
  activeView,
  activeCountrySlug,
  onNavigate,
}: GeoRegionBannerProps) {
  const [suggestedCountry, setSuggestedCountry] = useState<SupportedCountryConfig | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(GEO_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (dismissed) return;
    let cancelled = false;

    const detectCountry = async () => {
      try {
        const res = await fetch('/api/geo', {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            countryCode?: string | null;
            countrySlug?: string | null;
          };
          const matched = getSupportedCountryByIso(data?.countryCode);
          if (!cancelled && matched) {
            setSuggestedCountry(matched);
            return;
          }
        }
      } catch {
        // Non-blocking fallback below
      }

      // Optional client timezone fallback when running locally without CDN geo headers
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const tzMatch = inferSupportedCountryFromTimezone(tz);
        if (!cancelled && tzMatch) {
          setSuggestedCountry(tzMatch);
        }
      } catch {
        // Ignore
      }
    };

    detectCountry();
    return () => {
      cancelled = true;
    };
  }, [dismissed]);

  if (dismissed || !suggestedCountry) return null;

  // Show only on home or when browsing another country's regional/specialized page
  const isHome = activeView === 'home';
  const isOtherCountry = Boolean(activeCountrySlug && activeCountrySlug !== suggestedCountry.slug);
  if (!isHome && !isOtherCountry) return null;

  const targetSlug = `online-tutoring-${suggestedCountry.slug}`;
  const targetHref = `/${targetSlug}`;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(GEO_BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage failures
    }
  };

  return (
    <div
      role="region"
      aria-label="Regional tutoring suggestion"
      className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2 text-xs relative z-30"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Globe2 className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <p className="text-slate-200 leading-snug">
            <span className="font-semibold text-white">
              {suggestedCountry.flag} Studying in {suggestedCountry.fullName}?
            </span>{' '}
            View local university standards,{' '}
            <span className="font-semibold text-orange-300">{suggestedCountry.currencyCode}</span>{' '}
            pricing ({suggestedCountry.hourlyRateDisplay}), and timezone-aligned mentors.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={targetHref}
            onClick={(e) => {
              if (isModifiedAnchorClick(e)) return;
              e.preventDefault();
              onNavigate(targetSlug);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-[11px] transition-colors"
          >
            <span>Explore {suggestedCountry.name} Hub</span>
            <ArrowRight className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss regional suggestion"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
