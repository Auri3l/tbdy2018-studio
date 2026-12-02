import React, { useState } from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { ModeShapeSvg } from '../visuals/ModeShapeSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step5PeriodModal: React.FC<StepProps> = ({ result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const [dir, setDir] = useState<'X' | 'Y'>('X');
  const mech = dir === 'X' ? result.massStiffness.dirX : result.massStiffness.dirY;
  const seis = dir === 'X' ? result.seismicX : result.seismicY;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="subtabs">
          <button type="button" className={`subtab ${dir === 'X' ? 'active' : ''}`} onClick={() => setDir('X')}>
            {t.dirX}
          </button>
          <button type="button" className={`subtab ${dir === 'Y' ? 'active' : ''}`} onClick={() => setDir('Y')}>
            {t.dirY}
          </button>
        </div>
        <span className={`badge badge-${result.irregularities.equivMethodAllowed ? 'pass' : 'warn'}`}>
          {result.irregularities.equivMethodAllowed
            ? isTr ? 'Tablo 4.4: Eşdeğer Deprem Yükü Yöntemi UYGUN' : 'Tablo 4.4: Equivalent Seismic Load ALLOWED'
            : isTr ? 'Tablo 4.4: Modal Hesap GEREKLİ (§4.8)' : 'Tablo 4.4: Modal Analysis REQUIRED (§4.8)'}
        </span>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Tp (Rayleigh Denk. 4.26)' : 'Tp (Rayleigh Eq. 4.26)'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {seis.tpRayleigh.toFixed(3)} s
          </div>
          <div className="kpi-sub">{isTr ? 'T1 (Özdeğer)' : 'T1 (Eigen)'} = {mech.periods[0].toFixed(3)} s</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'TpA (Ampirik Denk. 4.27)' : 'TpA (Empirical Eq. 4.27)'}</div>
          <div className="kpi-value">{seis.tpEmpirical.toFixed(3)} s</div>
          <div className="kpi-sub">Ct = {seis.ct.toFixed(3)}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? '1.4 · TpA Sınırı (§4.7.3.2)' : '1.4 · TpA Cap (§4.7.3.2)'}</div>
          <div className="kpi-value" style={{ color: seis.isPeriodCapped ? 'var(--warn)' : 'var(--pass)' }}>
            {seis.tpLimit.toFixed(3)} s
          </div>
          <div className="kpi-sub">{isTr ? 'Kullanılan' : 'Used'}: {seis.tpBaseShear.toFixed(3)} s</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Modal SRSS vs Eşdeğer' : 'Modal SRSS vs Eq. VtE'}</div>
          <div className="kpi-value" style={{ fontSize: 15 }}>
            {seis.modalSrssVte.toFixed(0)} / {seis.vte.toFixed(0)} kN
          </div>
          <div className="kpi-sub">{isTr ? '1. Mod Kütle' : 'Mode 1 Mass'}: {(mech.modalMassRatios[0] * 100).toFixed(1)}%</div>
        </div>
      </div>

      <ModeShapeSvg mech={mech} seismic={seis} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? '§4.7.3.1 Denk.(4.26)' : '§4.7.3.1 Eq.(4.26)'}
          title={isTr ? 'Rayleigh Hakim Doğal Titreşim Periyodu' : 'Rayleigh Fundamental Period'}
          symbolicTex="T_p = 2\pi \sqrt{\frac{\sum_{i=1}^N m_i \, d_{fi}^2}{\sum_{i=1}^N F_{fi} \, d_{fi}}}"
          substitutedTex={`T_p^{(${dir})} = ${seis.tpRayleigh.toFixed(3)}\\text{ s} \\quad (T_{p,\\text{${isTr ? 'kullanılan' : 'used'}}} = \\min(T_p, 1.4 T_{pA}) = ${seis.tpBaseShear.toFixed(3)}\\text{ s})`}
          resultText={`Tp = ${seis.tpRayleigh.toFixed(3)} s`}
          lang={lang}
        />
        <FormulaCard
          clause={isTr ? '§4.7.3.4 Denk.(4.27)' : '§4.7.3.4 Eq.(4.27)'}
          title={isTr ? 'Ampirik Hakim Periyot Üst Sınırı' : 'Empirical Period Upper Bound'}
          symbolicTex="T_{pA} = C_t \, H_N^{3/4}, \qquad T_{p,\max} = 1.4 \, T_{pA}"
          substitutedTex={`T_{pA} = ${seis.ct.toFixed(3)} \\times (${result.classification.hn.toFixed(1)})^{0.75} = ${seis.tpEmpirical.toFixed(3)}\\text{ s}`}
          resultText={`1.4·TpA = ${seis.tpLimit.toFixed(3)} s`}
          status={seis.isPeriodCapped ? 'warn' : 'pass'}
          lang={lang}
        />
      </div>
    </>
  );
};
