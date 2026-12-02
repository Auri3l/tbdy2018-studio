import React, { useState } from 'react';
import { STRUCTURAL_SYSTEMS } from '../../engine';
import type { BuildingInput, ComplianceCheck, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { RcDetailingSvg } from '../visuals/RcDetailingSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step9RcDetailing: React.FC<StepProps> = ({ input, onChange, result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const hasWalls = STRUCTURAL_SYSTEMS[input.systemId].hasWalls;
  const [tab, setTab] = useState<'column' | 'beam' | 'joint' | 'wall'>('column');
  const rc = result.rcDetailing;

  const activeTab = !hasWalls && tab === 'wall' ? 'column' : tab;

  const renderChecksTable = (checks: ComplianceCheck[]) => (
    <div className="card">
      <div className="card-title">
        <span>{isTr ? 'Bölüm 7 Kapasite & Donatı Kontrolleri' : 'Chapter 7 Capacity & Detailing Checks'}</span>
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
          {checks.map((chk) => (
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
  );

  return (
    <>
      <div className="subtabs">
        <button type="button" className={`subtab ${activeTab === 'column' ? 'active' : ''}`} onClick={() => setTab('column')}>
          {isTr ? 'Kolon (§7.3)' : 'Column (§7.3)'}
        </button>
        <button type="button" className={`subtab ${activeTab === 'beam' ? 'active' : ''}`} onClick={() => setTab('beam')}>
          {isTr ? 'Kiriş (§7.4)' : 'Beam (§7.4)'}
        </button>
        <button type="button" className={`subtab ${activeTab === 'joint' ? 'active' : ''}`} onClick={() => setTab('joint')}>
          {isTr ? 'Birleşim (§7.5)' : 'Joint (§7.5)'}
        </button>
        {hasWalls && (
          <button type="button" className={`subtab ${activeTab === 'wall' ? 'active' : ''}`} onClick={() => setTab('wall')}>
            {isTr ? 'Perde (§7.6)' : 'Shear Wall (§7.6)'}
          </button>
        )}
      </div>

      <RcDetailingSvg tab={activeTab} input={input} rc={rc} lang={lang} />

      {activeTab === 'column' && (
        <>
          <div className="card">
            <div className="grid-3">
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Boyuna Donatı Adedi' : 'Longitudinal Bars'}</span>
                  <span className="field-val">{input.colLongBarCount}φ{input.colLongBarDia}</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={20}
                  step={2}
                  value={input.colLongBarCount}
                  onChange={(e) => onChange({ ...input, colLongBarCount: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Sarılma Etriye Aralığı' : 'Confinement Stirrup Spacing'}</span>
                  <span className="field-val">φ{input.colStirrupDia}/{input.colStirrupSpacing} mm</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={180}
                  step={10}
                  value={input.colStirrupSpacing}
                  onChange={(e) => onChange({ ...input, colStirrupSpacing: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Etriye Kol Sayısı' : 'Stirrup Legs'}</span>
                  <span className="field-val">{input.colStirrupLegs}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={input.colStirrupLegs}
                  onChange={(e) => onChange({ ...input, colStirrupLegs: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>

          <div className="grid-2">
            <FormulaCard
              clause={isTr ? '§7.3.4.1 Denk.(7.1)' : '§7.3.4.1 Eq.(7.1)'}
              title={isTr ? 'Kolon Sarılma Bölgesi Enine Donatısı (Ash)' : 'Column Confinement Steel (Ash)'}
              symbolicTex="A_{sh} \ge \max\!\left[0.30\,s\,b_k\left(\frac{A_c}{A_{ck}}-1\right)\frac{f_{ck}}{f_{ywk}},\;\; 0.075\,s\,b_k\frac{f_{ck}}{f_{ywk}}\right]"
              substitutedTex={`A_{sh,\\text{${isTr ? 'mevcut' : 'prov'}}} = ${rc.column.ashProvided.toFixed(0)}\\text{ mm}^2 \\;\\text{${isTr ? 'vs' : 'vs'}}\\; A_{sh,\\text{${isTr ? 'gerekli' : 'req'}}} = ${rc.column.ashRequired.toFixed(0)}\\text{ mm}^2`}
              resultText={`Ash = ${rc.column.ashProvided.toFixed(0)} mm²`}
              status={rc.column.ashProvided >= rc.column.ashRequired ? 'pass' : 'fail'}
              lang={lang}
            />
            <FormulaCard
              clause={isTr ? '§7.3.5.1 Denk.(7.3)' : '§7.3.5.1 Eq.(7.3)'}
              title={isTr ? 'Güçlü Kolon / Zayıf Kiriş Kontrolü' : 'Strong-Column / Weak-Beam Check'}
              symbolicTex="(M_{ra} + M_{r\text{ü}}) \ge 1.2\,(M_{ri} + M_{rj})"
              substitutedTex={`(${rc.column.mra.toFixed(0)} + ${rc.column.mrTop.toFixed(0)}) = ${(rc.column.mra + rc.column.mrTop).toFixed(0)} \\ge 1.2(${(rc.column.mriBeam + rc.column.mrjBeam).toFixed(0)})`}
              resultText={`${rc.column.scwbRatio.toFixed(2)}× (≥ 1.20)`}
              status={rc.column.scwbRatio >= 1.2 ? 'pass' : 'fail'}
              lang={lang}
            />
          </div>
          {renderChecksTable(rc.column.checks)}
        </>
      )}

      {activeTab === 'beam' && (
        <>
          <div className="card">
            <div className="grid-3">
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Mesnet Üst Donatısı' : 'Support Top Bars'}</span>
                  <span className="field-val">{input.beamTopBarCount}φ{input.beamTopBarDia}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={1}
                  value={input.beamTopBarCount}
                  onChange={(e) => onChange({ ...input, beamTopBarCount: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Mesnet Alt Donatısı' : 'Support Bottom Bars'}</span>
                  <span className="field-val">{input.beamBotBarCount}φ{input.beamBotBarDia}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={input.beamBotBarCount}
                  onChange={(e) => onChange({ ...input, beamBotBarCount: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Sarılma Etriye Aralığı' : 'Stirrup Spacing'}</span>
                  <span className="field-val">φ{input.beamStirrupDia}/{input.beamStirrupSpacing} mm</span>
                </div>
                <input
                  type="range"
                  min={70}
                  max={180}
                  step={10}
                  value={input.beamStirrupSpacing}
                  onChange={(e) => onChange({ ...input, beamStirrupSpacing: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>

          <FormulaCard
            clause={isTr ? '§7.4.5.1 Denk.(7.9–7.10)' : '§7.4.5.1 Eq.(7.9–7.10)'}
            title={isTr ? 'Kiriş Kapasite Kesme Kuvveti (Ve)' : 'Beam Capacity Shear Force (Ve)'}
            symbolicTex="V_e = V_{dy} + \frac{M_{pi} + M_{pj}}{\ell_n} \le V_r \le 0.85\,b_w\,d\,\sqrt{f_{ck}}"
            substitutedTex={`V_e = ${rc.beam.vdy.toFixed(1)} + \\frac{${rc.beam.mpi.toFixed(0)}+${rc.beam.mpj.toFixed(0)}}{${(rc.beam.ln / 1000).toFixed(2)}} = ${rc.beam.ve.toFixed(1)}\\text{ kN} \\le V_r = ${rc.beam.vr.toFixed(1)}\\text{ kN}`}
            resultText={`Ve = ${rc.beam.ve.toFixed(0)} kN`}
            status={rc.beam.ve <= rc.beam.vr && rc.beam.ve <= rc.beam.vMax ? 'pass' : 'fail'}
            lang={lang}
          />
          {renderChecksTable(rc.beam.checks)}
        </>
      )}

      {activeTab === 'joint' && (
        <>
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{isTr ? 'Birleşim Türü (§7.5.1):' : 'Joint Confinement (§7.5.1):'}</span>
            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${input.jointIsConfined ? 'active' : ''}`}
                onClick={() => onChange({ ...input, jointIsConfined: true })}
              >
                {isTr ? 'Kuşatılmış (1.7·bj·h·√fck)' : 'Confined (1.7·bj·h·√fck)'}
              </button>
              <button
                type="button"
                className={`subtab ${!input.jointIsConfined ? 'active' : ''}`}
                onClick={() => onChange({ ...input, jointIsConfined: false })}
              >
                {isTr ? 'Kuşatılmamış (1.0·bj·h·√fck)' : 'Unconfined (1.0·bj·h·√fck)'}
              </button>
            </div>
          </div>

          <FormulaCard
            clause={
              input.jointIsConfined
                ? isTr ? '§7.5.2 Denk.(7.11–7.12)' : '§7.5.2 Eq.(7.11–7.12)'
                : isTr ? '§7.5.2 Denk.(7.11–7.13)' : '§7.5.2 Eq.(7.11–7.13)'
            }
            title={isTr ? 'Kolon-Kiriş Birleşim Bölgesi Kesme Güvenliği' : 'Beam-Column Joint Shear Safety'}
            symbolicTex="V_e = 1.25\,f_{yk}(A_{s1}+A_{s2}) - V_{\text{kol}} \le \alpha_{\text{lim}}\,b_j\,h\,\sqrt{f_{ck}}"
            substitutedTex={`V_e = ${rc.joint.ve.toFixed(0)}\\text{ kN} \\le ${rc.joint.limitFactor.toFixed(1)}(${rc.joint.bj})(${rc.joint.hCol})\\sqrt{${result.massStiffness.fck}} = ${rc.joint.vLimit.toFixed(0)}\\text{ kN}`}
            resultText={`Ve = ${rc.joint.ve.toFixed(0)} kN`}
            status={rc.joint.ve <= rc.joint.vLimit ? 'pass' : 'fail'}
            lang={lang}
          />
          {renderChecksTable(rc.joint.checks)}
        </>
      )}

      {activeTab === 'wall' && hasWalls && (
        <>
          <div className="card">
            <div className="grid-2">
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Uç Bölgesi Düşey Donatısı' : 'End Zone Vertical Bars'}</span>
                  <span className="field-val">{input.wallEndBarCount}φ{input.wallEndBarDia}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={16}
                  step={2}
                  value={input.wallEndBarCount}
                  onChange={(e) => onChange({ ...input, wallEndBarCount: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Gövde Donatı Aralığı' : 'Web Mesh Spacing'}</span>
                  <span className="field-val">φ{input.wallWebBarDia}/{input.wallWebSpacing} mm</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={250}
                  step={25}
                  value={input.wallWebSpacing}
                  onChange={(e) => onChange({ ...input, wallWebSpacing: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>

          <FormulaCard
            clause={isTr ? '§7.6.6–7.6.7 Denk.(7.16–7.18)' : '§7.6.6–7.6.7 Eq.(7.16–7.18)'}
            title={isTr ? 'Perde Büyütülmüş Kesme Kuvveti & Kesme Dayanımı' : 'Shear Wall Amplified Shear & Capacity'}
            symbolicTex="V_e = \beta_v \frac{(M_p)_t}{(M_d)_t} V_d \le V_r = A_{ch}(0.65 f_{ctd} + \rho_{sh} f_{ywd}) \le 0.85 A_{ch}\sqrt{f_{ck}}"
            substitutedTex={`V_e = ${rc.wall.ve.toFixed(0)}\\text{ kN} \\le V_r = ${rc.wall.vr.toFixed(0)}\\text{ kN} \\le ${rc.wall.vMax.toFixed(0)}\\text{ kN}`}
            resultText={`Ve = ${rc.wall.ve.toFixed(0)} kN`}
            status={rc.wall.ve <= rc.wall.vr && rc.wall.ve <= rc.wall.vMax ? 'pass' : 'fail'}
            lang={lang}
          />
          {renderChecksTable(rc.wall.checks)}
        </>
      )}
    </>
  );
};
