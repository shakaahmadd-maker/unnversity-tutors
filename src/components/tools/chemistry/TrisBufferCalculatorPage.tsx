import React, { useMemo, useState } from 'react';
import { ArrowRight, Beaker, ClipboardCheck, RotateCcw } from 'lucide-react';
import { isModifiedAnchorClick } from '../../../data/dedicatedServiceRoutes';

interface TrisBufferCalculatorPageProps {
  onNavigate?: (view: string) => void;
}

const MW_TRIS_BASE = 121.14; // g/mol — Tris(hydroxymethyl)aminomethane
const MW_TRIS_HCL = 157.6; // g/mol — Tris hydrochloride
const PKA_25C = 8.06;
const PKA_TEMP_COEFF = -0.028; // ΔpKa / °C

function fmt(val: number, digits = 3): string {
  if (!Number.isFinite(val)) return '—';
  return Number(val.toFixed(digits)).toLocaleString('en-US', {
    maximumFractionDigits: digits,
  });
}

export function TrisBufferCalculatorPage({ onNavigate }: TrisBufferCalculatorPageProps) {
  const [targetPhInput, setTargetPhInput] = useState<string>('8.00');
  const [concInput, setConcInput] = useState<string>('50');
  const [concUnit, setConcUnit] = useState<'mM' | 'M'>('mM');
  const [volumeInput, setVolumeInput] = useState<string>('1000');
  const [volumeUnit, setVolumeUnit] = useState<'mL' | 'L'>('mL');
  const [temperatureC, setTemperatureC] = useState<number>(25);
  const [prepMethod, setPrepMethod] = useState<'tris-base-hcl' | 'dual-salt'>('tris-base-hcl');
  const [hclNormality, setHclNormality] = useState<number>(1);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, view: string) => {
    if (onNavigate && !isModifiedAnchorClick(e)) {
      e.preventDefault();
      onNavigate(view);
    }
  };

  const applyCommonPreset = (ph: number, mM: number, volMl: number) => {
    setTargetPhInput(ph.toFixed(2));
    setConcInput(String(mM));
    setConcUnit('mM');
    setVolumeInput(String(volMl));
    setVolumeUnit('mL');
  };

  const handleReset = () => {
    setTargetPhInput('8.00');
    setConcInput('50');
    setConcUnit('mM');
    setVolumeInput('1000');
    setVolumeUnit('mL');
    setTemperatureC(25);
    setPrepMethod('tris-base-hcl');
    setHclNormality(1);
  };

  const calc = useMemo(() => {
    const pH = parseFloat(targetPhInput);
    const rawConc = parseFloat(concInput);
    const rawVol = parseFloat(volumeInput);

    if (
      !Number.isFinite(pH) ||
      !Number.isFinite(rawConc) ||
      !Number.isFinite(rawVol) ||
      pH < 5.5 ||
      pH > 10.5 ||
      rawConc <= 0 ||
      rawVol <= 0
    ) {
      return null;
    }

    const pKa = PKA_25C + PKA_TEMP_COEFF * (temperatureC - 25);
    const molarityM = concUnit === 'mM' ? rawConc / 1000 : rawConc;
    const volumeL = volumeUnit === 'mL' ? rawVol / 1000 : rawVol;
    const totalMoles = molarityM * volumeL;

    // Henderson-Hasselbalch: pH = pKa + log10([Base] / [Acid])
    const ratioBaseToAcid = Math.pow(10, pH - pKa);
    const fracBase = ratioBaseToAcid / (1 + ratioBaseToAcid);
    const fracAcid = 1 - fracBase;

    const molesBase = totalMoles * fracBase;
    const molesAcid = totalMoles * fracAcid;

    // Method A: Weigh Tris Base only for total moles, then titrate with HCl to generate Tris-H+
    const totalTrisBaseOnlyG = totalMoles * MW_TRIS_BASE;
    const hclVolumeMl = (molesAcid / hclNormality) * 1000;

    // Method B: Mix Tris Base + Tris-HCl solids directly
    const dualTrisBaseG = molesBase * MW_TRIS_BASE;
    const dualTrisHclG = molesAcid * MW_TRIS_HCL;

    const inEffectiveRange = pH >= pKa - 1.0 && pH <= pKa + 1.0;

    return {
      pH,
      pKa,
      molarityM,
      molaritymM: molarityM * 1000,
      volumeL,
      volumeMl: volumeL * 1000,
      totalMoles,
      ratioBaseToAcid,
      fracBase,
      fracAcid,
      molesBase,
      molesAcid,
      totalTrisBaseOnlyG,
      hclVolumeMl,
      dualTrisBaseG,
      dualTrisHclG,
      inEffectiveRange,
    };
  }, [targetPhInput, concInput, concUnit, volumeInput, volumeUnit, temperatureC, hclNormality]);

  return (
    <div className="space-y-8">
      {/* Main Interactive Tris Buffer Workspace */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 tracking-tight">
              Interactive Tris Buffer Recipe &amp; Henderson-Hasselbalch Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Choose target pH, buffer molarity, final volume, and lab temperature to generate exact
              Tris base / Tris-HCl masses and HCl titration volume.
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

        {/* Common Biology/Biochemistry Tris Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 mr-1">Common Lab Stocks:</span>
          {[
            { label: '50 mM Tris pH 8.0 (1 L)', ph: 8.0, mM: 50, vol: 1000 },
            { label: '1 M Tris-HCl pH 7.5 (500 mL)', ph: 7.5, mM: 1000, vol: 500 },
            { label: '1 M Tris-HCl pH 8.8 (SDS-PAGE)', ph: 8.8, mM: 1000, vol: 500 },
            { label: '10 mM Tris pH 7.4 (TE Base)', ph: 7.4, mM: 10, vol: 1000 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyCommonPreset(preset.ph, preset.mM, preset.vol)}
              className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-orange-50/60 hover:border-orange-300 text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Preparation Method Toggle */}
        <div
          role="tablist"
          aria-label="Tris buffer preparation method"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={prepMethod === 'tris-base-hcl'}
            onClick={() => setPrepMethod('tris-base-hcl')}
            className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              prepMethod === 'tris-base-hcl'
                ? 'bg-white text-[#EA580C] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tris Base + HCl Adjustment
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={prepMethod === 'dual-salt'}
            onClick={() => setPrepMethod('dual-salt')}
            className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              prepMethod === 'dual-salt'
                ? 'bg-white text-[#EA580C] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tris Base + Tris-HCl Solid Mix
          </button>
        </div>

        {/* Two-Column Inputs & Recipe Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Target pH */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="tris-ph-input" className="text-xs font-semibold text-slate-700">
                  Target pH (Optimal: 7.0 – 9.0)
                </label>
                <span className="text-xs font-mono font-bold text-[#EA580C] tabular-nums">
                  pH {targetPhInput || '—'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  aria-label="Target pH slider"
                  type="range"
                  min="7.0"
                  max="9.0"
                  step="0.05"
                  value={Math.min(9.0, Math.max(7.0, parseFloat(targetPhInput) || 8.0))}
                  onChange={(e) => setTargetPhInput(Number(e.target.value).toFixed(2))}
                  className="flex-1 accent-[#EA580C] cursor-pointer"
                />
                <input
                  id="tris-ph-input"
                  type="number"
                  step="0.05"
                  min="5.5"
                  max="10.5"
                  value={targetPhInput}
                  onChange={(e) => setTargetPhInput(e.target.value)}
                  className="w-24 px-3 py-2 min-h-[42px] rounded-xl border border-slate-300 focus:border-[#F97316] outline-none font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>
            </div>

            {/* Desired Concentration */}
            <div>
              <label
                htmlFor="tris-conc-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Desired Buffer Concentration
              </label>
              <div className="flex gap-2">
                <input
                  id="tris-conc-input"
                  type="number"
                  step="any"
                  min="0"
                  value={concInput}
                  onChange={(e) => setConcInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] outline-none font-mono text-sm text-slate-900 tabular-nums"
                />
                <select
                  aria-label="Concentration unit"
                  value={concUnit}
                  onChange={(e) => setConcUnit(e.target.value as 'mM' | 'M')}
                  className="px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                >
                  <option value="mM">mM</option>
                  <option value="M">M</option>
                </select>
              </div>
            </div>

            {/* Final Volume */}
            <div>
              <label
                htmlFor="tris-vol-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Final Buffer Volume
              </label>
              <div className="flex gap-2">
                <input
                  id="tris-vol-input"
                  type="number"
                  step="any"
                  min="0"
                  value={volumeInput}
                  onChange={(e) => setVolumeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 focus:border-[#F97316] outline-none font-mono text-sm text-slate-900 tabular-nums"
                />
                <select
                  aria-label="Volume unit"
                  value={volumeUnit}
                  onChange={(e) => setVolumeUnit(e.target.value as 'mL' | 'L')}
                  className="px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                >
                  <option value="mL">mL</option>
                  <option value="L">L</option>
                </select>
              </div>
            </div>

            {/* Temperature & HCl Normality */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="tris-temp-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Working Temperature
                </label>
                <select
                  id="tris-temp-select"
                  value={temperatureC}
                  onChange={(e) => setTemperatureC(Number(e.target.value))}
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                >
                  <option value={4}>4 °C (Cold Room · pKa 8.65)</option>
                  <option value={20}>20 °C (Bench · pKa 8.20)</option>
                  <option value={25}>25 °C (Standard · pKa 8.06)</option>
                  <option value={37}>37 °C (Incubator · pKa 7.72)</option>
                </select>
              </div>

              {prepMethod === 'tris-base-hcl' && (
                <div>
                  <label
                    htmlFor="tris-hcl-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    HCl Stock Acid
                  </label>
                  <select
                    id="tris-hcl-select"
                    value={hclNormality}
                    onChange={(e) => setHclNormality(Number(e.target.value))}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:border-[#F97316] outline-none cursor-pointer"
                  >
                    <option value={1}>1 M HCl</option>
                    <option value={6}>6 M HCl</option>
                    <option value={12.1}>Conc. HCl (12.1 M)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Recipe & Henderson-Hasselbalch Output (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {!calc ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900">
                Enter a target pH between 5.5 and 10.5 and positive concentration &amp; volume
                values.
              </div>
            ) : (
              <>
                {!calc.inEffectiveRange && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 font-medium">
                    Warning: Target pH {fmt(calc.pH, 2)} is outside the optimal Tris buffering
                    window ({fmt(calc.pKa - 1, 2)} – {fmt(calc.pKa + 1, 2)} at {temperatureC} °C).
                    Consider HEPES, MOPS, or Phosphate buffer for stronger buffering capacity.
                  </div>
                )}

                {/* Primary Mass / Volume Recipe Readout */}
                {prepMethod === 'tris-base-hcl' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4">
                      <span className="block text-[11px] font-semibold text-[#EA580C]">
                        Weigh Tris Base (MW 121.14 g/mol)
                      </span>
                      <span className="block text-2xl sm:text-3xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                        {fmt(calc.totalTrisBaseOnlyG, 3)} g
                      </span>
                      <span className="block text-[11px] text-slate-600 mt-0.5 tabular-nums">
                        Total Tris = {fmt(calc.totalMoles * 1000, 2)} mmol
                      </span>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                      <span className="block text-[11px] font-semibold text-slate-600">
                        Approx. {hclNormality} M HCl to Titrate
                      </span>
                      <span className="block text-2xl sm:text-3xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                        {fmt(calc.hclVolumeMl, 2)} mL
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        Acidic Tris-H⁺ fraction: {fmt(calc.fracAcid * 100, 1)}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#FFF7ED] border border-orange-200 p-4">
                      <span className="block text-[11px] font-semibold text-[#EA580C]">
                        Weigh Tris Base (121.14 g/mol)
                      </span>
                      <span className="block text-2xl sm:text-3xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                        {fmt(calc.dualTrisBaseG, 3)} g
                      </span>
                      <span className="block text-[11px] text-slate-600 mt-0.5 tabular-nums">
                        {fmt(calc.molesBase * 1000, 2)} mmol ({fmt(calc.fracBase * 100, 1)}% base)
                      </span>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                      <span className="block text-[11px] font-semibold text-slate-600">
                        Weigh Tris-HCl Salt (157.60 g/mol)
                      </span>
                      <span className="block text-2xl sm:text-3xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                        {fmt(calc.dualTrisHclG, 3)} g
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        {fmt(calc.molesAcid * 1000, 2)} mmol ({fmt(calc.fracAcid * 100, 1)}% acid)
                      </span>
                    </div>
                  </div>
                )}

                {/* Henderson-Hasselbalch Step-by-Step Output */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Beaker className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Henderson-Hasselbalch Step-by-Step Derivation</span>
                  </h3>
                  <ol className="space-y-1.5 text-xs font-mono text-slate-700 tabular-nums">
                    <li>
                      1. Temperature-adjusted pKa ({temperatureC} °C) = 8.06 − 0.028({temperatureC} −
                      25) = <strong className="text-slate-900">{fmt(calc.pKa, 2)}</strong>
                    </li>
                    <li>
                      2. [Tris Base] / [Tris-H⁺] = 10^(pH − pKa) = 10^({fmt(calc.pH, 2)} −{' '}
                      {fmt(calc.pKa, 2)}) ={' '}
                      <strong className="text-[#EA580C]">{fmt(calc.ratioBaseToAcid, 3)}</strong>
                    </li>
                    <li>
                      3. Base fraction = R / (1 + R) ={' '}
                      <strong className="text-slate-900">{fmt(calc.fracBase * 100, 1)}%</strong> ·
                      Conjugate Acid fraction ={' '}
                      <strong className="text-slate-900">{fmt(calc.fracAcid * 100, 1)}%</strong>
                    </li>
                    <li>
                      4. Total buffer moles = {fmt(calc.molarityM, 4)} mol/L ×{' '}
                      {fmt(calc.volumeL, 3)} L ={' '}
                      <strong className="text-slate-900">{fmt(calc.totalMoles, 4)} mol</strong> (
                      {fmt(calc.molesBase, 4)} mol base + {fmt(calc.molesAcid, 4)} mol acid)
                    </li>
                  </ol>
                </div>

                {/* Bench Lab Prep Protocol */}
                <div className="rounded-xl border border-slate-200 bg-[#F9FAFB] p-4 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Step-by-Step Wet-Lab Prep Recipe</span>
                  </h3>
                  <ol className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-decimal list-inside">
                    <li>
                      Add approximately <strong>{fmt(calc.volumeMl * 0.8, 0)} mL</strong> of
                      deionized water (ddH₂O) to a clean beaker with a magnetic stir bar.
                    </li>
                    {prepMethod === 'tris-base-hcl' ? (
                      <>
                        <li>
                          Dissolve <strong>{fmt(calc.totalTrisBaseOnlyG, 3)} g</strong> of Tris base
                          completely in the water.
                        </li>
                        <li>
                          Using a calibrated pH meter at <strong>{temperatureC} °C</strong>, slowly
                          add approximately <strong>{fmt(calc.hclVolumeMl, 2)} mL</strong> of{' '}
                          {hclNormality} M HCl dropwise until the solution stabilizes at{' '}
                          <strong>pH {fmt(calc.pH, 2)}</strong>.
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          Dissolve <strong>{fmt(calc.dualTrisBaseG, 3)} g</strong> of Tris base and{' '}
                          <strong>{fmt(calc.dualTrisHclG, 3)} g</strong> of Tris-HCl completely.
                        </li>
                        <li>
                          Verify final pH at <strong>{temperatureC} °C</strong> with a calibrated pH
                          electrode (adjust minimally with HCl or NaOH if needed).
                        </li>
                      </>
                    )}
                    <li>
                      Transfer to a graduated cylinder or volumetric flask and bring total volume to
                      exactly <strong>{fmt(calc.volumeMl, 1)} mL</strong> with ddH₂O. Filter-sterilize
                      (0.22 µm) or autoclave as required.
                    </li>
                  </ol>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Related Tools Internal Linking Row */}
      <div className="bg-[#FFF7ED] border border-orange-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-base sm:text-lg font-display font-bold text-slate-900">
            Explore Related Buffer &amp; Solution Calculators
          </h2>
          <p className="text-xs sm:text-sm text-slate-700">
            Need general weak-acid ICE pH calculations, molarity-to-ppm conversions, or equivalent
            concentration? Open a companion chemistry calculator below.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="/tools/chemistry/ph-buffer-calculator"
            onClick={(e) => handleLink(e, 'tools/chemistry/ph-buffer-calculator')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
          >
            <span>pH &amp; Buffer Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="/tools/chemistry/solution-concentration-converter"
            onClick={(e) => handleLink(e, 'tools/chemistry/solution-concentration-converter')}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-800 transition-colors"
          >
            <span>Solution Concentration Converter</span>
          </a>
          <a
            href="/tools/chemistry/molarity-to-ppm-calculator"
            onClick={(e) => handleLink(e, 'tools/chemistry/molarity-to-ppm-calculator')}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-800 transition-colors"
          >
            <span>Molarity to ppm</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default TrisBufferCalculatorPage;
