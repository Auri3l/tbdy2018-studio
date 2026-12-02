import React, { useMemo, useState } from 'react';
import {
  CONCRETE_GRADES,
  EXPOSURE_SPECS,
  evaluateDurabilityAndCorrosion,
  type ExposureClass,
} from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { UI_TEXT } from '../../i18n/translations';
import { MaintenanceSvg } from '../visuals/MaintenanceSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

export const Step13MaintenanceDurability: React.FC<StepProps> = ({ input, lang }) => {
  const isTr = lang === 'tr';
  const t = UI_TEXT[lang];
  const fck = CONCRETE_GRADES[input.concreteGrade].fck;

  const [exposure, setExposure] = useState<ExposureClass>('XS1');
  const [coverMm, setCoverMm] = useState(35);

  const dur = useMemo(
    () => evaluateDurabilityAndCorrosion(exposure, coverMm, fck),
    [exposure, coverMm, fck]
  );

  const scheduleRows = [
    {
      periodTr: 'Yıllık (Her Sonbahar)',
      periodEn: 'Annual (Every Autumn)',
      tasksTr: 'Çatı/teras su yalıtımı, yağmur inişleri, bodrum drenaj pompası ve dış cephe derz mastik kontrolü.',
      tasksEn: 'Inspect roof waterproofing, drains, basement sump pumps & facade joint sealants.',
    },
    {
      periodTr: '5 Yılda Bir',
      periodEn: 'Every 5 Years',
      tasksTr: 'Bodrum perde/kolonlarda rutubet, pas lekesi, kabuk dökülmesi ve rötre çatlağı taraması.',
      tasksEn: 'Inspect basement walls/columns for dampness, rust staining, spalling & crack growth.',
    },
    {
      periodTr: '10 Yılda Bir',
      periodEn: 'Every 10 Years',
      tasksTr: 'Kıyı binalarında (XS1/XS3) yarı-hücre potansiyeli veya fenolftalein karbonatlaşma derinliği testi.',
      tasksEn: 'In marine zones (XS1/XS3), run half-cell potential or phenolphthalein carbonation checks.',
    },
    {
      periodTr: 'Deprem Sonrası (Acil)',
      periodEn: 'Post-Earthquake (Immediate)',
      tasksTr: 'Tüm kolon-kiriş birleşimleri, perde uç bölgeleri ve kısa kolonlarda 45° kesme çatlağı kontrolü (§15).',
      tasksEn: 'Inspect all beam-column joints, wall boundaries & short columns for 45° shear cracks (§15).',
    },
  ];

  return (
    <>
      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Çevre Etki Sınıfı (TS EN 206) & Paspayı Simülatörü' : 'Environmental Exposure & Cover Simulator'}</span>
        </div>
        <div className="grid-2">
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Çevre Etki Sınıfı' : 'Exposure Class'}</span>
            </div>
            <select value={exposure} onChange={(e) => setExposure(e.target.value as ExposureClass)}>
              {(Object.keys(EXPOSURE_SPECS) as ExposureClass[]).map((k) => (
                <option key={k} value={k}>
                  {k} — {isTr ? EXPOSURE_SPECS[k].nameTr : EXPOSURE_SPECS[k].nameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Net Paspayı (c_nom)' : 'Nominal Cover (c_nom)'}</span>
              <span className="field-val">{coverMm} mm</span>
            </div>
            <input type="range" min={15} max={60} step={5} value={coverMm} onChange={(e) => setCoverMm(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="grid-4">
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Min. Gereken Paspayı' : 'Min Required Cover'}</div>
          <div className="kpi-value" style={{ color: dur.coverOk ? 'var(--pass)' : 'var(--fail)' }}>
            {dur.spec.minCoverMm} mm
          </div>
          <div className="kpi-sub">{isTr ? 'Mevcut' : 'Current'}: {coverMm} mm</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Min. Beton Sınıfı' : 'Min Concrete Grade'}</div>
          <div className="kpi-value" style={{ color: dur.gradeOk ? 'var(--pass)' : 'var(--fail)' }}>
            C{dur.spec.minGradeFck}
          </div>
          <div className="kpi-sub">{isTr ? 'Seçilen' : 'Selected'}: {input.concreteGrade}</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? '50. Yıl Karbonatlaşma' : '50-Yr Carbonation'}</div>
          <div className="kpi-value" style={{ color: 'var(--warn)' }}>
            {dur.carbonationAt50YrMm.toFixed(1)} mm
          </div>
          <div className="kpi-sub">xc(50) = k·√50</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label">{isTr ? 'Tahmini Korozyon Yaşı' : 'Corrosion Init. Age'}</div>
          <div className="kpi-value" style={{ color: dur.status === 'pass' ? 'var(--pass)' : dur.status === 'warn' ? 'var(--warn)' : 'var(--fail)' }}>
            {dur.corrosionInitYear.toFixed(0)} {isTr ? 'yıl' : 'yr'}
          </div>
          <div className="kpi-sub">
            <span className={`badge badge-${dur.status}`}>
              {dur.status === 'pass' ? t.pass : dur.status === 'warn' ? t.warn : t.fail}
            </span>
          </div>
        </div>
      </div>

      <MaintenanceSvg durability={dur} coverMm={coverMm} lang={lang} />

      <div className="card">
        <div className="card-title">
          <span>{isTr ? 'Yapı Ömrü Periyodik Bakım & Muayene Takvimi' : 'Service-Life Maintenance & Inspection Schedule'}</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>{isTr ? 'Periyot' : 'Interval'}</th>
              <th>{isTr ? 'Yapılacak Kontroller & Bakım' : 'Required Inspections & Maintenance'}</th>
            </tr>
          </thead>
          <tbody>
            {scheduleRows.map((r) => (
              <tr key={r.periodTr}>
                <td className="mono" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {isTr ? r.periodTr : r.periodEn}
                </td>
                <td>{isTr ? r.tasksTr : r.tasksEn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
