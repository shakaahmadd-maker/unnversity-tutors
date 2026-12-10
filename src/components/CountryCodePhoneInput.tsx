import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search } from 'lucide-react';
import {
  COUNTRY_DIAL_CODES,
  CountryDialCode,
  findCountryByIso,
  formatInternationalPhone,
} from '../data/countryDialCodes';

export interface CountryCodePhoneInputProps {
  id?: string;
  name?: string;
  /** Optional controlled ISO-2 country code (e.g. 'US', 'GB', 'AE'). */
  countryIso?: string;
  /** Default country ISO-2 when uncontrolled (defaults to 'US'). */
  defaultCountryIso?: string;
  /** Local phone number input value (without dial code). */
  value: string;
  /** Fires on local phone change with (localNumber, fullInternationalNumber, selectedCountry). */
  onChange: (localNumber: string, fullNumber: string, country: CountryDialCode) => void;
  /** Optional callback when user chooses a new country code. */
  onCountryChange?: (country: CountryDialCode, fullNumber: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'xs' | 'sm' | 'md';
  variant?: 'default' | 'softBlue' | 'slate' | 'emerald' | 'heroWarm';
  className?: string;
  ariaLabel?: string;
  autoComplete?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<CountryCodePhoneInputProps['size']>,
  { trigger: string; input: string }
> = {
  xs: {
    trigger: 'px-2.5 py-1.5 text-xs min-w-[88px]',
    input: 'px-2.5 py-1.5 text-xs',
  },
  sm: {
    trigger: 'px-3 py-2 text-xs sm:text-sm min-w-[98px]',
    input: 'px-3 py-2 text-xs sm:text-sm',
  },
  md: {
    trigger: 'px-3 py-3 text-sm min-w-[106px]',
    input: 'px-3.5 py-3 text-sm',
  },
};

const VARIANT_CLASSES: Record<
  NonNullable<CountryCodePhoneInputProps['variant']>,
  { triggerBase: string; triggerOpen: string; inputBase: string }
> = {
  default: {
    triggerBase:
      'bg-white text-slate-900 border border-slate-300 hover:border-slate-400 rounded-xl',
    triggerOpen:
      'bg-white text-slate-900 border border-blue-500 ring-2 ring-blue-500/20 rounded-xl',
    inputBase:
      'bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl',
  },
  softBlue: {
    triggerBase:
      'bg-[#EBF3FA] text-slate-800 border border-slate-200/80 hover:border-[#F97316]/60 rounded-lg',
    triggerOpen:
      'bg-white text-slate-900 border border-blue-500 ring-2 ring-blue-500/20 rounded-lg',
    inputBase:
      'bg-[#EBF3FA] text-slate-800 placeholder:text-slate-400 border border-transparent focus:border-[#F97316] focus:bg-white rounded-lg',
  },
  slate: {
    triggerBase:
      'bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 rounded-xl',
    triggerOpen:
      'bg-white text-slate-900 border border-blue-500 ring-2 ring-blue-500/20 rounded-xl',
    inputBase:
      'bg-slate-50 text-slate-900 placeholder:text-slate-400 border border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 rounded-xl',
  },
  emerald: {
    triggerBase:
      'bg-slate-50 text-slate-800 border border-slate-300 hover:border-emerald-500 rounded-xl',
    triggerOpen:
      'bg-white text-slate-900 border border-blue-500 ring-2 ring-blue-500/20 rounded-xl',
    inputBase:
      'bg-slate-50 text-slate-900 placeholder:text-slate-400 border border-slate-300 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 rounded-xl',
  },
  heroWarm: {
    triggerBase:
      'bg-orange-50/55 text-slate-800 border border-orange-200/90 hover:border-orange-400 rounded-xl',
    triggerOpen:
      'bg-white text-slate-900 border border-blue-500 ring-2 ring-blue-500/20 rounded-xl',
    inputBase:
      'bg-orange-50/55 text-slate-800 placeholder:text-slate-400 border border-orange-200/90 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 rounded-xl',
  },
};

interface DropdownCoords {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

export default function CountryCodePhoneInput({
  id,
  name,
  countryIso,
  defaultCountryIso = 'US',
  value,
  onChange,
  onCountryChange,
  placeholder = 'Phone / WhatsApp number',
  required = false,
  disabled = false,
  size = 'sm',
  variant = 'default',
  className = '',
  ariaLabel = 'Phone number',
  autoComplete = 'tel-national',
}: CountryCodePhoneInputProps) {
  const [internalIso, setInternalIso] = useState<string>(defaultCountryIso);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [coords, setCoords] = useState<DropdownCoords | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeIso = countryIso || internalIso;
  const selectedCountry = useMemo(() => findCountryByIso(activeIso), [activeIso]);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_CODES;
    const normalizedDigits = q.replace(/^\+/, '');
    return COUNTRY_DIAL_CODES.filter((c) => {
      const dialDigits = c.dialCode.replace(/^\+/, '');
      return (
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q) ||
        (normalizedDigits.length > 0 && dialDigits.includes(normalizedDigits))
      );
    });
  }, [searchQuery]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownWidth = Math.min(292, window.innerWidth - 16);
    const dropdownHeight = 316;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

    let left = rect.left;
    if (left + dropdownWidth > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - dropdownWidth - 8);
    }

    const top = openUpward
      ? Math.max(8, rect.top - Math.min(dropdownHeight, spaceAbove - 8) - 6)
      : Math.min(window.innerHeight - 120, rect.bottom + 6);

    setCoords({ top, left, width: dropdownWidth, openUpward });
  }, []);

  // Reposition on scroll/resize while open and close on outside click / Escape
  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
      setSearchQuery('');
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearchQuery('');
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, updatePosition]);

  // Focus search input when opening
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const toggleDropdown = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        updatePosition();
      } else {
        setSearchQuery('');
      }
      return next;
    });
  };

  const handleSelectCountry = (country: CountryDialCode) => {
    if (!countryIso) {
      setInternalIso(country.iso);
    }
    const formatted = formatInternationalPhone(country.dialCode, value);
    onCountryChange?.(country, formatted);
    onChange(value, formatted, country);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextLocal = e.target.value;
    const formatted = formatInternationalPhone(selectedCountry.dialCode, nextLocal);
    onChange(nextLocal, formatted, selectedCountry);
  };

  const sizeStyles = SIZE_CLASSES[size];
  const variantStyles = VARIANT_CLASSES[variant];

  const dropdownPortal =
    isOpen && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="z-[9999] bg-white rounded-xl border border-slate-300 shadow-2xl overflow-hidden text-left font-sans"
          >
            {/* Top Search Bar */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-slate-200 bg-white">
              <Search className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country or code..."
                aria-label="Search country or dial code"
                className="w-full text-sm text-slate-800 placeholder:text-slate-400 bg-transparent outline-none"
              />
            </div>

            {/* Scrollable Country Radio List */}
            <div
              role="listbox"
              aria-label="Country dial codes"
              className="max-h-64 overflow-y-auto divide-y divide-slate-100/70 overscroll-contain bg-white"
            >
              {filteredCountries.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  No matching countries found.
                </div>
              ) : (
                filteredCountries.map((country) => {
                  const isSelected = country.iso === selectedCountry.iso;
                  return (
                    <button
                      key={`${country.iso}-${country.dialCode}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectCountry(country)}
                      className={`w-full flex items-center gap-3.5 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      {/* Circular Radio Indicator */}
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                        )}
                      </span>

                      {/* ISO + Dial Code + Country Name */}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-medium text-slate-900 leading-tight tabular-nums">
                          {country.iso} {country.dialCode}
                        </span>
                        <span className="block text-xs text-slate-500 leading-snug mt-0.5 truncate">
                          {country.name}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className={`relative w-full text-left ${className}`}>
      <div className="flex items-stretch gap-2 w-full">
        {/* Country Code Trigger Button (US +1 ▾) */}
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={toggleDropdown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={`Select country code. Current: ${selectedCountry.name} ${selectedCountry.dialCode}`}
          className={`inline-flex items-center justify-between gap-2 shrink-0 font-medium transition-all outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${sizeStyles.trigger} ${
            isOpen ? variantStyles.triggerOpen : variantStyles.triggerBase
          }`}
        >
          <span className="tabular-nums whitespace-nowrap font-semibold">
            {selectedCountry.iso} {selectedCountry.dialCode}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            className={`w-2.5 h-2.5 shrink-0 text-slate-700 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
            fill="currentColor"
          >
            <path d="M1.41.59 6 5.17 10.59.59 12 2 6 8 0 2z" />
          </svg>
        </button>

        {/* Local Phone Number Input */}
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          value={value}
          onChange={handlePhoneInputChange}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className={`flex-1 min-w-0 outline-none transition-all disabled:opacity-60 ${sizeStyles.input} ${variantStyles.inputBase}`}
        />
      </div>

      {dropdownPortal}
    </div>
  );
}
