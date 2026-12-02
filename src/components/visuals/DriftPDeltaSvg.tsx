import React from 'react';
import type { DriftAndPDeltaResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface DriftPDeltaSvgProps {
  driftPDelta: DriftAndPDeltaResult;
  lang: Lang;
}

export const DriftPDeltaSvg: React.FC<DriftPDeltaSvgProps> = ({ driftPDelta, lang }) => {
  const isTr = lang === 'tr';
  const rows = driftPDelta.rows;
  const maxDriftPlot = Math.max(
    driftPDelta.driftLimit * 1.25,
    driftPDelta.maxDriftX * 1.15,
    driftPDelta.maxDriftY * 1.15
  );
  const maxThetaPlot = Math.max(
    driftPDelta.thetaLimit * 1.25,
    driftPDelta.maxThetaX * 1.15,
    driftPDelta.maxThetaY * 1.15
  );

  return (
    <div className="grid-2">
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? 'Etkin Göreli Kat Ötelemesi Zarfı (λ·δ_max / h_i)'
            : 'Effective Interstory Drift Envelope (λ·δ_max / h_i)'}
        </div>
        <svg viewBox="0 0 360 230" role="img" aria-label="Interstory Drift Envelope">
          {(() => {
            const xLim = 55 + (driftPDelta.driftLimit / maxDriftPlot) * 260;
            return (
              <g>
                <line x1={xLim} y1={24} x2={xLim} y2={200} stroke="var(--fail)" strokeWidth={1.6} strokeDasharray="5 3" />
                <text x={xLim} y={16} textAnchor="middle" fill="var(--fail)" fontSize={10} fontWeight={700} className="mono">
                  {isTr ? 'Sınır' : 'Limit'}={(driftPDelta.driftLimit * 100).toFixed(2)}%
                </text>
              </g>
            );
          })()}

          {[...rows].reverse().map((r, idx) => {
            const y = 30 + idx * (165 / rows.length);
            const h = Math.min(20, 130 / rows.length);
            const dMax = Math.max(r.driftRatioX, r.driftRatioY);
            const w = (dMax / maxDriftPlot) * 260;
            const fails = dMax > driftPDelta.driftLimit;
            return (
              <g key={r.story}>
                <text x={35} y={y + h * 0.72} textAnchor="end" fill="var(--text-muted)" fontSize={10} className="mono">
                  K{r.story}
                </text>
                <rect x={55} y={y} width={w} height={h} rx={3} fill={fails ? 'var(--fail)' : 'var(--pass)'} />
                <text x={61 + w} y={y + h * 0.72} fill="var(--text-primary)" fontSize={9.5} className="mono">
                  {(dMax * 100).toFixed(2)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? 'İkinci Mertebe P-Delta (θ_II,i) & Deprem Derzi'
            : 'Second-Order P-Delta (θ_II,i) & Seismic Joint'}
        </div>
        <svg viewBox="0 0 360 230" role="img" aria-label="P-Delta Stability Plot">
          {(() => {
            const xLim = 55 + (driftPDelta.thetaLimit / maxThetaPlot) * 250;
            return (
              <g>
                <line x1={xLim} y1={24} x2={xLim} y2={175} stroke="var(--warn)" strokeWidth={1.6} strokeDasharray="5 3" />
                <text x={xLim} y={16} textAnchor="middle" fill="var(--warn)" fontSize={10} fontWeight={700} className="mono">
                  {isTr ? 'Sınır' : 'Limit'}={driftPDelta.thetaLimit.toFixed(3)}
                </text>
              </g>
            );
          })()}

          {[...rows].reverse().map((r, idx) => {
            const y = 28 + idx * (142 / rows.length);
            const h = Math.min(18, 110 / rows.length);
            const tMax = Math.max(r.thetaII_X, r.thetaII_Y);
            const w = (tMax / maxThetaPlot) * 250;
            const warns = tMax > driftPDelta.thetaLimit;
            return (
              <g key={r.story}>
                <text x={35} y={y + h * 0.72} textAnchor="end" fill="var(--text-muted)" fontSize={10} className="mono">
                  K{r.story}
                </text>
                <rect x={55} y={y} width={w} height={h} rx={3} fill={warns ? 'var(--warn)' : 'var(--cyan)'} />
                <text x={61 + w} y={y + h * 0.72} fill="var(--text-primary)" fontSize={9.5} className="mono">
                  {tMax.toFixed(4)}
                </text>
              </g>
            );
          })}

          {/* Seismic Joint Gap visual footer */}
          <rect x={25} y={185} width={310} height={36} rx={6} fill="var(--bg-surface)" stroke="var(--border)" />
          <text x={38} y={207} fill="var(--text-secondary)" fontSize={11}>
            {isTr ? 'Min. Deprem Derzi Boşluğu (§4.9.3):' : 'Min. Seismic Joint Gap (§4.9.3):'}
          </text>
          <text x={320} y={207} textAnchor="end" fill="var(--cyan)" fontSize={13} fontWeight={700} className="mono">
            {driftPDelta.seismicJointRequiredMm.toFixed(0)} mm
          </text>
        </svg>
      </div>
    </div>
  );
};
