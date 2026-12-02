import React from 'react';
import { BKS_INFO, STRUCTURAL_SYSTEMS } from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { BuildingIsoSvg } from '../visuals/BuildingIsoSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step3Classification: React.FC<StepProps> = ({ input, result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const cls = result.classification;
  const bksInfo = BKS_INFO[cls.bks];

  return (
    <>
      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">BKS / I (Tablo 3.1)</div>
          <div className="kpi-value">
            BKS={cls.bks} · I={cls.I.toFixed(1)}
          </div>
          <div className="kpi-sub">{isTr ? bksInfo.nameTr : bksInfo.nameEn}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">DTS (Tablo 3.2)</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            DTS = {cls.dts}
          </div>
          <div className="kpi-sub">DD-2 SDS = {result.hazard.dd2.sds.toFixed(3)} g</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">BYS (Tablo 3.3)</div>
          <div className="kpi-value" style={{ color: 'var(--accent-strong)' }}>
            BYS = {cls.bys}
          </div>
          <div className="kpi-sub">HN = {cls.hn.toFixed(1)} m ({input.stories} {isTr ? 'kat' : 'stories'})</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Sistem (Tablo 4.1)' : 'System (Tablo 4.1)'}</div>
          <div className="kpi-value">
            {cls.system.id} (R={cls.system.R}, D={cls.system.D})
          </div>
          <div className="kpi-sub">{isTr ? cls.performanceLevelTr : cls.performanceLevel}</div>
        </div>
      </div>

      <BuildingIsoSvg input={input} classification={cls} lang={lang} />

      {/* Compliance Checks Table */}
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Sınıflandırma & Taşıyıcı Sistem Uygunluk Kontrolleri' : 'Classification & System Eligibility Checks'}</span>
          <span className="badge badge-clause">§3.1–3.5, §4.3.4, §7.2.5</span>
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
            {cls.checks.map((chk) => (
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

      {/* Tablo 4.1 Reference */}
      <div className="card">
        <div className="card-title">
          <span>Tablo 4.1 — {isTr ? 'Yerinde Dökme Betonarme Sistemler' : 'Cast-in-Place RC Structural Systems'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>{isTr ? 'Taşıyıcı Sistem' : 'Structural System'}</th>
              <th className="num">R</th>
              <th className="num">D</th>
              <th className="num">{isTr ? 'İzin Verilen BYS' : 'Min BYS'}</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(STRUCTURAL_SYSTEMS).map((sys) => (
              <tr key={sys.id} className={sys.id === input.systemId ? 'highlight-row' : undefined}>
                <td className="mono" style={{ fontWeight: 700 }}>{sys.id}</td>
                <td>{isTr ? sys.nameTr : sys.nameEn}</td>
                <td className="num">{sys.R}</td>
                <td className="num">{sys.D.toFixed(1)}</td>
                <td className="num">BYS ≥ {sys.minBys}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
