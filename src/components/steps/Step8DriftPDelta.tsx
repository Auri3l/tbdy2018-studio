import React from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { DriftPDeltaSvg } from '../visuals/DriftPDeltaSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step8DriftPDelta: React.FC<StepProps> = ({ input, onChange, result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const dp = result.driftPDelta;
  const maxDrift = Math.max(dp.maxDriftX, dp.maxDriftY);
  const maxTheta = Math.max(dp.maxThetaX, dp.maxThetaY);

  return (
    <>
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          borderColor: 'var(--cyan)',
        }}
      >
        <div style={{ fontSize: 12.5 }}>
          <strong style={{ color: 'var(--cyan)' }}>§4.9.1.1:</strong>{' '}
          {isTr
            ? 'Göreli kat ötelemesi hesabında 1.4·TpA periyot üst sınırı ve 0.04·mt·I·SDS·g minimum taban kesme kuvveti uygulanmaz.'
            : 'Drift calculation omits BOTH the 1.4·TpA period cap and the 0.04·mt·I·SDS·g minimum base shear floor.'}
        </div>
        <div className="subtabs">
          <button
            type="button"
            className={`subtab ${input.infillType === 'rigid' ? 'active' : ''}`}
            onClick={() => onChange({ ...input, infillType: 'rigid' })}
          >
            {isTr ? 'Bitişik Dolgu (0.008κ)' : 'Rigid Infill (0.008κ)'}
          </button>
          <button
            type="button"
            className={`subtab ${input.infillType === 'flexible_joint' ? 'active' : ''}`}
            onClick={() => onChange({ ...input, infillType: 'flexible_joint' })}
          >
            {isTr ? 'Esnek Derzli (0.016κ)' : 'Flexible Joint (0.016κ)'}
          </button>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">λ = Sae,DD-3 / Sae,DD-2</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {dp.lambdaX.toFixed(3)} / {dp.lambdaY.toFixed(3)}
          </div>
          <div className="kpi-sub">{isTr ? 'κ = 1.0 (Betonarme)' : 'κ = 1.0 (RC)'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Maks. Göreli Öteleme' : 'Max Drift Ratio'}</div>
          <div
            className="kpi-value"
            style={{ color: maxDrift <= dp.driftLimit ? 'var(--pass)' : 'var(--fail)' }}
          >
            {(maxDrift * 100).toFixed(3)}%
          </div>
          <div className="kpi-sub">{isTr ? 'Sınır' : 'Limit'} ≤ {(dp.driftLimit * 100).toFixed(2)}%</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">P-Delta θ_II,max</div>
          <div
            className="kpi-value"
            style={{ color: maxTheta <= dp.thetaLimit ? 'var(--pass)' : 'var(--warn)' }}
          >
            {maxTheta.toFixed(4)}
          </div>
          <div className="kpi-sub">{isTr ? 'Sınır' : 'Limit'} ≤ {dp.thetaLimit.toFixed(4)}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Deprem Derzi (§4.9.3)' : 'Seismic Joint (§4.9.3)'}</div>
          <div className="kpi-value">{dp.seismicJointRequiredMm.toFixed(0)} mm</div>
          <div className="kpi-sub">{isTr ? 'Min. Yönetmelik' : 'Min Code'} = {dp.seismicJointMinCodeMm} mm</div>
        </div>
      </div>

      <DriftPDeltaSvg driftPDelta={dp} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? '§4.9.1.2–3 Denk.(4.33–4.34)' : '§4.9.1.2–3 Eq.(4.33–4.34)'}
          title={isTr ? 'Etkin Göreli Kat Ötelemesi Sınırlandırılması' : 'Effective Interstory Drift Limit'}
          symbolicTex={`\\delta_i = \\frac{R}{I}\\Delta_i, \\qquad \\lambda\\frac{\\delta_{i,\\max}}{h_i} \\le 0.008\\,\\kappa \\;\\text{(${isTr ? 'veya' : 'or'} } 0.016\\,\\kappa\\text{)}`}
          substitutedTex={`\\lambda = ${dp.lambdaX.toFixed(3)}, \\quad \\max\\left(\\lambda\\frac{\\delta_{i,\\max}}{h_i}\\right) = ${(maxDrift * 100).toFixed(3)}\\% \\le ${(dp.driftLimit * 100).toFixed(2)}\\%`}
          resultText={maxDrift <= dp.driftLimit ? t.pass : t.fail}
          status={maxDrift <= dp.driftLimit ? 'pass' : 'fail'}
          lang={lang}
        />
        <FormulaCard
          clause={isTr ? '§4.9.2.1–2 Denk.(4.35–4.36)' : '§4.9.2.1–2 Eq.(4.35–4.36)'}
          title={isTr ? 'İkinci Mertebe Gösterge Değeri (P-Delta)' : 'Second-Order P-Delta Indicator'}
          symbolicTex="\theta_{II,i} = \frac{(\Delta_i)_{\text{ort}} \sum_{k=i}^N w_k}{V_i \, h_i} \le 0.12\,\frac{D}{C_h R}"
          substitutedTex={`\\theta_{II,\\max} = ${maxTheta.toFixed(4)} \\le ${dp.thetaLimit.toFixed(4)} \\quad (C_h = 0.5)`}
          resultText={maxTheta <= dp.thetaLimit ? t.pass : `βII = ${Math.max(dp.betaII_X, dp.betaII_Y).toFixed(2)}`}
          status={maxTheta <= dp.thetaLimit ? 'pass' : 'warn'}
          lang={lang}
        />
      </div>

      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Kat Bazlı Öteleme ve P-Delta Tablosu' : 'Story-by-Story Drift & P-Delta Table'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{t.story}</th>
              <th className="num">hi [m]</th>
              <th className="num">Δ_X [mm]</th>
              <th className="num">δ_eff,X [mm]</th>
              <th className="num">{isTr ? 'Öteleme X [%]' : 'Drift X [%]'}</th>
              <th className="num">{isTr ? 'Öteleme Y [%]' : 'Drift Y [%]'}</th>
              <th className="num">θ_II,X</th>
              <th className="num">θ_II,Y</th>
            </tr>
          </thead>
          <tbody>
            {[...dp.rows].reverse().map((r) => (
              <tr key={r.story}>
                <td className="mono">{r.story}</td>
                <td className="num">{r.hi.toFixed(2)}</td>
                <td className="num">{(r.deltaReducedX * 1000).toFixed(2)}</td>
                <td className="num">{(r.deltaEffX * 1000).toFixed(1)}</td>
                <td className="num" style={{ color: r.driftRatioX > dp.driftLimit ? 'var(--fail)' : 'var(--pass)', fontWeight: 700 }}>
                  {(r.driftRatioX * 100).toFixed(3)}%
                </td>
                <td className="num" style={{ color: r.driftRatioY > dp.driftLimit ? 'var(--fail)' : 'var(--pass)', fontWeight: 700 }}>
                  {(r.driftRatioY * 100).toFixed(3)}%
                </td>
                <td className="num">{r.thetaII_X.toFixed(4)}</td>
                <td className="num">{r.thetaII_Y.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
