import type {
  BuildingUseClass,
  ConcreteGrade,
  OccupancyType,
  RebarGrade,
  SoilClass,
  StructuralSystemId,
} from './types';

// TBDY 2018 Tablo 2.1 — Kısa periyot bölgesi için Yerel Zemin Etki Katsayıları Fs
export const FS_BREAKPOINTS = [0.25, 0.50, 0.75, 1.00, 1.25, 1.50] as const;

export const FS_TABLE: Record<Exclude<SoilClass, 'ZF'>, readonly number[]> = {
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZB: [0.9, 0.9, 0.9, 0.9, 0.9, 0.9],
  ZC: [1.3, 1.3, 1.2, 1.2, 1.2, 1.2],
  ZD: [1.6, 1.4, 1.2, 1.1, 1.0, 1.0],
  ZE: [2.4, 1.7, 1.3, 1.1, 0.9, 0.8],
};

// TBDY 2018 Tablo 2.2 — 1.0 saniye periyot için Yerel Zemin Etki Katsayıları F1
export const F1_BREAKPOINTS = [0.10, 0.20, 0.30, 0.40, 0.50, 0.60] as const;

export const F1_TABLE: Record<Exclude<SoilClass, 'ZF'>, readonly number[]> = {
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZB: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZC: [1.5, 1.5, 1.5, 1.5, 1.5, 1.4],
  ZD: [2.4, 2.2, 2.0, 1.9, 1.8, 1.7],
  ZE: [4.2, 3.3, 2.8, 2.4, 2.2, 2.0],
};

// TBDY 2018 Tablo 16.1 — Yerel Zemin Sınıfları
export interface SoilProfileInfo {
  code: SoilClass;
  nameEn: string;
  nameTr: string;
  vs30: string;
  n60: string;
  cu: string;
  color: string;
}

export const SOIL_PROFILES: Record<SoilClass, SoilProfileInfo> = {
  ZA: {
    code: 'ZA',
    nameEn: 'Sound, hard rock',
    nameTr: 'Sağlam, sert kayalar',
    vs30: '> 1500 m/s',
    n60: '—',
    cu: '—',
    color: '#64748b',
  },
  ZB: {
    code: 'ZB',
    nameEn: 'Slightly weathered, moderately hard rock',
    nameTr: 'Az ayrışmış, orta sağlam kayalar',
    vs30: '760 – 1500 m/s',
    n60: '—',
    cu: '—',
    color: '#78716c',
  },
  ZC: {
    code: 'ZC',
    nameEn: 'Very dense sand/gravel, hard clay or weathered weak rock',
    nameTr: 'Çok sıkı kum, çakıl, sert kil veya çok çatlaklı zayıf kaya',
    vs30: '360 – 760 m/s',
    n60: '> 50',
    cu: '> 250 kPa',
    color: '#a16207',
  },
  ZD: {
    code: 'ZD',
    nameEn: 'Medium dense–dense sand/gravel or very stiff clay',
    nameTr: 'Orta sıkı–sıkı kum, çakıl veya çok katı kil',
    vs30: '180 – 360 m/s',
    n60: '15 – 50',
    cu: '70 – 250 kPa',
    color: '#d97706',
  },
  ZE: {
    code: 'ZE',
    nameEn: 'Loose sand/gravel or soft–firm clay (PI>20, w>40%)',
    nameTr: 'Gevşek kum, çakıl veya yumuşak–katı kil',
    vs30: '< 180 m/s',
    n60: '< 15',
    cu: '< 70 kPa',
    color: '#dc2626',
  },
  ZF: {
    code: 'ZF',
    nameEn: 'Special soils requiring site-specific response analysis (§16.5)',
    nameTr: 'Sahaya özel zemin davranış analizi gerektiren zeminler (§16.5)',
    vs30: 'Site-specific',
    n60: 'Site-specific',
    cu: 'Site-specific',
    color: '#9333ea',
  },
};

// TBDY 2018 Tablo 3.1 — Bina Kullanım Sınıfları ve Bina Önem Katsayıları
export const BKS_INFO: Record<
  BuildingUseClass,
  { I: number; nameEn: string; nameTr: string; examplesEn: string; examplesTr: string }
> = {
  1: {
    I: 1.5,
    nameEn: 'Critical post-earthquake / high-occupancy / hazardous',
    nameTr: 'Deprem sonrası kullanımı gereken / yoğun / tehlikeli binalar',
    examplesEn: 'Hospitals, fire stations, schools, dormitories, museums',
    examplesTr: 'Hastaneler, itfaiye, okullar, yurtlar, müzeler',
  },
  2: {
    I: 1.2,
    nameEn: 'Short-term high-occupancy buildings',
    nameTr: 'İnsanların kısa süreli ve yoğun olarak bulunduğu binalar',
    examplesEn: 'Shopping malls, sports arenas, cinemas, theaters, mosques',
    examplesTr: 'AVM, spor tesisi, sinema, tiyatro, ibadethane',
  },
  3: {
    I: 1.0,
    nameEn: 'Other standard buildings',
    nameTr: 'Diğer binalar',
    examplesEn: 'Residential apartments, offices, hotels, industrial buildings',
    examplesTr: 'Konutlar, işyerleri, oteller, bina türü endüstri yapıları',
  },
};

// TBDY 2018 Tablo 4.1 — Yerinde Dökme Betonarme Taşıyıcı Sistemler
export interface SystemDef {
  id: StructuralSystemId;
  nameEn: string;
  nameTr: string;
  R: number;
  D: number;
  minBys: number; // BYS >= minBys
  ductility: 'high' | 'mixed' | 'limited';
  hasWalls: boolean;
  wallOnly: boolean;
  ct: number; // default empirical period coeff
}

export const STRUCTURAL_SYSTEMS: Record<StructuralSystemId, SystemDef> = {
  A11: {
    id: 'A11',
    nameEn: 'A11 — High-Ductility Moment Frames',
    nameTr: 'A11 — Süneklik Düzeyi Yüksek Betonarme Çerçeveler',
    R: 8,
    D: 3.0,
    minBys: 3,
    ductility: 'high',
    hasWalls: false,
    wallOnly: false,
    ct: 0.10,
  },
  A13: {
    id: 'A13',
    nameEn: 'A13 — High-Ductility Solid Shear Walls',
    nameTr: 'A13 — Süneklik Düzeyi Yüksek Boşluksuz Perdeler',
    R: 6,
    D: 2.5,
    minBys: 2,
    ductility: 'high',
    hasWalls: true,
    wallOnly: true,
    ct: 0.07,
  },
  A15: {
    id: 'A15',
    nameEn: 'A15 — High-Ductility Frames + Solid Shear Walls (Dual)',
    nameTr: 'A15 — Süneklik Düzeyi Yüksek Çerçeve + Boşluksuz Perde (Karma)',
    R: 7,
    D: 2.5,
    minBys: 2,
    ductility: 'high',
    hasWalls: true,
    wallOnly: false,
    ct: 0.07,
  },
  A22: {
    id: 'A22',
    nameEn: 'A22 — Mixed: Limited Frames + High-Ductility Solid Walls',
    nameTr: 'A22 — Karma: Süneklik Düzeyi Sınırlı Çerçeve + Yüksek Perde',
    R: 5,
    D: 2.5,
    minBys: 4,
    ductility: 'mixed',
    hasWalls: true,
    wallOnly: false,
    ct: 0.07,
  },
  A31: {
    id: 'A31',
    nameEn: 'A31 — Limited-Ductility Moment Frames',
    nameTr: 'A31 — Süneklik Düzeyi Sınırlı Betonarme Çerçeveler',
    R: 4,
    D: 2.5,
    minBys: 7,
    ductility: 'limited',
    hasWalls: false,
    wallOnly: false,
    ct: 0.10,
  },
  A33: {
    id: 'A33',
    nameEn: 'A33 — Limited-Ductility Frames + Limited Solid Walls',
    nameTr: 'A33 — Süneklik Düzeyi Sınırlı Çerçeve + Sınırlı Perde',
    R: 4,
    D: 2.0,
    minBys: 6,
    ductility: 'limited',
    hasWalls: true,
    wallOnly: false,
    ct: 0.07,
  },
};

// TBDY 2018 Tablo 4.2 — Etkin Kesit Rijitliği Çarpanları
export const EFFECTIVE_STIFFNESS = {
  wallInPlaneAxial: 0.50,
  wallInPlaneShear: 0.50,
  wallOutOfPlaneBending: 0.25,
  wallOutOfPlaneShear: 1.00,
  wallEquivBarBending: 0.50,
  wallEquivBarShear: 0.50,
  slabInPlane: 0.25,
  slabOutOfPlane: 0.25,
  couplingBeamBending: 0.15,
  frameBeamBending: 0.35,
  frameColumnBending: 0.70,
} as const;

// TBDY 2018 Tablo 4.3 — Hareketli Yük Kütle Katılım Katsayısı n
export const LIVE_LOAD_N: Record<OccupancyType, number> = {
  residential: 0.30,
  school_mall: 0.60,
  warehouse: 0.80,
};

// TS 500 & TBDY 2018 §7.2.5 Concrete & Steel Material Properties
export interface ConcreteSpec {
  grade: ConcreteGrade;
  fck: number; // MPa
  fcd: number; // MPa
  fctk: number; // MPa
  fctd: number; // MPa
  ecMPa: number; // MPa = 3250*sqrt(fck)+14000
  k1: number; // TS 500 Whitney stress block factor
}

function makeConcrete(grade: ConcreteGrade, fck: number, k1: number): ConcreteSpec {
  const fctk = 0.35 * Math.sqrt(fck);
  return {
    grade,
    fck,
    fcd: fck / 1.5,
    fctk,
    fctd: fctk / 1.5,
    ecMPa: 3250 * Math.sqrt(fck) + 14000,
    k1,
  };
}

export const CONCRETE_GRADES: Record<ConcreteGrade, ConcreteSpec> = {
  C20: makeConcrete('C20', 20, 0.85),
  C25: makeConcrete('C25', 25, 0.85),
  C30: makeConcrete('C30', 30, 0.82),
  C35: makeConcrete('C35', 35, 0.79),
  C40: makeConcrete('C40', 40, 0.76),
  C45: makeConcrete('C45', 45, 0.73),
  C50: makeConcrete('C50', 50, 0.70),
};

export const REBAR_GRADES: Record<
  RebarGrade,
  { grade: RebarGrade; fyk: number; fyd: number; esMPa: number }
> = {
  B420C: { grade: 'B420C', fyk: 420, fyd: 420 / 1.15, esMPa: 200000 },
  B500C: { grade: 'B500C', fyk: 500, fyd: 500 / 1.15, esMPa: 200000 },
};

export const GRAVITY = 9.81; // m/s^2
export const RC_UNIT_WEIGHT = 25.0; // kN/m^3
export const INFILL_UNIT_WEIGHT = 10.0; // kN/m^3 (hollow brick + plaster)
