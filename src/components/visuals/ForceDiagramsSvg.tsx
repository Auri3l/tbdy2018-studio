import React from 'react';
import type { DirectionSeismicResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface ForceDiagramsSvgProps {
  seismic: DirectionSeismicResult;
  hasWalls: boolean;
  lang: Lang;
}

export const ForceDiagramsSvg: React.FC<ForceDiagramsSvgProps> = ({
  seismic,
  hasWalls,
  lang,
}) => {
  const isTr = lang === 'tr';
  const rows = seismic.storyRows;
  const N = rows.length;
  const maxF = Math.max(...rows.map((r) => r.Fi), 1);
  const maxV = Math.max(...rows.map((r) => r.Vi), 1);
  const maxM = Math.max(...rows.map((r) => r.Mi), 1);

  const W = 740;
  const H = 250;
  const topY = 28;
  const botY = 215;
  const dy = (botY - topY) / N;

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? 'Kat Deprem Kuvvetleri (FiE), Kesme Kuvveti (Vi), Devrilme Momenti (Mi) & Perde Payı'
          : 'Story Forces (FiE), Story Shear (Vi), Overturning Moment (Mi) & Wall Share'}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Force, Shear and Moment Diagrams">
        {/* Panel 1: FiE (x: 45..200) */}
        <text x={115} y={16} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} fontWeight={700}>
          FiE [kN]
        </text>
        <line x1={50} y1={topY} x2={50} y2={botY} stroke="var(--border-strong)" strokeWidth={1.5} />
        {rows.map((r, i) => {
          const y = botY - (i + 1) * dy;
          const len = (r.Fi / maxF) * 110;
          return (
            <g key={r.story}>
              <text x={22} y={y + 4} fill="var(--text-muted)" fontSize={9.5} className="mono">
                K{r.story}
              </text>
              <line x1={50} y1={y} x2={50 + len} y2={y} stroke="var(--cyan)" strokeWidth={3} />
              <polygon points={`${50 + len},${y - 4} ${50 + len + 7},${y} ${50 + len},${y + 4}`} fill="var(--cyan)" />
              <text x={60 + len} y={y + 3.5} fill="var(--text-primary)" fontSize={9.5} className="mono">
                {r.Fi.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Panel 2: Vi (x: 245..410) */}
        <text x={325} y={16} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} fontWeight={700}>
          Vi [kN]
        </text>
        <line x1={255} y1={topY} x2={255} y2={botY} stroke="var(--border-strong)" strokeWidth={1.5} />
        {rows.map((r, i) => {
          const yBot = botY - i * dy;
          const yTop = botY - (i + 1) * dy;
          const w = (r.Vi / maxV) * 120;
          return (
            <g key={r.story}>
              <rect
                x={255}
                y={yTop}
                width={w}
                height={dy}
                fill="var(--accent)"
                fillOpacity={0.28}
                stroke="var(--accent-strong)"
                strokeWidth={1}
              />
              <text x={259 + w} y={(yBot + yTop) / 2 + 3} fill="var(--text-primary)" fontSize={9.5} className="mono">
                {r.Vi.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Panel 3: Mi (x: 450..605) */}
        <text x={525} y={16} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} fontWeight={700}>
          Mi [kNm]
        </text>
        <line x1={460} y1={topY} x2={460} y2={botY} stroke="var(--border-strong)" strokeWidth={1.5} />
        {(() => {
          const pts = [
            `${460},${topY}`,
            ...rows
              .slice()
              .reverse()
              .map((r, idx) => {
                const y = topY + (idx + 1) * dy;
                const x = 460 + (r.Mi / maxM) * 115;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              }),
            `${460},${botY}`,
          ];
          return (
            <>
              <polygon points={pts.join(' ')} fill="var(--warn)" fillOpacity={0.22} stroke="var(--warn)" strokeWidth={1.6} />
              <text x={580} y={botY - 4} fill="var(--warn)" fontSize={10} fontWeight={700} className="mono">
                M0={seismic.m0.toFixed(0)}
              </text>
            </>
          );
        })()}

        {/* Panel 4: Wall Overturning Gauge (x: 625..730) */}
        <text x={680} y={16} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} fontWeight={700}>
          ΣM_DEV / M0
        </text>
        <rect x={655} y={topY} width={44} height={botY - topY} rx={4} fill="var(--bg-surface)" stroke="var(--border)" />
        {hasWalls && (
          <rect
            x={655}
            y={botY - (botY - topY) * seismic.wallOverturningRatio}
            width={44}
            height={(botY - topY) * seismic.wallOverturningRatio}
            rx={4}
            fill="var(--pass)"
            fillOpacity={0.75}
          />
        )}
        {/* 40% & 75% threshold lines */}
        {[0.4, 0.75].map((frac) => {
          const yy = botY - (botY - topY) * frac;
          return (
            <g key={frac}>
              <line x1={648} y1={yy} x2={706} y2={yy} stroke="var(--warn)" strokeDasharray="3 2" strokeWidth={1.3} />
              <text x={710} y={yy + 3} fill="var(--warn)" fontSize={9} className="mono">
                {(frac * 100).toFixed(0)}%
              </text>
            </g>
          );
        })}
        <text x={677} y={botY + 15} textAnchor="middle" fill="var(--cyan)" fontSize={11} fontWeight={700} className="mono">
          {(seismic.wallOverturningRatio * 100).toFixed(1)}%
        </text>
      </svg>
    </div>
  );
};
