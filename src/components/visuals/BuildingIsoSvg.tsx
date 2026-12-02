import React from 'react';
import { STRUCTURAL_SYSTEMS } from '../../engine';
import type { BuildingInput, ClassificationResult } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface BuildingIsoSvgProps {
  input: BuildingInput;
  classification: ClassificationResult;
  lang: Lang;
}

export const BuildingIsoSvg: React.FC<BuildingIsoSvgProps> = ({
  input,
  classification,
  lang,
}) => {
  const isTr = lang === 'tr';
  const sys = STRUCTURAL_SYSTEMS[input.systemId];
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;

  // Isometric projection helper
  const iso = (x: number, y: number, z: number): [number, number] => {
    const scale = 7.2;
    const cx = 185;
    const cy = 225;
    const px = cx + (x - lx / 2) * scale * 0.86 - (y - ly / 2) * scale * 0.65;
    const py = cy + (x - lx / 2) * scale * 0.34 + (y - ly / 2) * scale * 0.34 - z * scale * 0.92;
    return [px, py];
  };

  const zLevels: number[] = [0];
  let curZ = 0;
  for (let i = 0; i < input.stories; i++) {
    curZ += i === 0 ? input.h1 : input.hTyp;
    zLevels.push(curZ);
  }
  const topZ = zLevels[zLevels.length - 1];

  return (
    <div className="svg-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        <span>
          {isTr
            ? `3B Taşıyıcı Sistem & Kat Planı (${input.stories} Kat, HN = ${classification.hn.toFixed(1)} m)`
            : `3D Structural Frame & Plan (${input.stories} Stories, HN = ${classification.hn.toFixed(1)} m)`}
        </span>
        <span className="mono" style={{ fontSize: 11, color: 'var(--cyan)' }}>
          {lx.toFixed(1)}m × {ly.toFixed(1)}m
        </span>
      </div>

      <svg viewBox="0 0 600 260" role="img" aria-label="3D Isometric Building and Plan">
        {/* Left: 3D Isometric */}
        {zLevels.map((z, idx) => {
          const p00 = iso(0, 0, z);
          const p10 = iso(lx, 0, z);
          const p11 = iso(lx, ly, z);
          const p01 = iso(0, ly, z);
          return (
            <polygon
              key={idx}
              points={`${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}`}
              fill={idx === 0 ? 'var(--bg-surface)' : 'var(--accent)'}
              fillOpacity={idx === 0 ? 0.8 : 0.08}
              stroke="var(--accent-strong)"
              strokeOpacity={idx === 0 ? 0.9 : 0.55}
              strokeWidth={1}
            />
          );
        })}

        {/* Columns */}
        {Array.from({ length: input.baysX + 1 }, (_, ix) =>
          Array.from({ length: input.baysY + 1 }, (__, iy) => {
            const x = ix * input.bayLenX;
            const y = iy * input.bayLenY;
            const b = iso(x, y, 0);
            const t = iso(x, y, topZ);
            return (
              <line
                key={`${ix}-${iy}`}
                x1={b[0]}
                y1={b[1]}
                x2={t[0]}
                y2={t[1]}
                stroke="var(--text-secondary)"
                strokeOpacity={0.55}
                strokeWidth={1.1}
              />
            );
          })
        )}

        {/* Shear Walls on Perimeter in 3D */}
        {sys.hasWalls && input.nWallsX > 0 && (
          <>
            {[0, ly].slice(0, Math.min(2, input.nWallsX)).map((yPos, idx) => {
              const x0 = lx / 2 - input.wallLengthX / 2;
              const x1 = lx / 2 + input.wallLengthX / 2;
              const b0 = iso(x0, yPos, 0);
              const b1 = iso(x1, yPos, 0);
              const t1 = iso(x1, yPos, topZ);
              const t0 = iso(x0, yPos, topZ);
              return (
                <polygon
                  key={`wx-${idx}`}
                  points={`${b0[0]},${b0[1]} ${b1[0]},${b1[1]} ${t1[0]},${t1[1]} ${t0[0]},${t0[1]}`}
                  fill="var(--cyan)"
                  fillOpacity={0.28}
                  stroke="var(--cyan)"
                  strokeWidth={1.5}
                />
              );
            })}
          </>
        )}

        {/* Height dimension */}
        {(() => {
          const b = iso(lx + 1.5, 0, 0);
          const t = iso(lx + 1.5, 0, topZ);
          return (
            <g>
              <line x1={b[0]} y1={b[1]} x2={t[0]} y2={t[1]} stroke="var(--warn)" strokeWidth={1.4} />
              <text x={t[0] + 6} y={(b[1] + t[1]) / 2} fill="var(--warn)" fontSize={10.5} fontWeight={700} className="mono">
                HN={classification.hn.toFixed(1)}m
              </text>
            </g>
          );
        })()}

        {/* Right: Plan View (x: 375..575, y: 35..225) */}
        <g transform="translate(380, 42)">
          <text x={95} y={-12} textAnchor="middle" fill="var(--text-secondary)" fontSize={11} fontWeight={600}>
            {isTr ? 'Tipik Kat Planı' : 'Typical Floor Plan'}
          </text>
          {(() => {
            const pw = 190;
            const ph = 170;
            const sx = pw / lx;
            const sy = ph / ly;
            return (
              <g>
                <rect x={0} y={0} width={pw} height={ph} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.5} />
                {/* Grid beams */}
                {Array.from({ length: input.baysX + 1 }, (_, ix) => (
                  <line
                    key={`gx-${ix}`}
                    x1={ix * input.bayLenX * sx}
                    y1={0}
                    x2={ix * input.bayLenX * sx}
                    y2={ph}
                    stroke="var(--border)"
                    strokeWidth={1.2}
                  />
                ))}
                {Array.from({ length: input.baysY + 1 }, (_, iy) => (
                  <line
                    key={`gy-${iy}`}
                    x1={0}
                    y1={iy * input.bayLenY * sy}
                    x2={pw}
                    y2={iy * input.bayLenY * sy}
                    stroke="var(--border)"
                    strokeWidth={1.2}
                  />
                ))}
                {/* Columns */}
                {Array.from({ length: input.baysX + 1 }, (_, ix) =>
                  Array.from({ length: input.baysY + 1 }, (__, iy) => (
                    <rect
                      key={`c-${ix}-${iy}`}
                      x={ix * input.bayLenX * sx - 4}
                      y={iy * input.bayLenY * sy - 4}
                      width={8}
                      height={8}
                      fill="var(--accent-strong)"
                    />
                  ))
                )}
                {/* Shear walls */}
                {sys.hasWalls && input.nWallsX > 0 && (
                  <>
                    <rect
                      x={(lx / 2 - input.wallLengthX / 2) * sx}
                      y={-3}
                      width={input.wallLengthX * sx}
                      height={6}
                      fill="var(--cyan)"
                    />
                    {input.nWallsX >= 2 && (
                      <rect
                        x={(lx / 2 - input.wallLengthX / 2) * sx}
                        y={ph - 3}
                        width={input.wallLengthX * sx}
                        height={6}
                        fill="var(--cyan)"
                      />
                    )}
                  </>
                )}
                {sys.hasWalls && input.nWallsY > 0 && (
                  <>
                    <rect
                      x={-3}
                      y={(ly / 2 - input.wallLengthY / 2) * sy}
                      width={6}
                      height={input.wallLengthY * sy}
                      fill="var(--cyan)"
                    />
                    {input.nWallsY >= 2 && (
                      <rect
                        x={pw - 3}
                        y={(ly / 2 - input.wallLengthY / 2) * sy}
                        width={6}
                        height={input.wallLengthY * sy}
                        fill="var(--cyan)"
                      />
                    )}
                  </>
                )}
              </g>
            );
          })()}
        </g>
      </svg>
    </div>
  );
};
