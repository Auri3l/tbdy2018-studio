import React from 'react';
import type { SteelDesignResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface SteelStructureSvgProps {
  res: SteelDesignResult;
  lbM: number;
  lang: Lang;
}

export const SteelStructureSvg: React.FC<SteelStructureSvgProps> = ({ res, lbM, lang }) => {
  const isTr = lang === 'tr';
  const compactOk =
    res.flangeSlendernessBeam <= res.flangeLimit && res.webSlendernessBeam <= res.webLimit;

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Çelik Enkesit Narinliği (Tablo 9.3) & Kapasitesi Korunmuş Moment Birleşimi (§9.2.9–9.3)`
          : `Steel Compactness (Table 9.3) & Protected Zone Moment Connection (§9.2.9–9.3)`}
      </div>
      <svg viewBox="0 0 640 245" role="img" aria-label="Steel section and moment connection">
        {/* Left: IPE Beam Cross-Section */}
        <text x={115} y={18} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} fontWeight={700}>
          {res.beam.name} ({res.grade.id})
        </text>
        {/* Top flange, web, bottom flange */}
        <rect x={55} y={38} width={120} height={16} fill={compactOk ? 'var(--accent)' : 'var(--fail)'} fillOpacity={0.65} stroke="var(--accent-strong)" />
        <rect x={108} y={54} width={14} height={116} fill={compactOk ? 'var(--accent)' : 'var(--fail)'} fillOpacity={0.65} stroke="var(--accent-strong)" />
        <rect x={55} y={170} width={120} height={16} fill={compactOk ? 'var(--accent)' : 'var(--fail)'} fillOpacity={0.65} stroke="var(--accent-strong)" />

        <text x={115} y={206} textAnchor="middle" fill="var(--cyan)" fontSize={10.5} className="mono">
          bf/2tf = {res.flangeSlendernessBeam.toFixed(1)} (≤ {res.flangeLimit.toFixed(1)})
        </text>
        <text x={115} y={222} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
          hw/tw = {res.webSlendernessBeam.toFixed(1)} (≤ {res.webLimit.toFixed(1)})
        </text>

        {/* Divider */}
        <line x1={245} y1={14} x2={245} y2={232} stroke="var(--border)" strokeDasharray="4 4" />

        {/* Right: Moment Connection + Protected Zone + Splice >= 1.2m */}
        <text x={445} y={18} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} fontWeight={700}>
          {res.col.name} + {res.beam.name} ({isTr ? 'Sünek Birleşim' : 'Ductile Joint'})
        </text>

        {/* Column */}
        <rect x={300} y={32} width={54} height={195} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
        {/* Continuity plates */}
        <line x1={300} y1={95} x2={354} y2={95} stroke="var(--cyan)" strokeWidth={2} />
        <line x1={300} y1={155} x2={354} y2={155} stroke="var(--cyan)" strokeWidth={2} />

        {/* Column Splice Offset >= 1.2m */}
        <line x1={296} y1={46} x2={358} y2={46} stroke="var(--warn)" strokeWidth={2} strokeDasharray="4 2" />
        <text x={364} y={50} fill="var(--warn)" fontSize={9.5} fontWeight={700} className="mono">
          {isTr ? 'Kolon Eki ≥ 1.2 m (§9.2.10)' : 'Col Splice ≥ 1.2 m (§9.2.10)'}
        </text>

        {/* Beam */}
        <rect x={354} y={95} width={245} height={60} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
        {/* Protected Zone (§9.2.9) */}
        <rect x={354} y={95} width={86} height={60} fill="var(--warn)" fillOpacity={0.22} stroke="var(--warn)" strokeDasharray="3 2" />
        <text x={397} y={122} textAnchor="middle" fill="var(--warn)" fontSize={9.5} fontWeight={700}>
          {isTr ? 'Kapasitesi' : 'Protected'}
        </text>
        <text x={397} y={134} textAnchor="middle" fill="var(--warn)" fontSize={9.5} fontWeight={700}>
          {isTr ? 'Korunmuş' : 'Zone'}
        </text>

        {/* 8.8 / 10.9 Pretensioned Bolts */}
        {[106, 125, 144].map((cy) => (
          <circle key={cy} cx={366} cy={cy} r={3.2} fill="var(--cyan)" />
        ))}

        {/* Lateral Bracing Lb */}
        <line x1={354} y1={174} x2={560} y2={174} stroke={lbM <= res.lbMaxM ? 'var(--pass)' : 'var(--fail)'} strokeWidth={1.6} />
        <polygon points="555,169 565,174 555,179" fill={lbM <= res.lbMaxM ? 'var(--pass)' : 'var(--fail)'} />
        <text x={457} y={190} textAnchor="middle" fill={lbM <= res.lbMaxM ? 'var(--pass)' : 'var(--fail)'} fontSize={10} fontWeight={700} className="mono">
          Lb = {lbM.toFixed(2)} m (≤ {res.lbMaxM.toFixed(2)} m)
        </text>
        <text x={457} y={214} textAnchor="middle" fill="var(--text-secondary)" fontSize={10} className="mono">
          ΣM*pc / ΣM*pb = {res.scwbRatio.toFixed(2)}× (&gt; 1.00)
        </text>
      </svg>
    </div>
  );
};
