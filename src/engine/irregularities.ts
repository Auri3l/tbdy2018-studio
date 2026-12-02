import { STRUCTURAL_SYSTEMS } from './constants';
import type {
  BuildingInput,
  ClassificationResult,
  ComplianceCheck,
  DirectionSeismicResult,
  IrregularityResult,
  IrregularityStoryRow,
} from './types';

export function computeB1WeakStoryInfo(input: BuildingInput) {
  const sys = STRUCTURAL_SYSTEMS[input.systemId];
  const nCols = (input.baysX + 1) * (input.baysY + 1);
  const activeWallsX = sys.hasWalls ? input.nWallsX : 0;
  const activeWallsY = sys.hasWalls ? input.nWallsY : 0;
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;

  const colArea = nCols * input.colWidth * input.colDepth;
  const wallAreaX = activeWallsX * input.wallLengthX * input.wallThickness;
  const wallAreaY = activeWallsY * input.wallLengthY * input.wallThickness;

  // Masonry infill cross-sectional area along X and Y (200 mm wall along ~85% of frame axes)
  const infillFullX = (input.baysY + 1) * lx * 0.20 * 0.85;
  const infillFullY = (input.baysX + 1) * ly * 0.20 * 0.85;

  const aeX: number[] = [];
  const aeY: number[] = [];

  for (let i = 0; i < input.stories; i++) {
    const r = i === 0 ? input.groundInfillRatio : input.upperInfillRatio;
    const rAbove = i + 1 < input.stories ? input.upperInfillRatio : r;

    // Tablo 3.6 Note: flexible-joint infill has Ak = 0
    // §3.6.2.3: if infill in story i exceeds story i+1, ignore infill in story i
    let akFactor = input.infillType === 'flexible_joint' ? 0 : r;
    if (i + 1 < input.stories && r > rAbove) {
      akFactor = 0;
    }

    aeX.push(colArea + wallAreaX + 0.15 * infillFullX * akFactor);
    aeY.push(colArea + wallAreaY + 0.15 * infillFullY * akFactor);
  }

  let minEtaC = 1.0;
  const etaC_X: number[] = [];
  const etaC_Y: number[] = [];
  for (let i = 0; i < input.stories; i++) {
    if (i < input.stories - 1) {
      const ex = aeX[i] / Math.max(aeX[i + 1], 1e-6);
      const ey = aeY[i] / Math.max(aeY[i + 1], 1e-6);
      etaC_X.push(ex);
      etaC_Y.push(ey);
      minEtaC = Math.min(minEtaC, ex, ey);
    } else {
      etaC_X.push(1.0);
      etaC_Y.push(1.0);
    }
  }

  return { aeX, aeY, etaC_X, etaC_Y, minEtaC };
}

export function computeIrregularities(
  input: BuildingInput,
  classification: ClassificationResult,
  seismicX: DirectionSeismicResult,
  seismicY: DirectionSeismicResult
): IrregularityResult {
  const lx = input.baysX * input.bayLenX;
  const ly = input.baysY * input.bayLenY;
  const b1 = computeB1WeakStoryInfo(input);

  // Plan Center of Mass (CM) & Center of Rigidity (CR)
  const cmX = lx / 2;
  const cmY = ly / 2;
  // wallAsymmetryRatio shifts CR along Y (for X-walls) and along X (for Y-walls)
  const asym = input.wallAsymmetryRatio;
  const sys = STRUCTURAL_SYSTEMS[input.systemId];
  const hasWalls = sys.hasWalls && (input.nWallsX > 0 || input.nWallsY > 0);
  const eccY = hasWalls ? asym * (ly * 0.42) : asym * (ly * 0.18);
  const eccX = hasWalls ? asym * (lx * 0.35) : asym * (lx * 0.15);
  const crX = cmX + eccX;
  const crY = cmY + eccY;

  // Accidental eccentricity ±5% (§4.5.10.2)
  const eTotalX = eccY + 0.05 * ly; // eccentricity perp to X earthquake
  const eTotalY = eccX + 0.05 * lx; // eccentricity perp to Y earthquake

  // Torsional amplification factor on story drift: eta_bi = 1 + (e_total * L_perp / 2) / r_theta^2
  // Using realistic plan radius of gyration r_theta^2 ≈ (Lx^2 + Ly^2)/12 * (perimeter wall boost)
  const rTheta2 = ((lx * lx + ly * ly) / 12) * (hasWalls ? 1.15 : 0.85);
  const etaBX_base = 1 + (eTotalX * (ly / 2)) / rTheta2;
  const etaBY_base = 1 + (eTotalY * (lx / 2)) / rTheta2;

  const avgDriftsX = seismicX.storyRows.map((row, i) => {
    const prev = i === 0 ? 0 : seismicX.storyRows[i - 1].uAvg;
    return Math.max(0, row.uAvg - prev);
  });
  const avgDriftsY = seismicY.storyRows.map((row, i) => {
    const prev = i === 0 ? 0 : seismicY.storyRows[i - 1].uAvg;
    return Math.max(0, row.uAvg - prev);
  });

  const rows: IrregularityStoryRow[] = [];
  let maxEtaB = 1.0;
  let maxEtaK = 1.0;

  for (let i = 0; i < input.stories; i++) {
    const etaB_X = etaBX_base;
    const etaB_Y = etaBY_base;
    maxEtaB = Math.max(maxEtaB, etaB_X, etaB_Y);

    const dbi_X = etaB_X > 1.2 ? Math.pow(etaB_X / 1.2, 2) : 1.0;
    const dbi_Y = etaB_Y > 1.2 ? Math.pow(etaB_Y / 1.2, 2) : 1.0;

    // B2 Soft Story (not evaluated for basement, check vs story above and below)
    const rX = avgDriftsX[i] / seismicX.storyRows[i].hi;
    const rY = avgDriftsY[i] / seismicY.storyRows[i].hi;

    let etaK_X = 1.0;
    let etaK_Y = 1.0;
    if (i + 1 < input.stories) {
      const rX_above = avgDriftsX[i + 1] / seismicX.storyRows[i + 1].hi;
      const rY_above = avgDriftsY[i + 1] / seismicY.storyRows[i + 1].hi;
      etaK_X = Math.max(etaK_X, rX / Math.max(rX_above, 1e-9));
      etaK_Y = Math.max(etaK_Y, rY / Math.max(rY_above, 1e-9));
    }
    if (i > 0) {
      const rX_below = avgDriftsX[i - 1] / seismicX.storyRows[i - 1].hi;
      const rY_below = avgDriftsY[i - 1] / seismicY.storyRows[i - 1].hi;
      etaK_X = Math.max(etaK_X, rX / Math.max(rX_below, 1e-9));
      etaK_Y = Math.max(etaK_Y, rY / Math.max(rY_below, 1e-9));
    }
    maxEtaK = Math.max(maxEtaK, etaK_X, etaK_Y);

    rows.push({
      story: i + 1,
      etaB_X,
      etaB_Y,
      dbi_X,
      dbi_Y,
      aeX: b1.aeX[i],
      aeY: b1.aeY[i],
      etaC_X: b1.etaC_X[i],
      etaC_Y: b1.etaC_Y[i],
      etaK_X,
      etaK_Y,
    });
  }

  const hasA1 = maxEtaB > 1.2;
  const a1RequiresModal = maxEtaB > 2.0;
  const hasA2 = input.slabOpeningRatio > 1 / 3;
  const hasA3 = input.planProjectionRatio > 0.2;
  const hasB1 = b1.minEtaC < 0.8;
  const b1HardFail = b1.minEtaC < 0.6;
  const hasB2 = maxEtaK > 2.0;
  const hasB3 = input.hasVerticalDiscontinuityB3;

  // Tablo 4.4 — Equivalent Seismic Load Method eligibility
  const dtsHigh = ['1', '1a', '2', '2a'].includes(classification.dts);
  const regularFor44 = maxEtaB <= 2.0 && !hasB2;
  const maxAllowedBysMin = dtsHigh ? (regularFor44 ? 4 : 5) : regularFor44 ? 5 : 6;
  const equivMethodAllowed = classification.bys >= maxAllowedBysMin && !a1RequiresModal;

  const checks: ComplianceCheck[] = [
    {
      id: 'irr-a1',
      step: 7,
      clause: 'Tablo 3.6 / §4.7.4',
      titleEn: 'A1 Torsional Irregularity (ηbi ≤ 1.20)',
      titleTr: 'A1 Burulma Düzensizliği (ηbi ≤ 1.20)',
      actual: `ηbi,max = ${maxEtaB.toFixed(2)}`,
      limit: '≤ 1.20 (≤ 2.0 for Eq. Load)',
      limitTr: '≤ 1.20 (Eşdeğer Yük ≤ 2.0)',
      status: a1RequiresModal ? 'fail' : hasA1 ? 'warn' : 'pass',
    },
    {
      id: 'irr-a2',
      step: 7,
      clause: 'Tablo 3.6 / §3.6.2.2',
      titleEn: 'A2 Slab Discontinuity (Ab / A ≤ 1/3)',
      titleTr: 'A2 Döşeme Süreksizliği (Ab / A ≤ 1/3)',
      actual: `${(input.slabOpeningRatio * 100).toFixed(1)}%`,
      limit: '≤ 33.3%',
      status: hasA2 ? 'warn' : 'pass',
    },
    {
      id: 'irr-a3',
      step: 7,
      clause: 'Tablo 3.6 / §3.6.2.2',
      titleEn: 'A3 Plan Projections (a / L ≤ 0.20)',
      titleTr: 'A3 Planda Çıkıntılar (a / L ≤ 0.20)',
      actual: `${(input.planProjectionRatio * 100).toFixed(1)}%`,
      limit: '≤ 20.0%',
      status: hasA3 ? 'warn' : 'pass',
    },
    {
      id: 'irr-b1',
      step: 7,
      clause: 'Tablo 3.6 / §3.6.2.3',
      titleEn: 'B1 Weak Story Check (ηci ≥ 0.80, hard min 0.60)',
      titleTr: 'B1 Zayıf Kat Kontrolü (ηci ≥ 0.80, alt sınır 0.60)',
      actual: `ηci,min = ${b1.minEtaC.toFixed(2)}`,
      limit: '≥ 0.80 (≥ 0.60 min)',
      limitTr: '≥ 0.80 (alt sınır 0.60)',
      status: b1HardFail ? 'fail' : hasB1 ? 'warn' : 'pass',
    },
    {
      id: 'irr-b2',
      step: 7,
      clause: 'Tablo 3.6 / §4.6.2.2',
      titleEn: 'B2 Soft Story Check (ηki ≤ 2.00)',
      titleTr: 'B2 Yumuşak Kat Kontrolü (ηki ≤ 2.00)',
      actual: `ηki,max = ${maxEtaK.toFixed(2)}`,
      limit: '≤ 2.00',
      status: hasB2 ? 'warn' : 'pass',
    },
    {
      id: 'irr-b3',
      step: 7,
      clause: '§3.6.2.4',
      titleEn: 'B3 Vertical Element Discontinuity',
      titleTr: 'B3 Düşey Eleman Süreksizliği',
      actual: hasB3 ? 'Present (Prohibited)' : 'Continuous',
      actualTr: hasB3 ? 'Mevcut (Yasaklı)' : 'Sürekli',
      limit: 'Continuous',
      limitTr: 'Sürekli',
      status: hasB3 ? 'fail' : 'pass',
    },
  ];

  return {
    rows,
    maxEtaB,
    hasA1,
    a1RequiresModal,
    hasA2,
    hasA3,
    minEtaC: b1.minEtaC,
    hasB1,
    b1HardFail,
    maxEtaK,
    hasB2,
    hasB3,
    cmX,
    cmY,
    crX,
    crY,
    eccX,
    eccY,
    equivMethodAllowed,
    checks,
  };
}
