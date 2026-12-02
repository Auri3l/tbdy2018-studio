import { RC_UNIT_WEIGHT } from './constants';
import type {
  BuildingInput,
  ClassificationResult,
  ComplianceCheck,
  DirectionSeismicResult,
  FoundationResult,
  MassAndStiffnessResult,
  RcDetailingResult,
  SoilClass,
  SpectrumParams,
} from './types';

const AUTO_QK_BY_SOIL: Record<SoilClass, number> = {
  ZA: 1200,
  ZB: 800,
  ZC: 480,
  ZD: 260,
  ZE: 140,
  ZF: 120,
};

export function computeFoundation(
  input: BuildingInput,
  dd2: SpectrumParams,
  classification: ClassificationResult,
  massStiff: MassAndStiffnessResult,
  seismicX: DirectionSeismicResult,
  seismicY: DirectionSeismicResult,
  rcDetailing: RcDetailingResult
): FoundationResult {
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;
  const ext = Math.max(0, input.matExtension);
  const hf = Math.max(0.35, input.matThickness);

  const lf = lx + 2 * ext;
  const bf = ly + 2 * ext;
  const af = lf * bf;
  const wfx = (bf * lf * lf) / 6;

  // Mat self-weight + superstructure weight
  const wMat = af * hf * RC_UNIT_WEIGHT;
  const nfTotal = massStiff.totalWeight + wMat;

  const vteBase = Math.max(seismicX.vte, seismicY.vte);
  const m0Base = Math.max(seismicX.m0, seismicY.m0);
  const mfTotal = m0Base + vteBase * hf;

  const eccentricity = mfTotal / Math.max(nfTotal, 1);
  const hasUplift = eccentricity > lf / 6;

  let qMax: number;
  let qMin: number;
  if (!hasUplift) {
    qMax = nfTotal / af + mfTotal / wfx;
    qMin = nfTotal / af - mfTotal / wfx;
  } else {
    const lEff = Math.max(0.3, 3 * (lf / 2 - eccentricity));
    qMax = (2 * nfTotal) / (bf * lEff);
    qMin = 0;
  }

  // §16.8.3 & Tablo 16.2: gamma_Rv = 1.4
  const qkChar = input.soilBearingCharQk > 0 ? input.soilBearingCharQk : AUTO_QK_BY_SOIL[input.soilClass];
  const qtDesign = qkChar / 1.4;

  // §16.8.4 & Tablo 16.2–16.3: tan(delta) = 0.6, gamma_Rh = 1.1, gamma_Rp = 1.4
  const rthFriction = (0.9 * nfTotal * 0.6) / 1.1;
  const kpPassive = 3.0; // typical compacted backfill Kp ~ 3.0
  const rptPassive = (0.5 * 18.0 * kpPassive * hf * hf * bf) / 1.4;
  const slidingCapacity = rthFriction + 0.3 * rptPassive;

  // §16.6.4–16.6.9: Liquefaction screening & simplified safety factor vs 1.10
  const softSandOrSpecial = input.soilClass === 'ZD' || input.soilClass === 'ZE' || input.soilClass === 'ZF';
  const liquefactionRequired =
    input.groundwaterDepth < 10.0 && input.sptN160 < 30 && softSandOrSpecial;

  // Simplified Seed-Idriss CSR vs CRR estimate for teaching
  const pgaG = 0.4 * dd2.sds;
  const rd = 0.92;
  const csr = Math.max(0.05, 0.65 * pgaG * 1.4 * rd);
  const crr = Math.min(0.6, 0.08 + (input.sptN160 / 35) * 0.35);
  const liquefactionFS = liquefactionRequired ? crr / csr : 2.5;

  // TS 500 Punching shear under critical interior column
  const df = Math.max(0.25, hf - 0.07);
  const bCol = input.colWidth;
  const hCol = input.colDepth;
  const upPunch = 2 * (bCol + df + hCol + df);
  const vpdPunch = rcDetailing.column.ndm - qMax * (bCol + df) * (hCol + df);
  const vprPunch = 0.85 * (massStiff.fctd * 1000) * upPunch * df; // kN

  const checks: ComplianceCheck[] = [
    {
      id: 'fdn-bearing',
      step: 10,
      clause: '§16.8.3 Denk.(16.6–16.7)',
      titleEn: 'Mat Bearing Pressure (q_max ≤ q_t = q_k / 1.4)',
      titleTr: 'Radye Temel Taşıma Gücü (q_max ≤ q_t = q_k / 1.4)',
      actual: `${qMax.toFixed(1)} kPa`,
      limit: `≤ ${qtDesign.toFixed(1)} kPa`,
      status: qMax <= qtDesign ? (hasUplift ? 'warn' : 'pass') : 'fail',
    },
    {
      id: 'fdn-sliding',
      step: 10,
      clause: '§16.8.4 Denk.(16.9–16.10)',
      titleEn: 'Horizontal Sliding Safety (V_th ≤ R_th + 0.3·R_pt)',
      titleTr: 'Yatayda Kayma Güvenliği (V_th ≤ R_th + 0.3·R_pt)',
      actual: `${vteBase.toFixed(0)} kN`,
      limit: `≤ ${slidingCapacity.toFixed(0)} kN`,
      status: vteBase <= slidingCapacity ? 'pass' : 'fail',
    },
    {
      id: 'fdn-punch',
      step: 10,
      clause: 'TS 500 §8.3',
      titleEn: 'Column Punching Shear on Mat (V_pd ≤ V_pr)',
      titleTr: 'Radye Temelde Kolon Zımbalama Güvenliği (V_pd ≤ V_pr)',
      actual: `${Math.max(0, vpdPunch).toFixed(0)} kN`,
      limit: `≤ ${vprPunch.toFixed(0)} kN`,
      status: vpdPunch <= vprPunch ? 'pass' : 'fail',
    },
    {
      id: 'fdn-liq',
      step: 10,
      clause: '§16.6.9 Denk.(16.3)',
      titleEn: 'Soil Liquefaction Screening (τ_R / τ_deprem ≥ 1.10)',
      titleTr: 'Zemin Sıvılaşma Taraması (τ_R / τ_deprem ≥ 1.10)',
      actual: liquefactionRequired ? `FS_L = ${liquefactionFS.toFixed(2)}` : 'Gerekli Değil',
      actualTr: liquefactionRequired ? `FS_L = ${liquefactionFS.toFixed(2)}` : 'Risk Düşük',
      limit: liquefactionRequired ? '≥ 1.10' : (classification.dts === '4' ? 'DTS=4 muaf' : 'N1,60 ≥ 30 / YASS ≥ 10m'),
      status: !liquefactionRequired ? 'pass' : liquefactionFS >= 1.1 ? 'pass' : 'fail',
    },
  ];

  return {
    bf,
    lf,
    af,
    hf,
    wMat,
    nfTotal,
    mfTotal,
    eccentricity,
    hasUplift,
    qMax,
    qMin,
    qkChar,
    qtDesign,
    vteBase,
    rthFriction,
    rptPassive,
    slidingCapacity,
    liquefactionRequired,
    liquefactionFS,
    vpdPunch: Math.max(0, vpdPunch),
    vprPunch,
    upPunch,
    checks,
  };
}
