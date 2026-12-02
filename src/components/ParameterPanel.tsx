import React from 'react';
import {
  CONCRETE_GRADES,
  LOCATION_PRESETS,
  REBAR_GRADES,
  SOIL_PROFILES,
  STRUCTURAL_SYSTEMS,
} from '../engine';
import type {
  BuildingInput,
  BuildingUseClass,
  ConcreteGrade,
  InfillType,
  OccupancyType,
  RebarGrade,
  SoilClass,
  StructuralSystemId,
} from '../engine';
import type { Lang } from '../i18n/translations';

interface ParameterPanelProps {
  input: BuildingInput;
  onChange: (next: BuildingInput) => void;
  lang: Lang;
}

export const ParameterPanel: React.FC<ParameterPanelProps> = ({ input, onChange, lang }) => {
  const isTr = lang === 'tr';

  const set = <K extends keyof BuildingInput>(key: K, val: BuildingInput[K]) => {
    onChange({ ...input, [key]: val });
  };

  const handleLocationChange = (locId: string) => {
    const preset = LOCATION_PRESETS.find((l) => l.id === locId);
    if (!preset) return;
    onChange({
      ...input,
      locationId: locId,
      soilClass: preset.defaultSoil,
      customDD2: undefined,
      customDD3: undefined,
    });
  };

  return (
    <aside className="param-panel">
      <div className="param-group">
        <div className="param-group-title">
          {isTr ? '1. Konum & Zemin (§2)' : '1. Location & Soil (§2)'}
        </div>
        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Örnek Konum (AFAD TDTH)' : 'Location Preset'}</span>
          </div>
          <select value={input.locationId} onChange={(e) => handleLocationChange(e.target.value)}>
            {LOCATION_PRESETS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name} (Ss={loc.dd2.ss.toFixed(2)}, S1={loc.dd2.s1.toFixed(2)})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Yerel Zemin Sınıfı' : 'Local Soil Class'}</span>
          </div>
          <select
            value={input.soilClass}
            onChange={(e) => set('soilClass', e.target.value as SoilClass)}
          >
            {(Object.keys(SOIL_PROFILES) as SoilClass[]).map((sc) => (
              <option key={sc} value={sc}>
                {sc} — {SOIL_PROFILES[sc].vs30}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="param-group">
        <div className="param-group-title">
          {isTr ? '2. Geometri & Sistem (§3–4)' : '2. Geometry & System (§3–4)'}
        </div>
        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Bina Kullanım Sınıfı (BKS)' : 'Building Use Class (BKS)'}</span>
          </div>
          <select
            value={input.bks}
            onChange={(e) => set('bks', Number(e.target.value) as BuildingUseClass)}
          >
            <option value={3}>BKS = 3 (I = 1.0) — {isTr ? 'Konut/Ofis' : 'Residential/Office'}</option>
            <option value={2}>BKS = 2 (I = 1.2) — {isTr ? 'AVM/Spor' : 'Mall/Sports'}</option>
            <option value={1}>BKS = 1 (I = 1.5) — {isTr ? 'Hastane/Okul' : 'Hospital/School'}</option>
          </select>
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Taşıyıcı Sistem (Tablo 4.1)' : 'Structural System (Tablo 4.1)'}</span>
          </div>
          <select
            value={input.systemId}
            onChange={(e) => set('systemId', e.target.value as StructuralSystemId)}
          >
            {(Object.keys(STRUCTURAL_SYSTEMS) as StructuralSystemId[]).map((id) => (
              <option key={id} value={id}>
                {isTr ? STRUCTURAL_SYSTEMS[id].nameTr : STRUCTURAL_SYSTEMS[id].nameEn}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Kat Sayısı (N)' : 'Stories (N)'}</span>
            <span className="field-val">{input.stories}</span>
          </div>
          <input
            type="range"
            min={2}
            max={12}
            step={1}
            value={input.stories}
            onChange={(e) => set('stories', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Zemin Kat Yüksekliği (h1)' : 'Ground Story Height (h1)'}</span>
            <span className="field-val">{input.h1.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={2.8}
            max={6.0}
            step={0.1}
            value={input.h1}
            onChange={(e) => set('h1', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Normal Kat Yüksekliği (hi)' : 'Typical Story Height (hi)'}</span>
            <span className="field-val">{input.hTyp.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={2.7}
            max={4.0}
            step={0.1}
            value={input.hTyp}
            onChange={(e) => set('hTyp', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Kullanım / Hareketli Yük n' : 'Occupancy (n Factor)'}</span>
          </div>
          <select
            value={input.occupancy}
            onChange={(e) => set('occupancy', e.target.value as OccupancyType)}
          >
            <option value="residential">{isTr ? 'Konut / Ofis (n = 0.30)' : 'Residential / Office (n = 0.30)'}</option>
            <option value="school_mall">{isTr ? 'Okul / AVM (n = 0.60)' : 'School / Mall (n = 0.60)'}</option>
            <option value="warehouse">{isTr ? 'Depo / Antrepo (n = 0.80)' : 'Warehouse (n = 0.80)'}</option>
          </select>
        </label>
      </div>

      <div className="param-group">
        <div className="param-group-title">
          {isTr ? '3. Malzeme & Kesitler (§7)' : '3. Materials & Sections (§7)'}
        </div>
        <div className="grid-2" style={{ gap: 8 }}>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Beton' : 'Concrete'}</span>
            </div>
            <select
              value={input.concreteGrade}
              onChange={(e) => set('concreteGrade', e.target.value as ConcreteGrade)}
            >
              {(Object.keys(CONCRETE_GRADES) as ConcreteGrade[]).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <div className="field-row">
              <span>{isTr ? 'Donatı' : 'Rebar'}</span>
            </div>
            <select
              value={input.rebarGrade}
              onChange={(e) => set('rebarGrade', e.target.value as RebarGrade)}
            >
              {(Object.keys(REBAR_GRADES) as RebarGrade[]).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Kolon Boyutu (b × h)' : 'Column Size (b × h)'}</span>
            <span className="field-val">{Math.round(input.colWidth * 1000)} mm</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={0.75}
            step={0.05}
            value={input.colWidth}
            onChange={(e) => {
              const v = Number(e.target.value);
              onChange({ ...input, colWidth: v, colDepth: v });
            }}
          />
        </label>

        {STRUCTURAL_SYSTEMS[input.systemId].hasWalls && (
          <>
            <label className="field">
              <div className="field-row">
                <span>{isTr ? 'Perde Uzunluğu (lw)' : 'Shear Wall Length (lw)'}</span>
                <span className="field-val">{input.wallLengthX.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={1.5}
                max={4.5}
                step={0.1}
                value={input.wallLengthX}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  onChange({ ...input, wallLengthX: v, wallLengthY: v });
                }}
              />
            </label>
            <label className="field">
              <div className="field-row">
                <span>{isTr ? 'Perde Kalınlığı (bw)' : 'Wall Thickness (bw)'}</span>
                <span className="field-val">{Math.round(input.wallThickness * 1000)} mm</span>
              </div>
              <input
                type="range"
                min={0.20}
                max={0.45}
                step={0.05}
                value={input.wallThickness}
                onChange={(e) => set('wallThickness', Number(e.target.value))}
              />
            </label>
          </>
        )}
      </div>

      <div className="param-group">
        <div className="param-group-title">
          {isTr ? '4. Düzensizlik & Dolgu (§3.6, §4.9)' : '4. Irregularity & Infill (§3.6, §4.9)'}
        </div>
        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Dolgu Duvar Bağlantısı' : 'Infill Wall Connection'}</span>
          </div>
          <select
            value={input.infillType}
            onChange={(e) => set('infillType', e.target.value as InfillType)}
          >
            <option value="rigid">{isTr ? 'Bitişik (0.008·κ sınırı)' : 'Rigidly Attached (0.008·κ limit)'}</option>
            <option value="flexible_joint">{isTr ? 'Esnek Derzli (0.016·κ sınırı)' : 'Flexible Joint (0.016·κ limit)'}</option>
          </select>
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Perde Asimetrisi (Burulma)' : 'Wall Asymmetry (Torsion)'}</span>
            <span className="field-val">{(input.wallAsymmetryRatio * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.60}
            step={0.05}
            value={input.wallAsymmetryRatio}
            onChange={(e) => set('wallAsymmetryRatio', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <div className="field-row">
            <span>{isTr ? 'Zemin Kat Dolgu Oranı' : 'Ground Story Infill Ratio'}</span>
            <span className="field-val">{(input.groundInfillRatio * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={input.groundInfillRatio}
            onChange={(e) => set('groundInfillRatio', Number(e.target.value))}
          />
        </label>
      </div>
    </aside>
  );
};
