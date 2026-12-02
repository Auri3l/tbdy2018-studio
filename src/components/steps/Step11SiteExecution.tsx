import React, { useState } from 'react';
import type { BuildingInput, TbdyCalculationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';
import { SiteExecutionSvg, type SiteDetailTopic } from '../visuals/SiteExecutionSvg';

interface StepProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  result: TbdyCalculationResult;
  lang: Lang;
}

const CHECKLIST_ITEMS: { id: string; groupTr: string; groupEn: string; textTr: string; textEn: string }[] = [
  { id: 'f1', groupTr: 'Kalıp', groupEn: 'Formwork', textTr: 'Aks, kot, kolon şakulü ve kalıp iç genişlikleri projeyle doğrulandı', textEn: 'Grid alignment, elevations, plumbness & form dimensions verified' },
  { id: 'f2', groupTr: 'Kalıp', groupEn: 'Formwork', textTr: 'Teleskopik dikmeler, altlık kalaslar ve yatay kuşak bağlantıları sıkı', textEn: 'Props, mudsills & lateral bracing locked' },
  { id: 'f3', groupTr: 'Kalıp', groupEn: 'Formwork', textTr: 'Kalıp içi talaş/tel artığı temizlendi ve kalıp yağı donatıya değmeden sürüldü', textEn: 'Formwork cleaned of debris; release agent applied off rebar' },
  { id: 'r1', groupTr: 'Donatı', groupEn: 'Rebar', textTr: 'Kolon/kiriş sarılma bölgesi etriye aralıkları (s ≤ 150 mm) ölçüldü', textEn: 'Confinement stirrup spacing verified in columns & beams' },
  { id: 'r2', groupTr: 'Donatı', groupEn: 'Rebar', textTr: 'Tüm deprem etriyeleri 135° kancalı, uç boyu ≥ max(6φ, 80 mm) (§7.2.8)', textEn: 'All seismic hoops have 135° hooks & ≥ max(6φ, 80 mm) tails' },
  { id: 'r3', groupTr: 'Donatı', groupEn: 'Rebar', textTr: 'Kolon-kiriş birleşim bölgesi içi etriyeleri eksiksiz yerleştirildi (§7.5.2.3)', textEn: 'Beam-column joint core stirrups installed completely (§7.5.2.3)' },
  { id: 'r4', groupTr: 'Donatı', groupEn: 'Rebar', textTr: 'Kolon filiz bindirmeleri orta 1/3 bölgede; boyuna donatıda kaynak yok (§7.2.7)', textEn: 'Column lap splices in middle third; no tack welds on rebar' },
  { id: 'r5', groupTr: 'Donatı', groupEn: 'Rebar', textTr: 'Kiriş uç kenetlenmeleri karşı kolon çekirdeğine uzatılıp 90° büküldü (§7.4.3.1)', textEn: 'Beam bars anchored into far column core with 90° bend' },
  { id: 'p1', groupTr: 'Paspayı & Tesisat', groupEn: 'Cover & MEP', textTr: 'Beton/plastik paspayı takozları (25–40 mm) ve döşeme sehpa demirleri tamam', textEn: 'Cover spacers (25–40 mm) & slab chair bars installed' },
  { id: 'p2', groupTr: 'Paspayı & Tesisat', groupEn: 'Cover & MEP', textTr: 'Elektrik/mekanik boruları kolon veya kiriş mesnet kritik bölgesinden geçmiyor', textEn: 'MEP conduits clear of column cores and beam support plastic hinges' },
  { id: 'd1', groupTr: 'Döküm Hazırlığı', groupEn: 'Pour Ready', textTr: 'Yedek dalgıç vibratör, şantiye el feneri ve kür örtüsü/su hattı sahada hazır', textEn: 'Backup poker vibrator, lighting & curing water/sheets on site' },
  { id: 'd2', groupTr: 'Döküm Hazırlığı', groupEn: 'Pour Ready', textTr: 'Beton irsaliyesi (sınıf, kıvam S3/S4, su-çimento oranı) ve EBİS numune kalıpları hazır', textEn: 'Batch ticket (grade, slump, w/c) & EBİS cube molds ready' },
];

export const Step11SiteExecution: React.FC<StepProps> = ({ lang }) => {
  const isTr = lang === 'tr';
  const [topic, setTopic] = useState<SiteDetailTopic>('hooks');
  const [checked, setChecked] = useState<Record<string, boolean>>({
    f1: true, f2: true, r1: true, r2: true, p1: true,
  });

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const doneCount = CHECKLIST_ITEMS.filter((it) => checked[it.id]).length;
  const allReady = doneCount === CHECKLIST_ITEMS.length;

  return (
    <>
      <div className="subtabs">
        <button type="button" className={`subtab ${topic === 'hooks' ? 'active' : ''}`} onClick={() => setTopic('hooks')}>
          {isTr ? '135° Etriye & Çiroz (§7.2.8)' : '135° Seismic Hooks (§7.2.8)'}
        </button>
        <button type="button" className={`subtab ${topic === 'splice' ? 'active' : ''}`} onClick={() => setTopic('splice')}>
          {isTr ? 'Kolon Bindirme Bölgesi (§7.3.3)' : 'Column Lap Splice (§7.3.3)'}
        </button>
        <button type="button" className={`subtab ${topic === 'anchorage' ? 'active' : ''}`} onClick={() => setTopic('anchorage')}>
          {isTr ? 'Kiriş Kenetlenmesi (§7.4.3)' : 'Beam Anchorage (§7.4.3)'}
        </button>
        <button type="button" className={`subtab ${topic === 'welding' ? 'active' : ''}`} onClick={() => setTopic('welding')}>
          {isTr ? 'Kaynak Yasağı & Paspayı (§7.2.7)' : 'No Tack Weld & Cover (§7.2.7)'}
        </button>
      </div>

      <SiteExecutionSvg topic={topic} lang={lang} />

      <div className="card">
        <div className="card-title">
          <span>
            {isTr
              ? 'Beton Döküm Öncesi Şantiye Teslim Kontrol Listesi (Demir–Kalıp Onayı)'
              : 'Pre-Pour Site Inspection Checklist (Formwork & Rebar Sign-Off)'}
          </span>
          <span className={`badge badge-${allReady ? 'pass' : 'warn'}`}>
            {doneCount} / {CHECKLIST_ITEMS.length} {isTr ? (allReady ? '· DÖKÜME HAZIR' : '· KONTROL SÜRÜYOR') : (allReady ? '· READY TO POUR' : '· IN PROGRESS')}
          </span>
        </div>

        <div className="grid-2" style={{ gap: 8 }}>
          {CHECKLIST_ITEMS.map((item) => {
            const isChecked = !!checked[item.id];
            return (
              <label
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 9,
                  padding: '8px 10px',
                  borderRadius: 7,
                  border: `1px solid ${isChecked ? 'var(--pass)' : 'var(--border)'}`,
                  background: isChecked ? 'var(--pass-soft)' : 'var(--bg-elevated)',
                  cursor: 'pointer',
                  fontSize: 12.5,
                }}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(item.id)}
                  style={{ marginTop: 3, accentColor: 'var(--pass)' }}
                />
                <div>
                  <span className="badge badge-clause" style={{ marginRight: 6, fontSize: 10 }}>
                    {isTr ? item.groupTr : item.groupEn}
                  </span>
                  <span>{isTr ? item.textTr : item.textEn}</span>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </>
  );
};
