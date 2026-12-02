import React from 'react';
import { evalRa, evalSae, evalSaR } from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { SpectrumChartSvg } from '../visuals/SpectrumChartSvg';
import { Ek4APushoverSvg } from '../visuals/Ek4APushoverSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step2Spectrum: React.FC<StepProps> = ({ result, lang }) => {
  const isTr = lang === 'tr';
  const dd2 = result.hazard.dd2;
  const sys = result.classification.system;
  const I = result.classification.I;
  const tp = result.seismicX.tpBaseShear;
  const raVal = evalRa(tp, result.seismicX.rEffective, sys.D, I, dd2.tb);
  const saeVal = evalSae(tp, dd2);
  const saRVal = evalSaR(tp, dd2, result.seismicX.rEffective, sys.D, I);

  return (
    <>
      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">TA / TB / TL</div>
          <div className="kpi-value" style={{ fontSize: 16 }}>
            {dd2.ta.toFixed(3)} / {dd2.tb.toFixed(3)} / {dd2.tl.toFixed(1)} s
          </div>
          <div className="kpi-sub">{isTr ? 'Köşe periyotları (Denk. 2.3)' : 'Corner periods (Eq. 2.3)'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Sae(Tp,X)</div>
          <div className="kpi-value" style={{ color: 'var(--accent-strong)' }}>
            {saeVal.toFixed(3)} g
          </div>
          <div className="kpi-sub">{isTr ? 'Elastik spektral ivme' : 'Elastic spectral accel.'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Ra(Tp,X)</div>
          <div className="kpi-value" style={{ color: 'var(--warn)' }}>
            {raVal.toFixed(2)}
          </div>
          <div className="kpi-sub">R_eff={result.seismicX.rEffective.toFixed(2)}, D={sys.D}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">SaR(Tp,X)</div>
          <div className="kpi-value" style={{ color: 'var(--pass)' }}>
            {saRVal.toFixed(3)} g
          </div>
          <div className="kpi-sub">{isTr ? 'Azaltılmış tasarım ivmesi' : 'Reduced design accel.'}</div>
        </div>
      </div>

      <SpectrumChartSvg
        hazard={result.hazard}
        R={result.seismicX.rEffective}
        D={sys.D}
        I={I}
        tpX={result.seismicX.tpRayleigh}
        tpY={result.seismicY.tpRayleigh}
        lang={lang}
      />

      <div className="grid-2">
        <Ek4APushoverSvg R={result.seismicX.rEffective} D={sys.D} I={I} lang={lang} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <FormulaCard
            clause={isTr ? '§2.3.4.1 Denk.(2.2–2.3)' : '§2.3.4.1 Eq.(2.2–2.3)'}
            title={isTr ? 'Köşe Periyotları & Yatay Elastik Spektrum' : 'Corner Periods & Elastic Spectrum'}
            symbolicTex="T_A = 0.2\frac{S_{D1}}{S_{DS}}, \quad T_B = \frac{S_{D1}}{S_{DS}}, \quad T_L = 6.0\text{ s}"
            substitutedTex={`T_A = ${dd2.ta.toFixed(3)}\\text{ s}, \\quad T_B = ${dd2.tb.toFixed(3)}\\text{ s}, \\quad S_{ae}(${tp.toFixed(2)}) = ${saeVal.toFixed(3)}g`}
            resultText={`Sae = ${saeVal.toFixed(3)} g`}
            lang={lang}
          />
          <FormulaCard
            clause={isTr ? '§4.1.2 Denk.(4.1) & §4.4.1' : '§4.1.2 Eq.(4.1) & §4.4.1'}
            title={isTr ? 'Deprem Yükü Azaltma Katsayısı Ra(T) & SaR(T)' : 'Reduction Factor Ra(T) & Reduced SaR(T)'}
            symbolicTex="R_a(T) = \begin{cases} R/I & T > T_B \\ D + \left(\frac{R}{I}-D\right)\frac{T}{T_B} & T \le T_B \end{cases}"
            substitutedTex={`S_{aR}(${tp.toFixed(2)}) = \\frac{${saeVal.toFixed(3)}}{${raVal.toFixed(2)}} = ${saRVal.toFixed(3)}g`}
            resultText={`SaR = ${saRVal.toFixed(3)} g`}
            whyText={
              isTr
                ? 'Taşıyıcı sistemin sünek davranışı ve dayanım fazlalığı sayesinde elastik deprem kuvvetleri Ra(T) ile azaltılır.'
                : 'Ductility (μk) and overstrength (D) allow reducing elastic demand by Ra(T), while keeping short-period structures safe.'
            }
            lang={lang}
          />
        </div>
      </div>
    </>
  );
};
