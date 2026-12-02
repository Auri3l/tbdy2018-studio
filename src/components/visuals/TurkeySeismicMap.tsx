import React from 'react';
import { LOCATION_PRESETS } from '../../engine';
import type { Lang } from '../../i18n/translations';

interface TurkeySeismicMapProps {
  selectedId: string;
  onSelectLocation: (id: string) => void;
  lang: Lang;
}

// Map lon [26, 45] -> x [30, 570], lat [42.5, 35.5] -> y [25, 225]
function project(lat: number, lon: number): [number, number] {
  const x = 30 + ((lon - 26) / (45 - 26)) * 540;
  const y = 25 + ((42.5 - lat) / (42.5 - 35.5)) * 200;
  return [x, y];
}

export const TurkeySeismicMap: React.FC<TurkeySeismicMapProps> = ({
  selectedId,
  onSelectLocation,
  lang,
}) => {
  const isTr = lang === 'tr';

  // Simplified stylized Anatolian coastline polygon
  const anatoliaPath =
    'M 42,68 L 78,60 L 122,55 L 155,68 L 195,58 L 265,45 L 345,42 L 420,52 L 500,45 L 545,56 L 555,105 L 540,145 L 495,162 L 415,172 L 350,185 L 330,210 L 312,188 L 250,180 L 185,195 L 130,190 L 82,175 L 58,142 L 50,102 Z';

  // North Anatolian Fault (KAF), East Anatolian Fault (DAF), West Anatolian Graben
  const kafPath = 'M 58,74 Q 145,74 235,66 T 425,74 T 535,96';
  const dafPath = 'M 332,196 Q 385,155 445,126 T 525,98';
  const wafPath1 = 'M 66,125 Q 98,128 134,138';
  const wafPath2 = 'M 68,145 Q 105,150 144,158';

  return (
    <div className="svg-wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <span>
          {isTr
            ? 'Türkiye Deprem Tehlike Haritası & Ana Fay Zonları (Temsili)'
            : 'Turkey Seismic Hazard Map & Major Fault Zones (Interactive)'}
        </span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          {isTr ? 'Şehir seçmek için tıklayın' : 'Click a city pin to switch'}
        </span>
      </div>
      <svg viewBox="0 0 600 245" role="img" aria-label="Turkey seismic map">
        <defs>
          <radialGradient id="hazardHeat" cx="30%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.04" />
          </radialGradient>
        </defs>

        {/* Grid */}
        {[60, 120, 180].map((y) => (
          <line key={y} x1={20} y1={y} x2={580} y2={y} stroke="var(--grid-line)" strokeDasharray="3 3" />
        ))}
        {[120, 240, 360, 480].map((x) => (
          <line key={x} x1={x} y1={15} x2={x} y2={230} stroke="var(--grid-line)" strokeDasharray="3 3" />
        ))}

        {/* Anatolia */}
        <path
          d={anatoliaPath}
          fill="url(#hazardHeat)"
          stroke="var(--border-strong)"
          strokeWidth={1.6}
        />

        {/* Fault lines */}
        <path d={kafPath} fill="none" stroke="#ef4444" strokeWidth={2} strokeDasharray="6 3" opacity={0.85} />
        <path d={dafPath} fill="none" stroke="#f97316" strokeWidth={2} strokeDasharray="6 3" opacity={0.85} />
        <path d={wafPath1} fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="4 3" opacity={0.8} />
        <path d={wafPath2} fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="4 3" opacity={0.8} />

        <text x={240} y={58} fill="#ef4444" fontSize={9.5} fontWeight={700}>
          {isTr ? 'KAF — Kuzey Anadolu Fayı' : 'KAF / North Anatolian Fault'}
        </text>
        <text x={392} y={144} fill="#f97316" fontSize={9.5} fontWeight={700}>
          {isTr ? 'DAF — Doğu Anadolu Fayı' : 'DAF / East Anatolian Fault'}
        </text>

        {/* City pins */}
        {LOCATION_PRESETS.map((loc) => {
          const [cx, cy] = project(loc.lat, loc.lon);
          const active = loc.id === selectedId;
          return (
            <g
              key={loc.id}
              onClick={() => onSelectLocation(loc.id)}
              style={{ cursor: 'pointer' }}
            >
              {active && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill="var(--cyan)"
                  fillOpacity={0.2}
                  stroke="var(--cyan)"
                  strokeWidth={1.5}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={active ? 6 : 4.5}
                fill={active ? 'var(--cyan)' : 'var(--accent)'}
                stroke="#fff"
                strokeWidth={1.5}
              />
              <rect
                x={cx + 8}
                y={cy - 18}
                width={106}
                height={30}
                rx={5}
                fill="var(--bg-surface)"
                stroke={active ? 'var(--cyan)' : 'var(--border)'}
                strokeWidth={1}
                opacity={0.94}
              />
              <text x={cx + 13} y={cy - 5} fill="var(--text-primary)" fontSize={10} fontWeight={700}>
                {loc.district}
              </text>
              <text x={cx + 13} y={cy + 7} fill="var(--text-muted)" fontSize={9} className="mono">
                Ss={loc.dd2.ss.toFixed(2)} S1={loc.dd2.s1.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
