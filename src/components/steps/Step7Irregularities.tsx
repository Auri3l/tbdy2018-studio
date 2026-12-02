import React from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { IrregularityVisualsSvg } from '../visuals/IrregularityVisualsSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step7Irregularities: React.FC<StepProps> = ({ input, onChange, result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const irr = result.irregularities;

  return (
    <>
      {/* Inline Interactive Experimentation Controls */}
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Etkileşimli Düzensizlik Deneyleri' : 'Interactive Irregularity Controls'}</span>
        </div>
        <div className="grid-4">
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Perde Asimetrisi (A1)' : 'Wall Asymmetry (A1)'}</span>
              <span className="field-val">{(input.wallAsymmetryRatio * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.60}
              step={0.05}
              value={input.wallAsymmetryRatio}
              onChange={(e) => onChange({ ...input, wallAsymmetryRatio: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Döşeme Boşluğu Ab/A (A2)' : 'Slab Opening Ab/A (A2)'}</span>
              <span className="field-val">{(input.slabOpeningRatio * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.45}
              step={0.03}
              value={input.slabOpeningRatio}
              onChange={(e) => onChange({ ...input, slabOpeningRatio: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Plan Çıkıntısı a/L (A3)' : 'Plan Projection a/L (A3)'}</span>
              <span className="field-val">{(input.planProjectionRatio * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.35}
              step={0.05}
              value={input.planProjectionRatio}
              onChange={(e) => onChange({ ...input, planProjectionRatio: Number(e.target.value) })}
            />
          </label>
          <label className="field" style={{ justifyContent: 'center' }}>
            <div className="field-row">
              <span>{isTr ? 'B3 Düşey Süreksizlik' : 'B3 Discontinuity'}</span>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${input.hasVerticalDiscontinuityB3 ? 'btn-primary' : ''}`}
              onClick={() =>
                onChange({ ...input, hasVerticalDiscontinuityB3: !input.hasVerticalDiscontinuityB3 })
              }
            >
              {input.hasVerticalDiscontinuityB3
                ? isTr ? 'Mevcut (Yasaklı)' : 'Present (Prohibited)'
                : isTr ? 'Yok (Sürekli)' : 'None (Continuous)'}
            </button>
          </label>
        </div>
      </div>

      <IrregularityVisualsSvg input={input} irr={irr} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? 'Tablo 3.6 & §4.7.4 Denk.(4.29)' : 'Tablo 3.6 & §4.7.4 Eq.(4.29)'}
          title={isTr ? 'A1 Burulma Katsayısı & Ek Dışmerkezlik Büyütmesi' : 'A1 Torsion Coefficient & Eccentricity Amplification'}
          symbolicTex="\eta_{bi} = \frac{(\Delta_i)_{\max}}{(\Delta_i)_{\text{ort}}} > 1.2 \implies D_{bi} = \left(\frac{\eta_{bi}}{1.2}\right)^2"
          substitutedTex={`\\eta_{bi,\\max} = ${irr.maxEtaB.toFixed(2)}, \\qquad D_{bi} = ${irr.rows[0].dbi_X.toFixed(2)}`}
          resultText={`ηbi = ${irr.maxEtaB.toFixed(2)}`}
          status={irr.a1RequiresModal ? 'fail' : irr.hasA1 ? 'warn' : 'pass'}
          lang={lang}
        />
        <FormulaCard
          clause="Tablo 3.6 & §3.6.2.3"
          title={isTr ? 'B1 Zayıf Kat Etkili Kesme Alanı Oranı' : 'B1 Weak Story Effective Shear Area Ratio'}
          symbolicTex="\eta_{ci} = \frac{(\sum A_e)_i}{(\sum A_e)_{i+1}}, \qquad A_e = A_w + A_g + 0.15 A_k"
          substitutedTex={`\\eta_{ci,\\min} = ${irr.minEtaC.toFixed(2)} \\quad (\\text{${isTr ? 'Sınır' : 'Limit'} } \\ge 0.80)`}
          resultText={`ηci,min = ${irr.minEtaC.toFixed(2)}`}
          status={irr.b1HardFail ? 'fail' : irr.hasB1 ? 'warn' : 'pass'}
          lang={lang}
        />
      </div>

      {/* Checks Table */}
      <div className="card">
        <div className="card-title">
          <span>Tablo 3.6 — {isTr ? 'A1–B3 Düzensizlik Denetim Özeti' : 'A1–B3 Irregularity Audit'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Madde' : 'Clause'}</th>
              <th>{isTr ? 'Düzensizlik Türü' : 'Irregularity Type'}</th>
              <th>{isTr ? 'Mevcut' : 'Actual'}</th>
              <th>{isTr ? 'Sınır' : 'Limit'}</th>
              <th>{isTr ? 'Durum' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {irr.checks.map((chk) => (
              <tr key={chk.id}>
                <td><span className="badge badge-clause">{isTr ? (chk.clauseTr ?? chk.clause) : chk.clause}</span></td>
                <td>{isTr ? chk.titleTr : chk.titleEn}</td>
                <td className="mono">{isTr ? (chk.actualTr ?? chk.actual) : chk.actual}</td>
                <td className="mono">{isTr ? (chk.limitTr ?? chk.limit) : chk.limit}</td>
                <td>
                  <span className={`badge badge-${chk.status}`}>
                    {chk.status === 'pass' ? t.pass : chk.status === 'warn' ? t.warn : t.fail}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
