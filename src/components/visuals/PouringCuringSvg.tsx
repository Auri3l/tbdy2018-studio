import React from 'react';
import type { PouringCuringEvaluation } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface PouringCuringSvgProps {
  evalResult: PouringCuringEvaluation;
  lang: Lang;
}

export const PouringCuringSvg: React.FC<PouringCuringSvgProps> = ({ evalResult, lang }) => {
  const isTr = lang === 'tr';
  const pts = evalResult.strengthCurve;

  const xOf = (day: number) => 45 + (day / 28) * 265;
  const yOf = (ratio: number) => 185 - ratio * 145;
  const pathD = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.day).toFixed(1)},${yOf(p.ratio).toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid-2">
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr ? 'Dayanım Kazanımı fc(t) / f28 & Kalıp Söküm Eşikleri' : 'Strength Gain fc(t) / f28 & Stripping Thresholds'}
        </div>
        <svg viewBox="0 0 340 220" role="img" aria-label="Strength gain curve">
          {[0.5, 0.7, 1.0].map((r) => (
            <g key={r}>
              <line x1={45} y1={yOf(r)} x2={315} y2={yOf(r)} stroke="var(--grid-line)" strokeDasharray="3 3" />
              <text x={38} y={yOf(r) + 4} textAnchor="end" fill="var(--text-muted)" fontSize={9.5} className="mono">
                {(r * 100).toFixed(0)}%
              </text>
            </g>
          ))}
          <line x1={45} y1={28} x2={45} y2={185} stroke="var(--border-strong)" />
          <line x1={45} y1={185} x2={315} y2={185} stroke="var(--border-strong)" />

          <path d={pathD} fill="none" stroke="var(--cyan)" strokeWidth={2.5} />
          {pts.map((p) => (
            <g key={p.day}>
              <circle cx={xOf(p.day)} cy={yOf(p.ratio)} r={3.8} fill="var(--cyan)" />
              <text x={xOf(p.day)} y={200} textAnchor="middle" fill="var(--text-muted)" fontSize={9.5} className="mono">
                {p.day}g
              </text>
            </g>
          ))}
          <text x={180} y={214} textAnchor="middle" fill="var(--text-secondary)" fontSize={10}>
            {isTr ? 'Beton Yaşı [gün]' : 'Concrete Age [days]'}
          </text>
        </svg>
      </div>

      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr ? 'İç Vibratör Daldırma Grid & Tabaka Kuralları' : 'Internal Poker Vibrator Grid & Lift Rules'}
        </div>
        <svg viewBox="0 0 340 220" role="img" aria-label="Vibrator placement guide">
          {/* Two lifts of concrete */}
          <rect x={30} y={118} width={280} height={56} fill="var(--accent)" fillOpacity={0.14} stroke="var(--border-strong)" />
          <rect x={30} y={62} width={280} height={56} fill="var(--cyan)" fillOpacity={0.14} stroke="var(--border-strong)" />
          <text x={30} y={20} fill="var(--cyan)" fontSize={9.5} fontWeight={700} className="mono">
            {isTr ? 'Üst: Yeni Tabaka (max 45–50 cm)' : 'Top: Fresh Lift (max 45–50 cm)'}
          </text>
          <text x={30} y={34} fill="var(--text-muted)" fontSize={9.5} className="mono">
            {isTr ? 'Alt: Önceki Tabaka (10 cm geçiş)' : 'Bottom: Previous Lift (10 cm overlap)'}
          </text>

          {/* Vertical vibrator pokers overlapping 1.5R */}
          {[95, 175, 255].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={100} r={44} fill="var(--pass)" fillOpacity={0.08} stroke="var(--pass)" strokeDasharray="3 3" />
              <rect x={cx - 4} y={44} width={8} height={96} rx={3} fill="var(--warn)" />
            </g>
          ))}
          <text x={170} y={196} textAnchor="middle" fill="var(--pass)" fontSize={10} fontWeight={600}>
            {isTr ? 'Düşey daldır · Alt tabakaya 10 cm gir · 5–15 sn · Donatıya değme' : 'Insert vertically · 10 cm into lower lift · 5–15s'}
          </text>
        </svg>
      </div>
    </div>
  );
};
