import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, FlaskConical, RotateCcw } from 'lucide-react';
import { isModifiedAnchorClick } from '../../../data/dedicatedServiceRoutes';

interface EquivalentConcentrationCalculatorPageProps {
  onNavigate?: (view: string) => void;
}

interface EquivalentPreset {
  id: string;
  label: string;
  formula: string;
  molarMass: number;
  valency: number;
  massG: number;
  volumeL: number;
  note: string;
}

const EQUIVALENT_PRESETS: EquivalentPreset[] = [
  {
    id: 'h2so4',
    label: 'H₂SO₄ (Sulfuric Acid)',
    formula: 'H₂SO₄',
    molarMass: 98.079,
    valency: 2,
    massG: 49.04,
    volumeL: 1.0,
    note: 'Diprotic acid · n = 2 H⁺ per molecule',
  },
  {
    id: 'hcl',
    label: 'HCl (Hydrochloric Acid)',
    formula: 'HCl',
    molarMass: 36.46,
    valency: 1,
    massG: 18.23,
    volumeL: 0.5,
    note: 'Monoprotic acid · n = 1 H⁺ per molecule',
  },
  {
    id: 'h3po4',
    label: 'H₃PO₄ (Phosphoric Acid)',
    formula: 'H₃PO₄',
    molarMass: 97.994,
    valency: 3,
    massG: 32.66,
    volumeL: 0.5,
    note: 'Triprotic acid · n = 3 H⁺ per molecule',
  },
  {
    id: 'caoh2',
    label: 'Ca(OH)₂ (Calcium Hydroxide)',
    formula: 'Ca(OH)₂',
    molarMass: 74.093,
    valency: 2,
    massG: 7.41,
    volumeL: 1.0,
    note: 'Dibasic · n = 2 OH⁻ per formula unit',
  },
  {
    id: 'na2co3',
    label: 'Na₂CO₃ (Sodium Carbonate)',
    formula: 'Na₂CO₃',
    molarMass: 105.988,
    valency: 2,
    massG: 5.3,
    volumeL: 0.25,
    note: 'Primary titration standard · n = 2',
  },
  {
    id: 'kmno4',
    label: 'KMnO₄ (Acidic Redox)',
    formula: 'KMnO₄',
    molarMass: 158.034,
    valency: 5,
    massG: 3.16,
    volumeL: 1.0,
    note: 'MnO₄⁻ → Mn²⁺ · n = 5 electrons',
  },
];

function formatNum(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e5 || (abs > 0 && abs < 1e-4)) {
    return value.toExponential(3);
  }
  return Number(value.toFixed(digits)).toString();
}

export function EquivalentConcentrationCalculatorPage({
  onNavigate,
}: EquivalentConcentrationCalculatorPageProps) {
  const [massInput, setMassInput] = useState<string>('49.04');
  const [massUnit, setMassUnit] = useState<'g' | 'mg'>('g');
  const [volumeInput, setVolumeInput] = useState<string>('1.0');
  const [volumeUnit, setVolumeUnit] = useState<'L' | 'mL'>('L');
  const [molarMassInput, setMolarMassInput] = useState<string>('98.079');
  const [valencyInput, setValencyInput] = useState<string>('2');
  const [activePresetId, setActivePresetId] = useState<string>('h2so4');

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: string) => {
    if (onNavigate && !isModifiedAnchorClick(e)) {
      e.preventDefault();
      onNavigate(view);
    }
  };

  const applyPreset = (preset: EquivalentPreset) => {
    setActivePresetId(preset.id);
    setMassInput(String(preset.massG));
    setMassUnit('g');
    setVolumeInput(String(preset.volumeL));
    setVolumeUnit('L');
    setMolarMassInput(String(preset.molarMass));
    setValencyInput(String(preset.valency));
  };

  const handleReset = () => {
    applyPreset(EQUIVALENT_PRESETS[0]);
  };

  const results = useMemo(() => {
    const rawMass = parseFloat(massInput);
    const rawVol = parseFloat(volumeInput);
    const molarMass = parseFloat(molarMassInput);
    const valency = parseFloat(valencyInput);

    if (
      !Number.isFinite(rawMass) ||
      !Number.isFinite(rawVol) ||
      !Number.isFinite(molarMass) ||
      !Number.isFinite(valency) ||
      rawMass < 0 ||
      rawVol <= 0 ||
      molarMass <= 0 ||
      valency <= 0
    ) {
      return null;
    }

    const massG = massUnit === 'mg' ? rawMass / 1000 : rawMass;
    const volumeL = volumeUnit === 'mL' ? rawVol / 1000 : rawVol;

    const equivalentWeight = molarMass / valency;
    const moles = massG / molarMass;
    const equivalents = massG / equivalentWeight;
    const normality = equivalents / volumeL;
    const molarity = moles / volumeL;
    const meqPerL = normality * 1000;
    const gPerL = massG / volumeL;

    return {
      massG,
      volumeL,
      molarMass,
      valency,
      equivalentWeight,
      moles,
      equivalents,
      normality,
      molarity,
      meqPerL,
      gPerL,
    };
  }, [massInput, massUnit, volumeInput, volumeUnit, molarMassInput, valencyInput]);

  return (
    <div className="space-y-8">
      {/* Main Interactive Equivalent Concentration Workspace */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 tracking-tight">
              Interactive Equivalent Concentration (Normality) Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Enter solute mass, solution volume, molar mass, and valency (n-factor) to compute
              equivalent weight and normality instantly.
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

        {/* Common Reagent Presets */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-600">
            Quick Reagent Presets (sets Molar Mass &amp; n-factor):
          </span>
          <div className="flex flex-wrap gap-2">
            {EQUIVALENT_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300 hover:bg-orange-50/60'
                  }`}
                >
                  {preset.formula} (n={preset.valency})
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Column Input & Live Output Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Solute Mass */}
            <div>
              <label
                htmlFor="eq-mass-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Solute Mass (m)
              </label>
              <div className="flex gap-2">
                <input
                  id="eq-mass-input"
                  type="number"
                  step="any"
                  min="0"
                  value={massInput}
                  onChange={(e) => {
                    setActivePresetId('');
                    setMassInput(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
                  placeholder="49.04"
                />
                <select
                  aria-label="Mass unit"
                  value={massUnit}
                  onChange={(e) => setMassUnit(e.target.value as 'g' | 'mg')}
                  className="px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                >
                  <option value="g">g</option>
                  <option value="mg">mg</option>
                </select>
              </div>
            </div>

            {/* Solution Volume */}
            <div>
              <label
                htmlFor="eq-volume-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Final Solution Volume (V)
              </label>
              <div className="flex gap-2">
                <input
                  id="eq-volume-input"
                  type="number"
                  step="any"
                  min="0"
                  value={volumeInput}
                  onChange={(e) => {
                    setActivePresetId('');
                    setVolumeInput(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
                  placeholder="1.0"
                />
                <select
                  aria-label="Volume unit"
                  value={volumeUnit}
                  onChange={(e) => setVolumeUnit(e.target.value as 'L' | 'mL')}
                  className="px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                >
                  <option value="L">L</option>
                  <option value="mL">mL</option>
                </select>
              </div>
            </div>

            {/* Molar Mass */}
            <div>
              <label
                htmlFor="eq-molar-mass-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Molar Mass (g/mol)
              </label>
              <input
                id="eq-molar-mass-input"
                type="number"
                step="any"
                min="0"
                value={molarMassInput}
                onChange={(e) => {
                  setActivePresetId('');
                  setMolarMassInput(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
                placeholder="98.079"
              />
            </div>

            {/* Valency / n-factor */}
            <div>
              <label
                htmlFor="eq-valency-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Valency / Equivalence Factor (n-factor or z)
              </label>
              <input
                id="eq-valency-input"
                type="number"
                step="1"
                min="1"
                value={valencyInput}
                onChange={(e) => {
                  setActivePresetId('');
                  setValencyInput(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 outline-none font-mono text-sm text-slate-900 tabular-nums"
                placeholder="2"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Number of replaceable H⁺, OH⁻, ionic charge equivalents, or redox electrons
                transferred per mole.
              </p>
            </div>
          </div>

          {/* Live Results Panel (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {!results ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900">
                Enter positive values for volume, molar mass, and valency (n-factor) to compute
                equivalent concentration.
              </div>
            ) : (
              <>
                {/* Primary Result Highlight */}
                <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-5">
                  <span className="block text-xs font-semibold text-[#EA580C]">
                    Equivalent Concentration (Normality, N)
                  </span>
                  <div className="mt-1 flex flex-wrap items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-mono font-bold text-slate-900 tabular-nums">
                      {formatNum(results.normality, 4)} N
                    </span>
                    <span className="text-xs sm:text-sm font-mono text-slate-600 tabular-nums">
                      ({formatNum(results.normality, 4)} eq/L · {formatNum(results.meqPerL, 2)} mEq/L)
                    </span>
                  </div>
                </div>

                {/* Secondary Quantitative Readouts */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Equivalent Weight
                    </span>
                    <span className="block text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatNum(results.equivalentWeight, 3)}
                    </span>
                    <span className="block text-[11px] text-slate-500">g/eq</span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Total Equivalents
                    </span>
                    <span className="block text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatNum(results.equivalents, 4)}
                    </span>
                    <span className="block text-[11px] text-slate-500">eq</span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Molarity (M)
                    </span>
                    <span className="block text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatNum(results.molarity, 4)}
                    </span>
                    <span className="block text-[11px] text-slate-500">mol/L</span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <span className="block text-[11px] font-medium text-slate-500">
                      Mass Conc.
                    </span>
                    <span className="block text-base font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatNum(results.gPerL, 3)}
                    </span>
                    <span className="block text-[11px] text-slate-500">g/L</span>
                  </div>
                </div>

                {/* Live Step-by-Step Substitution */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Live Step-by-Step Calculation</span>
                  </h3>
                  <ol className="space-y-1.5 text-xs font-mono text-slate-700 tabular-nums">
                    <li>
                      1. EW = Molar Mass / n = {formatNum(results.molarMass, 3)} / {results.valency} ={' '}
                      <strong className="text-slate-900">{formatNum(results.equivalentWeight, 4)} g/eq</strong>
                    </li>
                    <li>
                      2. Equivalents = Mass / EW = {formatNum(results.massG, 4)} g /{' '}
                      {formatNum(results.equivalentWeight, 4)} g/eq ={' '}
                      <strong className="text-slate-900">{formatNum(results.equivalents, 4)} eq</strong>
                    </li>
                    <li>
                      3. Normality (N) = Equivalents / V(L) = {formatNum(results.equivalents, 4)} /{' '}
                      {formatNum(results.volumeL, 4)} L ={' '}
                      <strong className="text-[#EA580C]">{formatNum(results.normality, 4)} N</strong>
                    </li>
                    <li>
                      4. Molarity Check: M = N / n = {formatNum(results.normality, 4)} /{' '}
                      {results.valency} = <strong className="text-slate-900">{formatNum(results.molarity, 4)} M</strong>
                    </li>
                  </ol>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Formula Reference & Related Concentration Tools Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-display font-bold text-slate-900">
            Equivalent Concentration &amp; Equivalent Weight Formulas
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Equivalent concentration—commonly called <strong>Normality (N)</strong>—measures the
            number of gram equivalents of reactive solute dissolved per liter of solution. Unlike
            molarity, normality accounts directly for acid-base protons, hydroxide ions, or redox
            electron transfer via the valency factor (<em>n</em> or <em>z</em>).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-[#F9FAFB] border border-slate-200 p-3">
              <span className="block text-[11px] font-semibold text-slate-500">Equivalent Weight</span>
              <code className="block font-mono font-bold text-xs sm:text-sm text-[#EA580C] mt-1">
                EW = MM / n
              </code>
            </div>
            <div className="rounded-xl bg-[#F9FAFB] border border-slate-200 p-3">
              <span className="block text-[11px] font-semibold text-slate-500">Normality (eq/L)</span>
              <code className="block font-mono font-bold text-xs sm:text-sm text-[#EA580C] mt-1">
                N = m / (EW × V)
              </code>
            </div>
            <div className="rounded-xl bg-[#F9FAFB] border border-slate-200 p-3">
              <span className="block text-[11px] font-semibold text-slate-500">Molarity Bridge</span>
              <code className="block font-mono font-bold text-xs sm:text-sm text-[#EA580C] mt-1">
                N = M × n
              </code>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFF7ED] border border-orange-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span>Need Full Multi-Unit Solution Conversions?</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Convert simultaneously between Molarity (M), Molality (m), % w/w, mole fraction, ppm,
              and density-adjusted normality in our broader solution converter.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="/tools/chemistry/solution-concentration-converter"
              onClick={(e) => handleLink(e, 'tools/chemistry/solution-concentration-converter')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
            >
              <span>Open Solution Concentration Converter</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/tools/chemistry/molarity-to-ppm-calculator"
              onClick={(e) => handleLink(e, 'tools/chemistry/molarity-to-ppm-calculator')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-800 transition-colors"
            >
              <span>Molarity to ppm Calculator</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EquivalentConcentrationCalculatorPage;
