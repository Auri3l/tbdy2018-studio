import React from 'react';
import type { Lang } from '../../i18n/translations';

export type SiteDetailTopic = 'hooks' | 'splice' | 'anchorage' | 'welding';

interface SiteExecutionSvgProps {
  topic: SiteDetailTopic;
  lang: Lang;
}

export const SiteExecutionSvg: React.FC<SiteExecutionSvgProps> = ({ topic, lang }) => {
  const isTr = lang === 'tr';

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? 'Şantiye Uygulama Karşılaştırması: Doğru (TBDY 2018) vs Hatalı İmalat'
          : 'Site Execution Comparison: Correct (TBDY 2018) vs Common Defect'}
      </div>
      <svg viewBox="0 0 640 230" role="img" aria-label="Site Execution Good vs Bad">
        {/* Divider */}
        <line x1={320} y1={14} x2={320} y2={216} stroke="var(--border)" strokeDasharray="4 4" />
        <text x={160} y={24} textAnchor="middle" fill="var(--pass)" fontSize={12} fontWeight={700}>
          ✓ {isTr ? 'DOĞRU UYGULAMA (TBDY 2018)' : 'CORRECT (TBDY 2018)'}
        </text>
        <text x={480} y={24} textAnchor="middle" fill="var(--fail)" fontSize={12} fontWeight={700}>
          ✕ {isTr ? 'HATALI ŞANTİYE UYGULAMASI' : 'COMMON SITE DEFECT'}
        </text>

        {topic === 'hooks' && (
          <>
            {/* Good: 135 deg hook */}
            <rect x={85} y={48} width={140} height={140} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
            <rect x={100} y={63} width={110} height={110} rx={8} fill="none" stroke="var(--pass)" strokeWidth={3} />
            <path d="M 103,72 L 126,95 M 107,66 L 130,89" stroke="var(--pass)" strokeWidth={2.6} />
            <circle cx={106} cy={69} r={5.5} fill="var(--accent-strong)" />
            <circle cx={204} cy={69} r={5.5} fill="var(--accent-strong)" />
            <circle cx={106} cy={167} r={5.5} fill="var(--accent-strong)" />
            <circle cx={204} cy={167} r={5.5} fill="var(--accent-strong)" />
            <text x={155} y={208} textAnchor="middle" fill="var(--pass)" fontSize={10.5} className="mono">
              135° · iç çap ≥ 5φ · uç ≥ max(6φ, 80mm)
            </text>

            {/* Bad: 90 deg hook opens */}
            <rect x={410} y={48} width={140} height={140} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
            <path d="M 425,63 L 535,63 L 535,173 L 425,173 L 425,85" fill="none" stroke="var(--fail)" strokeWidth={3} />
            <path d="M 425,63 L 452,63" stroke="var(--fail)" strokeWidth={3} />
            <circle cx={431} cy={69} r={5.5} fill="var(--accent-strong)" />
            <circle cx={529} cy={69} r={5.5} fill="var(--accent-strong)" />
            <circle cx={431} cy={167} r={5.5} fill="var(--accent-strong)" />
            <circle cx={529} cy={167} r={5.5} fill="var(--accent-strong)" />
            <text x={480} y={208} textAnchor="middle" fill="var(--fail)" fontSize={10.5} className="mono">
              {isTr ? '90° Kanca: Kabuk dökülünce açılır!' : '90° Hook: Pops open on spalling!'}
            </text>
          </>
        )}

        {topic === 'splice' && (
          <>
            {/* Good: splice in middle third */}
            <rect x={125} y={40} width={70} height={160} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <rect x={125} y={40} width={70} height={38} fill="var(--cyan)" fillOpacity={0.18} />
            <rect x={125} y={162} width={70} height={38} fill="var(--cyan)" fillOpacity={0.18} />
            <line x1={142} y1={105} x2={142} y2={200} stroke="var(--accent-strong)" strokeWidth={2.6} />
            <line x1={147} y1={40} x2={147} y2={135} stroke="var(--pass)" strokeWidth={2.6} />
            <text x={208} y={120} fill="var(--pass)" fontSize={10.5} className="mono">
              {isTr ? 'Orta 1/3 Bölge (lb)' : 'Middle 1/3 (lb)'}
            </text>

            {/* Bad: splice at floor joint */}
            <rect x={445} y={40} width={70} height={160} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <rect x={445} y={162} width={70} height={38} fill="var(--fail)" fillOpacity={0.22} />
            <line x1={462} y1={155} x2={462} y2={200} stroke="var(--accent-strong)" strokeWidth={2.6} />
            <line x1={467} y1={40} x2={467} y2={185} stroke="var(--fail)" strokeWidth={2.6} />
            <text x={524} y={182} fill="var(--fail)" fontSize={10.5} className="mono">
              {isTr ? 'Sarılma bölgesi ek YASAK!' : 'Splice in plastic hinge!'}
            </text>
          </>
        )}

        {topic === 'anchorage' && (
          <>
            {/* Good: bent inside far core */}
            <rect x={70} y={42} width={65} height={155} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <rect x={135} y={82} width={140} height={60} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <path d="M 265,94 L 82,94 L 82,135" fill="none" stroke="var(--pass)" strokeWidth={2.8} />
            <text x={160} y={214} textAnchor="middle" fill="var(--pass)" fontSize={10.5} className="mono">
              a ≥ 0.4·lb, b ≥ 12φ, a+b ≥ lb (§7.4.3.1b)
            </text>

            {/* Bad: cut short at face */}
            <rect x={390} y={42} width={65} height={155} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <rect x={455} y={82} width={140} height={60} fill="var(--bg-surface)" stroke="var(--border-strong)" />
            <path d="M 585,94 L 442,94" fill="none" stroke="var(--fail)" strokeWidth={2.8} />
            <text x={480} y={214} textAnchor="middle" fill="var(--fail)" fontSize={10.5} className="mono">
              {isTr ? 'Yetersiz kenetlenme: sıyrılma!' : 'Short anchorage: pull-out!'}
            </text>
          </>
        )}

        {topic === 'welding' && (
          <>
            {/* Good: tie wire */}
            <line x1={115} y1={50} x2={115} y2={185} stroke="var(--accent-strong)" strokeWidth={4} />
            <line x1={70} y1={118} x2={230} y2={118} stroke="var(--cyan)" strokeWidth={3} />
            <path d="M 105,108 L 125,128 M 125,108 L 105,128" stroke="var(--pass)" strokeWidth={2} />
            <text x={155} y={208} textAnchor="middle" fill="var(--pass)" fontSize={10.5} className="mono">
              {isTr ? 'Bağ Teli + Plastik Paspayı' : 'Tie Wire + Plastic Spacer'}
            </text>

            {/* Bad: tack weld + pipe */}
            <line x1={435} y1={50} x2={435} y2={185} stroke="var(--accent-strong)" strokeWidth={4} />
            <line x1={390} y1={118} x2={550} y2={118} stroke="var(--cyan)" strokeWidth={3} />
            <circle cx={435} cy={118} r={9} fill="var(--fail)" fillOpacity={0.5} stroke="var(--fail)" strokeWidth={2} />
            <text x={480} y={208} textAnchor="middle" fill="var(--fail)" fontSize={10.5} className="mono">
              {isTr ? 'Punta Kaynak YASAK (§7.2.7.3)!' : 'Tack Weld FORBIDDEN (§7.2.7.3)!'}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};
