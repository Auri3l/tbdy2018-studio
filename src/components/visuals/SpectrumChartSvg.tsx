import React, { useState } from 'react';
import { evalRa, evalSae, evalSaeD, evalSaR, evalSde } from '../../engine';
import type { HazardStepResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface SpectrumChartSvgProps {
  hazard: HazardStepResult;
  R: number;
  D: number;
  I: number;
  tpX: number;
  tpY: number;
  lang: Lang;
}

export const SpectrumChartSvg: React.FC<SpectrumChartSvgProps> = ({
  hazard,
  R,
  D,
  I,
  tpX,
  tpY,
  lang,
}) => {
  const isTr = lang === 'tr';
  const [showDD1, setShowDD1] = useState(false);
  const [showDD3, setShowDD3] = useState(true);
  const [showVert, setShowVert] = useState(false);
  const [mode, setMode] = useState<'accel' | 'disp'>('accel');
  const [hoverT, setHoverT] = useState<number | null>(null);

  const W = 680;
  const H = 310;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxT = 4.0;

  const dd2 = hazard.dd2;
  const maxY =
    mode === 'accel'
      ? Math.max(showDD1 ? hazard.dd1.sds * 1.08 : dd2.sds * 1.15, 0.5)
      : Math.max(evalSde(maxT, dd2) * 1.15, 0.15);

  const xOf = (t: number) => padL + (Math.min(Math.max(t, 0), maxT) / maxT) * plotW;
  const yOf = (y: number) => padT + plotH - (Math.min(Math.max(y, 0), maxY) / maxY) * plotH;

  const samplePath = (fn: (t: number) => number) => {
    const pts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxT;
      pts.push(`${i === 0 ? 'M' : 'L'} ${xOf(t).toFixed(1)},${yOf(fn(t)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const t = ((relX - padL) / plotW) * maxT;
    if (t >= 0 && t <= maxT) setHoverT(t);
    else setHoverT(null);
  };

  const probeT = hoverT ?? tpX;

  return (
    <div className="svg-wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 8,
        }}
      >
        <div className="subtabs">
          <button
            type="button"
            className={`subtab ${mode === 'accel' ? 'active' : ''}`}
            onClick={() => setMode('accel')}
          >
            {isTr ? 'İvme Spektrumu Sae(T) & SaR(T)' : 'Acceleration Sae(T) & SaR(T)'}
          </button>
          <button
            type="button"
            className={`subtab ${mode === 'disp' ? 'active' : ''}`}
            onClick={() => setMode('disp')}
          >
            {isTr ? 'Yerdeğiştirme Spektrumu Sde(T)' : 'Displacement Sde(T) [m]'}
          </button>
        </div>

        {mode === 'accel' && (
          <div style={{ display: 'flex', gap: 10, fontSize: 11.5, alignItems: 'center' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input type="checkbox" checked={showDD3} onChange={(e) => setShowDD3(e.target.checked)} />
              DD-3
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input type="checkbox" checked={showDD1} onChange={(e) => setShowDD1(e.target.checked)} />
              DD-1
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input type="checkbox" checked={showVert} onChange={(e) => setShowVert(e.target.checked)} />
              {isTr ? 'Düşey SaeD' : 'Vertical SaeD'}
            </label>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverT(null)}
        role="img"
        aria-label="TBDY 2018 Response Spectrum"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const yVal = frac * maxY;
          const yy = yOf(yVal);
          return (
            <g key={frac}>
              <line x1={padL} y1={yy} x2={W - padR} y2={yy} stroke="var(--grid-line)" />
              <text x={padL - 8} y={yy + 4} textAnchor="end" fill="var(--text-muted)" fontSize={10} className="mono">
                {yVal.toFixed(2)}
              </text>
            </g>
          );
        })}
        {[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((tVal) => {
          const xx = xOf(tVal);
          return (
            <g key={tVal}>
              <line x1={xx} y1={padT} x2={xx} y2={H - padB} stroke="var(--grid-line)" />
              <text x={xx} y={H - padB + 15} textAnchor="middle" fill="var(--text-muted)" fontSize={10} className="mono">
                {tVal.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--border-strong)" strokeWidth={1.3} />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--border-strong)" strokeWidth={1.3} />

        {/* TA and TB lines */}
        <line x1={xOf(dd2.ta)} y1={padT} x2={xOf(dd2.ta)} y2={H - padB} stroke="var(--text-muted)" strokeDasharray="3 3" />
        <text x={xOf(dd2.ta) + 4} y={H - padB - 24} textAnchor="start" fill="var(--text-muted)" fontSize={9.5} className="mono">
          TA={dd2.ta.toFixed(2)}s
        </text>
        <line x1={xOf(dd2.tb)} y1={padT} x2={xOf(dd2.tb)} y2={H - padB} stroke="var(--warn)" strokeDasharray="4 3" />
        <text x={xOf(dd2.tb) + 4} y={padT + 12} fill="var(--warn)" fontSize={9.5} className="mono">
          TB={dd2.tb.toFixed(2)}s
        </text>

        {mode === 'accel' ? (
          <>
            {showDD1 && (
              <path
                d={samplePath((t) => evalSae(t, hazard.dd1))}
                fill="none"
                stroke="#f97316"
                strokeWidth={1.6}
                strokeDasharray="5 3"
              />
            )}
            {showDD3 && (
              <path
                d={samplePath((t) => evalSae(t, hazard.dd3))}
                fill="none"
                stroke="#a855f7"
                strokeWidth={1.7}
                strokeDasharray="4 3"
              />
            )}
            {showVert && (
              <path
                d={samplePath((t) => evalSaeD(t, dd2))}
                fill="none"
                stroke="#ec4899"
                strokeWidth={1.7}
              />
            )}
            {/* DD-2 Elastic */}
            <path
              d={samplePath((t) => evalSae(t, dd2))}
              fill="none"
              stroke="var(--accent-strong)"
              strokeWidth={2.5}
            />
            {/* DD-2 Reduced SaR */}
            <path
              d={samplePath((t) => evalSaR(t, dd2, R, D, I))}
              fill="none"
              stroke="var(--pass)"
              strokeWidth={2.3}
            />
          </>
        ) : (
          <>
            <path
              d={samplePath((t) => evalSde(t, dd2))}
              fill="none"
              stroke="var(--cyan)"
              strokeWidth={2.5}
            />
            <path
              d={samplePath((t) => evalSde(t, hazard.dd3))}
              fill="none"
              stroke="#a855f7"
              strokeWidth={1.7}
              strokeDasharray="4 3"
            />
          </>
        )}

        {/* Building Periods TpX, TpY */}
        <line x1={xOf(tpX)} y1={padT} x2={xOf(tpX)} y2={H - padB} stroke="var(--cyan)" strokeWidth={1.6} />
        <circle
          cx={xOf(tpX)}
          cy={yOf(mode === 'accel' ? evalSae(tpX, dd2) : evalSde(tpX, dd2))}
          r={4.5}
          fill="var(--cyan)"
        />
        <text x={xOf(tpX) + 5} y={H - padB - 8} fill="var(--cyan)" fontSize={10} fontWeight={700} className="mono">
          TpX={tpX.toFixed(2)}s
        </text>

        {Math.abs(tpY - tpX) > 0.03 && (
          <>
            <line x1={xOf(tpY)} y1={padT} x2={xOf(tpY)} y2={H - padB} stroke="var(--warn)" strokeWidth={1.3} strokeDasharray="2 2" />
            <text x={xOf(tpY) + 5} y={H - padB - 20} fill="var(--warn)" fontSize={9.5} className="mono">
              TpY={tpY.toFixed(2)}s
            </text>
          </>
        )}

        {/* Interactive Probe */}
        <line x1={xOf(probeT)} y1={padT} x2={xOf(probeT)} y2={H - padB} stroke="var(--text-primary)" strokeOpacity={0.35} />

        {/* Axis labels */}
        <text x={W / 2} y={H - 6} textAnchor="middle" fill="var(--text-secondary)" fontSize={11}>
          {isTr ? 'Doğal Titreşim Periyodu T [s]' : 'Natural Vibration Period T [s]'}
        </text>
        <text
          x={14}
          y={H / 2}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize={11}
          transform={`rotate(-90 14 ${H / 2})`}
        >
          {mode === 'accel' ? 'Sa(T) [g]' : 'Sde(T) [m]'}
        </text>
      </svg>

      {/* Live Probe Readout */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 14,
          marginTop: 8,
          paddingTop: 8,
          borderTop: '1px solid var(--border)',
          fontSize: 12,
        }}
        className="mono"
      >
        <span>
          T = <strong>{probeT.toFixed(3)} s</strong>
        </span>
        <span style={{ color: 'var(--accent-strong)' }}>
          Sae(DD-2) = <strong>{evalSae(probeT, dd2).toFixed(3)} g</strong>
        </span>
        <span style={{ color: 'var(--pass)' }}>
          SaR = <strong>{evalSaR(probeT, dd2, R, D, I).toFixed(3)} g</strong>
        </span>
        <span>
          Ra(T) = <strong>{evalRa(probeT, R, D, I, dd2.tb).toFixed(2)}</strong>
        </span>
        <span style={{ color: '#a855f7' }}>
          Sae(DD-3) = <strong>{evalSae(probeT, hazard.dd3).toFixed(3)} g</strong>
        </span>
        <span style={{ color: 'var(--cyan)' }}>
          Sde = <strong>{(evalSde(probeT, dd2) * 1000).toFixed(1)} mm</strong>
        </span>
      </div>
    </div>
  );
};
