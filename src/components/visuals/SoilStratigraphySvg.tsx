import React from 'react';
import { SOIL_PROFILES } from '../../engine';
import type { SoilClass, SpectrumParams } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface SoilStratigraphySvgProps {
  soilClass: SoilClass;
  dd2: SpectrumParams;
  lang: Lang;
}

export const SoilStratigraphySvg: React.FC<SoilStratigraphySvgProps> = ({
  soilClass,
  dd2,
  lang,
}) => {
  const isTr = lang === 'tr';
  const profile = SOIL_PROFILES[soilClass];

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Yerel Zemin Profili (Tablo 16.1) — Sınıf ${soilClass}`
          : `Local Soil Stratigraphy (Tablo 16.1) — Class ${soilClass}`}
      </div>
      <svg viewBox="0 0 340 245" role="img" aria-label="Soil stratigraphy">
        {/* Surface & Building Footing */}
        <line x1={20} y1={45} x2={320} y2={45} stroke="var(--border-strong)" strokeWidth={1.5} />
        <rect x={120} y={24} width={100} height={21} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.5} />
        <text x={170} y={38} textAnchor="middle" fill="var(--text-primary)" fontSize={10} fontWeight={600}>
          {isTr ? 'Temel Kotu (0 m)' : 'Foundation (0 m)'}
        </text>

        {/* Upper 30m soil column */}
        <rect
          x={50}
          y={45}
          width={240}
          height={140}
          fill={profile.color}
          fillOpacity={0.22}
          stroke={profile.color}
          strokeWidth={1.5}
        />

        {/* Soil texture lines */}
        {[72, 100, 128, 156].map((y, idx) => (
          <line
            key={y}
            x1={50}
            y1={y}
            x2={290}
            y2={y}
            stroke={profile.color}
            strokeOpacity={0.35}
            strokeDasharray={idx % 2 === 0 ? '5 4' : '2 3'}
          />
        ))}

        {/* Depth ruler */}
        <line x1={32} y1={45} x2={32} y2={185} stroke="var(--text-muted)" strokeWidth={1.2} />
        <text x={28} y={52} textAnchor="end" fill="var(--text-muted)" fontSize={9.5} className="mono">
          0m
        </text>
        <text x={28} y={185} textAnchor="end" fill="var(--text-muted)" fontSize={9.5} className="mono">
          30m
        </text>

        {/* Soil Parameters Overlay */}
        <text x={170} y={88} textAnchor="middle" fill="var(--text-primary)" fontSize={16} fontWeight={700}>
          {soilClass}
        </text>
        <text x={170} y={108} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} className="mono">
          Vs,30: {profile.vs30}
        </text>
        <text x={170} y={128} textAnchor="middle" fill="var(--cyan)" fontSize={12} fontWeight={700} className="mono">
          Fs = {dd2.fs.value.toFixed(3)} · F1 = {dd2.f1.value.toFixed(3)}
        </text>
        <text x={170} y={150} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
          SDS = {dd2.sds.toFixed(3)}g · SD1 = {dd2.sd1.toFixed(3)}g
        </text>

        {/* Bedrock */}
        <rect x={50} y={185} width={240} height={42} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.5} />
        <text x={170} y={210} textAnchor="middle" fill="var(--text-muted)" fontSize={10.5} fontWeight={600}>
          {isTr ? 'Referans Anakaya (Vs30 = 760 m/s)' : 'Reference Bedrock (Vs30 = 760 m/s)'}
        </text>

        {/* Upward seismic wave arrows */}
        {[95, 170, 245].map((x) => (
          <path
            key={x}
            d={`M ${x},192 L ${x},166 M ${x - 4},171 L ${x},166 L ${x + 4},171`}
            stroke="var(--warn)"
            strokeWidth={1.6}
            fill="none"
          />
        ))}
      </svg>
    </div>
  );
};
