import { CONCRETE_GRADES, REBAR_GRADES, STRUCTURAL_SYSTEMS } from './constants';
import type {
  BuildingInput,
  ClassificationResult,
  ComplianceCheck,
  DirectionSeismicResult,
  MassAndStiffnessResult,
  RcDetailingResult,
} from './types';

function barArea(diaMm: number, count: number): number {
  return count * Math.PI * ((diaMm * diaMm) / 4);
}

// Simplified symmetric/uniaxial TS 500 Whitney stress-block flexural capacity [kN-m]
function solveColumnMr(
  bMm: number,
  hMm: number,
  coverMm: number,
  asTotalMm2: number,
  ndKN: number,
  fcd: number,
  fyd: number,
  k1: number
): number {
  const d = hMm - coverMm;
  const dPrime = coverMm;
  const asFace = asTotalMm2 * 0.375; // ~3/8 on tension & compression faces
  const ndN = Math.max(0, ndKN * 1000);

  // Solve neutral axis c by bisection
  let lo = dPrime * 0.5;
  let hi = hMm * 1.5;
  for (let iter = 0; iter < 40; iter++) {
    const c = 0.5 * (lo + hi);
    const a = Math.min(k1 * c, hMm);
    const cc = 0.85 * fcd * bMm * a;
    const epsS = 0.003 * ((d - c) / Math.max(c, 1));
    const epsSPrime = 0.003 * ((c - dPrime) / Math.max(c, 1));
    const fs = Math.max(-fyd, Math.min(fyd, epsS * 200000));
    const fsPrime = Math.max(-fyd, Math.min(fyd, epsSPrime * 200000));
    const nCalc = cc + asFace * fsPrime - asFace * fs;
    if (nCalc < ndN) lo = c;
    else hi = c;
  }
  const c = 0.5 * (lo + hi);
  const a = Math.min(k1 * c, hMm);
  const cc = 0.85 * fcd * bMm * a;
  const epsS = 0.003 * ((d - c) / Math.max(c, 1));
  const epsSPrime = 0.003 * ((c - dPrime) / Math.max(c, 1));
  const fs = Math.max(-fyd, Math.min(fyd, epsS * 200000));
  const fsPrime = Math.max(-fyd, Math.min(fyd, epsSPrime * 200000));

  const mNmm =
    cc * (hMm / 2 - a / 2) +
    asFace * fsPrime * (hMm / 2 - dPrime) +
    asFace * fs * (d - hMm / 2);
  return Math.max(10, mNmm / 1e6); // kN-m
}

function solveBeamMr(
  bwMm: number,
  hMm: number,
  coverMm: number,
  asTensMm2: number,
  asCompMm2: number,
  fcd: number,
  fyd: number
): number {
  const d = hMm - coverMm;
  const dPrime = coverMm;
  const a = Math.min((asTensMm2 * fyd - asCompMm2 * fyd * 0.5) / (0.85 * fcd * bwMm), 0.5 * d);
  const aEff = Math.max(a, 10);
  const z = d - aEff / 2;
  const mrNmm = asTensMm2 * fyd * z + asCompMm2 * fyd * 0.25 * (d - dPrime);
  return Math.max(5, mrNmm / 1e6);
}

export function computeRcDetailing(
  input: BuildingInput,
  classification: ClassificationResult,
  massStiff: MassAndStiffnessResult,
  seismicX: DirectionSeismicResult
): RcDetailingResult {
  const conc = CONCRETE_GRADES[input.concreteGrade];
  const rebar = REBAR_GRADES[input.rebarGrade];
  const fck = conc.fck;
  const fcd = conc.fcd;
  const fctd = conc.fctd;
  const fyk = rebar.fyk;
  const fyd = rebar.fyd;
  const sys = STRUCTURAL_SYSTEMS[input.systemId];

  const nCols = (input.baysX + 1) * (input.baysY + 1);
  const tribArea = input.bayLenX * input.bayLenY;
  const totalFloorLoadPerM2 = massStiff.totalWeight / (input.stories * massStiff.floorArea);

  // =========================================================================
  // 1. COLUMN (§7.3) — Ground Floor Interior Column
  // =========================================================================
  const colB = Math.round(input.colWidth * 1000);
  const colH = Math.round(input.colDepth * 1000);
  const colLn = Math.round((input.h1 - input.beamDepth) * 1000);
  const acCol = colB * colH;
  const cover = 35;

  // Axial loads: G+Q+E max and 0.9G-E min
  const gPlusQ_col = input.stories * tribArea * totalFloorLoadPerM2 * 1.15;
  const eAxialCol = seismicX.storyRows[0].Mi / (input.baysX * input.bayLenX * (input.baysY + 1) * 1.8);
  const ndmCol = gPlusQ_col + eAxialCol;
  const ndMinCol = Math.max(0, 0.9 * gPlusQ_col - eAxialCol);
  const axialRatioCol = (ndmCol * 1000) / (acCol * fck);

  const asLongCol = barArea(input.colLongBarDia, input.colLongBarCount);
  const rhoCol = asLongCol / acCol;

  const lcCol = Math.max(colLn / 6, 1.5 * Math.max(colB, colH), 500);
  const scMaxCol = Math.min(Math.min(colB, colH) / 3, 150, 6 * input.colLongBarDia);

  const bk = Math.min(colB, colH) - 2 * cover;
  const hk = Math.max(colB, colH) - 2 * cover;
  const ack = bk * hk;
  const ashProvided = barArea(input.colStirrupDia, input.colStirrupLegs);

  // Eq. (7.1)
  const factor71d = axialRatioCol <= 0.20 ? 2 / 3 : 1.0;
  const ash1 = 0.30 * input.colStirrupSpacing * bk * (acCol / ack - 1) * (fck / fyk);
  const ash2 = 0.075 * input.colStirrupSpacing * bk * (fck / fyk);
  const ashRequired = Math.max(ash1, ash2) * factor71d;

  // =========================================================================
  // 2. BEAM (§7.4) — First-Floor Frame Beam
  // =========================================================================
  const bw = Math.round(input.beamWidth * 1000);
  const hBeam = Math.round(input.beamDepth * 1000);
  const dBeam = hBeam - 40;
  const beamLn = Math.round((input.bayLenX - input.colDepth) * 1000);

  const asTop = barArea(input.beamTopBarDia, input.beamTopBarCount);
  const asBot = barArea(input.beamBotBarDia, input.beamBotBarCount);
  const rhoTop = asTop / (bw * dBeam);
  const rhoBot = asBot / (bw * dBeam);
  const rhoMinBeam = (0.8 * fctd) / fyd;
  const botTopRatio = asBot / Math.max(asTop, 1);

  const beamConfLen = 2 * hBeam;
  const beamSmax = Math.min(dBeam / 4, 8 * Math.min(input.beamTopBarDia, input.beamBotBarDia), 150);

  const mriBeam = solveBeamMr(bw, hBeam, 40, asTop, asBot, fcd, fyd);
  const mrjBeam = solveBeamMr(bw, hBeam, 40, asBot, asTop, fcd, fyd);
  const mpiBeam = 1.4 * mriBeam;
  const mpjBeam = 1.4 * mrjBeam;

  const wBeamVert = (totalFloorLoadPerM2 * input.bayLenY) * 0.55; // kN/m
  const vdyBeam = (wBeamVert * (beamLn / 1000)) / 2;
  const veBeam = vdyBeam + (mpiBeam + mpjBeam) / (beamLn / 1000);
  const vMaxBeam = (0.85 * bw * dBeam * Math.sqrt(fck)) / 1000; // kN
  const awBeam = barArea(input.beamStirrupDia, 2);
  const vrBeam = (0.65 * fctd * bw * dBeam + (awBeam / input.beamStirrupSpacing) * fyd * dBeam) / 1000;
  const vcZeroBeam = (mpiBeam + mpjBeam) / (beamLn / 1000) > 0.5 * veBeam;

  // Strong-Column Weak-Beam Eq. (7.3)
  const mraCol = solveColumnMr(colB, colH, cover, asLongCol, ndMinCol, fcd, fyd, conc.k1);
  const mrTopCol = solveColumnMr(colB, colH, cover, asLongCol, ndMinCol * 0.85, fcd, fyd, conc.k1);
  const scwbRatio = (mraCol + mrTopCol) / Math.max(mriBeam + mrjBeam, 1);

  // Column Shear Eq. (7.5) & (7.7)
  const maColCap = 1.4 * mraCol;
  const muColCap = 1.4 * mrTopCol;
  const veCol = Math.min((maColCap + muColCap) / (colLn / 1000), (1.2 * (mriBeam + mrjBeam)) / (colLn / 1000) * 1.4);
  const vMaxCol = (0.85 * colB * (colH - cover) * Math.sqrt(fck)) / 1000;
  const vrCol =
    (0.65 * fctd * colB * (colH - cover) * (1 + 0.07 * (ndMinCol * 1000) / acCol) +
      (ashProvided / input.colStirrupSpacing) * fyd * (colH - cover)) /
    1000;

  // =========================================================================
  // 3. BEAM-COLUMN JOINT (§7.5)
  // =========================================================================
  const bj = Math.min(2 * bw, bw + colH, colB);
  const vColJoint = seismicX.storyRows[0].uFrameShare / nCols;
  const veJoint = (1.25 * fyk * (asTop + asBot)) / 1000 - vColJoint;
  const limitFactorJoint = input.jointIsConfined ? 1.7 : 1.0;
  const vLimitJoint = (limitFactorJoint * bj * colH * Math.sqrt(fck)) / 1000;

  // =========================================================================
  // 4. SHEAR WALL (§7.6) — Ground Story Perimeter Wall
  // =========================================================================
  const wallBw = Math.round(input.wallThickness * 1000);
  const wallLw = Math.round(input.wallLengthX * 1000);
  const wallHw = Math.round(classification.hn * 1000);
  const acWall = wallBw * wallLw;
  const ndmWall = gPlusQ_col * 1.8 + (seismicX.mDevTotal / Math.max(input.nWallsX, 1)) / (input.bayLenX * 2);
  const axialRatioWall = (ndmWall * 1000) / (acWall * fck);
  const aspectRatioWall = wallHw / wallLw;
  const hcrWall = Math.min(2 * wallLw, Math.max(wallLw, wallHw / 6));
  const luCrit = Math.max(0.2 * wallLw, 2 * wallBw);
  const luUpper = Math.max(0.1 * wallLw, wallBw);

  const asEndCrit = barArea(input.wallEndBarDia, input.wallEndBarCount);
  const rhoEndCrit = asEndCrit / acWall;
  const asWebH = 2 * barArea(input.wallWebBarDia, 1);
  const rhoWebH = asWebH / (wallBw * input.wallWebSpacing);
  const rhoWebV = rhoWebH;

  const vdWall = seismicX.storyRows[0].uWallShare / Math.max(input.nWallsX, 1);
  const betaV = sys.wallOnly ? 1.0 : 1.5;
  const veWallRaw = betaV * 1.25 * vdWall;
  const veWall = Math.max(veWallRaw, 1.2 * sys.D * vdWall);
  const achWall = wallBw * wallLw;
  const vrWall = (achWall * (0.65 * fctd + rhoWebH * fyd)) / 1000;
  const vMaxWall = (0.85 * achWall * Math.sqrt(fck)) / 1000;
  const vFrictionLimit =
    (fctd * achWall + 0.6 * (2 * asEndCrit + rhoWebV * (wallLw - 2 * luCrit) * wallBw) * Math.min(fyk, 500) / 1.15) /
    1000;

  // Compile Checks
  const colChecks: ComplianceCheck[] = [
    {
      id: 'rc-col-dim',
      step: 9,
      clause: '§7.3.1.1',
      titleEn: 'Column Minimum Dimension ≥ 300 mm',
      titleTr: 'Kolon Minimum Enkesit Boyutu ≥ 300 mm',
      actual: `${Math.min(colB, colH)} mm`,
      limit: '≥ 300 mm',
      status: Math.min(colB, colH) >= 300 ? 'pass' : 'fail',
    },
    {
      id: 'rc-col-axial',
      step: 9,
      clause: '§7.3.1.2',
      titleEn: 'Column Axial Load Ratio (N_dm / (A_c·f_ck) ≤ 0.40)',
      titleTr: 'Kolon Eksenel Basınç Oranı (N_dm / (A_c·f_ck) ≤ 0.40)',
      actual: axialRatioCol.toFixed(3),
      limit: '≤ 0.400',
      status: axialRatioCol <= 0.4 ? 'pass' : 'fail',
    },
    {
      id: 'rc-col-rho',
      step: 9,
      clause: '§7.3.2.1',
      titleEn: 'Column Longitudinal Steel Ratio (0.01 ≤ ρ ≤ 0.04)',
      titleTr: 'Kolon Boyuna Donatı Oranı (0.01 ≤ ρ ≤ 0.04)',
      actual: `${(rhoCol * 100).toFixed(2)}%`,
      limit: '1.00% – 4.00%',
      status: rhoCol >= 0.01 && rhoCol <= 0.04 && input.colLongBarDia >= 14 ? 'pass' : 'fail',
    },
    {
      id: 'rc-col-conf',
      step: 9,
      clause: '§7.3.4.1 Eq.(7.1)',
      clauseTr: '§7.3.4.1 Denk.(7.1)',
      titleEn: 'Column Confinement Transverse Steel A_sh',
      titleTr: 'Kolon Sarılma Bölgesi Enine Donatı Alanı A_sh',
      actual: `${ashProvided.toFixed(0)} mm² @ ${input.colStirrupSpacing} mm`,
      limit: `≥ ${ashRequired.toFixed(0)} mm², s ≤ ${scMaxCol.toFixed(0)} mm`,
      status: ashProvided >= ashRequired && input.colStirrupSpacing <= scMaxCol ? 'pass' : 'fail',
    },
    {
      id: 'rc-col-scwb',
      step: 9,
      clause: '§7.3.5.1 Eq.(7.3)',
      clauseTr: '§7.3.5.1 Denk.(7.3)',
      titleEn: 'Strong-Column / Weak-Beam (M_ra+M_rü ≥ 1.2(M_ri+M_rj))',
      titleTr: 'Güçlü Kolon / Zayıf Kiriş (M_ra+M_rü ≥ 1.2(M_ri+M_rj))',
      actual: `${scwbRatio.toFixed(2)}×`,
      limit: '≥ 1.20×',
      status: scwbRatio >= 1.2 ? 'pass' : 'fail',
    },
    {
      id: 'rc-col-shear',
      step: 9,
      clause: '§7.3.7.5 Eq.(7.7)',
      clauseTr: '§7.3.7.5 Denk.(7.7)',
      titleEn: 'Column Shear Safety (V_e ≤ V_r ≤ 0.85·A_w·√f_ck)',
      titleTr: 'Kolon Kesme Güvenliği (V_e ≤ V_r ≤ 0.85·A_w·√f_ck)',
      actual: `V_e=${veCol.toFixed(0)} kN, V_r=${vrCol.toFixed(0)} kN`,
      limit: `≤ ${vMaxCol.toFixed(0)} kN`,
      status: veCol <= vrCol && veCol <= vMaxCol ? 'pass' : 'fail',
    },
  ];

  const reqBotTop = ['1', '1a', '2', '2a'].includes(classification.dts) ? 0.5 : 0.3;
  const beamChecks: ComplianceCheck[] = [
    {
      id: 'rc-beam-dim',
      step: 9,
      clause: '§7.4.1.1',
      titleEn: 'Beam Dimensions (b_w ≥ 250 mm, h ≥ max(300, 3h_f))',
      titleTr: 'Kiriş Enkesit Koşulları (b_w ≥ 250 mm, h ≥ max(300, 3h_f))',
      actual: `${bw} × ${hBeam} mm`,
      limit: `b_w≥250, h≥${Math.max(300, Math.round(input.slabThickness * 3000))}`,
      status:
        bw >= 250 && hBeam >= Math.max(300, input.slabThickness * 3000) && hBeam <= 3.5 * bw
          ? 'pass'
          : 'fail',
    },
    {
      id: 'rc-beam-rho',
      step: 9,
      clause: '§7.4.2 Eq.(7.8)',
      clauseTr: '§7.4.2 Denk.(7.8)',
      titleEn: 'Beam Rebar Ratio & Support Bottom/Top Ratio',
      titleTr: 'Kiriş Donatı Oranı ve Mesnet Alt/Üst Oranı',
      actual: `ρ=${(rhoTop * 100).toFixed(2)}%, Alt/Üst=${(botTopRatio * 100).toFixed(0)}%`,
      limit: `ρ∈[${(rhoMinBeam * 100).toFixed(2)}%, 2%], Alt/Üst≥${reqBotTop * 100}%`,
      status:
        rhoTop >= rhoMinBeam && rhoTop <= 0.02 && botTopRatio >= reqBotTop ? 'pass' : 'fail',
    },
    {
      id: 'rc-beam-shear',
      step: 9,
      clause: '§7.4.5.2 Eq.(7.10)',
      clauseTr: '§7.4.5.2 Denk.(7.10)',
      titleEn: 'Beam Capacity Shear (V_e ≤ V_r ≤ 0.85·b_w·d·√f_ck)',
      titleTr: 'Kiriş Kapasite Kesme Güvenliği (V_e ≤ V_r ≤ 0.85·b_w·d·√f_ck)',
      actual: `V_e=${veBeam.toFixed(0)} kN, V_r=${vrBeam.toFixed(0)} kN`,
      limit: `≤ ${vMaxBeam.toFixed(0)} kN`,
      status: veBeam <= vrBeam && veBeam <= vMaxBeam ? 'pass' : 'fail',
    },
  ];

  const jointChecks: ComplianceCheck[] = [
    {
      id: 'rc-joint-shear',
      step: 9,
      clause: input.jointIsConfined ? '§7.5.2.2 Eq.(7.12)' : '§7.5.2.2 Eq.(7.13)',
      clauseTr: input.jointIsConfined ? '§7.5.2.2 Denk.(7.12)' : '§7.5.2.2 Denk.(7.13)',
      titleEn: `Joint Shear Safety (${input.jointIsConfined ? 'Confined 1.7' : 'Unconfined 1.0'})`,
      titleTr: `Birleşim Bölgesi Kesme Güvenliği (${input.jointIsConfined ? 'Kuşatılmış 1.7' : 'Kuşatılmamış 1.0'})`,
      actual: `V_e = ${veJoint.toFixed(0)} kN`,
      limit: `≤ ${vLimitJoint.toFixed(0)} kN`,
      status: veJoint <= vLimitJoint ? 'pass' : 'fail',
    },
  ];

  const wallChecks: ComplianceCheck[] = sys.hasWalls
    ? [
        {
          id: 'rc-wall-geom',
          step: 9,
          clause: '§7.6.1.2',
          titleEn: 'Shear Wall Aspect & Thickness (l_w/b_w ≥ 6, b_w ≥ max(250, h/16))',
          titleTr: 'Perde Enkesit Koşulları (l_w/b_w ≥ 6, b_w ≥ max(250, h/16))',
          actual: `b_w=${wallBw} mm, l_w/b_w=${(wallLw / wallBw).toFixed(1)}`,
          limit: `b_w ≥ ${Math.max(250, Math.round((input.h1 * 1000) / 16))} mm, l_w/b_w ≥ 6`,
          status:
            wallLw / wallBw >= 6 && wallBw >= Math.max(250, (input.h1 * 1000) / 16)
              ? 'pass'
              : 'fail',
        },
        {
          id: 'rc-wall-axial',
          step: 9,
          clause: '§7.6.1.1',
          titleEn: 'Shear Wall Axial Load Ratio (N_dm/(A_c·f_ck) ≤ 0.35)',
          titleTr: 'Perde Eksenel Basınç Oranı (N_dm/(A_c·f_ck) ≤ 0.35)',
          actual: axialRatioWall.toFixed(3),
          limit: '≤ 0.350',
          status: axialRatioWall <= 0.35 ? 'pass' : 'fail',
        },
        {
          id: 'rc-wall-steel',
          step: 9,
          clause: '§7.6.3 & §7.6.5',
          titleEn: 'Shear Wall End & Web Steel Ratios (≥ 0.0020 / ≥ 0.0025)',
          titleTr: 'Perde Uç ve Gövde Donatı Oranları (≥ 0.0020 / ≥ 0.0025)',
          actual: `Uç=${(rhoEndCrit * 100).toFixed(2)}%, Gövde=${(rhoWebH * 100).toFixed(2)}%`,
          limit: 'Uç ≥ 0.20%, Gövde ≥ 0.25%',
          status: rhoEndCrit >= 0.002 && rhoWebH >= 0.0025 && input.wallWebSpacing <= 250 ? 'pass' : 'fail',
        },
        {
          id: 'rc-wall-shear',
          step: 9,
          clause: '§7.6.7 Eq.(7.17–18)',
          clauseTr: '§7.6.7 Denk.(7.17–18)',
          titleEn: 'Shear Wall Amplified Shear Safety (V_e ≤ V_r ≤ 0.85·A_ch·√f_ck)',
          titleTr: 'Perde Büyütülmüş Kesme Güvenliği (V_e ≤ V_r ≤ 0.85·A_ch·√f_ck)',
          actual: `V_e=${veWall.toFixed(0)} kN, V_r=${vrWall.toFixed(0)} kN`,
          limit: `≤ ${vMaxWall.toFixed(0)} kN`,
          status: veWall <= vrWall && veWall <= vMaxWall ? 'pass' : 'fail',
        },
      ]
    : [];

  return {
    column: {
      b: colB,
      h: colH,
      ln: colLn,
      ndm: ndmCol,
      ndMin: ndMinCol,
      vd: vColJoint,
      axialRatio: axialRatioCol,
      rho: rhoCol,
      asLong: asLongCol,
      lc: lcCol,
      scMax: scMaxCol,
      ashProvided,
      ashRequired,
      mra: mraCol,
      mrTop: mrTopCol,
      mriBeam,
      mrjBeam,
      scwbRatio,
      ve: veCol,
      vr: vrCol,
      vMax: vMaxCol,
      checks: colChecks,
    },
    beam: {
      bw,
      h: hBeam,
      d: dBeam,
      ln: beamLn,
      rhoTop,
      rhoBot,
      rhoMin: rhoMinBeam,
      botTopRatio,
      confinementLen: beamConfLen,
      sMax: beamSmax,
      mri: mriBeam,
      mrj: mrjBeam,
      mpi: mpiBeam,
      mpj: mpjBeam,
      vdy: vdyBeam,
      ve: veBeam,
      vr: vrBeam,
      vMax: vMaxBeam,
      vcZeroApplies: vcZeroBeam,
      checks: beamChecks,
    },
    joint: {
      isConfined: input.jointIsConfined,
      bj,
      hCol: colH,
      as1: asTop,
      as2: asBot,
      vCol: vColJoint,
      ve: veJoint,
      vLimit: vLimitJoint,
      limitFactor: limitFactorJoint,
      requiredStirrupRatio: input.jointIsConfined ? 0.4 : 0.6,
      maxStirrupSpacing: input.jointIsConfined ? 150 : 100,
      checks: jointChecks,
    },
    wall: {
      bw: wallBw,
      lw: wallLw,
      hw: wallHw,
      ndm: ndmWall,
      axialRatio: axialRatioWall,
      aspectRatio: aspectRatioWall,
      hcr: hcrWall,
      luCrit,
      luUpper,
      rhoEndCrit,
      rhoWebH,
      rhoWebV,
      ve: veWall,
      vr: vrWall,
      vMax: vMaxWall,
      vFrictionLimit,
      checks: wallChecks,
    },
  };
}
