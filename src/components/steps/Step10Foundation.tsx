import React from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { FoundationSvg } from '../visuals/FoundationSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step10Foundation: React.FC<StepProps> = ({ input, onChange, result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const fdn = result.foundation;

  return (
    <>
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Radye Temel & Zemin Parametreleri (§16.7–16.8)' : 'Mat Foundation & Soil Parameters (§16.7–16.8)'}</span>
        </div>
        <div className="grid-4">
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Radye Kalınlığı (hf)' : 'Mat Thickness (hf)'}</span>
              <span className="field-val">{input.matThickness.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={0.40}
              max={1.40}
              step={0.05}
              value={input.matThickness}
              onChange={(e) => onChange({ ...input, matThickness: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Ampatman Payı' : 'Mat Extension'}</span>
              <span className="field-val">{input.matExtension.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.0}
              max={2.5}
              step={0.1}
              value={input.matExtension}
              onChange={(e) => onChange({ ...input, matExtension: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Yeraltı Su Seviyesi (YASS)' : 'Groundwater Depth'}</span>
              <span className="field-val">{input.groundwaterDepth.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={15.0}
              step={0.5}
              value={input.groundwaterDepth}
              onChange={(e) => onChange({ ...input, groundwaterDepth: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <div className="field-row">
              <span>SPT N1,60</span>
              <span className="field-val">{input.sptN160}</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={1}
              value={input.sptN160}
              onChange={(e) => onChange({ ...input, sptN160: Number(e.target.value) })}
            />
          </label>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Maks. Taban Basıncı (qmax)' : 'Max Bearing (qmax)'}</div>
          <div className="kpi-value" style={{ color: fdn.qMax <= fdn.qtDesign ? 'var(--pass)' : 'var(--fail)' }}>
            {fdn.qMax.toFixed(1)} kPa
          </div>
          <div className="kpi-sub">qt = qk / 1.4 = {fdn.qtDesign.toFixed(1)} kPa</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Kayma Kapasitesi' : 'Sliding Capacity'}</div>
          <div className="kpi-value" style={{ color: fdn.vteBase <= fdn.slidingCapacity ? 'var(--pass)' : 'var(--fail)' }}>
            {fdn.slidingCapacity.toFixed(0)} kN
          </div>
          <div className="kpi-sub">VtE = {fdn.vteBase.toFixed(0)} kN</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Zımbalama (Vpd / Vpr)' : 'Punching (Vpd / Vpr)'}</div>
          <div className="kpi-value" style={{ color: fdn.vpdPunch <= fdn.vprPunch ? 'var(--pass)' : 'var(--fail)' }}>
            {fdn.vpdPunch.toFixed(0)} / {fdn.vprPunch.toFixed(0)} kN
          </div>
          <div className="kpi-sub">up = {fdn.upPunch.toFixed(2)} m</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Sıvılaşma (§16.6)' : 'Liquefaction (§16.6)'}</div>
          <div className="kpi-value" style={{ color: !fdn.liquefactionRequired || fdn.liquefactionFS >= 1.1 ? 'var(--pass)' : 'var(--fail)' }}>
            {fdn.liquefactionRequired ? `FS = ${fdn.liquefactionFS.toFixed(2)}` : (isTr ? 'Risk Yok' : 'Low Risk')}
          </div>
          <div className="kpi-sub">{isTr ? 'Sınır FS ≥ 1.10' : 'Limit FS ≥ 1.10'}</div>
        </div>
      </div>

      <FoundationSvg fdn={fdn} gwDepth={input.groundwaterDepth} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause="§16.8.3 Denk.(16.6–16.7)"
          title={isTr ? 'Yüzeysel Temel Taşıma Gücü Kontrolü' : 'Shallow Foundation Bearing Safety'}
          symbolicTex="q_{\max} = \frac{N_f}{A_f} + \frac{M_f}{W_{fx}} \le q_t = \frac{q_k}{\gamma_{Rv}} \quad (\gamma_{Rv}=1.4)"
          substitutedTex={`q_{\\max} = ${fdn.qMax.toFixed(1)}\\text{ kPa} \\le q_t = \\frac{${fdn.qkChar.toFixed(0)}}{1.4} = ${fdn.qtDesign.toFixed(1)}\\text{ kPa}`}
          resultText={fdn.qMax <= fdn.qtDesign ? t.pass : t.fail}
          status={fdn.qMax <= fdn.qtDesign ? 'pass' : 'fail'}
          lang={lang}
        />
        <FormulaCard
          clause="§16.8.4 Denk.(16.9–16.10)"
          title={isTr ? 'Temel Yatayda Kayma Güvenliği' : 'Horizontal Sliding Safety'}
          symbolicTex="V_{th} \le R_{th} + 0.3\,R_{pt}, \qquad R_{th} = \frac{P_{tv}\tan\delta}{\gamma_{Rh}} \quad (\tan\delta=0.6,\;\gamma_{Rh}=1.1)"
          substitutedTex={`V_{tE} = ${fdn.vteBase.toFixed(0)}\\text{ kN} \\le ${fdn.rthFriction.toFixed(0)} + 0.3(${fdn.rptPassive.toFixed(0)}) = ${fdn.slidingCapacity.toFixed(0)}\\text{ kN}`}
          resultText={fdn.vteBase <= fdn.slidingCapacity ? t.pass : t.fail}
          status={fdn.vteBase <= fdn.slidingCapacity ? 'pass' : 'fail'}
          lang={lang}
        />
      </div>

      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Bölüm 16 & TS 500 Temel Kontrolleri' : 'Chapter 16 & TS 500 Foundation Checks'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Madde' : 'Clause'}</th>
              <th>{isTr ? 'Kontrol' : 'Check'}</th>
              <th>{isTr ? 'Mevcut' : 'Actual'}</th>
              <th>{isTr ? 'Sınır' : 'Limit'}</th>
              <th>{isTr ? 'Durum' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {fdn.checks.map((chk) => (
              <tr key={chk.id}>
                <td><span className="badge badge-clause">{chk.clause}</span></td>
                <td>{isTr ? chk.titleTr : chk.titleEn}</td>
                <td className="mono">{isTr ? (chk.actualTr ?? chk.actual) : chk.actual}</td>
                <td className="mono">{chk.limit}</td>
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
