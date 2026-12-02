import React from 'react';
import {
  F1_BREAKPOINTS,
  F1_TABLE,
  FS_BREAKPOINTS,
  FS_TABLE,
  SOIL_PROFILES,
} from '../../engine';
import type { BuildingInput, SoilClass, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { TurkeySeismicMap } from '../visuals/TurkeySeismicMap';
import { SoilStratigraphySvg } from '../visuals/SoilStratigraphySvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step1Hazard: React.FC<StepProps> = ({ input, onChange, result, lang }) => {
  const isTr = lang === 'tr';
  const dd2 = result.hazard.dd2;
  const profile = SOIL_PROFILES[input.soilClass];

  const handleSelectLoc = (id: string) => {
    onChange({ ...input, locationId: id, customDD2: undefined, customDD3: undefined });
  };

  return (
    <>
      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'DD-2 (475 yıl) Ss / S1' : 'DD-2 (475 yr) Ss / S1'}</div>
          <div className="kpi-value">
            {dd2.ss.toFixed(3)} / {dd2.s1.toFixed(3)}
          </div>
          <div className="kpi-sub">{result.location.name}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Zemin Katsayıları (Fs / F1)' : 'Site Factors (Fs / F1)'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {dd2.fs.value.toFixed(3)} / {dd2.f1.value.toFixed(3)}
          </div>
          <div className="kpi-sub">{isTr ? `Sınıf ${input.soilClass}` : `Class ${input.soilClass}`}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'SDS (Denk. 2.1)' : 'SDS (Eq. 2.1)'}</div>
          <div className="kpi-value" style={{ color: 'var(--accent-strong)' }}>
            {dd2.sds.toFixed(3)} g
          </div>
          <div className="kpi-sub">{isTr ? 'Kısa periyot tasarım ivmesi' : 'Short-period design accel.'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'SD1 (Denk. 2.1)' : 'SD1 (Eq. 2.1)'}</div>
          <div className="kpi-value" style={{ color: 'var(--accent-strong)' }}>
            {dd2.sd1.toFixed(3)} g
          </div>
          <div className="kpi-sub">{isTr ? '1.0 s tasarım ivmesi' : '1.0-sec design accel.'}</div>
        </div>
      </div>

      <div className="grid-2">
        <TurkeySeismicMap selectedId={input.locationId} onSelectLocation={handleSelectLoc} lang={lang} />
        <SoilStratigraphySvg soilClass={input.soilClass} dd2={dd2} lang={lang} />
      </div>

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? '§2.3.2.2 Denk.(2.1)' : '§2.3.2.2 Eq.(2.1)'}
          title={isTr ? 'Kısa Periyot Tasarım Spektral İvme Katsayısı (SDS)' : 'Short-Period Design Spectral Accel. (SDS)'}
          symbolicTex="S_{DS} = S_S \cdot F_S"
          substitutedTex={`S_{DS} = ${dd2.ss.toFixed(3)} \\times ${dd2.fs.value.toFixed(3)} = ${dd2.sds.toFixed(3)}`}
          resultText={`SDS = ${dd2.sds.toFixed(3)} g`}
          whyText={
            isTr
              ? 'AFAD harita değerleri referans kaya (Vs30 = 760 m/s) içindir. Tablo 2.1 yerel zemin büyütmesini veya sönümünü yansıtır.'
              : 'AFAD map values assume reference rock (Vs30 = 760 m/s). Table 2.1 scales shaking for local soil stiffness and nonlinear damping.'
          }
          lang={lang}
        />
        <FormulaCard
          clause={isTr ? '§2.3.2.2 Denk.(2.1)' : '§2.3.2.2 Eq.(2.1)'}
          title={isTr ? '1.0 s Periyot Tasarım Spektral İvme Katsayısı (SD1)' : '1.0-sec Design Spectral Accel. (SD1)'}
          symbolicTex="S_{D1} = S_1 \cdot F_1"
          substitutedTex={`S_{D1} = ${dd2.s1.toFixed(3)} \\times ${dd2.f1.value.toFixed(3)} = ${dd2.sd1.toFixed(3)}`}
          resultText={`SD1 = ${dd2.sd1.toFixed(3)} g`}
          whyText={
            isTr
              ? 'Yumuşak zeminler (ZD, ZE) uzun periyot dalgalarını F1 ile 2–4 katına kadar büyütür; bu durum köşe periyodu TB’yi uzatır.'
              : 'Soft soils (ZD, ZE) strongly amplify 1.0-second waves via F1, elongating corner period TB and increasing drift demands.'
          }
          lang={lang}
        />
      </div>

      {/* Live Highlighted Table 2.1 & 2.2 */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            <span>Tablo 2.1 — Fs ({isTr ? 'Doğrusal Enterpolasyon' : 'Linear Interpolation'})</span>
            <span className="badge badge-clause">Ss = {dd2.ss.toFixed(3)}</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Zemin</th>
                {FS_BREAKPOINTS.map((bp) => (
                  <th key={bp} className="num">
                    {bp.toFixed(2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(['ZA', 'ZB', 'ZC', 'ZD', 'ZE'] as Exclude<SoilClass, 'ZF'>[]).map((sc) => {
                const isRow = sc === input.soilClass;
                return (
                  <tr key={sc} className={isRow ? 'highlight-row' : undefined}>
                    <td className="mono" style={{ fontWeight: isRow ? 700 : 400 }}>{sc}</td>
                    {FS_TABLE[sc].map((val, idx) => {
                      const bp = FS_BREAKPOINTS[idx];
                      const isBracket = isRow && (bp === dd2.fs.lowerKey || bp === dd2.fs.upperKey);
                      return (
                        <td key={bp} className={`num ${isBracket ? 'highlight-cell' : ''}`}>
                          {val.toFixed(1)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
            {isTr ? profile.nameTr : profile.nameEn} · <strong className="mono">Fs = {dd2.fs.value.toFixed(3)}</strong>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Tablo 2.2 — F1 ({isTr ? 'Doğrusal Enterpolasyon' : 'Linear Interpolation'})</span>
            <span className="badge badge-clause">S1 = {dd2.s1.toFixed(3)}</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Zemin</th>
                {F1_BREAKPOINTS.map((bp) => (
                  <th key={bp} className="num">
                    {bp.toFixed(2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(['ZA', 'ZB', 'ZC', 'ZD', 'ZE'] as Exclude<SoilClass, 'ZF'>[]).map((sc) => {
                const isRow = sc === input.soilClass;
                return (
                  <tr key={sc} className={isRow ? 'highlight-row' : undefined}>
                    <td className="mono" style={{ fontWeight: isRow ? 700 : 400 }}>{sc}</td>
                    {F1_TABLE[sc].map((val, idx) => {
                      const bp = F1_BREAKPOINTS[idx];
                      const isBracket = isRow && (bp === dd2.f1.lowerKey || bp === dd2.f1.upperKey);
                      return (
                        <td key={bp} className={`num ${isBracket ? 'highlight-cell' : ''}`}>
                          {val.toFixed(1)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
            {isTr ? 'Seçilen F1' : 'Interpolated F1'}: <strong className="mono">F1 = {dd2.f1.value.toFixed(3)}</strong>
          </div>
        </div>
      </div>
    </>
  );
};
