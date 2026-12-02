import React from 'react';
import type { TimberDesignResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface TimberStructureSvgProps {
  res: TimberDesignResult;
  panelHeightM: number;
  panelWidthM: number;
  edgeSpacingMm: number;
  innerSpacingMm: number;
  lang: Lang;
}

export const TimberStructureSvg: React.FC<TimberStructureSvgProps> = ({
  res,
  panelHeightM,
  panelWidthM,
  edgeSpacingMm,
  innerSpacingMm,
  lang,
}) => {
  const isTr = lang === 'tr';

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Ahşap Perde Panel İskeleti, Çivileme & Hold-Down Ankrajı (Şekil 12.1, 12.3, 12.4)`
          : `Timber Shear Wall Panel, Nailing & Hold-Down Anchor (Fig. 12.1, 12.3, 12.4)`}
      </div>
      <svg viewBox="0 0 650 245" role="img" aria-label="Timber shear wall panel">
        {/* Panel frame */}
        <rect x={125} y={32} width={250} height={165} fill="var(--warn)" fillOpacity={0.14} stroke="var(--warn)" strokeWidth={2.5} />
        {/* Intermediate studs */}
        {[188, 250, 312].map((x) => (
          <line key={x} x1={x} y1={32} x2={x} y2={197} stroke="var(--warn)" strokeOpacity={0.5} strokeWidth={2} />
        ))}
        {/* Horizontal blocking */}
        <line x1={125} y1={115} x2={375} y2={115} stroke="var(--warn)" strokeOpacity={0.5} strokeWidth={2} />

        {/* Edge nails (s) */}
        {[46, 66, 86, 106, 126, 146, 166, 184].map((y) => (
          <g key={y}>
            <circle cx={131} cy={y} r={2.4} fill="var(--cyan)" />
            <circle cx={369} cy={y} r={2.4} fill="var(--cyan)" />
          </g>
        ))}
        {/* Interior nails (p) */}
        {[58, 102, 148, 180].map((y) => (
          <circle key={`in-${y}`} cx={250} cy={y} r={2.2} fill="var(--accent-strong)" />
        ))}

        {/* Hold-Down Steel Brackets at corners */}
        <rect x={126} y={168} width={18} height={29} fill="var(--accent-strong)" />
        <rect x={356} y={168} width={18} height={29} fill="var(--accent-strong)" />

        {/* Top Horizontal Shear Force Vd */}
        <path d="M 62,38 L 120,38 M 114,33 L 120,38 L 114,43" stroke="var(--cyan)" strokeWidth={2.5} fill="none" />
        <text x={55} y={28} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
          vd = {res.vdDemandPerM.toFixed(1)} kN/m
        </text>

        {/* Tension T & Compression C at ends */}
        <path d="M 110,192 L 110,148 M 106,154 L 110,148 L 114,154" stroke="var(--fail)" strokeWidth={2} fill="none" />
        <text x={102} y={175} textAnchor="end" fill="var(--fail)" fontSize={10} fontWeight={700} className="mono">
          T={res.holdDownForceT.toFixed(1)}kN
        </text>
        <path d="M 390,148 L 390,192 M 386,186 L 390,192 L 394,186" stroke="var(--pass)" strokeWidth={2} fill="none" />
        <text x={398} y={175} fill="var(--pass)" fontSize={10} fontWeight={700} className="mono">
          C={res.holdDownForceT.toFixed(1)}kN
        </text>

        {/* Right Summary Annotations */}
        <text x={415} y={50} fill="var(--text-primary)" fontSize={10.5} fontWeight={700} className="mono">
          h/li = {panelHeightM.toFixed(1)}/{panelWidthM.toFixed(1)} = {res.aspectRatio.toFixed(2)} (≤ 4.0)
        </text>
        <text x={415} y={74} fill="var(--cyan)" fontSize={10.5} className="mono">
          {isTr ? 'Kenar çivi s' : 'Edge nail s'} = {edgeSpacingMm} mm (≤ 150)
        </text>
        <text x={415} y={96} fill="var(--accent-strong)" fontSize={10.5} className="mono">
          {isTr ? 'İç çivi p' : 'Inner nail p'} = {innerSpacingMm} mm (≤ 300)
        </text>
        <text x={415} y={118} fill="var(--warn)" fontSize={10.5} className="mono">
          Hold-Down (D·T) = {res.holdDownAnchorDesignKN.toFixed(1)} kN
        </text>
        <text x={250} y={224} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
          VtE = {res.vteDemandKN.toFixed(1)} kN vs Vpd = {res.vpdDesignKN.toFixed(1)} kN (γM = {res.gammaM.toFixed(2)})
        </text>
      </svg>
    </div>
  );
};
