import React from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { MassAndStiffnessSvg } from '../visuals/MassAndStiffnessSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step4MassStiffness: React.FC<StepProps> = ({ input, result, lang }) => {
  const isTr = lang === 'tr';
  const ms = result.massStiffness;

  const occLabel =
    input.occupancy === 'residential'
      ? isTr ? 'Konut / Ofis' : 'Residential'
      : input.occupancy === 'school_mall'
        ? isTr ? 'Okul / AVM' : 'School / Mall'
        : isTr ? 'Depo / Antrepo' : 'Warehouse';

  return (
    <>
      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Toplam Deprem Ağırlığı (W)' : 'Total Seismic Weight (W)'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {ms.totalWeight.toFixed(0)} kN
          </div>
          <div className="kpi-sub">mt = {ms.totalMass.toFixed(1)} t</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Hareketli Yük Katılımı (n)' : 'Live Load Factor (n)'}</div>
          <div className="kpi-value">{ms.nLive.toFixed(2)}</div>
          <div className="kpi-sub">Tablo 4.3 ({occLabel})</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Beton Elastisite Modülü (Ec)' : 'Concrete Modulus (Ec)'}</div>
          <div className="kpi-value">{ms.EcMPa.toFixed(0)} MPa</div>
          <div className="kpi-sub">{input.concreteGrade} (TS 500)</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Kat Alanı' : 'Floor Area'}</div>
          <div className="kpi-value">{ms.floorArea.toFixed(1)} m²</div>
          <div className="kpi-sub">{input.baysX}×{input.bayLenX}m · {input.baysY}×{input.bayLenY}m</div>
        </div>
      </div>

      <MassAndStiffnessSvg massStiff={ms} lang={lang} />

      <div className="grid-2">
        <FormulaCard
          clause={isTr ? '§4.5.9.2 Denk.(4.16)' : '§4.5.9.2 Eq.(4.16)'}
          title={isTr ? 'Kat Deprem Kütlesi (wi & mi)' : 'Story Seismic Mass (wi & mi)'}
          symbolicTex="w_i = G_i + n \cdot Q_i + 0.30\,S_{\text{çatı}}, \qquad m_i = \frac{w_i}{g}"
          substitutedTex={`m_t = \\frac{${ms.totalWeight.toFixed(1)}\\text{ kN}}{9.81} = ${ms.totalMass.toFixed(1)}\\text{ t}`}
          resultText={`mt = ${ms.totalMass.toFixed(1)} t`}
          whyText={
            isTr
              ? 'Deprem anında hareketli yüklerin yalnızca n oranı ve çatı kar yükünün %30’u yapı ile birlikte titreşir.'
              : 'During an earthquake, only fraction n of live load and 30% of roof snow act as inertial seismic mass.'
          }
          lang={lang}
        />
        <FormulaCard
          clause={isTr ? '§4.4.4.1 Denk.(4.11–4.12)' : '§4.4.4.1 Eq.(4.11–4.12)'}
          title={isTr ? 'Deprem Etkili Yük Birleşimleri' : 'Seismic Load Combinations'}
          symbolicTex="G + Q + 0.2S \pm E_d^{(H)} + 0.3 E_d^{(Z)}, \quad 0.9G + H \pm E_d^{(H)} - 0.3 E_d^{(Z)}"
          substitutedTex={`E_d^{(Z)} \\approx \\frac{2}{3} S_{DS} G = \\frac{2}{3}(${result.hazard.dd2.sds.toFixed(2)})G = ${( (2/3)*result.hazard.dd2.sds ).toFixed(2)}G`}
          resultText={`Ed(Z) = ${( (2/3)*result.hazard.dd2.sds ).toFixed(2)}·G`}
          whyText={
            isTr
              ? '±%30 ortogonal yatay birleştirme (Denk. 4.9) ve (2/3)·SDS·G düşey deprem etkisi (Denk. 4.10) birlikte ele alınır.'
              : 'Combines 100%+30% orthogonal horizontal shaking (Eq. 4.9) with vertical seismic action (2/3)·SDS·G (Eq. 4.10).'
          }
          lang={lang}
        />
      </div>

      {/* Story Mass Table */}
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Kat Bazlı Kütle ve Ağırlık Tablosu' : 'Story-by-Story Weight & Mass Breakdown'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Kat' : 'Story'}</th>
              <th className="num">hi [m]</th>
              <th className="num">Hi [m]</th>
              <th className="num">{isTr ? 'Betonarme [kN]' : 'RC [kN]'}</th>
              <th className="num">{isTr ? 'Kaplama+Duvar [kN]' : 'SDL+Infill [kN]'}</th>
              <th className="num">n·Q+0.3S [kN]</th>
              <th className="num">wi [kN]</th>
              <th className="num">mi [t]</th>
            </tr>
          </thead>
          <tbody>
            {[...ms.stories].reverse().map((s) => (
              <tr key={s.story}>
                <td className="mono">{s.story}</td>
                <td className="num">{s.hi.toFixed(2)}</td>
                <td className="num">{s.Hi.toFixed(2)}</td>
                <td className="num">{(s.slabW + s.beamW + s.colW + s.wallW).toFixed(0)}</td>
                <td className="num">{(s.superDeadW + s.infillW).toFixed(0)}</td>
                <td className="num">{(s.livePartW + s.snowPartW).toFixed(0)}</td>
                <td className="num" style={{ fontWeight: 700 }}>{s.wi.toFixed(0)}</td>
                <td className="num">{s.mi.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
