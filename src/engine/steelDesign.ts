import type { CheckStatus, ComplianceCheck, DTSClass } from './types';

export type SteelSystemId = 'C11' | 'C12' | 'C13' | 'C14' | 'C31';
export type SteelGradeId = 'S235' | 'S275' | 'S355' | 'S460';

export interface SteelSystemDef {
  id: SteelSystemId;
  nameTr: string;
  nameEn: string;
  R: number;
  D: number;
  minBys: number;
  ductility: 'high' | 'limited';
}

export const STEEL_SYSTEMS: Record<SteelSystemId, SteelSystemDef> = {
  C11: {
    id: 'C11',
    nameTr: 'C11 — Moment Aktaran Süneklik Düzeyi Yüksek Çelik Çerçeveler',
    nameEn: 'C11 — High-Ductility Moment-Resisting Steel Frames',
    R: 8,
    D: 3.0,
    minBys: 3,
    ductility: 'high',
  },
  C12: {
    id: 'C12',
    nameTr: 'C12 — Dışmerkez veya Burkulması Önlenmiş Çaprazlı Yüksek Çerçeveler',
    nameEn: 'C12 — High-Ductility EBF or BRBF Steel Frames',
    R: 8,
    D: 2.5,
    minBys: 2,
    ductility: 'high',
  },
  C13: {
    id: 'C13',
    nameTr: 'C13 — Merkezi Çaprazlı Süneklik Düzeyi Yüksek Çelik Çerçeveler',
    nameEn: 'C13 — High-Ductility Concentrically Braced Steel Frames',
    R: 5,
    D: 2.0,
    minBys: 4,
    ductility: 'high',
  },
  C14: {
    id: 'C14',
    nameTr: 'C14 — Moment Çerçeve + EBF/BRBF Karma Yüksek Sistem',
    nameEn: 'C14 — Dual High-Ductility Moment Frame + EBF/BRBF',
    R: 8,
    D: 3.0,
    minBys: 2,
    ductility: 'high',
  },
  C31: {
    id: 'C31',
    nameTr: 'C31 — Moment Aktaran Süneklik Düzeyi Sınırlı Çelik Çerçeveler',
    nameEn: 'C31 — Limited-Ductility Moment-Resisting Steel Frames',
    R: 4,
    D: 2.5,
    minBys: 7,
    ductility: 'limited',
  },
};

export interface SteelGradeSpec {
  id: SteelGradeId;
  fy: number; // MPa
  fu: number; // MPa
  ry: number; // Tablo 9.2
  rt: number; // Tablo 9.2
}

export const STEEL_GRADES: Record<SteelGradeId, SteelGradeSpec> = {
  S235: { id: 'S235', fy: 235, fu: 360, ry: 1.40, rt: 1.10 },
  S275: { id: 'S275', fy: 275, fu: 430, ry: 1.30, rt: 1.10 },
  S355: { id: 'S355', fy: 355, fu: 510, ry: 1.25, rt: 1.10 },
  S460: { id: 'S460', fy: 460, fu: 540, ry: 1.10, rt: 1.10 },
};

export interface SteelProfileSpec {
  name: string;
  h: number; // mm
  bf: number; // mm
  tw: number; // mm
  tf: number; // mm
  areaMm2: number;
  wpxCm3: number;
  iyMm: number;
}

export const STEEL_COLUMNS: Record<string, SteelProfileSpec> = {
  HE300B: { name: 'HE300B', h: 300, bf: 300, tw: 11.0, tf: 19.0, areaMm2: 14910, wpxCm3: 1869, iyMm: 75.8 },
  HE340B: { name: 'HE340B', h: 340, bf: 300, tw: 12.0, tf: 21.5, areaMm2: 17090, wpxCm3: 2408, iyMm: 75.3 },
  HE400B: { name: 'HE400B', h: 400, bf: 300, tw: 13.5, tf: 24.0, areaMm2: 19780, wpxCm3: 3232, iyMm: 74.0 },
  HE500B: { name: 'HE500B', h: 500, bf: 300, tw: 14.5, tf: 28.0, areaMm2: 23860, wpxCm3: 4815, iyMm: 72.7 },
};

export const STEEL_BEAMS: Record<string, SteelProfileSpec> = {
  IPE300: { name: 'IPE300', h: 300, bf: 150, tw: 7.1, tf: 10.7, areaMm2: 5381, wpxCm3: 628.4, iyMm: 33.5 },
  IPE360: { name: 'IPE360', h: 360, bf: 170, tw: 8.0, tf: 12.7, areaMm2: 7273, wpxCm3: 1019, iyMm: 37.9 },
  IPE400: { name: 'IPE400', h: 400, bf: 180, tw: 8.6, tf: 13.5, areaMm2: 8446, wpxCm3: 1307, iyMm: 39.5 },
  IPE450: { name: 'IPE450', h: 450, bf: 190, tw: 9.4, tf: 14.6, areaMm2: 9882, wpxCm3: 1702, iyMm: 41.2 },
};

export interface SteelDesignInput {
  systemId: SteelSystemId;
  gradeId: SteelGradeId;
  colProfile: string;
  beamProfile: string;
  unbracedLbM: number; // m
  colAxialPucKN: number; // kN
  hnM: number;
  dts: DTSClass;
  bys: number;
}

export interface SteelDesignResult {
  sys: SteelSystemDef;
  grade: SteelGradeSpec;
  col: SteelProfileSpec;
  beam: SteelProfileSpec;
  eMPa: number;
  tpSteel: number;
  kappaSteel: number;
  chSteel: number;
  pDeltaLimitSteel: number;
  flangeSlendernessBeam: number;
  flangeLimit: number;
  webSlendernessBeam: number;
  webLimit: number;
  flangeSlendernessCol: number;
  lbMaxM: number;
  mpbStarKNm: number;
  mpcStarKNm: number;
  scwbRatio: number;
  systemAllowed: boolean;
  checks: ComplianceCheck[];
  overallStatus: CheckStatus;
}

export function evaluateSteelDesign(inp: SteelDesignInput): SteelDesignResult {
  const sys = STEEL_SYSTEMS[inp.systemId];
  const grade = STEEL_GRADES[inp.gradeId];
  const col = STEEL_COLUMNS[inp.colProfile] ?? STEEL_COLUMNS.HE340B;
  const beam = STEEL_BEAMS[inp.beamProfile] ?? STEEL_BEAMS.IPE360;
  const eMPa = 200000;

  // §4.7.3.4(a), §4.9.1.4, §4.9.2.2
  const tpSteel = 0.08 * Math.pow(inp.hnM, 0.75);
  const kappaSteel = 0.5;
  const chSteel = 1.0;
  const pDeltaLimitSteel = (0.12 * sys.D) / (chSteel * sys.R);

  // Tablo 9.3 Local Buckling Compactness
  const sqrtEFy = Math.sqrt(eMPa / grade.fy);
  const flangeLimit = (sys.ductility === 'high' ? 0.30 : 0.38) * sqrtEFy;
  const webLimit = (sys.ductility === 'high' ? 2.45 : 3.76) * sqrtEFy;

  const flangeSlendernessBeam = beam.bf / (2 * beam.tf);
  const hwBeam = beam.h - 2 * beam.tf - 24;
  const webSlendernessBeam = hwBeam / beam.tw;

  const flangeSlendernessCol = col.bf / (2 * col.tf);
  const hwCol = col.h - 2 * col.tf - 36;
  const webSlendernessCol = hwCol / col.tw;

  // §9.2.8 Eq. (9.2) / (9.3) Lateral-Torsional Bracing
  const lbCoeff = sys.ductility === 'high' ? 0.086 : 0.17;
  const lbMaxM = (lbCoeff * beam.iyMm * (eMPa / grade.fy)) / 1000;

  // §9.3.2 Eq. (9.7) & (9.8b) Strong-Column / Weak-Beam (2 columns vs 2 beams)
  const mpbStarKNm = (1.1 * grade.ry * grade.fy * (beam.wpxCm3 * 1000)) / 1e6;
  const sigmaAc = (inp.colAxialPucKN * 1000) / col.areaMm2;
  const mpcStarKNm = Math.max(0, ((col.wpxCm3 * 1000) * Math.max(0, grade.fy - sigmaAc)) / 1e6);
  const scwbRatio = (2 * mpcStarKNm) / Math.max(2 * mpbStarKNm, 1);

  const isDtsA = inp.dts.endsWith('a');
  const bysOk = inp.bys >= sys.minBys;
  const limitedOk = !(sys.ductility === 'limited' && isDtsA);
  const systemAllowed = bysOk && limitedOk;

  const checks: ComplianceCheck[] = [
    {
      id: 'stl-sys',
      step: 15,
      clause: 'Tablo 4.1 & §4.3.4.1',
      titleEn: `Steel System Eligibility (${sys.id})`,
      titleTr: `Çelik Sistem Uygunluğu (${sys.id})`,
      actual: `BYS=${inp.bys}, DTS=${inp.dts}`,
      limit: `BYS ≥ ${sys.minBys}${sys.ductility === 'limited' && isDtsA ? ' (DTS 1a–4a yasak)' : ''}`,
      status: systemAllowed ? 'pass' : 'fail',
    },
    {
      id: 'stl-compact',
      step: 15,
      clause: 'Tablo 9.3',
      titleEn: 'Local Buckling Compactness (Flange & Web)',
      titleTr: 'Yerel Burkulma Enkesit Narinliği (Başlık & Gövde)',
      actual: `Kiriş bf/2tf=${flangeSlendernessBeam.toFixed(1)}, hw/tw=${webSlendernessBeam.toFixed(1)}`,
      limit: `≤ ${flangeLimit.toFixed(1)} / ≤ ${webLimit.toFixed(1)}`,
      status:
        flangeSlendernessBeam <= flangeLimit &&
        webSlendernessBeam <= webLimit &&
        flangeSlendernessCol <= flangeLimit &&
        webSlendernessCol <= webLimit
          ? 'pass'
          : 'fail',
    },
    {
      id: 'stl-brace',
      step: 15,
      clause: sys.ductility === 'high' ? '§9.2.8 Denk.(9.2)' : '§9.2.8 Denk.(9.3)',
      titleEn: 'Beam Lateral Bracing Spacing Lb',
      titleTr: 'Kiriş Yanal Destek Aralığı Lb',
      actual: `Lb = ${inp.unbracedLbM.toFixed(2)} m`,
      limit: `≤ ${lbMaxM.toFixed(2)} m`,
      status: inp.unbracedLbM <= lbMaxM ? 'pass' : 'fail',
    },
    {
      id: 'stl-scwb',
      step: 15,
      clause: '§9.3.2 Denk.(9.7–9.8b)',
      titleEn: 'Strong-Column / Weak-Beam (ΣM*pc / ΣM*pb > 1.0)',
      titleTr: 'Güçlü Kolon / Zayıf Kiriş (ΣM*pc / ΣM*pb > 1.0)',
      actual: `${scwbRatio.toFixed(2)}×`,
      limit: '> 1.00×',
      status: scwbRatio > 1.0 ? 'pass' : 'fail',
    },
  ];

  const overallStatus: CheckStatus = checks.some((c) => c.status === 'fail') ? 'fail' : 'pass';

  return {
    sys,
    grade,
    col,
    beam,
    eMPa,
    tpSteel,
    kappaSteel,
    chSteel,
    pDeltaLimitSteel,
    flangeSlendernessBeam,
    flangeLimit,
    webSlendernessBeam,
    webLimit,
    flangeSlendernessCol,
    lbMaxM,
    mpbStarKNm,
    mpcStarKNm,
    scwbRatio,
    systemAllowed,
    checks,
    overallStatus,
  };
}
