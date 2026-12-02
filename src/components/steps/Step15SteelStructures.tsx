import React, { useMemo, useState } from 'react';
import {
  STEEL_BEAMS,
  STEEL_COLUMNS,
  STEEL_GRADES,
  STEEL_SYSTEMS,
  evaluateSteelDesign,
  type SteelGradeId,
  type SteelSystemId,
} from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { SteelStructureSvg } from '../visuals/SteelStructureSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step15SteelStructures: React.FC<StepProps> = ({ result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];

  const [systemId, setSystemId] = useState<SteelSystemId>('C11');
  const [gradeId, setGradeId] = useState<SteelGradeId>('S355');
  const [colProfile, setColProfile] = useState('HE340B');
  const [beamProfile, setBeamProfile] = useState('IPE360');
  const [lbM, setLbM] = useState(1.8);
  const [pucKN, setPucKN] = useState(1100);

  const res = useMemo(
    () =>
      evaluateSteelDesign({
        systemId,
        gradeId,
        colProfile,
        beamProfile,
        unbracedLbM: lbM,
        colAxialPucKN: pucKN,
        hnM: result.classification.hn,
        dts: result.classification.dts,
        bys: result.classification.bys,
      }),
    [systemId, gradeId, colProfile, beamProfile, lbM, pucKN, result.classification.hn, result.classification.dts, result.classification.bys]
  );

  return (
    <>
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Çelik Taşıyıcı Sistem & Kesit Seçimi (Tablo 4.1 & Bölüm 9)' : 'Steel System & Section Selection (Table 4.1 & Ch. 9)'}</span>
        </div>
        <div className="grid-3">
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Çelik Sistem (Tablo 4.1 C)' : 'Steel System'}</span>
            </div>
            <select value={systemId} onChange={(e) => setSystemId(e.target.value as SteelSystemId)}>
              {(Object.keys(STEEL_SYSTEMS) as SteelSystemId[]).map((id) => (
                <option key={id} value={id}>
                  {isTr ? STEEL_SYSTEMS[id].nameTr : STEEL_SYSTEMS[id].nameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Yapı Çeliği Sınıfı (Tablo 9.2)' : 'Steel Grade'}</span>
            </div>
            <select value={gradeId} onChange={(e) => setGradeId(e.target.value as SteelGradeId)}>
              {(Object.keys(STEEL_GRADES) as SteelGradeId[]).map((id) => (
                <option key={id} value={id}>
                  {id} (Fy={STEEL_GRADES[id].fy} MPa, Ry={STEEL_GRADES[id].ry})
                </option>
              ))}
            </select>
          </label>
          <div className="grid-2" style={{ gap: 8 }}>
            <label className="field">
              <div className="field-row"><span>{isTr ? 'Kolon' : 'Column'}</span></div>
              <select value={colProfile} onChange={(e) => setColProfile(e.target.value)}>
                {Object.keys(STEEL_COLUMNS).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="field">
              <div className="field-row"><span>{isTr ? 'Kiriş' : 'Beam'}</span></div>
              <select value={beamProfile} onChange={(e) => setBeamProfile(e.target.value)}>
                {Object.keys(STEEL_BEAMS).map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
          </div>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Yanal Desteksiz Boy (Lb)' : 'Unbraced Length (Lb)'}</span>
              <span className="field-val">{lbM.toFixed(2)} m</span>
            </div>
            <input type="range" min={0.8} max={4.5} step={0.1} value={lbM} onChange={(e) => setLbM(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Kolon Eksenel Yükü (Puc)' : 'Column Axial (Puc)'}</span>
              <span className="field-val">{pucKN} kN</span>
            </div>
            <input type="range" min={200} max={3500} step={100} value={pucKN} onChange={(e) => setPucKN(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">R / D (Tablo 4.1)</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            R={res.sys.R} · D={res.sys.D.toFixed(1)}
          </div>
          <div className="kpi-sub">Ct=0.08 · TpA={res.tpSteel.toFixed(2)} s</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Çelik Öteleme & P-Delta' : 'Steel Drift & P-Delta'}</div>
          <div className="kpi-value">κ=0.5 · Ch=1.0</div>
          <div className="kpi-sub">{isTr ? 'Öteleme Sınırı' : 'Drift Lim'}: 0.004 / 0.008</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Olası Akma (Ry·Fy)' : 'Expected Yield'}</div>
          <div className="kpi-value" style={{ color: 'var(--warn)' }}>
            {(res.grade.ry * res.grade.fy).toFixed(0)} MPa
          </div>
          <div className="kpi-sub">Ry = {res.grade.ry.toFixed(2)} (Tablo 9.2)</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">ΣM*pc / ΣM*pb (§9.3.2)</div>
          <div className="kpi-value" style={{ color: res.scwbRatio > 1.0 ? 'var(--pass)' : 'var(--fail)' }}>
            {res.scwbRatio.toFixed(2)}×
          </div>
          <div className="kpi-sub">{isTr ? 'Sınır > 1.00' : 'Limit > 1.00'}</div>
        </div>
      </div>

      <SteelStructureSvg res={res} lbM={lbM} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause="§9.2.8 Denk.(9.2)"
          title={isTr ? 'Yanal Burulma Desteği Aralığı (Lb)' : 'Lateral-Torsional Bracing Spacing (Lb)'}
          symbolicTex="L_b \le 0.086 \, i_y \frac{E}{F_y} \quad (\text{Süneklik Yüksek})"
          substitutedTex={`L_b = ${lbM.toFixed(2)}\\text{ m} \\le 0.086(${res.beam.iyMm})\\frac{200000}{${res.grade.fy}} = ${res.lbMaxM.toFixed(2)}\\text{ m}`}
          resultText={lbM <= res.lbMaxM ? t.pass : t.fail}
          status={lbM <= res.lbMaxM ? 'pass' : 'fail'}
          lang={lang}
        />
        <FormulaCard
          clause="§9.3.2 Denk.(9.7–9.8b)"
          title={isTr ? 'Güçlü Kolon / Zayıf Kiriş (Olası Dayanımlarla)' : 'Strong-Column / Weak-Beam (Expected)'}
          symbolicTex="\frac{\sum W_{pc}(F_y - P_{uc}/A_g)}{\sum 1.1\,R_y\,F_y\,W_{pb}} > 1.0"
          substitutedTex={`\\frac{2(${res.mpcStarKNm.toFixed(0)})}{2(${res.mpbStarKNm.toFixed(0)})} = ${res.scwbRatio.toFixed(2)} > 1.00`}
          resultText={`${res.scwbRatio.toFixed(2)}×`}
          status={res.scwbRatio > 1.0 ? 'pass' : 'fail'}
          lang={lang}
        />
      </div>

      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Bölüm 9 Çelik Yapı Kontrolleri & İmalat Kuralları' : 'Chapter 9 Steel Checks & Fabrication Rules'}</span>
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
            {res.checks.map((chk) => (
              <tr key={chk.id}>
                <td><span className="badge badge-clause">{chk.clause}</span></td>
                <td>{isTr ? chk.titleTr : chk.titleEn}</td>
                <td className="mono">{chk.actual}</td>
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
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 10 }}>
          <strong>{isTr ? 'Saha İmalat & Muayene Notları (§9.2.3, Tablo 9.1):' : 'Site Fabrication Notes:'}</strong>{' '}
          {isTr
            ? 'Deprem birleşimlerinde 8.8 / 10.9 tam önçekmeli bulon kullanılır; aynı birleşimde bulon ve kaynak kuvveti paylaşamaz (§9.2.3.4). Kaynak metali E480/E550 sınıfında −18°C’de min 27J CVN çentik tokluğu sağlamalı ve tam penetrasyonlu küt kaynaklar UT/MT tahribatsız muayeneden geçirilmelidir.'
            : 'Use 8.8/10.9 pretensioned bolts; bolts and welds cannot share load in the same joint (§9.2.3.4). Weld metal must meet −18°C 27J CVN (Table 9.1) with UT/MT NDT.'}
        </div>
      </div>
    </>
  );
};
