import React, { useMemo, useState } from 'react';
import {
  computeChapter15Sampling,
  evaluateBuildingDamagePerformance,
  evaluateCoreSamples,
  type KnowledgeLevel,
} from '../../engine';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { FormulaCard } from '../MathFormula';
import { DamageAssessmentSvg, type DamagePatternId } from '../visuals/DamageAssessmentSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

const PATTERN_NOTES: Record<DamagePatternId, { tr: string; en: string }> = {
  flexural: {
    tr: 'Eğilme çatlağı eleman eksenine diktir ve çekme bölgesinde başlar. Sünek davranışı gösterir; 0.3 mm üstü çatlaklar epoksi enjeksiyonu gerektirir.',
    en: 'Flexural cracks run perpendicular to the member axis in tension zones. Indicates ductile behavior; >0.3 mm cracks require epoxy injection.',
  },
  shear_x: {
    tr: '45° X-şekilli diyagonal çatlaklar gevrek kesme yetersizliğinin (yetersiz etriye / yüksek kesme kuvveti) işaretidir. §15.8.5 uyarınca eleman Göçme Bölgesi’ndedir!',
    en: '45° X-shaped diagonal cracks indicate brittle shear failure. Under §15.8.5, the member is automatically in the Collapse Region!',
  },
  joint: {
    tr: 'Kolon-kiriş birleşim bölgesinde X çatlağı ve beton dağılması, §7.5 birleşim etriyesi eksikliğinden kaynaklanır; çerçeve rijitliğini hızla yok eder.',
    en: 'Joint core diagonal cracking/spalling stems from missing joint stirrups (§7.5) and rapidly degrades frame stability.',
  },
  buckling: {
    tr: 'Kabuk betonunun dökülüp boyuna donatının dışa burkulması, sıklaştırılmamış veya 90° kancalı etriye sonucudur. İleri/Göçme hasar seviyesidir.',
    en: 'Cover spalling with buckled longitudinal bars indicates inadequate confinement or 90° hooks. Severe/Collapse damage state.',
  },
  short_col: {
    tr: 'Bant pencere veya yarı-yüksek dolgu duvar nedeniyle serbest boyu kısalan kolonda V = 2Mp/ln kesmesi ani gevrek kırılmaya yol açar.',
    en: 'Ribbon windows or partial infill shorten clear column height, multiplying shear demand V = 2Mp/ln into brittle failure.',
  },
  infill: {
    tr: 'Dolgu duvar köşe ezilmesi ve çerçeveden ayrışma yapısal olmayan hasardır; ancak devrilme riski varsa tahliye ve duvar örümü gerektirir.',
    en: 'Infill corner crushing and frame separation are non-structural, though out-of-plane falling hazards must be cordoned.',
  },
};

export const Step14DamageAssessment: React.FC<StepProps> = ({ input, result, lang }) => {
  const isTr = lang === 'tr';
  const [subTab, setSubTab] = useState<'cores' | 'damage' | 'retrofit'>('cores');

  // 14A: Chapter 15 Sampling & Core Statistics
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>('comprehensive');
  const [hasProjects, setHasProjects] = useState(true);
  const [cores, setCores] = useState<number[]>([22.0, 21.0, 23.0, 10.0, 22.5, 21.5]);

  const totalArea = result.massStiffness.floorArea * input.stories;
  const samplingPlan = useMemo(
    () => computeChapter15Sampling(totalArea, input.stories, input.bks, knowledgeLevel, hasProjects),
    [totalArea, input.stories, input.bks, knowledgeLevel, hasProjects]
  );
  const coreStats = useMemo(() => evaluateCoreSamples(cores), [cores]);

  // 14B: Damage Pattern & §15.8 Simulator
  const [selectedPattern, setSelectedPattern] = useState<DamagePatternId>('shear_x');
  const [beamSignifPct, setBeamSignifPct] = useState(18);
  const [beamAdvPct, setBeamAdvPct] = useState(12);
  const [beamCollapsePct, setBeamCollapsePct] = useState(0);
  const [vertAdvShearPct, setVertAdvShearPct] = useState(8);
  const [vertTopBotSignifPct, setVertTopBotSignifPct] = useState(10);
  const [brittleCount, setBrittleCount] = useState(0);

  const damageEval = useMemo(
    () =>
      evaluateBuildingDamagePerformance({
        beamSignifPct,
        beamAdvPct,
        beamCollapsePct,
        vertAdvShearPct,
        vertTopBotSignifShearPct: vertTopBotSignifPct,
        brittleCount,
        isTopStory: false,
      }),
    [beamSignifPct, beamAdvPct, beamCollapsePct, vertAdvShearPct, vertTopBotSignifPct, brittleCount]
  );

  return (
    <>
      <div className="subtabs">
        <button type="button" className={`subtab ${subTab === 'cores' ? 'active' : ''}`} onClick={() => setSubTab('cores')}>
          {isTr ? '14A. Bilgi Düzeyi & Karot (§15.2)' : '14A. Knowledge Level & Cores (§15.2)'}
        </button>
        <button type="button" className={`subtab ${subTab === 'damage' ? 'active' : ''}`} onClick={() => setSubTab('damage')}>
          {isTr ? '14B. Saha Hasar Tespiti & Performans (§15.8)' : '14B. Damage Inspection & Perf. (§15.8)'}
        </button>
        <button type="button" className={`subtab ${subTab === 'retrofit' ? 'active' : ''}`} onClick={() => setSubTab('retrofit')}>
          {isTr ? '14C. Güçlendirme Yöntemleri (§15.10, Ek 15B)' : '14C. Retrofitting Methods (§15.10)'}
        </button>
      </div>

      {subTab === 'cores' && (
        <>
          <div className="card">
            <div className="grid-2">
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Bilgi Düzeyi (Tablo 15.1)' : 'Knowledge Level (Table 15.1)'}</span>
                </div>
                <select value={knowledgeLevel} onChange={(e) => setKnowledgeLevel(e.target.value as KnowledgeLevel)}>
                  <option value="comprehensive">{isTr ? 'Kapsamlı Bilgi Düzeyi (Katsayı = 1.00)' : 'Comprehensive (Factor = 1.00)'}</option>
                  <option value="limited">{isTr ? 'Sınırlı Bilgi Düzeyi (Katsayı = 0.75, BKS=3)' : 'Limited (Factor = 0.75, BKS=3 only)'}</option>
                </select>
              </label>
              <label className="field" style={{ justifyContent: 'center' }}>
                <div className="field-row">
                  <span>{isTr ? 'Mevcut Betonarme Projesi' : 'Existing Structural Drawings'}</span>
                </div>
                <button type="button" className={`btn btn-sm ${hasProjects ? 'btn-primary' : ''}`} onClick={() => setHasProjects((p) => !p)}>
                  {hasProjects ? (isTr ? 'Proje Mevcut' : 'Drawings Available') : (isTr ? 'Proje Yok (Röleve)' : 'No Drawings')}
                </button>
              </label>
            </div>
          </div>

          {!samplingPlan.isLegal && (
            <div className="card" style={{ borderColor: 'var(--fail)', background: 'var(--fail-soft)', fontSize: 12.5 }}>
              <strong>§15.2.2.1 İhlali:</strong>{' '}
              {isTr
                ? `Seçilen bina BKS=${input.bks} sınıfında olduğu için Sınırlı Bilgi Düzeyi KULLANILAMAZ; Kapsamlı Bilgi Düzeyi zorunludur.`
                : `BKS=${input.bks} prohibits Limited Knowledge Level; Comprehensive Knowledge Level is mandatory.`}
            </div>
          )}

          <div className="grid-4">
            <div className="kpi-tile">
              <div className="kpi-label">{isTr ? 'Bilgi Düzeyi Katsayısı' : 'Knowledge Factor'}</div>
              <div className="kpi-value" style={{ color: samplingPlan.isLegal ? 'var(--cyan)' : 'var(--fail)' }}>
                {samplingPlan.knowledgeFactor.toFixed(2)}
              </div>
              <div className="kpi-sub">Tablo 15.1</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">{isTr ? 'Min. Toplam Karot' : 'Min Total Cores'}</div>
              <div className="kpi-value">{samplingPlan.minCoresTotal} {isTr ? 'adet' : 'pcs'}</div>
              <div className="kpi-sub">{isTr ? `Zemin ≥${samplingPlan.minCoresGround}, Kat ≥${samplingPlan.minCoresUpperPerStory}` : `Gnd ≥${samplingPlan.minCoresGround}, Typ ≥${samplingPlan.minCoresUpperPerStory}`}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">{isTr ? 'Sıyırma / Röntgen (Kolon)' : 'Strip / Scan (Col)'}</div>
              <div className="kpi-value">{samplingPlan.strippingPctColWall}% / {samplingPlan.scannerPctColWall}%</div>
              <div className="kpi-sub">§15.2.4–15.2.5</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">{isTr ? 'Mevcut Beton (fcm)' : 'Existing Concrete (fcm)'}</div>
              <div className="kpi-value" style={{ color: 'var(--pass)' }}>
                {coreStats.fcmExisting.toFixed(2)} MPa
              </div>
              <div className="kpi-sub">
                {coreStats.rejectedOutlier !== null
                  ? isTr ? `Sapan elendi: ${coreStats.rejectedOutlier} MPa` : `Outlier rejected: ${coreStats.rejectedOutlier}`
                  : isTr ? 'Sapan yok' : 'No outlier'}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>{isTr ? 'Karot Numunesi İstatistik Hesaplayıcı (§15.2.5.3 — %75 Sapan Kuralı)' : 'Core Sample Statistical Calculator (§15.2.5.3 — 75% Outlier Rule)'}</span>
            </div>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              {cores.map((val, idx) => (
                <label key={idx} className="field">
                  <div className="field-row">
                    <span>{isTr ? `Karot #${idx + 1} [MPa]` : `Core #${idx + 1} [MPa]`}</span>
                    <span className="field-val">{val.toFixed(1)}</span>
                  </div>
                  <input
                    type="number"
                    step={0.5}
                    min={5}
                    max={60}
                    value={val}
                    onChange={(e) => {
                      const next = [...cores];
                      next[idx] = Number(e.target.value) || 0;
                      setCores(next);
                    }}
                  />
                </label>
              ))}
            </div>

            <FormulaCard
              clause="§15.2.5.3 & §15.2.12"
              title={isTr ? 'Mevcut Beton Basınç Dayanımı (fcm) — Malzeme Katsayısına Bölünmez!' : 'Existing Concrete Strength (fcm) — No Material Factor!'}
              symbolicTex="f_{cm} = \max\!\left(\bar{f} - \sigma,\;\; 0.85\,\bar{f}\right) \qquad (\text{Eğer } f_{\min} < 0.75\,\bar{f}_{\text{diğer}} \implies \text{ele})"
              substitutedTex={`\\bar{f} = ${coreStats.mean.toFixed(2)},\\; \\sigma = ${coreStats.stdDev.toFixed(2)} \\implies \\max(${coreStats.meanMinusStd.toFixed(2)},\\; ${coreStats.eightyFivePctMean.toFixed(2)}) = ${coreStats.fcmExisting.toFixed(2)}\\text{ MPa}`}
              resultText={`fcm = ${coreStats.fcmExisting.toFixed(2)} MPa`}
              whyText={isTr ? coreStats.ruleAppliedTr : coreStats.ruleAppliedEn}
              lang={lang}
            />
          </div>
        </>
      )}

      {subTab === 'damage' && (
        <>
          <DamageAssessmentSvg selected={selectedPattern} onSelect={setSelectedPattern} lang={lang} />

          <div className="card" style={{ borderLeft: '3px solid var(--cyan)', fontSize: 13 }}>
            <strong>{isTr ? 'Seçili Hasar Mekanizması Yorumu:' : 'Selected Damage Mechanism:'}</strong>{' '}
            {isTr ? PATTERN_NOTES[selectedPattern].tr : PATTERN_NOTES[selectedPattern].en}
          </div>

          <div className="card">
            <div className="card-title">
              <span>{isTr ? 'Bölüm 15.8 Bina Performans & Saha Hasar Derecesi Simülatörü' : 'Chapter 15.8 Building Performance & Field Damage Simulator'}</span>
              <span className={`badge badge-${damageEval.colorToken}`}>{damageEval.level}</span>
            </div>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Belirgin Hasarlı Kiriş %' : 'Signif. Damaged Beams %'}</span>
                  <span className="field-val">{beamSignifPct}%</span>
                </div>
                <input type="range" min={0} max={60} value={beamSignifPct} onChange={(e) => setBeamSignifPct(Number(e.target.value))} />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'İleri Hasarlı Kiriş %' : 'Adv. Damaged Beams %'}</span>
                  <span className="field-val">{beamAdvPct}%</span>
                </div>
                <input type="range" min={0} max={50} value={beamAdvPct} onChange={(e) => setBeamAdvPct(Number(e.target.value))} />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Göçme Bölgesi Kiriş %' : 'Collapse Region Beams %'}</span>
                  <span className="field-val">{beamCollapsePct}%</span>
                </div>
                <input type="range" min={0} max={35} value={beamCollapsePct} onChange={(e) => setBeamCollapsePct(Number(e.target.value))} />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'İleri Hasarlı Kolon/Perde Kesme %' : 'Adv. Vertical Shear Share %'}</span>
                  <span className="field-val">{vertAdvShearPct}%</span>
                </div>
                <input type="range" min={0} max={50} value={vertAdvShearPct} onChange={(e) => setVertAdvShearPct(Number(e.target.value))} />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Alt+Üst Belirgin Hasarlı Düşey %' : 'Top+Bot Signif. Vertical %'}</span>
                  <span className="field-val">{vertTopBotSignifPct}%</span>
                </div>
                <input type="range" min={0} max={50} value={vertTopBotSignifPct} onChange={(e) => setVertTopBotSignifPct(Number(e.target.value))} />
              </label>
              <label className="field">
                <div className="field-row">
                  <span>{isTr ? 'Gevrek Kesme Hasarlı Eleman' : 'Brittle Shear Failures'}</span>
                  <span className="field-val">{brittleCount}</span>
                </div>
                <input type="range" min={0} max={5} value={brittleCount} onChange={(e) => setBrittleCount(Number(e.target.value))} />
              </label>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 8,
                background: `var(--${damageEval.colorToken}-soft)`,
                border: `1px solid var(--${damageEval.colorToken})`,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14, color: `var(--${damageEval.colorToken})` }}>
                {isTr ? damageEval.fieldGradeTr : damageEval.fieldGradeEn}
              </div>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>
                {isTr ? damageEval.actionTr : damageEval.actionEn}
              </div>
            </div>
          </div>
        </>
      )}

      {subTab === 'retrofit' && (
        <div className="card">
          <div className="card-title">
            <span>{isTr ? 'TBDY 2018 Bölüm 15 Güçlendirme Teknikleri Özeti' : 'TBDY 2018 Chapter 15 Retrofitting Summary'}</span>
            <span className="badge badge-clause">§15.9 – §15.10, Ek 15B</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>{isTr ? 'Yöntem' : 'Method'}</th>
                <th>{isTr ? 'Madde' : 'Clause'}</th>
                <th>{isTr ? 'Ne Sağlar?' : 'Purpose'}</th>
                <th>{isTr ? 'Kritik TBDY 2018 Şartı' : 'Key TBDY 2018 Requirement'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 700 }}>{isTr ? 'Betonarme Mantolama' : 'RC Jacketing'}</td>
                <td><span className="badge badge-clause">§15.10.1.1</span></td>
                <td>{isTr ? 'Kesme + Eksenel + Eğilme' : 'Shear + Axial + Flexure'}</td>
                <td>{isTr ? 'Manto kalınlığı ≥ 100 mm; kesme/basınç dayanımı 0.90 ile çarpılır.' : 'Min jacket 100 mm; shear/axial capacity multiplied by 0.90.'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>{isTr ? 'Çelik Sargı / Mantolama' : 'Steel Jacketing'}</td>
                <td><span className="badge badge-clause">§15.10.1.2</span></td>
                <td>{isTr ? 'Süneklik + Kesme + Eksenel' : 'Ductility + Shear + Axial'}</td>
                <td>{isTr ? '4 köşede boyuna köşebent + kaynaklı yatay plakalar; boşluksuz epoksi/harç.' : '4 corner angles + welded straps; zero gap grouting.'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>{isTr ? 'Lifli Polimer (CFRP / LP)' : 'FRP Wrapping'}</td>
                <td><span className="badge badge-clause">Ek 15B</span></td>
                <td>{isTr ? 'Kesme + Sargı (Hızlı, Mimari Kayıp Yok)' : 'Shear + Confinement'}</td>
                <td>{isTr ? 'Köşe yuvarlatma rc; etkin birim uzama εf ≤ min(0.004, 0.50·εfu).' : 'Rounded corners rc; εf ≤ min(0.004, 0.50·εfu).'}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700 }}>{isTr ? 'Yeni Betonarme Perde Ekleme' : 'Added RC Shear Walls'}</td>
                <td><span className="badge badge-clause">§15.9.3.2</span></td>
                <td>{isTr ? 'Global Rijitlik + Öteleme Kontrolü' : 'Global Stiffness + Drift'}</td>
                <td>{isTr ? 'Temelden çatıya sürekli olmalı; mevcut çerçeveye ankrajlı bağlanmalıdır.' : 'Continuous foundation-to-roof with doweled frame interface.'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
