import React, { useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import type { DirectionMechanics, DirectionSeismicResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface ModeShapeSvgProps {
  mech: DirectionMechanics;
  seismic: DirectionSeismicResult;
  lang: Lang;
}

export const ModeShapeSvg: React.FC<ModeShapeSvgProps> = ({ mech, seismic, lang }) => {
  const isTr = lang === 'tr';
  const [modeIdx, setModeIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setPhase(Math.sin(t * 2.8));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const shape = mech.modeShapes[modeIdx] ?? mech.modeShapes[0];
  const period = mech.periods[modeIdx] ?? mech.periods[0];
  const massRatio = mech.modalMassRatios[modeIdx] ?? mech.modalMassRatios[0];

  const W = 380;
  const H = 250;
  const baseX = 190;
  const baseY = 220;
  const topY = 25;
  const N = shape.length;
  const dy = (baseY - topY) / N;
  const amp = 65 * phase;

  const pts = [[baseX, baseY], ...shape.map((s, i) => [baseX + s * amp, baseY - (i + 1) * dy])];

  return (
    <div className="grid-2">
      <div className="svg-wrap">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 8,
            flexWrap: 'wrap',
          }}
        >
          <div className="subtabs">
            {mech.periods.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`subtab ${modeIdx === idx ? 'active' : ''}`}
                onClick={() => setModeIdx(idx)}
              >
                {isTr ? `Mod ${idx + 1}` : `Mode ${idx + 1}`}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? (isTr ? 'Duraklat' : 'Pause') : (isTr ? 'Oynat' : 'Play')}
          </button>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Animated mode shape">
          {/* Undeformed reference */}
          <line x1={baseX} y1={baseY} x2={baseX} y2={topY} stroke="var(--text-muted)" strokeDasharray="4 4" />
          <line x1={baseX - 90} y1={baseY} x2={baseX + 90} y2={baseY} stroke="var(--border-strong)" strokeWidth={2} />

          {/* Mode shape polyline */}
          <polyline
            fill="none"
            stroke="var(--cyan)"
            strokeWidth={3}
            points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}
          />
          {pts.slice(1).map((p, i) => (
            <g key={i}>
              <line x1={baseX} y1={p[1]} x2={p[0]} y2={p[1]} stroke="var(--accent-strong)" strokeOpacity={0.35} />
              <circle cx={p[0]} cy={p[1]} r={4.5} fill="var(--cyan)" stroke="var(--bg-surface)" strokeWidth={1.5} />
              <text x={30} y={p[1] + 4} fill="var(--text-muted)" fontSize={10} className="mono">
                K{i + 1}: {shape[i].toFixed(2)}
              </text>
            </g>
          ))}

          <text x={W - 14} y={24} textAnchor="end" fill="var(--cyan)" fontSize={12} fontWeight={700} className="mono">
            T{modeIdx + 1} = {period.toFixed(3)} s
          </text>
          <text x={W - 14} y={40} textAnchor="end" fill="var(--text-secondary)" fontSize={10.5} className="mono">
            {isTr ? 'Kütle Katılımı' : 'Mass Part.'}: {(massRatio * 100).toFixed(1)}%
          </text>
        </svg>
      </div>

      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr ? 'Rayleigh Periyodu vs 1.4·TpA Sınırı (§4.7.3.2)' : 'Rayleigh Period vs 1.4·TpA Cap (§4.7.3.2)'}
        </div>
        <svg viewBox="0 0 380 250" role="img" aria-label="Period bounds comparison">
          {(() => {
            const maxP = Math.max(seismic.tpRayleigh, seismic.tpLimit, 0.8) * 1.15;
            const items = [
              { label: isTr ? 'TpA (Denk. 4.27)' : 'TpA (Eq. 4.27)', val: seismic.tpEmpirical, color: 'var(--text-muted)' },
              { label: isTr ? '1.4·TpA Sınırı' : '1.4·TpA Cap', val: seismic.tpLimit, color: 'var(--warn)' },
              { label: 'Tp (Rayleigh)', val: seismic.tpRayleigh, color: 'var(--accent-strong)' },
              { label: isTr ? 'Kullanılan Tp (VtE)' : 'Tp Used (VtE)', val: seismic.tpBaseShear, color: 'var(--pass)' },
            ];
            return items.map((it, idx) => {
              const y = 32 + idx * 46;
              const w = (it.val / maxP) * 210;
              return (
                <g key={it.label}>
                  <text x={14} y={y + 15} fill="var(--text-secondary)" fontSize={11}>
                    {it.label}
                  </text>
                  <rect x={125} y={y} width={w} height={22} rx={4} fill={it.color} />
                  <text x={132 + w} y={y + 15} fill="var(--text-primary)" fontSize={11} fontWeight={700} className="mono">
                    {it.val.toFixed(3)} s
                  </text>
                </g>
              );
            });
          })()}
          <text x={14} y={230} fill={seismic.isPeriodCapped ? 'var(--warn)' : 'var(--pass)'} fontSize={11} fontWeight={600}>
            {seismic.isPeriodCapped
              ? isTr
                ? '1.4·TpA sınırı devrede (taban kesme kuvveti için Tp sınırlandı)'
                : '1.4·TpA cap active (Tp capped for base shear)'
              : isTr
                ? 'Tp ≤ 1.4·TpA sağlandı (kısıt gerekmedi)'
                : 'Tp ≤ 1.4·TpA satisfied (no cap needed)'}
          </text>
        </svg>
      </div>
    </div>
  );
};
