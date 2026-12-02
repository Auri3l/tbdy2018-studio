import React from 'react';
import { EFFECTIVE_STIFFNESS } from '../../engine';
import type { MassAndStiffnessResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface MassAndStiffnessSvgProps {
  massStiff: MassAndStiffnessResult;
  lang: Lang;
}

export const MassAndStiffnessSvg: React.FC<MassAndStiffnessSvgProps> = ({ massStiff, lang }) => {
  const isTr = lang === 'tr';
  const stories = massStiff.stories;
  const maxW = Math.max(...stories.map((s) => s.wi), 100);

  const mults = [
    { labelEn: 'Frame Column (EI)', labelTr: 'Çerçeve Kolonu (EI)', val: EFFECTIVE_STIFFNESS.frameColumnBending, color: 'var(--accent-strong)' },
    { labelEn: 'Frame Beam (EI)', labelTr: 'Çerçeve Kirişi (EI)', val: EFFECTIVE_STIFFNESS.frameBeamBending, color: 'var(--cyan)' },
    { labelEn: 'Shear Wall (In-Plane)', labelTr: 'Perde (Düzlem İçi)', val: EFFECTIVE_STIFFNESS.wallInPlaneAxial, color: 'var(--pass)' },
    { labelEn: 'Slab (In/Out-of-Plane)', labelTr: 'Döşeme', val: EFFECTIVE_STIFFNESS.slabInPlane, color: 'var(--warn)' },
    { labelEn: 'Coupling Beam (EI)', labelTr: 'Bağ Kirişi (EI)', val: EFFECTIVE_STIFFNESS.couplingBeamBending, color: '#a855f7' },
  ];

  return (
    <div className="grid-2">
      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr ? 'Kat Deprem Ağırlıkları Dağılımı (wi)' : 'Story Seismic Weight Breakdown (wi)'}
        </div>
        <svg viewBox="0 0 380 230" role="img" aria-label="Story Mass Breakdown">
          {[...stories].reverse().map((s, idx) => {
            const y = 18 + idx * (175 / stories.length);
            const barH = Math.min(22, 140 / stories.length);
            const scale = 250 / maxW;
            const rcW = (s.slabW + s.beamW + s.colW + s.wallW) * scale;
            const deadW = (s.superDeadW + s.infillW) * scale;
            const liveW = (s.livePartW + s.snowPartW) * scale;
            return (
              <g key={s.story}>
                <text x={36} y={y + barH * 0.72} textAnchor="end" fill="var(--text-muted)" fontSize={10} className="mono">
                  K{s.story}
                </text>
                <rect x={44} y={y} width={rcW} height={barH} fill="var(--accent)" />
                <rect x={44 + rcW} y={y} width={deadW} height={barH} fill="var(--cyan)" />
                <rect x={44 + rcW + deadW} y={y} width={liveW} height={barH} fill="var(--warn)" />
                <text
                  x={48 + rcW + deadW + liveW}
                  y={y + barH * 0.72}
                  fill="var(--text-primary)"
                  fontSize={10}
                  className="mono"
                >
                  {s.wi.toFixed(0)} kN
                </text>
              </g>
            );
          })}
          {/* Legend */}
          <g transform="translate(44, 206)" fontSize={10}>
            <rect x={0} y={0} width={10} height={10} fill="var(--accent)" />
            <text x={14} y={9} fill="var(--text-secondary)">{isTr ? 'Betonarme' : 'RC Self'}</text>
            <rect x={84} y={0} width={10} height={10} fill="var(--cyan)" />
            <text x={98} y={9} fill="var(--text-secondary)">{isTr ? 'Kaplama+Duvar' : 'SDL+Infill'}</text>
            <rect x={188} y={0} width={10} height={10} fill="var(--warn)" />
            <text x={202} y={9} fill="var(--text-secondary)">n·Q (+0.3S)</text>
          </g>
        </svg>
      </div>

      <div className="svg-wrap">
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          {isTr ? 'Tablo 4.2 — Etkin Çatlamış Kesit Rijitlikleri' : 'Tablo 4.2 — Effective Cracked Stiffness Multipliers'}
        </div>
        <svg viewBox="0 0 380 230" role="img" aria-label="Effective Stiffness Chart">
          {mults.map((m, idx) => {
            const y = 22 + idx * 38;
            return (
              <g key={m.labelEn}>
                <text x={12} y={y + 11} fill="var(--text-secondary)" fontSize={11}>
                  {isTr ? m.labelTr : m.labelEn}
                </text>
                <rect x={165} y={y} width={160} height={14} rx={3} fill="var(--bg-surface)" stroke="var(--border)" />
                <rect x={165} y={y} width={160 * m.val} height={14} rx={3} fill={m.color} />
                <text x={333} y={y + 11} fill="var(--text-primary)" fontSize={11} fontWeight={700} className="mono">
                  {m.val.toFixed(2)}
                </text>
              </g>
            );
          })}
          <text x={12} y={216} fill="var(--text-muted)" fontSize={10}>
            {isTr
              ? 'Not: Çatlamış rijitlikler yalnızca deprem içeren birleşimlerde uygulanır (§4.5.8.3).'
              : 'Note: Multipliers apply only to seismic load combinations (§4.5.8.3).'}
          </text>
        </svg>
      </div>
    </div>
  );
};
