import React from 'react';
import type { Lang } from '../../i18n/translations';

interface Ek4APushoverSvgProps {
  R: number;
  D: number;
  I: number;
  lang: Lang;
}

export const Ek4APushoverSvg: React.FC<Ek4APushoverSvgProps> = ({ R, D, I, lang }) => {
  const isTr = lang === 'tr';
  const muK = (R / I) / D;

  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? 'Ek 4A (Şekil 4A.1) — Elastik Dayanım, Akma ve Tasarım Dayanımı İlişkisi'
          : 'Annex 4A (Şekil 4A.1) — Elastic, Yield & Design Strength (R, D, μk)'}
      </div>
      <svg viewBox="0 0 420 230" role="img" aria-label="Annex 4A capacity curve">
        {/* Axes */}
        <line x1={48} y1={20} x2={48} y2={195} stroke="var(--border-strong)" strokeWidth={1.4} />
        <line x1={48} y1={195} x2={395} y2={195} stroke="var(--border-strong)" strokeWidth={1.4} />

        {/* Elastic line fe(T) */}
        <line x1={48} y1={195} x2={250} y2={35} stroke="var(--accent-strong)" strokeWidth={2} strokeDasharray="5 3" />
        <line x1={48} y1={35} x2={250} y2={35} stroke="var(--accent-strong)" strokeOpacity={0.35} strokeDasharray="3 3" />
        <text x={256} y={39} fill="var(--accent-strong)" fontSize={10.5} fontWeight={700} className="mono">
          {isTr ? 'fe(T) = Elastik' : 'fe(T) = Elastic'}
        </text>

        {/* Elastoplastic Yield line fy */}
        <path d="M 48,195 L 124,135 L 350,135" fill="none" stroke="var(--warn)" strokeWidth={2.4} />
        <line x1={48} y1={135} x2={124} y2={135} stroke="var(--warn)" strokeOpacity={0.35} strokeDasharray="3 3" />
        <text x={354} y={138} fill="var(--warn)" fontSize={10.5} fontWeight={700} className="mono">
          fy = fe/Ry
        </text>

        {/* Design strength fd */}
        <path d="M 48,195 L 95,158 L 350,158" fill="none" stroke="var(--pass)" strokeWidth={2.2} strokeDasharray="4 2" />
        <text x={354} y={162} fill="var(--pass)" fontSize={10.5} fontWeight={700} className="mono">
          fd = fy/D
        </text>

        {/* R_a bracket */}
        <line x1={245} y1={35} x2={245} y2={158} stroke="var(--cyan)" strokeWidth={1.5} />
        <text x={252} y={96} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
          Ra = {(R / I).toFixed(2)} (T&gt;TB)
        </text>

        {/* D bracket */}
        <line x1={165} y1={135} x2={165} y2={158} stroke="var(--pass)" strokeWidth={1.5} />
        <text x={172} y={150} fill="var(--pass)" fontSize={10} fontWeight={700} className="mono">
          D = {D.toFixed(1)}
        </text>

        {/* Ductility mu_k = (R/I)/D */}
        <line x1={124} y1={135} x2={124} y2={195} stroke="var(--text-muted)" strokeDasharray="3 3" />
        <line x1={250} y1={35} x2={250} y2={195} stroke="var(--text-muted)" strokeDasharray="3 3" />
        <text x={124} y={208} textAnchor="middle" fill="var(--text-muted)" fontSize={9.5} className="mono">
          Δy
        </text>
        <text x={250} y={208} textAnchor="middle" fill="var(--text-muted)" fontSize={9.5} className="mono">
          Δmax = μk·Δy (μk={muK.toFixed(2)})
        </text>

        <text x={16} y={110} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} transform="rotate(-90 16 110)">
          {isTr ? 'Yatay Kuvvet (V)' : 'Lateral Force (V)'}
        </text>
      </svg>
    </div>
  );
};
