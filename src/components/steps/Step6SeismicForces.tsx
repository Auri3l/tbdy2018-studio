import React, { useState } from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { ForceDiagramsSvg } from '../visuals/ForceDiagramsSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step6SeismicForces: React.FC<StepProps> = ({ result, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const [dir, setDir] = useState<'X' | 'Y'>('X');
  const seis = dir === 'X' ? result.seismicX : result.seismicY;
  const sys = result.classification.system;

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
        {seis.rPenaltyNote && (
          <span className="badge badge-warn">
            {isTr ? 'Etkin R Cezası:' : 'Effective R Penalty:'} {isTr ? (seis.rPenaltyNoteTr ?? seis.rPenaltyNote) : seis.rPenaltyNote} (R_eff = {seis.rEffective.toFixed(2)})
          </span>
        )}
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'VtE (Denk. 4.19)' : 'VtE (Eq. 4.19)'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {seis.vte.toFixed(0)} kN
          </div>
          <div className="kpi-sub">
            {seis.minBaseShearControls
              ? isTr ? '0.04 alt sınırı geçerli' : '0.04 floor controls'
              : `VtE/W = ${((seis.vte / result.massStiffness.totalWeight) * 100).toFixed(1)}%`}
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'ΔFNE (Denk. 4.22)' : 'ΔFNE (Eq. 4.22)'}</div>
          <div className="kpi-value">{seis.deltaFNE.toFixed(1)} kN</div>
          <div className="kpi-sub">0.0075·N·VtE ({((seis.deltaFNE / seis.vte) * 100).toFixed(2)}%)</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'M0 (Denk. 4.25)' : 'M0 (Eq. 4.25)'}</div>
          <div className="kpi-value">{seis.m0.toFixed(0)} kNm</div>
          <div className="kpi-sub">{isTr ? 'Toplam devrilme momenti' : 'Total overturning moment'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">ΣM_DEV / M0</div>
          <div className="kpi-value" style={{ color: 'var(--pass)' }}>
            {(seis.wallOverturningRatio * 100).toFixed(1)}%
          </div>
          <div className="kpi-sub">
            {sys.hasWalls ? (sys.id === 'A15' ? '§4.3.4.5: 40% – 75%' : '§4.3.4.6: ≥ 75%') : (isTr ? 'Perde yok' : 'No shear walls')}
          </div>
        </div>
      </div>

      <ForceDiagramsSvg seismic={seis} hasWalls={sys.hasWalls} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? '§4.7.1.1 Denk.(4.19)' : '§4.7.1.1 Eq.(4.19)'}
          title={isTr ? 'Toplam Eşdeğer Deprem Yükü (Taban Kesme Kuvveti)' : 'Total Equivalent Base Shear (VtE)'}
          symbolicTex="V_{tE} = m_t \, S_{aR}(T_p) \, g \ge 0.04 \, m_t \, I \, S_{DS} \, g"
          substitutedTex={`V_{tE} = \\max(${seis.vteCalc.toFixed(0)},\\; ${seis.vteMin.toFixed(0)}) = ${seis.vte.toFixed(0)}\\text{ kN}`}
          resultText={`VtE = ${seis.vte.toFixed(0)} kN`}
          lang={lang}
        />
        <FormulaCard
          clause={isTr ? '§4.7.2.2–3 Denk.(4.22–4.23)' : '§4.7.2.2–3 Eq.(4.22–4.23)'}
          title={isTr ? 'Tepe Ek Kuvveti (ΔFNE) & Katlara Dağıtım' : 'Top Whip Force (ΔFNE) & Story Distribution'}
          symbolicTex="\Delta F_{NE} = 0.0075\,N\,V_{tE}, \qquad F_{iE} = (V_{tE} - \Delta F_{NE})\frac{m_i H_i}{\sum m_j H_j}"
          substitutedTex={`\\Delta F_{NE} = 0.0075(${result.input.stories})(${seis.vte.toFixed(0)}) = ${seis.deltaFNE.toFixed(1)}\\text{ kN}`}
          resultText={`F_top = ${seis.storyRows[seis.storyRows.length - 1].Fi.toFixed(1)} kN`}
          lang={lang}
        />
      </div>

      <div className="card">
        <div className="card-title">
          <span>{isTr ? `Kat Kuvvetleri ve Perde/Çerçeve Paylaşımı (${dir})` : `Story Forces & Wall/Frame Shear Split (${dir})`}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{t.story}</th>
              <th className="num">Hi [m]</th>
              <th className="num">FiE [kN]</th>
              <th className="num">Vi [kN]</th>
              <th className="num">Mi [kNm]</th>
              <th className="num">{isTr ? 'Perde Vi [kN]' : 'Wall Vi [kN]'}</th>
              <th className="num">{isTr ? 'Çerçeve Vi [kN]' : 'Frame Vi [kN]'}</th>
              <th className="num">u_avg [mm]</th>
            </tr>
          </thead>
          <tbody>
            {[...seis.storyRows].reverse().map((r) => (
              <tr key={r.story}>
                <td className="mono">{r.story}</td>
                <td className="num">{r.Hi.toFixed(2)}</td>
                <td className="num">{r.Fi.toFixed(1)}</td>
                <td className="num" style={{ fontWeight: 700 }}>{r.Vi.toFixed(1)}</td>
                <td className="num">{r.Mi.toFixed(0)}</td>
                <td className="num" style={{ color: 'var(--cyan)' }}>{r.uWallShare.toFixed(1)}</td>
                <td className="num">{r.uFrameShare.toFixed(1)}</td>
                <td className="num">{(r.uAvg * 1000).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
