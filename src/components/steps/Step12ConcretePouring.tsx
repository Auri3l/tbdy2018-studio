import React, { useMemo, useState } from 'react';
import {
  CONCRETE_GRADES,
  evaluatePouringAndCuring,
  evaluateTsEn206Concrete,
} from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { PouringCuringSvg } from '../visuals/PouringCuringSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step12ConcretePouring: React.FC<StepProps> = ({ input, result, lang }) => {
  const isTr = lang === 'tr';
  const fck = CONCRETE_GRADES[input.concreteGrade].fck;

  // Approximate 1-story concrete volume [m^3] from structural RC self-weight
  const storyRcW =
    result.massStiffness.stories[0].slabW +
    result.massStiffness.stories[0].beamW +
    result.massStiffness.stories[0].colW +
    result.massStiffness.stories[0].wallW;
  const pourVolM3 = Math.max(25, Math.round(storyRcW / 25));

  const [ambientTemp, setAmbientTemp] = useState(18);
  const [windKmh, setWindKmh] = useState(12);
  const [relHum, setRelHum] = useState(55);
  const concTemp = Math.max(12, Math.min(32, ambientTemp + 3));
  const [cementClass, setCementClass] = useState<'normal' | 'rapid'>('normal');

  const [samples, setSamples] = useState<number[]>([
    fck + 5,
    fck + 6,
    fck + 4,
    fck + 7,
    fck + 5,
    fck + 3,
  ]);

  const curingEval = useMemo(
    () => evaluatePouringAndCuring(ambientTemp, windKmh, relHum, concTemp, cementClass),
    [ambientTemp, windKmh, relHum, concTemp, cementClass]
  );

  const ts206 = useMemo(
    () => evaluateTsEn206Concrete(fck, samples, pourVolM3),
    [fck, samples, pourVolM3]
  );

  return (
    <>
      {/* Pour Weather & Stripping Controls */}
      <div className="card">
        <div className="card-title">
          <span>
            {isTr
              ? `Döküm Hava Koşulları, Kür & Kalıp Alma Simülatörü (1 Kat ≈ ${pourVolM3} m³)`
              : `Pour Weather, Curing & Stripping Simulator (1 Story ≈ ${pourVolM3} m³)`}
          </span>
        </div>
        <div className="grid-4">
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Hava Sıcaklığı' : 'Ambient Temp'}</span>
              <span className="field-val">{ambientTemp} °C</span>
            </div>
            <input type="range" min={-5} max={42} value={ambientTemp} onChange={(e) => setAmbientTemp(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Rüzgar Hızı' : 'Wind Speed'}</span>
              <span className="field-val">{windKmh} km/h</span>
            </div>
            <input type="range" min={0} max={45} value={windKmh} onChange={(e) => setWindKmh(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Bağıl Nem' : 'Rel. Humidity'}</span>
              <span className="field-val">{relHum}%</span>
            </div>
            <input type="range" min={15} max={95} value={relHum} onChange={(e) => setRelHum(Number(e.target.value))} />
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Çimento Hızı' : 'Cement Class'}</span>
            </div>
            <select value={cementClass} onChange={(e) => setCementClass(e.target.value as 'normal' | 'rapid')}>
              <option value="normal">{isTr ? 'Normal (CEM II / Puzolanlı)' : 'Normal (CEM II)'}</option>
              <option value="rapid">{isTr ? 'Hızlı (CEM I 42.5R)' : 'Rapid (CEM I 42.5R)'}</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Buharlaşma Hızı (Menzel)' : 'Evaporation Rate'}</div>
          <div
            className="kpi-value"
            style={{
              color:
                curingEval.plasticShrinkageRisk === 'high'
                  ? 'var(--fail)'
                  : curingEval.plasticShrinkageRisk === 'moderate'
                    ? 'var(--warn)'
                    : 'var(--pass)',
            }}
          >
            {curingEval.evaporationRate.toFixed(2)} kg/m²h
          </div>
          <div className="kpi-sub">
            {curingEval.plasticShrinkageRisk === 'high'
              ? isTr ? 'Yüksek plastik rötre riski! (>1.0)' : 'High shrinkage risk (>1.0)'
              : isTr ? 'Güvenli aralık (<1.0)' : 'Safe (<1.0)'}
          </div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Min. Islak Kür Süresi' : 'Min Curing Duration'}</div>
          <div className="kpi-value" style={{ color: 'var(--cyan)' }}>
            {curingEval.curingDaysMin} {isTr ? 'gün' : 'days'}
          </div>
          <div className="kpi-sub">TS EN 13670</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Yan / Döşeme Kalıp Sökümü' : 'Side / Slab Stripping'}</div>
          <div className="kpi-value">
            {curingEval.stripSideFormDays} / {curingEval.stripSlabSoffitDays} {isTr ? 'gün' : 'd'}
          </div>
          <div className="kpi-sub">{isTr ? 'Kolon yanı / Döşeme altı' : 'Sides / Slab soffit'}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Kiriş / Konsol Dikmesi' : 'Beam / Cantilever Props'}</div>
          <div className="kpi-value" style={{ color: 'var(--warn)' }}>
            {curingEval.stripBeamPropsDays} / {curingEval.stripCantileverDays} {isTr ? 'gün' : 'd'}
          </div>
          <div className="kpi-sub">{isTr ? 'Erken söküm yasak!' : 'Do not strip early'}</div>
        </div>
      </div>

      {(curingEval.coldWeather || curingEval.hotWeather) && (
        <div
          className="card"
          style={{
            borderColor: 'var(--warn)',
            background: 'var(--warn-soft)',
            fontSize: 12.5,
          }}
        >
          <strong>{curingEval.coldWeather ? (isTr ? 'Soğuk Hava Beton Dökümü (<5°C):' : 'Cold Weather Pour (<5°C):') : (isTr ? 'Sıcak Hava Beton Dökümü (>30°C):' : 'Hot Weather Pour (>30°C):')}</strong>{' '}
          {curingEval.coldWeather
            ? isTr
              ? 'Donmaya karşı ısı yalıtımlı örtü, sıcak su/agrega veya antifriz katkısı ve uzatılmış kalıp söküm süresi zorunludur.'
              : 'Use thermal blankets, heated mix water, and extended stripping times to prevent frost damage.'
            : isTr
              ? 'Buharlaşmayı kesmek için döküm sonrası derhal kür kimyasalı / ıslak telis bezi serilmeli ve taze beton sıcaklığı <32°C tutulmalıdır.'
              : 'Apply curing compound/wet burlap immediately after finishing and keep fresh concrete <32°C.'}
        </div>
      )}

      <PouringCuringSvg evalResult={curingEval} lang={lang} />

      {/* TS EN 206 / EBİS Lab */}
      <div className="card">
        <div className="card-title">
          <span>
            {isTr
              ? `TS EN 206 / EBİS 28 Günlük Numune Kabul Laboratuvarı (${input.concreteGrade}, fck = ${fck} MPa)`
              : `TS EN 206 / EBİS 28-Day Acceptance Lab (${input.concreteGrade}, fck = ${fck} MPa)`}
          </span>
          <span className={`badge badge-${ts206.accepted ? 'pass' : 'fail'}`}>
            {ts206.accepted ? (isTr ? 'PARTİ KABUL' : 'LOT ACCEPTED') : (isTr ? 'ŞÜPHELİ — KAROT GEREKLİ' : 'FAIL — CORE TEST REQUIRED')}
          </span>
        </div>

        <div className="grid-3" style={{ marginBottom: 12 }}>
          {samples.map((val, idx) => (
            <label key={idx} className="field">
              <div className="field-row">
                <span>{isTr ? `Numune #${idx + 1} [MPa]` : `Sample #${idx + 1} [MPa]`}</span>
                <span className="field-val">{val.toFixed(1)}</span>
              </div>
              <input
                type="number"
                step={0.5}
                min={10}
                max={80}
                value={val}
                onChange={(e) => {
                  const next = [...samples];
                  next[idx] = Number(e.target.value) || 0;
                  setSamples(next);
                }}
              />
            </label>
          ))}
        </div>

        <FormulaCard
          clause="TS EN 206 §8.2.1 & EBİS"
          title={isTr ? 'Başlangıç Üretimi Uygunluk Kriterleri (1 Kat İçin Min. ' + ts206.requiredSets + ' Takım)' : 'Initial Production Conformity Criteria'}
          symbolicTex="\bar{f}_{cm} \ge f_{ck} + 4\text{ MPa} \quad \wedge \quad f_{ci,\min} \ge f_{ck} - 4\text{ MPa}"
          substitutedTex={`\\bar{f}_{cm} = ${ts206.mean.toFixed(1)} \\ge ${ts206.criterion1Limit.toFixed(1)}, \\qquad f_{ci,\\min} = ${ts206.minVal.toFixed(1)} \\ge ${ts206.criterion2Limit.toFixed(1)}`}
          resultText={ts206.accepted ? (isTr ? 'KABUL' : 'PASS') : (isTr ? 'RED (TS EN 13791)' : 'REJECT')}
          status={ts206.accepted ? 'pass' : 'fail'}
          lang={lang}
        />
      </div>
    </>
  );
};
