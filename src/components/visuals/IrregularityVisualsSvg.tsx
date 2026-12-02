import React from 'react';
import type { BuildingInput, IrregularityResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface IrregularityVisualsSvgProps {
  input: BuildingInput;
  irr: IrregularityResult;
  lang: Lang;
}

export const IrregularityVisualsSvg: React.FC<IrregularityVisualsSvgProps> = ({
  input,
  irr,
  lang,
}) => {
  const isTr = lang === 'tr';
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;
  const maxEtaK = Math.max(...irr.rows.map((r) => Math.max(r.etaK_X, r.etaK_Y)), 2.2);

  // Plan torsion rotation angle proportional to asymmetry
  const rotDeg = Math.min(10, (irr.maxEtaB - 1) * 14);

  return (
    <div className="grid-2">
      {/* A1 Torsion Plan Visual */}
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? `A1 Burulma Düzensizliği (ηbi,max = ${irr.maxEtaB.toFixed(2)})`
            : `A1 Torsional Irregularity Plan (ηbi,max = ${irr.maxEtaB.toFixed(2)})`}
        </div>
        <svg viewBox="0 0 360 225" role="img" aria-label="A1 Torsion Plan">
          {/* Undeformed slab */}
          <rect x={60} y={36} width={220} height={140} fill="none" stroke="var(--border-strong)" strokeDasharray="4 3" />
          {/* Deformed shifted + rotated slab */}
          <g transform={`translate(18, 0) rotate(${rotDeg} 170 106)`}>
            <rect
              x={60}
              y={36}
              width={220}
              height={140}
              fill={irr.hasA1 ? 'var(--warn)' : 'var(--accent)'}
              fillOpacity={0.14}
              stroke={irr.hasA1 ? 'var(--warn)' : 'var(--accent-strong)'}
              strokeWidth={2}
            />
          </g>

          {/* CM & CR markers */}
          {(() => {
            const cmPx = 60 + (irr.cmX / lx) * 220;
            const cmPy = 36 + (irr.cmY / ly) * 140;
            const crPx = 60 + (irr.crX / lx) * 220;
            const crPy = 36 + (irr.crY / ly) * 140;
            return (
              <g>
                <line x1={cmPx} y1={cmPy} x2={crPx} y2={crPy} stroke="var(--cyan)" strokeWidth={1.6} strokeDasharray="2 2" />
                <circle cx={cmPx} cy={cmPy} r={5} fill="var(--warn)" />
                <text x={cmPx - 8} y={cmPy - 8} textAnchor="end" fill="var(--warn)" fontSize={10} fontWeight={700} className="mono">
                  CM
                </text>
                <circle cx={crPx} cy={crPy} r={5} fill="var(--cyan)" />
                <text x={crPx + 8} y={crPy + 12} fill="var(--cyan)" fontSize={10} fontWeight={700} className="mono">
                  CR
                </text>
              </g>
            );
          })()}

          <text x={180} y={205} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
            e_x = {irr.eccX.toFixed(2)}m · e_y = {irr.eccY.toFixed(2)}m · D_bi = {irr.rows[0].dbi_X.toFixed(2)}
          </text>
        </svg>
      </div>

      {/* B1 Weak Story & B2 Soft Story Elevation */}
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? 'B1 Zayıf Kat (ηci ≥ 0.80) & B2 Yumuşak Kat (ηki ≤ 2.0)'
            : 'B1 Weak Story (ηci ≥ 0.80) & B2 Soft Story (ηki ≤ 2.0)'}
        </div>
        <svg viewBox="0 0 360 225" role="img" aria-label="B1 B2 Story Irregularities">
          {/* ηki limit 2.0 line */}
          {(() => {
            const xLim = 55 + (2.0 / maxEtaK) * 130;
            return (
              <g>
                <line x1={xLim} y1={22} x2={xLim} y2={195} stroke="var(--fail)" strokeDasharray="4 3" />
                <text x={xLim} y={16} textAnchor="middle" fill="var(--fail)" fontSize={9.5} className="mono">
                  ηki=2.0
                </text>
              </g>
            );
          })()}

          {/* ηci bars on right half (x: 220..330) */}
          <line x1={220 + 0.8 * 95} y1={22} x2={220 + 0.8 * 95} y2={195} stroke="var(--warn)" strokeDasharray="4 3" />
          <text x={220 + 0.8 * 95} y={16} textAnchor="middle" fill="var(--warn)" fontSize={9.5} className="mono">
            ηci=0.80
          </text>

          {[...irr.rows].reverse().map((r, idx) => {
            const y = 26 + idx * (160 / irr.rows.length);
            const h = Math.min(20, 130 / irr.rows.length);
            const ek = Math.max(r.etaK_X, r.etaK_Y);
            const ec = Math.min(r.etaC_X, r.etaC_Y);
            const wk = (ek / maxEtaK) * 130;
            const wc = Math.min(ec, 1.1) * 95;
            return (
              <g key={r.story}>
                <text x={32} y={y + h * 0.72} textAnchor="end" fill="var(--text-muted)" fontSize={10} className="mono">
                  K{r.story}
                </text>
                <rect x={55} y={y} width={wk} height={h} rx={2} fill={ek > 2.0 ? 'var(--fail)' : 'var(--accent)'} />
                <text x={59 + wk} y={y + h * 0.72} fill="var(--text-primary)" fontSize={9.5} className="mono">
                  {ek.toFixed(2)}
                </text>

                <rect x={220} y={y} width={wc} height={h} rx={2} fill={ec < 0.6 ? 'var(--fail)' : ec < 0.8 ? 'var(--warn)' : 'var(--pass)'} />
                <text x={224 + wc} y={y + h * 0.72} fill="var(--text-primary)" fontSize={9.5} className="mono">
                  {ec.toFixed(2)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
