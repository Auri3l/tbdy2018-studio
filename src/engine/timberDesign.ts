import { GRAVITY } from './constants';
import { evalSaR } from './hazard';
import type { CheckStatus, ComplianceCheck, DTSClass, SpectrumParams } from './types';

export type TimberSystemId = 'F1' | 'F2';
export type TimberSheathingType = 'osb' | 'plywood' | 'particleboard' | 'gypsum';

export interface TimberSystemDef {
  id: TimberSystemId;
  nameTr: string;
  nameEn: string;
  R: number;
  D: number;
  minBys: number;
  ductility: 'high' | 'limited';
}

export const TIMBER_SYSTEMS: Record<TimberSystemId, TimberSystemDef> = {
  F1: {
    id: 'F1',
    nameTr: 'F1 — Süneklik Düzeyi Yüksek Ahşap (Çivili/Vidalı OSB veya Kontrplak Panel)',
    nameEn: 'F1 — High-Ductility Timber (Nailed/Screwed OSB or Plywood Panels)',
    R: 4,
    D: 2.0,
    minBys: 7,
    ductility: 'high',
  },
  F2: {
    id: 'F2',
    nameTr: 'F2 — Süneklik Düzeyi Sınırlı Ahşap (Tutkallı Panel veya Çaprazlı Sistem)',
    nameEn: 'F2 — Limited-Ductility Timber (Glued Panels or Timber Braces)',
    R: 3,
    D: 2.0,
    minBys: 8,
    ductility: 'limited',
  },
};

export const TIMBER_GAMMA_M = [
  { nameTr: 'Masif Ahşap', nameEn: 'Solid Timber', gamma: 1.30 },
  { nameTr: 'Yapıştırma Lamine Ahşap (Glulam)', nameEn: 'Glulam', gamma: 1.25 },
  { nameTr: 'Kontrplak, OSB', nameEn: 'Plywood, OSB', gamma: 1.20 },
  { nameTr: 'Yonga / Lifli Levha', nameEn: 'Particle / Fiberboard', gamma: 1.30 },
  { nameTr: 'Birleşimler (Çivi/Vida/Bulon)', nameEn: 'Fasteners / Connections', gamma: 1.30 },
] as const;

export interface TimberDesignInput {
  systemId: TimberSystemId;
  stories: number; // 1..3
  panelHeightM: number; // h
  panelWidthM: number; // l_i
  panelCount: number; // per direction
  studSpacingM: number; // b_o
  sheathingType: TimberSheathingType;
  sheathingThicknessMm: number; // t
  doubleSided: boolean; // §12.4.3.4(b)
  nailDiaMm: number; // d
  edgeNailSpacingMm: number; // s
  innerNailSpacingMm: number; // p
  anchorSpacingM: number; // <= 5.0 m
  moisturePct: number;
  floorAreaM2: number;
  dd2: SpectrumParams;
  I: number;
  dts: DTSClass;
  bysTimber: number;
}

export interface TimberDesignResult {
  sys: TimberSystemDef;
  hnM: number;
  tpTimber: number;
  vteDemandKN: number;
  ciSizeFactor: number;
  fiNailKN: number;
  vpCharKNperM: number;
  gammaM: number;
  vpdDesignKN: number;
  vdDemandPerM: number;
  holdDownForceT: number; // kN
  holdDownAnchorDesignKN: number; // D * T
  aspectRatio: number; // h / l_i <= 4
  sheathingSlenderness: number; // b_o / t <= 100
  checks: ComplianceCheck[];
  overallStatus: CheckStatus;
}

export function evaluateTimberDesign(inp: TimberDesignInput): TimberDesignResult {
  const sys = TIMBER_SYSTEMS[inp.systemId];
  const hnM = inp.stories * inp.panelHeightM;
  const tpTimber = 0.05 * Math.pow(hnM, 0.75);

  // Typical lightweight timber unit weight ~ 3.2 kN/m^2 per floor
  const totalMassT = (inp.stories * inp.floorAreaM2 * 3.2) / GRAVITY;
  const saR = evalSaR(tpTimber, inp.dd2, sys.R, sys.D, inp.I);
  const vteCalc = totalMassT * saR * GRAVITY;
  const vteMin = 0.04 * totalMassT * inp.I * inp.dd2.sds * GRAVITY;
  const vteDemandKN = Math.max(vteCalc, vteMin);

  // §12.4.3.3 Eq. (12.1–12.3): c_i = min(1.0, 2*l_i / h)
  const ciSizeFactor = Math.min(1.0, (2 * inp.panelWidthM) / inp.panelHeightM);
  // Eurocode 5 / TBDY nominal single nail shear capacity (~1.45 kN for 3.1 mm nail in OSB/plywood)
  const fiNailKN = 1.45 * Math.pow(inp.nailDiaMm / 3.1, 1.6) * Math.min(1.15, inp.sheathingThicknessMm / 12);
  const sM = inp.edgeNailSpacingMm / 1000;
  const faces = inp.doubleSided ? 2 : 1;
  const vpCharKNperM = ((fiNailKN * ciSizeFactor) / sM) * faces;
  const gammaM = inp.sheathingType === 'particleboard' ? 1.30 : 1.20;
  const vpdDesignKN = ((vpCharKNperM * inp.panelWidthM * inp.panelCount) / gammaM);

  // §12.4.4 Eq. (12.4) & §12.3.3(d) Hold-Down force amplified by D
  const totalPanelLen = Math.max(inp.panelWidthM * inp.panelCount, 0.5);
  const vdDemandPerM = vteDemandKN / totalPanelLen;
  const holdDownForceT = vdDemandPerM * inp.panelHeightM;
  const holdDownAnchorDesignKN = sys.D * holdDownForceT;

  const aspectRatio = inp.panelHeightM / Math.max(inp.panelWidthM, 0.1);
  const sheathingSlenderness = (inp.studSpacingM * 1000) / Math.max(inp.sheathingThicknessMm, 1);

  const isDtsA = inp.dts.endsWith('a');
  const systemOk = inp.bysTimber >= sys.minBys && !(sys.ductility === 'limited' && isDtsA);

  const minThick = inp.sheathingType === 'particleboard' ? 13 : 9;
  const sheathingOk =
    inp.sheathingType !== 'gypsum' &&
    inp.sheathingThicknessMm >= minThick &&
    sheathingSlenderness <= 100;

  const nailDuctileOk = inp.nailDiaMm <= 3.1 && inp.sheathingThicknessMm >= 4 * inp.nailDiaMm;
  const spacingOk =
    inp.studSpacingM <= 0.625 &&
    inp.edgeNailSpacingMm <= 150 &&
    inp.innerNailSpacingMm <= 300 &&
    inp.anchorSpacingM <= 5.0;

  const checks: ComplianceCheck[] = [
    {
      id: 'tim-sys',
      step: 16,
      clause: 'Tablo 4.1 & §4.3.4.1',
      titleEn: `Timber System Eligibility (${sys.id})`,
      titleTr: `Ahşap Sistem Uygunluğu (${sys.id})`,
      actual: `BYS=${inp.bysTimber}, DTS=${inp.dts}`,
      limit: `BYS ≥ ${sys.minBys}`,
      status: systemOk ? 'pass' : 'fail',
    },
    {
      id: 'tim-sheath',
      step: 16,
      clause: '§12.2.3.3 & §12.4.2.2–5',
      titleEn: 'Sheathing Material, Thickness & Slenderness (bo/t ≤ 100)',
      titleTr: 'Kaplama Malzemesi, Kalınlık & Narinlik (bo/t ≤ 100)',
      actual:
        inp.sheathingType === 'gypsum'
          ? 'Alçı Panel (YASAK)'
          : `t=${inp.sheathingThicknessMm}mm, bo/t=${sheathingSlenderness.toFixed(0)}`,
      limit: `t ≥ ${minThick}mm, bo/t ≤ 100`,
      status: sheathingOk ? 'pass' : 'fail',
    },
    {
      id: 'tim-aspect',
      step: 16,
      clause: '§12.4.2.1',
      titleEn: 'Panel Aspect Ratio (h / li ≤ 4.0)',
      titleTr: 'Panel En-Boy Oranı (h / li ≤ 4.0)',
      actual: aspectRatio.toFixed(2),
      limit: '≤ 4.00',
      status: aspectRatio <= 4.0 ? 'pass' : 'fail',
    },
    {
      id: 'tim-fastener',
      step: 16,
      clause: '§12.2.2.4(b) & §12.4.5.2',
      titleEn: 'Ductile Nail & Spacing Limits (d ≤ 3.1mm, s ≤ 150, p ≤ 300, bo ≤ 625)',
      titleTr: 'Sünek Çivi & Aralık Sınırları (d ≤ 3.1mm, s ≤ 150, bo ≤ 625)',
      actual: `d=${inp.nailDiaMm.toFixed(1)}mm, s=${inp.edgeNailSpacingMm}mm, bo=${(inp.studSpacingM * 1000).toFixed(0)}mm`,
      limit: 'd≤3.1, t≥4d, s≤150, bo≤625',
      status: nailDuctileOk && spacingOk ? 'pass' : 'fail',
    },
    {
      id: 'tim-shear',
      step: 16,
      clause: '§12.4.3.3 Denk.(12.1)',
      titleEn: 'Timber Shear Wall Capacity (VtE ≤ Vpd)',
      titleTr: 'Ahşap Perde Panel Kesme Güvenliği (VtE ≤ Vpd)',
      actual: `VtE = ${vteDemandKN.toFixed(1)} kN`,
      limit: `≤ Vpd = ${vpdDesignKN.toFixed(1)} kN`,
      status: vteDemandKN <= vpdDesignKN ? 'pass' : 'fail',
    },
    {
      id: 'tim-moisture',
      step: 16,
      clause: 'TS EN 1995 Durabilite',
      titleEn: 'Timber Moisture Content ≤ 18%',
      titleTr: 'Ahşap Rutubet İçeriği ≤ %18',
      actual: `%${inp.moisturePct}`,
      limit: '≤ %18',
      status: inp.moisturePct <= 18 ? 'pass' : 'warn',
    },
  ];

  const overallStatus: CheckStatus = checks.some((c) => c.status === 'fail')
    ? 'fail'
    : checks.some((c) => c.status === 'warn')
      ? 'warn'
      : 'pass';

  return {
    sys,
    hnM,
    tpTimber,
    vteDemandKN,
    ciSizeFactor,
    fiNailKN,
    vpCharKNperM,
    gammaM,
    vpdDesignKN,
    vdDemandPerM,
    holdDownForceT,
    holdDownAnchorDesignKN,
    aspectRatio,
    sheathingSlenderness,
    checks,
    overallStatus,
  };
}
