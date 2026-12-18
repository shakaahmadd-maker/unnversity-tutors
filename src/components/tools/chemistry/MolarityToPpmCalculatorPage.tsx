import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, ArrowRight, Calculator, RotateCcw } from 'lucide-react';
import { isModifiedAnchorClick } from '../../../data/dedicatedServiceRoutes';

interface MolarityToPpmCalculatorPageProps {
  onNavigate?: (view: string) => void;
}

type ConcentrationDirection = 'molarity-to-ppm' | 'ppm-to-molarity' | 'mgl-to-molarity';
type MolarityUnit = 'M' | 'mM' | 'uM';

interface SolutePreset {
  id: string;
  label: string;
  formula: string;
  molarMass: number;
  sampleM: number;
}

const SOLUTE_PRESETS: SolutePreset[] = [
  { id: 'nacl', label: 'NaCl', formula: 'NaCl', molarMass: 58.44, sampleM: 0.01 },
  { id: 'glucose', label: 'Glucose', formula: 'C₆H₁₂O₆', molarMass: 180.156, sampleM: 0.005 },
  { id: 'tris', label: 'Tris Base', formula: 'C₄H₁₁NO₃', molarMass: 121.14, sampleM: 0.05 },
  { id: 'hcl', label: 'HCl', formula: 'HCl', molarMass: 36.46, sampleM: 0.01 },
  { id: 'naoh', label: 'NaOH', formula: 'NaOH', molarMass: 39.997, sampleM: 0.01 },
  { id: 'h2so4', label: 'H₂SO₄', formula: 'H₂SO₄', molarMass: 98.079, sampleM: 0.005 },
  { id: 'caco3', label: 'CaCO₃', formula: 'CaCO₃', molarMass: 100.087, sampleM: 0.002 },
  { id: 'edta', label: 'EDTA', formula: 'C₁₀H₁₆N₂O₈', molarMass: 292.24, sampleM: 0.001 },
];

function fmt(val: number, digits = 4): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e7 || (abs > 0 && abs < 1e-5)) {
    return val.toExponential(4);
  }
  return Number(val.toFixed(digits)).toLocaleString('en-US', {
    maximumFractionDigits: digits,
  });
}

export function MolarityToPpmCalculatorPage({ onNavigate }: MolarityToPpmCalculatorPageProps) {
  const [mode, setMode] = useState<ConcentrationDirection>('molarity-to-ppm');
  const [inputValue, setInputValue] = useState<string>('0.01');
  const [molarityUnit, setMolarityUnit] = useState<MolarityUnit>('M');
  const [molarMassInput, setMolarMassInput] = useState<string>('58.44');
  const [densityInput, setDensityInput] = useState<string>('1.000');
  const [activePreset, setActivePreset] = useState<string>('nacl');

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: string) => {
    if (onNavigate && !isModifiedAnchorClick(e)) {
      e.preventDefault();
      onNavigate(view);
    }
  };

  const applyPreset = (preset: SolutePreset) => {
    setActivePreset(preset.id);
    setMolarMassInput(String(preset.molarMass));
    if (mode === 'molarity-to-ppm') {
      setMolarityUnit('M');
      setInputValue(String(preset.sampleM));
    }
  };

  const handleModeSwitch = (nextMode: ConcentrationDirection) => {
    if (nextMode === mode) return;
    if (computed) {
      if (nextMode === 'molarity-to-ppm') {
        setMolarityUnit('M');
        setInputValue(String(Number(computed.molarityM.toPrecision(6))));
      } else if (nextMode === 'ppm-to-molarity') {
        setInputValue(String(Number(computed.ppm.toPrecision(6))));
      } else {
        setInputValue(String(Number(computed.mgPerL.toPrecision(6))));
      }
    }
    setMode(nextMode);
  };

  const handleReset = () => {
    setMode('molarity-to-ppm');
    setInputValue('0.01');
    setMolarityUnit('M');
    setMolarMassInput('58.44');
    setDensityInput('1.000');
    setActivePreset('nacl');
  };

  const computed = useMemo(() => {
    const val = parseFloat(inputValue);
    const mm = parseFloat(molarMassInput);
    const rho = parseFloat(densityInput);

    if (
      !Number.isFinite(val) ||
      !Number.isFinite(mm) ||
      !Number.isFinite(rho) ||
      val < 0 ||
      mm <= 0 ||
      rho <= 0
    ) {
      return null;
    }

    let molarityM = 0;
    let mgPerL = 0;
    let ppm = 0;

    if (mode === 'molarity-to-ppm') {
      const unitFactor = molarityUnit === 'M' ? 1 : molarityUnit === 'mM' ? 1e-3 : 1e-6;
      molarityM = val * unitFactor;
      mgPerL = molarityM * mm * 1000;
      ppm = mgPerL / rho;
    } else if (mode === 'ppm-to-molarity') {
      ppm = val;
      mgPerL = ppm * rho;
      molarityM = mgPerL / (mm * 1000);
    } else {
      mgPerL = val;
      ppm = mgPerL / rho;
      molarityM = mgPerL / (mm * 1000);
    }

    return {
      molarityM,
      molaritymM: molarityM * 1e3,
      molarityuM: molarityM * 1e6,
      gPerL: mgPerL / 1000,
      mgPerL,
      ppm,
      ppb: ppm * 1000,
      mm,
      rho,
    };
  }, [mode, inputValue, molarityUnit, molarMassInput, densityInput]);

  return (
    <div className="space-y-8">
      {/* Main Bidirectional Converter Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 tracking-tight">
              Instant M ↔ ppm ↔ mg/L Bidirectional Converter
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Switch direction at any time to convert molarity, parts per million (ppm), and mg/L
              with automatic molar mass presets and density correction.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 hover:border-orange-300 bg-white hover:bg-orange-50/50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-orange-600" />
            <span>Reset</span>
          </button>
        </div>

        {/* Direction Segmented Control */}
        <div
          role="tablist"
          aria-label="Conversion direction"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          {(
            [
              { id: 'molarity-to-ppm', label: 'Molarity (M) → ppm & mg/L' },
              { id: 'ppm-to-molarity', label: 'ppm → Molarity (M) & mg/L' },
              { id: 'mgl-to-molarity', label: 'mg/L → Molarity (M) & ppm' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => handleModeSwitch(tab.id)}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === tab.id
                  ? 'bg-white text-[#EA580C] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Common Molar Mass Presets */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-600">
            Common Solute Molar Mass Presets (g/mol):
          </span>
          <div className="flex flex-wrap gap-2">
            {SOLUTE_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300 hover:bg-orange-50/60'
                  }`}
                >
                  {preset.label} ({preset.molarMass})
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs + Outputs Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label
                htmlFor="mppm-primary-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {mode === 'molarity-to-ppm'
                  ? 'Input Molarity Concentration'
                  : mode === 'ppm-to-molarity'
                    ? 'Input Concentration (ppm)'
                    : 'Input Mass Concentration (mg/L)'}
              </label>
              <div className="flex gap-2">
                <input
                  id="mppm-primary-input"
                  type="number"
                  step="any"
                  min="0"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
                />
                {mode === 'molarity-to-ppm' ? (
                  <select
                    aria-label="Molarity unit"
                    value={molarityUnit}
                    onChange={(e) => setMolarityUnit(e.target.value as MolarityUnit)}
                    className="px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                  >
                    <option value="M">M (mol/L)</option>
                    <option value="mM">mM</option>
                    <option value="uM">µM</option>
                  </select>
                ) : (
                  <span className="inline-flex items-center px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-semibold text-slate-700 whitespace-nowrap">
                    {mode === 'ppm-to-molarity' ? 'ppm' : 'mg/L'}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="mppm-mm-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Solute Molar Mass (g/mol)
              </label>
              <input
                id="mppm-mm-input"
                type="number"
                step="any"
                min="0"
                value={molarMassInput}
                onChange={(e) => {
                  setActivePreset('');
                  setMolarMassInput(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="mppm-density-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Solution Density ρ (g/mL)
              </label>
              <input
                id="mppm-density-input"
                type="number"
                step="0.001"
                min="0.1"
                value={densityInput}
                onChange={(e) => setDensityInput(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Keep at <code className="font-mono">1.000 g/mL</code> for dilute aqueous solutions
                where 1 ppm = 1 mg/L.
              </p>
            </div>
          </div>

          {/* Live Outputs (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {!computed ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900">
                Enter a non-negative concentration and positive molar mass &amp; density values to
                see live conversions.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4">
                    <span className="block text-[11px] font-semibold text-[#EA580C]">
                      Parts per Million (ppm)
                    </span>
                    <span className="block text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                      {fmt(computed.ppm, 3)}
                    </span>
                    <span className="block text-[11px] text-slate-600 mt-0.5 tabular-nums">
                      {fmt(computed.ppb, 1)} ppb
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Mass / Volume (mg/L)
                    </span>
                    <span className="block text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                      {fmt(computed.mgPerL, 3)}
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {fmt(computed.gPerL, 4)} g/L · µg/mL
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Molarity (mol/L)
                    </span>
                    <span className="block text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                      {fmt(computed.molarityM, 6)} M
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {fmt(computed.molaritymM, 3)} mM · {fmt(computed.molarityuM, 1)} µM
                    </span>
                  </div>
                </div>

                {/* Live Formula Breakdown */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Live Formula Breakdown</span>
                  </h3>
                  <div className="space-y-1.5 text-xs font-mono text-slate-700 tabular-nums">
                    <div>
                      <span className="text-slate-500">mg/L = M × MM × 1,000 = </span>
                      {fmt(computed.molarityM, 6)} × {fmt(computed.mm, 3)} × 1,000 ={' '}
                      <strong className="text-slate-900">{fmt(computed.mgPerL, 4)} mg/L</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">ppm = (mg/L) / ρ = </span>
                      {fmt(computed.mgPerL, 4)} / {fmt(computed.rho, 3)} ={' '}
                      <strong className="text-[#EA580C]">{fmt(computed.ppm, 4)} ppm</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Reverse M = (ppm × ρ) / (MM × 1,000) = </span>
                      <strong className="text-slate-900">{fmt(computed.molarityM, 6)} mol/L</strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Formula Reference Table & Sibling Tool Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-display font-bold text-slate-900">
            How to Convert Molarity (M) to ppm and mg/L
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            In analytical and environmental chemistry, <strong>1 ppm</strong> means 1 milligram of
            solute per kilogram of solution (1 mg/kg). Because dilute water solutions have a density
            very close to 1.000 g/mL (1 kg/L), <strong>1 ppm ≈ 1 mg/L = 1 µg/mL</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-[#F9FAFB] border border-slate-200 p-3.5">
              <span className="block text-[11px] font-semibold text-slate-500">
                Molarity → ppm (aqueous)
              </span>
              <code className="block font-mono font-bold text-xs sm:text-sm text-[#EA580C] mt-1">
                ppm = M × Molar Mass × 1,000 / ρ
              </code>
            </div>
            <div className="rounded-xl bg-[#F9FAFB] border border-slate-200 p-3.5">
              <span className="block text-[11px] font-semibold text-slate-500">
                ppm → Molarity (mol/L)
              </span>
              <code className="block font-mono font-bold text-xs sm:text-sm text-[#EA580C] mt-1">
                M = (ppm × ρ) / (Molar Mass × 1,000)
              </code>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFF7ED] border border-orange-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span>Related Chemistry Calculators</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Need molality, % w/w, normality, or a complete Henderson-Hasselbalch Tris buffer
              recipe? Jump straight into our companion lab tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/tools/chemistry/solution-concentration-converter"
              onClick={(e) => handleLink(e, 'tools/chemistry/solution-concentration-converter')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
            >
              <span>Solution Concentration Converter</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/tools/chemistry/equivalent-concentration-calculator"
              onClick={(e) => handleLink(e, 'tools/chemistry/equivalent-concentration-calculator')}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-800 transition-colors"
            >
              <span>Equivalent Concentration</span>
            </a>
            <a
              href="/tools/chemistry/tris-buffer-calculator"
              onClick={(e) => handleLink(e, 'tools/chemistry/tris-buffer-calculator')}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-800 transition-colors"
            >
              <span>Tris Buffer Calculator</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MolarityToPpmCalculatorPage;
