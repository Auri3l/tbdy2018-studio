import React from 'react';
import type { FoundationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface FoundationSvgProps {
  fdn: FoundationResult;
  gwDepth: number;
  lang: Lang;
}

export const FoundationSvg: React.FC<FoundationSvgProps> = ({ fdn, gwDepth, lang }) => {
  const isTr = lang === 'tr';
  const maxQ = Math.max(fdn.qMax, fdn.qtDesign, 100);
  const scaleH = (q: number) => (q / maxQ) * 58;

  const matX = 110;
  const matW = 360;
  const matY = 105;
  const matH = 34;

  const hLeft = scaleH(fdn.qMin);
  const hRight = scaleH(fdn.qMax);
  const hLimit = scaleH(fdn.qtDesign);

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Radye Temel Taban Gerilmesi, Kayma & Zımbalama Kesiti (${fdn.lf.toFixed(1)}×${fdn.bf.toFixed(1)} m, hf=${fdn.hf.toFixed(2)} m)`
          : `Mat Foundation Bearing Pressure, Sliding & Punching (${fdn.lf.toFixed(1)}×${fdn.bf.toFixed(1)} m, hf=${fdn.hf.toFixed(2)} m)`}
      </div>
      <svg viewBox="0 0 600 255" role="img" aria-label="Foundation bearing and sliding diagram">
        {/* Superstructure stub */}
        <rect x={150} y={32} width={280} height={73} fill="var(--accent)" fillOpacity={0.08} stroke="var(--border-strong)" strokeDasharray="4 3" />
        {/* Critical Interior Column + Punching Cone */}
        <rect x={275} y={32} width={30} height={73} fill="var(--accent-soft)" stroke="var(--accent-strong)" strokeWidth={1.6} />
        <polygon points="275,105 305,105 322,139 258,139" fill="var(--warn)" fillOpacity={0.28} stroke="var(--warn)" strokeDasharray="3 2" />
        <text x={290} y={24} textAnchor="middle" fill="var(--text-primary)" fontSize={10} fontWeight={700} className="mono">
          Nf={fdn.nfTotal.toFixed(0)} kN · Mf={fdn.mfTotal.toFixed(0)} kNm
        </text>

        {/* Base Shear Arrow */}
        <path d="M 65,92 L 145,92 M 138,87 L 145,92 L 138,97" stroke="var(--cyan)" strokeWidth={2.4} fill="none" />
        <text x={65} y={82} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
          VtE={fdn.vteBase.toFixed(0)} kN
        </text>

        {/* Mat Slab */}
        <rect x={matX} y={matY} width={matW} height={matH} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
        <text x={matX + 12} y={matY + 21} fill="var(--text-secondary)" fontSize={10} className="mono">
          hf = {fdn.hf.toFixed(2)} m
        </text>

        {/* Passive Soil Wedge on Right */}
        <polygon points={`${matX + matW},${matY + 6} ${matX + matW + 55},${matY + 6} ${matX + matW},${matY + matH}`} fill="var(--pass)" fillOpacity={0.22} stroke="var(--pass)" />
        <text x={matX + matW + 8} y={matY + 2} fill="var(--pass)" fontSize={9.5} className="mono">
          0.3·Rpt={ (0.3 * fdn.rptPassive).toFixed(0) }kN
        </text>

        {/* Bearing Pressure Diagram below Mat */}
        <polygon
          points={`${matX},${matY + matH} ${matX + matW},${matY + matH} ${matX + matW},${matY + matH + hRight} ${matX},${matY + matH + hLeft}`}
          fill={fdn.qMax <= fdn.qtDesign ? 'var(--accent)' : 'var(--fail)'}
          fillOpacity={0.25}
          stroke={fdn.qMax <= fdn.qtDesign ? 'var(--accent-strong)' : 'var(--fail)'}
          strokeWidth={1.8}
        />

        {/* Limit qt Line */}
        <line
          x1={matX - 10}
          y1={matY + matH + hLimit}
          x2={matX + matW + 10}
          y2={matY + matH + hLimit}
          stroke="var(--fail)"
          strokeDasharray="5 3"
          strokeWidth={1.5}
        />
        <text x={matX + matW + 14} y={matY + matH + hLimit + 4} fill="var(--fail)" fontSize={10} fontWeight={700} className="mono">
          qt={fdn.qtDesign.toFixed(0)} kPa
        </text>

        <text x={matX} y={matY + matH + hLeft + 14} fill="var(--text-primary)" fontSize={10} className="mono">
          qmin={fdn.qMin.toFixed(1)} kPa
        </text>
        <text x={matX + matW} y={matY + matH + hRight + 14} textAnchor="end" fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
          qmax={fdn.qMax.toFixed(1)} kPa
        </text>

        {/* Friction arrow */}
        <path d="M 420,145 L 250,145 M 257,141 L 250,145 L 257,149" stroke="var(--pass)" strokeWidth={2} fill="none" />
        <text x={340} y={228} textAnchor="middle" fill="var(--pass)" fontSize={10} fontWeight={700} className="mono">
          Rth = {fdn.rthFriction.toFixed(0)} kN (tanδ=0.6)
        </text>

        {/* Groundwater line if shallow */}
        {gwDepth < 10 && (
          <g>
            <line x1={30} y1={242} x2={570} y2={242} stroke="#38bdf8" strokeDasharray="6 3" strokeWidth={1.4} />
            <text x={35} y={237} fill="#38bdf8" fontSize={9.5} className="mono">
              YASS = {gwDepth.toFixed(1)} m
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
