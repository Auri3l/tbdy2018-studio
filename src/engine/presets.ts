import type { BuildingInput, LocationPreset } from './types';

export const LOCATION_PRESETS: LocationPreset[] = [
  {
    id: 'tuzla',
    name: 'İstanbul — Tuzla',
    city: 'İstanbul',
    district: 'Tuzla',
    lat: 40.816,
    lon: 29.301,
    defaultSoil: 'ZC',
    noteEn: 'Representative AFAD TDTH grid parameters near Marmara North Anatolian Fault segment.',
    noteTr: 'Kuzey Anadolu Fayı Marmara segmentine yakın temsili AFAD TDTH grid parametreleri.',
    dd1: { ss: 2.150, s1: 0.590 },
    dd2: { ss: 1.250, s1: 0.340 },
    dd3: { ss: 0.480, s1: 0.130 },
    dd4: { ss: 0.350, s1: 0.095 },
  },
  {
    id: 'bayrakli',
    name: 'İzmir — Bayraklı',
    city: 'İzmir',
    district: 'Bayraklı',
    lat: 38.462,
    lon: 27.166,
    defaultSoil: 'ZD',
    noteEn: 'Representative AFAD TDTH grid parameters for Aegean graben basin alluvium.',
    noteTr: 'Ege graben havzası alüvyonu için temsili AFAD TDTH grid parametreleri.',
    dd1: { ss: 1.980, s1: 0.510 },
    dd2: { ss: 1.120, s1: 0.285 },
    dd3: { ss: 0.440, s1: 0.110 },
    dd4: { ss: 0.310, s1: 0.080 },
  },
  {
    id: 'antakya',
    name: 'Hatay — Antakya',
    city: 'Hatay',
    district: 'Antakya',
    lat: 36.202,
    lon: 36.160,
    defaultSoil: 'ZD',
    noteEn: 'Representative AFAD TDTH grid parameters along East Anatolian Fault Zone.',
    noteTr: 'Doğu Anadolu Fay Zonu boyunca temsili AFAD TDTH grid parametreleri.',
    dd1: { ss: 2.550, s1: 0.720 },
    dd2: { ss: 1.480, s1: 0.410 },
    dd3: { ss: 0.560, s1: 0.155 },
    dd4: { ss: 0.400, s1: 0.110 },
  },
  {
    id: 'cankaya',
    name: 'Ankara — Çankaya',
    city: 'Ankara',
    district: 'Çankaya',
    lat: 39.900,
    lon: 32.860,
    defaultSoil: 'ZC',
    noteEn: 'Representative AFAD TDTH grid parameters for moderate Central Anatolian seismicity.',
    noteTr: 'Orta Anadolu orta düzey depremselliği için temsili AFAD TDTH grid parametreleri.',
    dd1: { ss: 0.690, s1: 0.210 },
    dd2: { ss: 0.380, s1: 0.115 },
    dd3: { ss: 0.145, s1: 0.045 },
    dd4: { ss: 0.105, s1: 0.032 },
  },
];

export const DEFAULT_BUILDING_INPUT: BuildingInput = {
  locationId: 'tuzla',
  soilClass: 'ZC',
  bks: 3,
  occupancy: 'residential',

  stories: 5,
  h1: 3.5,
  hTyp: 3.0,
  baysX: 3,
  baysY: 3,
  bayLenX: 5.0,
  bayLenY: 4.5,

  systemId: 'A15',
  concreteGrade: 'C30',
  rebarGrade: 'B420C',

  colWidth: 0.50,
  colDepth: 0.50,
  beamWidth: 0.30,
  beamDepth: 0.55,
  slabThickness: 0.15,
  wallThickness: 0.30,
  wallLengthX: 3.0,
  wallLengthY: 3.0,
  nWallsX: 2,
  nWallsY: 2,

  superDeadLoad: 2.5,
  liveLoad: 2.0,
  roofSnowLoad: 0.75,

  infillType: 'rigid',
  groundInfillRatio: 1.0,
  upperInfillRatio: 1.0,
  wallAsymmetryRatio: 0.0,
  slabOpeningRatio: 0.06,
  planProjectionRatio: 0.0,
  hasVerticalDiscontinuityB3: false,
  adjacentFloorsAligned: true,

  colLongBarDia: 18,
  colLongBarCount: 12,
  colStirrupDia: 10,
  colStirrupSpacing: 90,
  colStirrupLegs: 4,

  beamTopBarDia: 16,
  beamTopBarCount: 5,
  beamBotBarDia: 16,
  beamBotBarCount: 3,
  beamStirrupDia: 8,
  beamStirrupSpacing: 100,

  jointIsConfined: true,

  wallEndBarDia: 16,
  wallEndBarCount: 10,
  wallWebBarDia: 10,
  wallWebSpacing: 150,

  matExtension: 1.2,
  matThickness: 0.70,
  soilBearingCharQk: 0,
  groundwaterDepth: 6.0,
  sptN160: 32,
};

export interface TeachingScenario {
  id: string;
  labelEn: string;
  labelTr: string;
  descEn: string;
  descTr: string;
  apply: (base: BuildingInput) => BuildingInput;
}

export const TEACHING_SCENARIOS: TeachingScenario[] = [
  {
    id: 'tuzla_ref',
    labelEn: 'Tuzla Reference (Passing)',
    labelTr: 'Tuzla Referans (Uygun)',
    descEn: '5-story dual A15 building on ZC soil in Tuzla — all checks pass.',
    descTr: 'Tuzla ZC zeminde 5 katlı A15 karma bina — tüm kontroller sağlanır.',
    apply: () => ({ ...DEFAULT_BUILDING_INPUT }),
  },
  {
    id: 'bayrakli_ze',
    labelEn: 'Bayraklı Soft Soil (ZE)',
    labelTr: 'Bayraklı Yumuşak Zemin (ZE)',
    descEn: 'Soft clay ZE amplifies long-period spectrum (F1 = 2.95) and pushes drift over limit.',
    descTr: 'ZE yumuşak zemin uzun periyot spektrumunu büyütür ve göreli ötelemeyi sınırın üzerine çıkarır.',
    apply: () => ({
      ...DEFAULT_BUILDING_INPUT,
      locationId: 'bayrakli',
      soilClass: 'ZE',
      wallLengthX: 2.2,
      wallLengthY: 2.2,
    }),
  },
  {
    id: 'soft_weak_story',
    labelEn: 'Commercial Ground (B1+B2)',
    labelTr: 'Ticari Zemin Kat (B1+B2)',
    descEn: 'Tall 5.8 m open ground floor with 0% infill triggers B1 Weak Story & B2 Soft Story.',
    descTr: '5.8 m yüksekliğinde dolgu duvarsız zemin kat B1 Zayıf Kat ve B2 Yumuşak Kat oluşturur.',
    apply: () => ({
      ...DEFAULT_BUILDING_INPUT,
      h1: 5.8,
      groundInfillRatio: 0.0,
      upperInfillRatio: 1.0,
      nWallsX: 0,
      nWallsY: 0,
      systemId: 'A11',
    }),
  },
  {
    id: 'torsion_a1',
    labelEn: 'Asymmetric Walls (A1)',
    labelTr: 'Asimetrik Perde (A1 Burulma)',
    descEn: 'Eccentric shear wall placement shifts CR away from CM, triggering A1 Torsion (ηbi > 1.2).',
    descTr: 'Eksantrik perde yerleşimi rijitlik merkezini kaydırarak A1 Burulma Düzensizliği üretir.',
    apply: () => ({
      ...DEFAULT_BUILDING_INPUT,
      wallAsymmetryRatio: 0.45,
    }),
  },
  {
    id: 'illegal_a31',
    labelEn: 'Illegal A31 in DTS 1',
    labelTr: 'DTS 1’de Yasaklı A31',
    descEn: 'Limited-ductility frame A31 is prohibited in DTS 1 (§4.3.4.3); C20 concrete also fails §7.2.5.1.',
    descTr: 'Süneklik düzeyi sınırlı A31 çerçeve DTS 1’de yasaktır (§4.3.4.3); C20 de §7.2.5.1’i ihlal eder.',
    apply: () => ({
      ...DEFAULT_BUILDING_INPUT,
      systemId: 'A31',
      nWallsX: 0,
      nWallsY: 0,
      concreteGrade: 'C20',
    }),
  },
  {
    id: 'ankara_dts3',
    labelEn: 'Ankara Low Seismicity',
    labelTr: 'Ankara Düşük Depremsellik',
    descEn: 'Çankaya (DTS 3) dramatically lowers SDS, base shear VtE, and relaxes system limits.',
    descTr: 'Çankaya (DTS 3) SDS ve taban kesme kuvveti VtE değerini belirgin şekilde düşürür.',
    apply: () => ({
      ...DEFAULT_BUILDING_INPUT,
      locationId: 'cankaya',
      soilClass: 'ZC',
    }),
  },
];
