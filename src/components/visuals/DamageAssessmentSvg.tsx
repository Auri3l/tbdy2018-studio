import React from 'react';
import type { Lang } from '../../i18n/translations';

export type DamagePatternId =
  | 'flexural'
  | 'shear_x'
  | 'joint'
  | 'buckling'
  | 'short_col'
  | 'infill';

interface DamageAssessmentSvgProps {
  selected: DamagePatternId;
  onSelect: (id: DamagePatternId) => void;
  lang: Lang;
}

const PATTERNS: {
  id: DamagePatternId;
  titleTr: string;
  titleEn: string;
  tagTr: string;
  tagEn: string;
  color: string;
}[] = [
  { id: 'flexural', titleTr: 'Eğilme Çatlağı', titleEn: 'Flexural Crack', tagTr: 'Sünek · SH/KH', tagEn: 'Ductile · SH/KH', color: 'var(--pass)' },
  { id: 'shear_x', titleTr: '45° X-Kesme Çatlağı', titleEn: '45° X-Shear Crack', tagTr: 'Gevrek · GÖÇME', tagEn: 'Brittle · COLLAPSE', color: 'var(--fail)' },
  { id: 'joint', titleTr: 'Birleşim Dağılması', titleEn: 'Joint Core Failure', tagTr: 'Gevrek · Ağır Hasar', tagEn: 'Brittle · Severe', color: 'var(--fail)' },
  { id: 'buckling', titleTr: 'Paspayı + Burkulma', titleEn: 'Spalling + Buckling', tagTr: 'İleri/Göçme · KH/GÖ', tagEn: 'Adv/Collapse · GÖ', color: 'var(--warn)' },
  { id: 'short_col', titleTr: 'Kısa Kolon Kesmesi', titleEn: 'Short Column Shear', tagTr: 'Gevrek · ACİL', tagEn: 'Brittle · CRITICAL', color: 'var(--fail)' },
  { id: 'infill', titleTr: 'Dolgu Duvar Ayrımı', titleEn: 'Infill Separation', tagTr: 'Yapısal Olmayan', tagEn: 'Non-Structural', color: 'var(--cyan)' },
];

export const DamageAssessmentSvg: React.FC<DamageAssessmentSvgProps> = ({
  selected,
  onSelect,
  lang,
}) => {
  const isTr = lang === 'tr';

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
        {isTr
          ? 'Deprem Sonrası Saha Hasar Anatomisi Atlası (İncelemek için karta tıklayın)'
          : 'Post-Earthquake Field Damage Atlas (Click a pattern to inspect)'}
      </div>
      <div className="grid-3" style={{ gap: 10 }}>
        {PATTERNS.map((p) => {
          const active = selected === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              style={{
                background: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 8,
                padding: 8,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <svg viewBox="0 0 150 90" style={{ height: 76, marginBottom: 4 }}>
                <rect x={45} y={8} width={60} height={74} fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth={1.4} />
                {p.id === 'flexural' && (
                  <>
                    <line x1={45} y1={65} x2={75} y2={65} stroke="var(--pass)" strokeWidth={2} />
                    <line x1={45} y1={73} x2={68} y2={73} stroke="var(--pass)" strokeWidth={2} />
                  </>
                )}
                {p.id === 'shear_x' && (
                  <>
                    <line x1={48} y1={16} x2={102} y2={74} stroke="var(--fail)" strokeWidth={2.4} />
                    <line x1={102} y1={16} x2={48} y2={74} stroke="var(--fail)" strokeWidth={2.4} />
                  </>
                )}
                {p.id === 'joint' && (
                  <>
                    <rect x={12} y={26} width={126} height={36} fill="var(--bg-elevated)" stroke="var(--border-strong)" />
                    <path d="M 48,28 L 102,60 M 102,28 L 48,60 M 62,32 L 88,58" stroke="var(--fail)" strokeWidth={2.2} />
                  </>
                )}
                {p.id === 'buckling' && (
                  <>
                    <polygon points="45,55 60,65 45,78" fill="var(--warn)" fillOpacity={0.5} />
                    <path d="M 55,50 Q 46,66 55,80" fill="none" stroke="var(--warn)" strokeWidth={2.4} />
                    <path d="M 95,50 Q 104,66 95,80" fill="none" stroke="var(--warn)" strokeWidth={2.4} />
                  </>
                )}
                {p.id === 'short_col' && (
                  <>
                    <rect x={12} y={40} width={33} height={42} fill="var(--cyan)" fillOpacity={0.25} stroke="var(--cyan)" />
                    <rect x={105} y={40} width={33} height={42} fill="var(--cyan)" fillOpacity={0.25} stroke="var(--cyan)" />
                    <line x1={47} y1={12} x2={103} y2={38} stroke="var(--fail)" strokeWidth={2.4} />
                    <line x1={103} y1={12} x2={47} y2={38} stroke="var(--fail)" strokeWidth={2.4} />
                  </>
                )}
                {p.id === 'infill' && (
                  <>
                    <rect x={52} y={14} width={46} height={62} fill="var(--cyan)" fillOpacity={0.18} stroke="var(--cyan)" strokeDasharray="3 2" />
                    <line x1={52} y1={14} x2={98} y2={76} stroke="var(--cyan)" strokeWidth={1.6} />
                  </>
                )}
              </svg>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
                {isTr ? p.titleTr : p.titleEn}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: 600, color: p.color }}>
                {isTr ? p.tagTr : p.tagEn}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
