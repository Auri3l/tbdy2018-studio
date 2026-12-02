import React from 'react';
import type { DurabilityEvaluation } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface MaintenanceSvgProps {
  durability: DurabilityEvaluation;
  coverMm: number;
  lang: Lang;
}

export const MaintenanceSvg: React.FC<MaintenanceSvgProps> = ({
  durability,
  coverMm,
  lang,
}) => {
  const isTr = lang === 'tr';
  const maxD = Math.max(coverMm * 1.25, durability.carbonationAt50YrMm * 1.2, 55);
  const xOf = (yr: number) => 48 + (yr / 75) * 265;
  const yOf = (d: number) => 185 - (Math.min(d, maxD) / maxD) * 145;

  const pathD = durability.profilePoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)},${yOf(p.depthMm).toFixed(1)}`)
    .join(' ');

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Karbonatlaşma Cephesi xc(t) vs Paspayı (${coverMm} mm) — 75 Yıllık Ömür Projeksiyonu`
          : `Carbonation Front xc(t) vs Cover (${coverMm} mm) — 75-Year Service Life`}
      </div>
      <svg viewBox="0 0 600 220" role="img" aria-label="Carbonation and Corrosion Profile">
        {/* Left Chart: Carbonation Depth */}
        <line x1={48} y1={28} x2={48} y2={185} stroke="var(--border-strong)" />
        <line x1={48} y1={185} x2={315} y2={185} stroke="var(--border-strong)" />
        {/* 50-year design life marker */}
        <line x1={xOf(50)} y1={28} x2={xOf(50)} y2={185} stroke="var(--accent-strong)" strokeDasharray="3 3" />
        <text x={xOf(50)} y={22} textAnchor="middle" fill="var(--accent-strong)" fontSize={9.5} className="mono">
          50 {isTr ? 'Yıl' : 'Yr'}
        </text>
        {/* Cover threshold */}
        <line x1={48} y1={yOf(coverMm)} x2={315} y2={yOf(coverMm)} stroke="var(--pass)" strokeWidth={1.8} strokeDasharray="5 3" />
        <text x={312} y={yOf(coverMm) - 5} textAnchor="end" fill="var(--pass)" fontSize={10} fontWeight={700} className="mono">
          {isTr ? 'Paspayı' : 'Cover'} = {coverMm} mm
        </text>

        <path d={pathD} fill="none" stroke="var(--warn)" strokeWidth={2.5} />
        {durability.profilePoints.map((p) => (
          <g key={p.year}>
            <circle cx={xOf(p.year)} cy={yOf(p.depthMm)} r={3.5} fill="var(--warn)" />
            <text x={xOf(p.year)} y={200} textAnchor="middle" fill="var(--text-muted)" fontSize={9.5} className="mono">
              {p.year}y
            </text>
          </g>
        ))}

        {/* Right: Concrete Cover & Spalling Schematic */}
        <rect x={365} y={35} width={210} height={150} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
        <rect
          x={365}
          y={35}
          width={210}
          height={Math.min(75, (durability.carbonationAt50YrMm / Math.max(coverMm, 10)) * 55)}
          fill="var(--warn)"
          fillOpacity={0.2}
        />
        <circle cx={470} cy={100} r={14} fill={durability.corrosionInitYear < 50 ? 'var(--fail)' : 'var(--accent-strong)'} />
        <text x={470} y={142} textAnchor="middle" fill="var(--text-primary)" fontSize={11} fontWeight={700} className="mono">
          t_korozyon ≈ {durability.corrosionInitYear.toFixed(0)} {isTr ? 'yıl' : 'yr'}
        </text>
        <text x={470} y={162} textAnchor="middle" fill="var(--text-secondary)" fontSize={10} className="mono">
          xc(50) = {durability.carbonationAt50YrMm.toFixed(1)} mm
        </text>
      </svg>
    </div>
  );
};
