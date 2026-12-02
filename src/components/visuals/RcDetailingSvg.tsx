import React from 'react';
import type { BuildingInput, RcDetailingResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface RcDetailingSvgProps {
  tab: 'column' | 'beam' | 'joint' | 'wall';
  input: BuildingInput;
  rc: RcDetailingResult;
  lang: Lang;
}

export const RcDetailingSvg: React.FC<RcDetailingSvgProps> = ({ tab, input, rc, lang }) => {
  const isTr = lang === 'tr';

  if (tab === 'column') {
    const col = rc.column;
    return (
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? `Kolon Enkesiti & Sarılma Bölgesi (§7.3) — ${col.b}×${col.h} mm`
            : `Column Cross-Section & Confinement (§7.3) — ${col.b}×${col.h} mm`}
        </div>
        <svg viewBox="0 0 600 240" role="img" aria-label="Column Detailing CAD">
          {/* Left: Cross-section */}
          <rect x={55} y={35} width={150} height={150} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
          {/* Outer stirrup with 135-deg hook */}
          <rect x={70} y={50} width={120} height={120} rx={6} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
          <path d="M 74,56 L 86,68 M 74,56 L 88,58" stroke="var(--cyan)" strokeWidth={2} />
          {/* Inner diamond / crosstie */}
          <polygon points="130,50 190,110 130,170 70,110" fill="none" stroke="var(--warn)" strokeWidth={1.6} strokeDasharray="4 2" />
          {/* Corner & side rebars */}
          {[
            [75, 55], [130, 55], [185, 55],
            [75, 110], [185, 110],
            [75, 165], [130, 165], [185, 165],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={5} fill="var(--accent-strong)" />
          ))}
          <text x={130} y={205} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} className="mono">
            {col.b} × {col.h} mm · {input.colLongBarCount}φ{input.colLongBarDia}
          </text>
          <text x={130} y={222} textAnchor="middle" fill="var(--cyan)" fontSize={10.5} className="mono">
            φ{input.colStirrupDia}/{input.colStirrupSpacing} mm ({input.colStirrupLegs} {isTr ? 'kol' : 'legs'})
          </text>

          {/* Right: Elevation Confinement Zones */}
          <rect x={315} y={25} width={70} height={185} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
          {/* Top & Bottom Confinement Zones */}
          <rect x={315} y={25} width={70} height={48} fill="var(--cyan)" fillOpacity={0.2} stroke="var(--cyan)" />
          <rect x={315} y={162} width={70} height={48} fill="var(--cyan)" fillOpacity={0.2} stroke="var(--cyan)" />
          {[32, 40, 48, 56, 64, 168, 176, 184, 192, 200].map((y) => (
            <line key={y} x1={320} y1={y} x2={380} y2={y} stroke="var(--cyan)" strokeWidth={1.5} />
          ))}
          {/* Middle Zone */}
          {[82, 102, 122, 142].map((y) => (
            <line key={y} x1={320} y1={y} x2={380} y2={y} stroke="var(--text-muted)" strokeWidth={1.3} />
          ))}
          <text x={402} y={52} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
            lc = {col.lc.toFixed(0)} mm (s ≤ {col.scMax.toFixed(0)})
          </text>
          <text x={402} y={118} fill="var(--text-secondary)" fontSize={10.5} className="mono">
            {isTr ? 'Orta Bölge' : 'Middle Zone'}: s ≤ min(b/2, 200)
          </text>
          <text x={402} y={188} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
            lc = {col.lc.toFixed(0)} mm
          </text>
        </svg>
      </div>
    );
  }

  if (tab === 'beam') {
    const b = rc.beam;
    return (
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? `Kiriş Enkesiti & Sarılma Bölgesi (§7.4) — ${b.bw}×${b.h} mm`
            : `Beam Section & Confinement (§7.4) — ${b.bw}×${b.h} mm`}
        </div>
        <svg viewBox="0 0 600 240" role="img" aria-label="Beam Detailing CAD">
          {/* Left: Beam Cross-Section */}
          <rect x={85} y={32} width={96} height={154} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
          <rect x={95} y={42} width={76} height={134} rx={4} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          {Array.from({ length: Math.min(5, input.beamTopBarCount) }, (_, i) => (
            <circle key={`t-${i}`} cx={103 + i * 15} cy={50} r={4} fill="var(--accent-strong)" />
          ))}
          {Array.from({ length: Math.min(5, input.beamBotBarCount) }, (_, i) => (
            <circle key={`b-${i}`} cx={103 + i * 26} cy={168} r={4} fill="var(--warn)" />
          ))}
          <text x={133} y={208} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} className="mono">
            {b.bw} × {b.h} mm
          </text>
          <text x={133} y={224} textAnchor="middle" fill="var(--cyan)" fontSize={10} className="mono">
            {isTr ? 'Üst' : 'Top'} {input.beamTopBarCount}φ{input.beamTopBarDia} / {isTr ? 'Alt' : 'Bot'} {input.beamBotBarCount}φ{input.beamBotBarDia}
          </text>

          {/* Right: Beam Elevation */}
          <rect x={250} y={60} width={35} height={120} fill="var(--accent-soft)" stroke="var(--border-strong)" />
          <rect x={530} y={60} width={35} height={120} fill="var(--accent-soft)" stroke="var(--border-strong)" />
          <rect x={285} y={82} width={245} height={64} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
          <rect x={285} y={82} width={68} height={64} fill="var(--cyan)" fillOpacity={0.18} stroke="var(--cyan)" />
          <rect x={462} y={82} width={68} height={64} fill="var(--cyan)" fillOpacity={0.18} stroke="var(--cyan)" />
          {[291, 301, 311, 321, 331, 341, 471, 481, 491, 501, 511, 521].map((x) => (
            <line key={x} x1={x} y1={86} x2={x} y2={142} stroke="var(--cyan)" strokeWidth={1.4} />
          ))}
          <text x={319} y={74} textAnchor="middle" fill="var(--cyan)" fontSize={10} fontWeight={700} className="mono">
            2hk={b.confinementLen}mm
          </text>
          <text x={496} y={74} textAnchor="middle" fill="var(--cyan)" fontSize={10} fontWeight={700} className="mono">
            2hk={b.confinementLen}mm
          </text>
          <text x={408} y={168} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
            Ve = {b.ve.toFixed(0)} kN · Vr = {b.vr.toFixed(0)} kN
          </text>
        </svg>
      </div>
    );
  }

  if (tab === 'joint') {
    const j = rc.joint;
    return (
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr
            ? `Kolon-Kiriş Birleşim Bölgesi (§7.5) — ${j.isConfined ? 'Kuşatılmış' : 'Kuşatılmamış'}`
            : `Beam-Column Joint Shear (§7.5) — ${j.isConfined ? 'Confined' : 'Unconfined'}`}
        </div>
        <svg viewBox="0 0 600 230" role="img" aria-label="Joint Shear Diagram">
          {/* Column */}
          <rect x={250} y={20} width={100} height={190} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
          {/* Left & Right Beams */}
          <rect x={110} y={80} width={140} height={70} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
          {j.isConfined && (
            <rect x={350} y={80} width={140} height={70} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
          )}
          {/* Joint Core */}
          <rect
            x={250}
            y={80}
            width={100}
            height={70}
            fill={j.ve <= j.vLimit ? 'var(--pass)' : 'var(--fail)'}
            fillOpacity={0.22}
            stroke="var(--cyan)"
            strokeWidth={2}
          />
          {/* Force arrows */}
          <path d="M 150,92 L 245,92 M 240,88 L 245,92 L 240,96" stroke="var(--warn)" strokeWidth={2} fill="none" />
          <text x={150} y={74} fill="var(--warn)" fontSize={10} className="mono">
            1.25·fyk·As1
          </text>
          {j.isConfined && (
            <>
              <path d="M 450,138 L 355,138 M 360,134 L 355,138 L 360,142" stroke="var(--warn)" strokeWidth={2} fill="none" />
              <text x={365} y={164} fill="var(--warn)" fontSize={10} className="mono">
                1.25·fyk·As2
              </text>
            </>
          )}
          <text x={300} y={118} textAnchor="middle" fill="var(--text-primary)" fontSize={11} fontWeight={700} className="mono">
            Ve={j.ve.toFixed(0)} kN
          </text>
          <text x={300} y={222} textAnchor="middle" fill="var(--cyan)" fontSize={10.5} className="mono">
            {isTr ? 'Sınır' : 'Limit'} = {j.limitFactor.toFixed(1)}·bj·h·√fck = {j.vLimit.toFixed(0)} kN
          </text>
        </svg>
      </div>
    );
  }

  // Wall
  const w = rc.wall;
  return (
    <div className="svg-wrap">
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        {isTr
          ? `Perde Uç Bölgeleri & Kritik Perde Yüksekliği (§7.6) — ${w.bw}×${w.lw} mm`
          : `Shear Wall End Zones & Critical Height (§7.6) — ${w.bw}×${w.lw} mm`}
      </div>
      <svg viewBox="0 0 600 240" role="img" aria-label="Shear Wall Detailing">
        {/* Plan section at bottom-left */}
        <rect x={30} y={85} width={250} height={42} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
        <rect x={30} y={85} width={52} height={42} fill="var(--cyan)" fillOpacity={0.25} stroke="var(--cyan)" strokeWidth={1.8} />
        <rect x={228} y={85} width={52} height={42} fill="var(--cyan)" fillOpacity={0.25} stroke="var(--cyan)" strokeWidth={1.8} />
        {[40, 56, 72, 238, 254, 270].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={94} r={3.5} fill="var(--accent-strong)" />
            <circle cx={cx} cy={118} r={3.5} fill="var(--accent-strong)" />
          </g>
        ))}
        <text x={155} y={148} textAnchor="middle" fill="var(--text-secondary)" fontSize={10.5} className="mono">
          lu = {w.luCrit.toFixed(0)} mm (Hcr) · lw = {w.lw} mm · bw = {w.bw} mm
        </text>
        <text x={155} y={165} textAnchor="middle" fill="var(--cyan)" fontSize={10} className="mono">
          {isTr ? 'Gövde' : 'Web'}: φ{input.wallWebBarDia}/{input.wallWebSpacing} mm · {isTr ? 'Uç' : 'End'}: {input.wallEndBarCount}φ{input.wallEndBarDia}
        </text>

        {/* Right: Elevation Hcr */}
        <rect x={360} y={24} width={130} height={185} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.8} />
        <rect x={360} y={120} width={130} height={89} fill="var(--cyan)" fillOpacity={0.16} stroke="var(--cyan)" />
        <rect x={360} y={120} width={26} height={89} fill="var(--cyan)" fillOpacity={0.3} />
        <rect x={464} y={120} width={26} height={89} fill="var(--cyan)" fillOpacity={0.3} />
        <text x={502} y={168} fill="var(--cyan)" fontSize={10.5} fontWeight={700} className="mono">
          Hcr = {(w.hcr / 1000).toFixed(2)} m
        </text>
        <text x={502} y={70} fill="var(--text-secondary)" fontSize={10} className="mono">
          Hw = {(w.hw / 1000).toFixed(1)} m
        </text>
      </svg>
    </div>
  );
};
