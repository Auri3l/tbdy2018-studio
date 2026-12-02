import React, { useMemo, useState } from 'react';
import {
  TIMBER_GAMMA_M,
  TIMBER_SYSTEMS,
  evaluateTimberDesign,
  type TimberSheathingType,
  type TimberSystemId,
} from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { TimberStructureSvg } from '../visuals/TimberStructureSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step16TimberStructures: React.FC<StepProps> = ({ result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];

  const [systemId, setSystemId] = useState<TimberSystemId>('F1');
  const [stories, setStories] = useState(2);
  const panelHeightM = 2.8;
  const [panelWidthM, setPanelWidthM] = useState(2.4);
  const [panelCount, setPanelCount] = useState(6);
  const [studSpacingM, setStudSpacingM] = useState(0.50);
  const [sheathingType, setSheathingType] = useState<TimberSheathingType>('osb');
  const [sheathingThicknessMm, setSheathingThicknessMm] = useState(12);
  const [doubleSided, setDoubleSided] = useState(true);
  const [nailDiaMm, setNailDiaMm] = useState(2.8);
  const [edgeSpacingMm, setEdgeSpacingMm] = useState(75);
  const [moisturePct, setMoisturePct] = useState(14);

  const bysTimber = stories * panelHeightM <= 7.0 ? 8 : 7;

  const res = useMemo(
    () =>
      evaluateTimberDesign({
        systemId,
        stories,
        panelHeightM,
        panelWidthM,
        panelCount,
        studSpacingM,
        sheathingType,
        sheathingThicknessMm,
        doubleSided,
        nailDiaMm,
        edgeNailSpacingMm: edgeSpacingMm,
        innerNailSpacingMm: 250,
        anchorSpacingM: 3.5,
        moisturePct,
        floorAreaM2: result.massStiffness.floorArea,
        dd2: result.hazard.dd2,
        I: result.classification.I,
        dts: result.classification.dts,
        bysTimber,
      }),
    [
      systemId,
      stories,
      panelHeightM,
      panelWidthM,
      panelCount,
      studSpacingM,
      sheathingType,
      sheathingThicknessMm,
      doubleSided,
      nailDiaMm,
      edgeSpacingMm,
      moisturePct,
      result.massStiffness.floorArea,
      result.hazard.dd2,
      result.classification.I,
      result.classification.dts,
      bysTimber,
    ]
  );

  return (
    <>
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Ahşap Perde Panel & Birleşim Parametreleri (Bölüm 12)' : 'Timber Shear Panel & Fastener Parameters (Ch. 12)'}</span>
        </div>
        <div className="grid-4">
          <label className="field">
            <div className="field-row"><span>{isTr ? 'Sistem (Tablo 4.1 F)' : 'System'}</span></div>
            <select value={systemId} onChange={(e) => setSystemId(e.target.value as TimberSystemId)}>
              {(Object.keys(TIMBER_SYSTEMS) as TimberSystemId[]).map((id) => (
                <option key={id} value={id}>
                  {id} (R={TIMBER_SYSTEMS[id].R}, D={TIMBER_SYSTEMS[id].D})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <div className="field-row"><span>{isTr ? 'Kaplama Türü' : 'Sheathing'}</span></div>
            <select value={sheathingType} onChange={(e) => setSheathingType(e.target.value as TimberSheathingType)}>
              <option value="osb">OSB (min 9 mm)</option>
              <option value="plywood">{isTr ? 'Kontrplak / Plywood (min 9 mm)' : 'Plywood (min 9 mm)'}</option>
              <option value="particleboard">{isTr ? 'Yonga Levha (min 13 mm)' : 'Particleboard (min 13 mm)'}</option>
              <option value="gypsum">{isTr ? 'Alçı Panel (YASAK §12.4.2.5!)' : 'Gypsum (FORBIDDEN!)'}</option>
            </select>
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Kat Sayısı' : 'Stories'}</span>
              <span className="field-val">{stories} ({res.hnM.toFixed(1)} m)</span>
            </div>
            <input type="range" min={1} max={3} step={1} value={stories} onChange={(e) => setStories(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Panel Genişliği (li)' : 'Panel Width (li)'}</span>
              <span className="field-val">{panelWidthM.toFixed(1)} m (×{panelCount})</span>
            </div>
            <input type="range" min={0.6} max={4.0} step={0.2} value={panelWidthM} onChange={(e) => setPanelWidthM(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Kaplama Kalınlığı (t)' : 'Thickness (t)'}</span>
              <span className="field-val">{sheathingThicknessMm} mm</span>
            </div>
            <input type="range" min={6} max={22} step={1} value={sheathingThicknessMm} onChange={(e) => setSheathingThicknessMm(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Dikme Aralığı (bo)' : 'Stud Spacing (bo)'}</span>
              <span className="field-val">{(studSpacingM * 1000).toFixed(0)} mm</span>
            </div>
            <input type="range" min={0.40} max={0.80} step={0.05} value={studSpacingM} onChange={(e) => setStudSpacingM(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Çivi Çapı / Kenar Aralığı' : 'Nail Dia / Edge Spacing'}</span>
              <span className="field-val">φ{nailDiaMm.toFixed(1)} / {edgeSpacingMm} mm</span>
            </div>
            <input type="range" min={50} max={200} step={10} value={edgeSpacingMm} onChange={(e) => setEdgeSpacingMm(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Ahşap Rutubeti' : 'Moisture'}</span>
              <span className="field-val">%{moisturePct}</span>
            </div>
            <input type="range" min={10} max={25} step={1} value={moisturePct} onChange={(e) => setMoisturePct(Number(e.target.value))} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
            <input type="checkbox" checked={doubleSided} onChange={(e) => setDoubleSided(e.target.checked)} />
            {isTr ? 'Çift Yüzlü Kaplama (§12.4.3.4b)' : 'Double-Sided Sheathing (§12.4.3.4b)'}
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            {isTr ? 'Panel Adedi:' : 'Panel Count:'}
            <input type="number" min={2} max={10} value={panelCount} onChange={(e) => setPanelCount(Number(e.target.value) || 2)} style={{ width: 56 }} />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            {isTr ? 'Çivi Çapı [mm]:' : 'Nail Dia [mm]:'}
            <input type="number" step={0.1} min={2.0} max={4.0} value={nailDiaMm} onChange={(e) => setNailDiaMm(Number(e.target.value) || 2.8)} style={{ width: 64 }} />
          </label>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Ahşap Taban Kesmesi (VtE)' : 'Timber Base Shear'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {res.vteDemandKN.toFixed(1)} kN
          </div>
          <div className="kpi-sub">Tp = {res.tpTimber.toFixed(2)} s · R={res.sys.R}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Panel Kesme Kapasitesi (Vpd)' : 'Panel Capacity (Vpd)'}</div>
          <div className="kpi-value" style={{ color: res.vteDemandKN <= res.vpdDesignKN ? 'var(--pass)' : 'var(--fail)' }}>
            {res.vpdDesignKN.toFixed(1)} kN
          </div>
          <div className="kpi-sub">vp = {res.vpCharKNperM.toFixed(1)} kN/m · ci={res.ciSizeFactor.toFixed(2)}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">Hold-Down (D·T, §12.3.3d)</div>
          <div className="kpi-value" style={{ color: 'var(--warn)' }}>
            {res.holdDownAnchorDesignKN.toFixed(1)} kN
          </div>
          <div className="kpi-sub">T = vd·h = {res.holdDownForceT.toFixed(1)} kN</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'En-Boy Oranı (h / li)' : 'Aspect Ratio'}</div>
          <div className="kpi-value" style={{ color: res.aspectRatio <= 4.0 ? 'var(--pass)' : 'var(--fail)' }}>
            {res.aspectRatio.toFixed(2)}
          </div>
          <div className="kpi-sub">{isTr ? 'Sınır ≤ 4.00 (§12.4.2.1)' : 'Limit ≤ 4.00'}</div>
        </div>
      </div>

      <TimberStructureSvg
        res={res}
        panelHeightM={panelHeightM}
        panelWidthM={panelWidthM}
        edgeSpacingMm={edgeSpacingMm}
        innerSpacingMm={250}
        lang={lang}
      />

      <div className="grid-2">
        <FormulaCard
          clause="§12.4.3.3 Denk.(12.1–12.3)"
          title={isTr ? 'Kaplamalı Ahşap Perde Kesme Dayanımı' : 'Sheathed Timber Wall Shear Capacity'}
          symbolicTex="V_{tE} \le V_{pd} = \frac{\sum v_p \, l_i}{\gamma_M}, \qquad v_p = \frac{f_i \, c_i}{s}, \quad c_i = \min\!\left(1.0,\;\frac{l_i}{2h}\right)"
          substitutedTex={`V_{tE} = ${res.vteDemandKN.toFixed(1)}\\text{ kN} \\le V_{pd} = ${res.vpdDesignKN.toFixed(1)}\\text{ kN} \\quad (\\gamma_M = ${res.gammaM.toFixed(2)})`}
          resultText={res.vteDemandKN <= res.vpdDesignKN ? t.pass : t.fail}
          status={res.vteDemandKN <= res.vpdDesignKN ? 'pass' : 'fail'}
          lang={lang}
        />
        <FormulaCard
          clause="§12.4.4 Denk.(12.4) & §12.3.3(d)"
          title={isTr ? 'Kenar Dikme Kuvveti & Hold-Down Ankraj Tasarımı' : 'Chord Force & Hold-Down Anchor Design'}
          symbolicTex="T = C = v_d \, h, \qquad T_{\text{ankraj}} = D \cdot T"
          substitutedTex={`T = (${res.vdDemandPerM.toFixed(2)})(${panelHeightM.toFixed(1)}) = ${res.holdDownForceT.toFixed(1)}\\text{ kN} \\implies D\\cdot T = ${res.holdDownAnchorDesignKN.toFixed(1)}\\text{ kN}`}
          resultText={`Ankraj = ${res.holdDownAnchorDesignKN.toFixed(1)} kN`}
          lang={lang}
        />
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <div className="card-title">
          <span>{isTr ? 'Bölüm 12 Ahşap Kontrolleri' : 'Chapter 12 Timber Checks'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Madde' : 'Clause'}</th>
              <th>{isTr ? 'Kontrol' : 'Check'}</th>
              <th>{isTr ? 'Mevcut' : 'Actual'}</th>
              <th>{isTr ? 'Durum' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {res.checks.map((chk) => (
              <tr key={chk.id}>
                <td><span className="badge badge-clause">{chk.clause}</span></td>
                <td>{isTr ? chk.titleTr : chk.titleEn}</td>
                <td className="mono">{chk.actual}</td>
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

      <div className="card">
          <div className="card-title">
            <span>Tablo 12.1 — {isTr ? 'Ahşap Malzeme Güvenlik Katsayıları (γM)' : 'Material Safety Factors (γM)'}</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>{isTr ? 'Malzeme Türü' : 'Material'}</th>
                <th className="num">γM</th>
              </tr>
            </thead>
            <tbody>
              {TIMBER_GAMMA_M.map((row) => (
                <tr key={row.nameTr}>
                  <td>{isTr ? row.nameTr : row.nameEn}</td>
                  <td className="num" style={{ fontWeight: 700 }}>{row.gamma.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 10 }}>
            <strong>§12.4.5.3(a):</strong>{' '}
            {isTr
              ? 'Çivi ve vidaların çekip-çıkarma (eksenel çekme) dayanımları deprem devrilme çekmesini karşılamak için KULLANILAMAZ; mutlaka çelik hold-down ankrajı konur.'
              : 'Nail/screw withdrawal capacity CANNOT resist seismic uplift; steel hold-down anchors are mandatory.'}
          </div>
        </div>
    </>
  );
};
